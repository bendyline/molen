/**
 * The Legion of Honor, San Francisco (George Applegarth, 1924): a limestone-coloured palace after the one in Paris. Two long blind wings
 * stand on either side of a colonnaded court, closed to the south-east by a double colonnade with a triumphal arch; opposite the arch a
 * Corinthian portico leads into the museum, whose copper roof ends in a domed rotunda at the back.
 *
 * Frame (footprint.json): +X is the way the arch faces (south-east), +Z south-west; the axis of arch, portico and dome is z = AXIS. Y = 0 is
 * 116.7 m above sea level, the level of the court; the ground falls 5 m to the back and sides. Heights in the recipe are written as
 * `A(metres above sea level)`, read from the public lidar survey of 2023.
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
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const range = (n) => Array.from({ length: n }, (_, i) => i);
const UP = [0, 1, 0];
const DOWN = [0, -1, 0];
const mix = (a, b, f) => a.map((v, i) => v + (b[i] - v) * f);
/** A planar convex polygon turned to look the way `dir` points. */
function face(out, slot, points, dir, color) {
  const [a, b, c] = points;
  const u = b.map((v, i) => v - a[i]),
    w = c.map((v, i) => v - a[i]);
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  const p = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? points.slice().reverse() : points;
  if (p.length === 3) tri(out, slot, ...p, color);
  else if (p.length === 4) quad4(out, slot, ...p, color);
  else fan(out, slot, p, color);
}
/** An open-ended bar of `n` sides from a to b. */
function bar(out, slot, a, b, w, color, n = 4) {
  const v = b.map((x, i) => x - a[i]),
    l = Math.hypot(...v);
  if (l < 1e-6) return;
  const t = v.map((x) => x / l),
    r = Math.abs(t[1]) < 0.95 ? [t[2], 0, -t[0]] : [1, 0, 0],
    k = Math.hypot(...r),
    s = r.map((x) => x / k),
    q = [t[1] * s[2] - t[2] * s[1], t[2] * s[0] - t[0] * s[2], t[0] * s[1] - t[1] * s[0]];
  const h = w / 2 / Math.cos(Math.PI / n);
  const R = (c, i) => {
    const e = ((i + 0.5) / n) * 2 * Math.PI;
    return c.map((x, j) => x + (s[j] * Math.cos(e) + q[j] * Math.sin(e)) * h);
  };
  for (const i of range(n)) quad4(out, slot, R(a, i), R(a, i + 1), R(b, i + 1), R(b, i), color);
}
/** An upright prism over a ring, from y to Y. */
const mass = (out, slot, ring, y, Y, color, { roof = color, roofSlot = slot, top = true, bottom = false } = {}) => extrude(out, slot, ring, y, Y, color, { topSlot: roofSlot, topColor: roof, top, bottom });
/** The outward direction of a wall. */
const look = (F) => [F.normal[0], 0, F.normal[1]];
/** An arched opening's outline on a wall, [u, y], from its left foot over the head to its right foot; `rise` 0 is flat. */
function head(u, half, low, spring, rise, n) {
  const p = [[u - half, low], [u - half, spring]];
  if (rise > 0) for (let i = 1; i < n; i++) { const a = Math.PI * (1 - i / n); p.push([u + half * Math.cos(a), spring + rise * Math.sin(a)]); }
  p.push([u + half, spring], [u + half, low]);
  return p;
}
const GLYPH = {
  A: '0026 2640 1232', B: '0006 0636 3645 4544 4433 3303 3342 4241 4130 3000', C: '4536 3616 1605 0501 0110 1030 3041', D: '0006 0626 2644 4442 4220 2000',
  E: '4000 0006 0646 0333', F: '0006 0646 0333', G: '4536 3616 1605 0501 0110 1030 3041 4143 4323', H: '0006 4046 0343', I: '2026', J: '4641 4130 3010 1001', K: '0006 0246 1340',
  L: '0600 0040', M: '0006 0623 2346 4640', N: '0006 0640 4046', O: '1030 3041 4145 4536 3616 1605 0501 0110', P: '0006 0636 3645 4544 4433 3303', Q: '1030 3041 4145 4536 3616 1605 0501 0110 2240',
  R: '0006 0636 3645 4544 4433 3303 2340', S: '4536 3616 1605 0504 0413 1333 3342 4241 4130 3010 1001', T: '2026 0646', U: '0601 0110 1030 3041 4146', V: '0620 2046', W: '0610 1023 2330 3046', X: '0046 0640', Y: '0623 2346 2320', Z: '0646 4600 0040',
  '1': '2026 2615', '8': '1030 3041 4142 4233 3313 1304 0405 0516 1636 3645 4544 4433 1302 0201 0110', '.': '2021', '-': '1333', "'": '2624',
};
/** Writes `text` through map(u, v) → point, u centered, v up from 0; `size` the letters' height. */
function write(out, slot, map, text, size, color, dir, { weight = 0.17, gap = 1.1 + weight * 6, narrow = 1 } = {}) {
  const k = (size / 6) * narrow,
    r = size / 6,
    adv = 4 * k + gap * r,
    w = (size * weight) / 2,
    width = (c) => (c === ' ' ? 0.55 : "I.1'".includes(c) ? 0.62 : 1) * adv;
  let u = -([...text].reduce((s, c) => s + width(c), 0) - gap * r) / 2;
  for (const c of text) {
    const thin = "I.1'".includes(c) ? 1 : 0;
    for (const s of (GLYPH[c] ?? '').split(' ').filter(Boolean)) {
      const [a, b, e, f] = [...s].map(Number),
        [x0, y0, x1, y1] = [u + (a - thin) * k, b * r, u + (e - thin) * k, f * r],
        l = Math.hypot(x1 - x0, y1 - y0),
        [tx, ty] = [((x1 - x0) / l) * w, ((y1 - y0) / l) * w];
      const q = [[x0 - tx - ty, y0 - ty + tx], [x0 - tx + ty, y0 - ty - tx], [x1 + tx + ty, y1 + ty - tx], [x1 + tx - ty, y1 + ty + tx]];
      face(out, slot, q.map(([x, y]) => map(x, y + w)), dir, color);
    }
    u += width(c);
  }
}
/** Writes on a wall. */
const sign = (out, slot, F, text, u, y, size, d, color, o) => write(out, slot, (x, v) => F.P(u + x, y + v, d), text, size, color, look(F), o);

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
function arch({ u = 0, half, low, spring, rise, round }, steps) {
  const head = round ? roundArch(half, steps * 2) : pointedArch(half, rise ?? half * 1.4, steps);
  const top = head.map(([a, y]) => [u + a, spring + y]);
  return spring - low < 1e-3 ? top : [[u - half, low], ...top, [u + half, low]];
}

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

/** The band between two outlines of one arch, in a plane d out from the wall. */
function band(out, slot, F, inner, outer, d, color) {
  for (let i = 0; i + 1 < inner.length; i++)
    quad4(out, slot, F.P(...outer[i], d), F.P(...inner[i], d), F.P(...inner[i + 1], d), F.P(...outer[i + 1], d), color);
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

/** A mouldings run along a wall: a box standing out from it, open where it meets the wall. */
const course = (out, F, a, b, y, Y, d, color = PALE, slot = 'trim') => fbox(out, slot, F, a, b, y, Y, -0.05, d, color, { bottom: true });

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

/** A column with its base and capital: 'ionic', 'corinthian' or 'doric'. */
function column(out, [x, z], r, y0, y1, detail, { order = 'ionic', color = PALE, slot = 'trim', along = [1, 0], cap = color } = {}) {
  const sides = [6, 8, 12, 20][detail];
  const c = order === 'corinthian' ? r * 2.3 : r * 1.1;
  if (detail < 2) {
    lathe(out, slot, [x, z], [[y0, r, r], [y1, r * 0.88, r * 0.88]], sides, color);
    if (detail) abox(out, slot, [x - r * 1.25, y1 - c, z - r * 1.25], [x + r * 1.25, y1, z + r * 1.25], cap);
    return;
  }
  abox(out, slot, [x - r * 1.36, y0, z - r * 1.36], [x + r * 1.36, y0 + r * 0.4, z + r * 1.36], color, { bottom: false });
  lathe(out, slot, [x, z], [[y0 + r * 0.4, r * 1.3, r * 1.3], [y0 + r * 0.7, r * 1.3, r * 1.3], [y0 + r * 0.8, r * 1.04, r * 1.04], [y0 + (y1 - y0) * 0.35, r, r], [y1 - c, r * 0.86, r * 0.86]], sides, color, { capTop: false });
  if (order === 'corinthian') {
    lathe(out, slot, [x, z], [[y1 - c, r * 0.95, r * 0.95], [y1 - c * 0.62, r * 1.12, r * 1.12], [y1 - c * 0.6, r * 0.98, r * 0.98], [y1 - c * 0.3, r * 1.28, r * 1.28], [y1 - c * 0.14, r * 1.46, r * 1.46]], detail === 3 ? 12 : 8, cap, { capBottom: true });
    abox(out, slot, [x - r * 1.36, y1 - c * 0.14, z - r * 1.36], [x + r * 1.36, y1, z + r * 1.36], cap);
    if (detail === 3)
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) abox(out, slot, [x + sx * r * 1.08 - r * 0.2, y1 - c * 0.42, z + sz * r * 1.08 - r * 0.2], [x + sx * r * 1.08 + r * 0.2, y1 - c * 0.13, z + sz * r * 1.08 + r * 0.2], cap);
    return;
  }
  lathe(out, slot, [x, z], [[y1 - c, r * 0.86, r * 0.86], [y1 - c * 0.7, r * 1.2, r * 1.2], [y1 - c * 0.4, r * 1.2, r * 1.2]], sides, cap);
  abox(out, slot, [x - r * 1.22, y1 - c * 0.42, z - r * 1.22], [x + r * 1.22, y1, z + r * 1.22], cap);
  if (order !== 'ionic') return;
  // Volutes at the four corners, their scrolls seen from the front and the back.
  const [ax, az] = along;
  for (const s of [-1, 1]) {
    const cx = x + ax * s * r * 1.22,
      cz = z + az * s * r * 1.22;
    const f = facade([cx - az * r * 1.12, cz + ax * r * 1.12], [ax, az]);
    const n = detail === 3 ? 10 : 6,
      rr = r * 0.44,
      y = y1 - c * 0.62;
    const rim = (d) => Array.from({ length: n }, (_, i) => f.P(rr * Math.cos((i / n) * 6.28318), y + rr * Math.sin((i / n) * 6.28318), d));
    const a = rim(0),
      b = rim(-2.24 * r);
    fan(out, slot, a, cap);
    fan(out, slot, b.slice().reverse(), cap);
    for (let i = 0; i < n; i++) quad4(out, slot, b[i], b[(i + 1) % n], a[(i + 1) % n], a[i], cap);
  }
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

/** A wall with round-headed openings through it: its face, the soffits, and nothing behind. */
function arcade(out, slot, F, u0, u1, y0, y1, arches, d, depth, steps, color, inside = color) {
  let at = u0;
  for (const { u, half, spring } of arches) {
    flat(out, slot, F, at, u - half, y0, y1, d, color);
    const p = arch({ u, half, low: y0, spring, round: true }, steps);
    for (let i = 0; i + 1 < p.length; i++) if (p[i + 1][0] - p[i][0] > 1e-6) quad4(out, slot, F.P(...p[i], d), F.P(...p[i + 1], d), F.P(p[i + 1][0], y1, d), F.P(p[i][0], y1, d), color);
    reveal(out, slot, F, p, p, d, d - depth, inside);
    at = u + half;
  }
  flat(out, slot, F, at, u1, y0, y1, d, color);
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

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.9 },
  trim: { slot: 'trim', graph: 'concrete_plain', roughness: 0.85 },
  copper: { slot: 'roof', graph: 'metal_painted', roughness: 0.7 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};
const PALE = rgb('d8d4c8'),
  STONE = rgb('cfcabd'),
  STONE2 = rgb('c2bcae'),
  JOINT = rgb('b9b1a1'),
  SHADE = rgb('8f897d'),
  RELIEF = rgb('b4ad9e'),
  ROOF = rgb('cfcdc6'),
  COPPER = rgb('8fae97'),
  COPPER2 = rgb('7d9c86'),
  PAVE = rgb('a5a197'),
  GRANITE = rgb('b5a793'),
  BRONZE = rgb('3a3d38'),
  GLASS = rgb('3d4a50'),
  SKYGLASS = rgb('8fb0ac'),
  SASH = rgb('e3dfd4');
const OVER = ['glass', 'trim', 'copper', 'stone'];
const A = (y) => y - 116.7;
const AXIS = -0.75;

// Walls by the way they face; u is the plan coordinate, turned about where the wall faces north-west or north-east.
const east = (x) => facade([x, AXIS], [0, -1]), // u = AXIS - z
  west = (x) => facade([x, AXIS], [0, 1]), // u = z - AXIS
  south = (z) => facade([0, z], [1, 0]), // u = x
  north = (z) => facade([0, z], [-1, 0]); // u = -x

const FLOOR = 0.35,
  BEAM = A(121.15),
  EAVE = A(122.35),
  RAIL = A(123.15),
  TOP = A(127.9),
  FOOT = A(110.4);

/** A column for the middle distances: square foot, round shaft, square head. */
function post(out, [x, z], r, y, Y, n = 8, cap = 1.1) {
  abox(out, 'stone', [x - r * 1.3, y, z - r * 1.3], [x + r * 1.3, y + r * 0.7, z + r * 1.3], PALE);
  lathe(out, 'stone', [x, z], [[y + r * 0.7, r, r], [Y - r * cap, r * 0.87, r * 0.87]], n, PALE, { capTop: false });
  abox(out, 'stone', [x - r * 1.28, Y - r * cap, z - r * 1.28], [x + r * 1.28, Y, z + r * 1.28], PALE, { bottom: true });
}

/** A run of columns under an entablature with a balustrade: `d0` is the depth of its roof behind the wall plane F. */
function gallery(out, detail, F, a, b, n, fine, { d0 = 3.2, floor = FLOOR + 0.15, rail = true, ceiling = true } = {}) {
  const near = detail > 1;
  fbox(out, 'stone', F, a, b, BEAM, EAVE - 0.3, -0.85, 0, STONE, { bottom: true });
  if (near) {
    course(out, F, a, b, BEAM + 0.42, BEAM + 0.52, 0.07, PALE, 'stone');
    course(out, F, a, b, EAVE - 0.42, EAVE - 0.2, 0.3, PALE, 'stone');
    if (fine && detail > 2) for (const i of range(Math.round((b - a) / 0.62))) { const u = a + 0.3 + i * 0.62; if (u < b - 0.2) fbox(out, 'trim', F, u - 0.13, u + 0.13, EAVE - 0.6, EAVE - 0.4, 0, 0.2, PALE, { bottom: true }); }
  }
  if (detail) course(out, F, a, b, EAVE - 0.22, EAVE, 0.5, PALE, 'stone');
  // Roof and ceiling of the walk behind.
  face(out, 'trim', [F.P(a, EAVE, 0), F.P(b, EAVE, 0), F.P(b, EAVE, -d0), F.P(a, EAVE, -d0)], UP, ROOF);
  if (ceiling) face(out, 'trim', [F.P(a, EAVE - 0.5, -0.85), F.P(b, EAVE - 0.5, -0.85), F.P(b, EAVE - 0.5, -d0), F.P(a, EAVE - 0.5, -d0)], DOWN, STONE2);
  if (rail) balustrade(out, F, a, b, EAVE, RAIL, 0.05, near ? (detail > 2 && fine ? 3 : 2) : 1, { pier: 3.7, color: STONE, slot: 'stone', step: 0.6, thick: 0.35 });
  fbox(out, 'stone', F, a, b, -0.6, floor, -d0, 0.15, STONE2);
  for (const i of range(n)) {
    const u = a + 0.45 + ((b - a - 0.9) * i) / (n - 1), p = F.P(u, 0, -0.42);
    if (detail > 2) column(out, [p[0], p[2]], 0.29, floor, BEAM, fine ? 3 : 2, { color: PALE, slot: 'stone', along: F.normal[0] ? [0, 1] : [1, 0] });
    else if (near) post(out, [p[0], p[2]], 0.29, floor, BEAM);
    else bar(out, 'stone', [p[0], floor, p[2]], [p[0], BEAM, p[2]], 0.6, PALE);
  }
}

/** A blank wall: base course, string course at the height of the colonnades, cornice and parapet. */
function wall(out, detail, F, a, b, { joints = true } = {}) {
  if (!detail) return;
  const near = detail > 1;
  course(out, F, a, b, A(126.4), A(126.95), 0.55, PALE, 'stone');
  if (!near) return;
  course(out, F, a, b, A(126.05), A(126.4), 0.25, PALE, 'stone');
  course(out, F, a, b, TOP - 0.18, TOP + 0.02, 0.1, PALE, 'stone');
  course(out, F, a, b, A(116.5), A(117.05), 0.16, STONE2, 'stone');
  if (detail > 2 && joints) for (const i of range(8)) flat(out, 'stone', F, a, b, A(118.1) + i * 1.02, A(118.1) + i * 1.02 + 0.07, 0.05, JOINT);
}

/** The front of a wing: rusticated below, a blind arch between two tall panels, and a long relief above. */
function wingFront(out, detail, c, half) {
  const F = east(58.3), near = detail > 1;
  if (!detail) return;
  course(out, F, c - half, c + half, EAVE - 0.35, EAVE + 0.05, 0.42, PALE, 'stone');
  flat(out, 'trim', F, c - 3.5, c + 3.5, A(123.6), A(125.3), 0.06, RELIEF);
  const o = arch({ u: c, half: 1.35, low: A(117.4), spring: A(120), round: true }, [2, 3, 4, 8][detail]);
  pane(out, 'trim', F, o, 0.05, STONE2);
  if (!near) return;
  for (const s of [-1, 1]) {
    fbox(out, 'stone', F, c + s * (half - 0.55) - 0.55, c + s * (half - 0.55) + 0.55, A(117.05), A(126.05), 0, 0.14, STONE);
    const u = c + s * 3.4;
    fbox(out, 'trim', F, u - 0.62, u + 0.62, A(117.4), A(120.9), 0, 0.05, RELIEF);
    if (detail > 2) {
      pane(out, 'trim', F, arch({ u, half: 0.36, low: A(118), spring: A(119.9), round: true }, 5), 0.09, STONE);
      ring(out, F, u, A(119.9), 0.42, 0.12, 14, 0.16, PALE);
      for (const v of [-0.48, 0.48]) for (const i of range(5)) fbox(out, 'trim', F, u + v - 0.09, u + v + 0.09, A(117.7) + i * 0.42, A(117.98) + i * 0.42, 0.04, 0.16, PALE);
    }
  }
  const w = arch({ u: c, half: 1.58, low: A(117.4), spring: A(120), round: true }, [2, 3, 4, 8][detail]);
  band(out, 'trim', F, o, w, 0.12, PALE);
  fbox(out, 'trim', F, c - 0.24, c + 0.24, A(121.2), A(122), 0, 0.3, PALE, { bottom: true });
  // The relief: a frame and a row of figures.
  for (const [a, b, y, Y] of [[c - 3.7, c + 3.7, A(123.4), A(123.6)], [c - 3.7, c + 3.7, A(125.3), A(125.5)], [c - 3.7, c - 3.5, A(123.6), A(125.3)], [c + 3.5, c + 3.7, A(123.6), A(125.3)]]) fbox(out, 'trim', F, a, b, y, Y, 0, 0.2, PALE, { bottom: true });
  // Riders and people on foot, each a trunk, a head, legs and an arm, leaning their own way.
  if (detail > 2) for (const i of range(9)) {
    const u = c - 3.1 + i * 0.775, k = (i * 7) % 5, h = 1.12 + 0.05 * k, l = 0.05 * (((i * 3) % 5) - 2), g = A(123.66);
    strip(out, 'trim', F, [u, g + h * 0.42], [u + l, g + h * 0.84], 0.26, 0.24, PALE);
    fan(out, 'trim', range(6).map((q) => F.P(u + l * 1.4 + 0.11 * Math.cos((q / 6) * 2 * Math.PI), g + h * 0.95 + 0.12 * Math.sin((q / 6) * 2 * Math.PI), 0.22)), PALE);
    for (const e of [-1, 1]) strip(out, 'trim', F, [u + e * (0.09 + 0.05 * k), g], [u + e * 0.05, g + h * 0.44], 0.12, 0.2, PALE);
    strip(out, 'trim', F, [u + l, g + h * 0.78], [u + (i % 2 ? 0.34 : -0.34), g + h * (0.5 + 0.09 * k)], 0.1, 0.22, PALE);
    if (i % 3 === 1) strip(out, 'trim', F, [u - 0.45, g + h * 0.36], [u + 0.45, g + h * 0.42], 0.24, 0.18, PALE);
  }
}

/** The triumphal arch in the middle of the front colonnade. */
function triumph(out, detail) {
  const near = detail > 1, X = [52, 57.8], n = [3, 4, 8, 14][detail];
  const spring = A(122.75), R = 2.45, half = 5.05;
  for (const s of [-1, 1]) {
    const z = [AXIS + s * 3.2, AXIS + s * half].sort((p, q) => p - q);
    abox(out, 'stone', [X[0], -0.6, z[0]], [X[1], BEAM, z[1]], STONE);
    // The entablature steps in over the columns to carry the vault.
    const e = [AXIS + s * R, AXIS + s * half].sort((p, q) => p - q);
    abox(out, 'stone', [X[0], BEAM, e[0]], [X[1], spring, e[1]], STONE, { bottom: true });
    if (detail) abox(out, 'trim', [X[0] - 0.45, EAVE - 0.24, e[0] - (s > 0 ? 0.4 : 0)], [X[1] + 0.45, EAVE + 0.04, e[1] + (s > 0 ? 0 : 0.4)], PALE, { bottom: true });
    if (near) for (const x of [X[0] + 0.55, X[1] - 0.55]) if (detail < 3) post(out, [x, AXIS + s * 2.78], 0.31, FLOOR, BEAM); else column(out, [x, AXIS + s * 2.78], 0.31, FLOOR, BEAM, detail, { color: PALE, slot: 'stone', along: [0, 1] });
    if (detail > 2) for (const F of [east(X[1]), west(X[0])]) for (const i of range(6)) { const u = s * 4.13; flat(out, 'stone', F, u - 0.92, u + 0.92, A(117.6) + i * 0.6, A(117.66) + i * 0.6, 0.04, JOINT); }
  }
  for (const F of [east(X[1]), west(X[0])]) {
    arcade(out, 'stone', F, -half, half, spring, A(126.2), [{ u: 0, half: R, spring }], 0, (X[1] - X[0]) / 2, n, STONE, STONE2);
    if (!near) continue;
    band(out, 'trim', F, arch({ half: R, low: spring, spring, round: true }, n), arch({ half: R + 0.5, low: spring, spring, round: true }, n), 0.1, PALE);
    if (detail > 2) {
      band(out, 'trim', F, arch({ half: R + 0.34, low: spring, spring, round: true }, n), arch({ half: R + 0.5, low: spring, spring, round: true }, n), 0.2, RELIEF);
      // Laurel and oak branches in the spandrels.
      for (const s of [-1, 1]) for (const [a, b] of [[[4.5, 123.2], [3.0, 125.6]], [[4.3, 123.9], [4.2, 125.4]], [[3.9, 124.2], [2.6, 125.3]], [[4.6, 123.5], [4.7, 124.8]]]) {
        strip(out, 'trim', F, [s * a[0], A(a[1])], [s * b[0], A(b[1])], 0.09, 0.09, RELIEF);
        for (const t of [0.35, 0.6, 0.85, 1]) for (const e of [-1, 1]) { const p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; strip(out, 'trim', F, [s * p[0], A(p[1])], [s * (p[0] + e * 0.2 - 0.05), A(p[1] + 0.17)], 0.13, 0.13, RELIEF); }
      }
    }
  }
  for (const F of [south(AXIS + half), north(AXIS - half)]) { const [a, b] = F.normal[1] > 0 ? X : [-X[1], -X[0]]; flat(out, 'stone', F, a, b, spring, A(126.2), 0, STONE); }
  // Ribs of the coffered vault.
  if (near) for (const k of range(detail > 2 ? 4 : 2)) {
    const x = X[0] + 0.9 + (k * 4) / (detail > 2 ? 3 : 1), a = range(n + 1).map((i) => (Math.PI * i) / n);
    for (const i of range(n)) { const q = (t, r, dx) => [x + dx, spring + r * Math.sin(t), AXIS + r * Math.cos(t)]; const c = [0, -Math.sin((a[i] + a[i + 1]) / 2), -Math.cos((a[i] + a[i + 1]) / 2)]; face(out, 'trim', [q(a[i], R - 0.1, -0.2), q(a[i + 1], R - 0.1, -0.2), q(a[i + 1], R - 0.1, 0.2), q(a[i], R - 0.1, 0.2)], c, PALE); }
  }
  const o = detail ? 0.6 : 0.3;
  abox(out, 'trim', [X[0] - o, A(126.1), AXIS - half - o], [X[1] + o, A(126.5), AXIS + half + o], PALE, { bottom: true });
  if (detail > 2) for (const F of [east(X[1]), west(X[0])]) for (const i of range(18)) { const u = -half + 0.3 + i * 0.555; fbox(out, 'trim', F, u - 0.13, u + 0.13, A(125.8), A(126.1), 0, 0.42, PALE, { bottom: true }); }
  abox(out, 'stone', [X[0], A(126.5), AXIS - half], [X[1], A(127.25), AXIS + half], STONE);
}

/** The Corinthian portico of the museum at the end of the court. */
function portico(out, detail) {
  const near = detail > 1, x0 = 9.6, x1 = 17.6, half = 5.35, beam = A(124.1);
  abox(out, 'stone', [x0, -0.6, AXIS - half], [x1 + 0.4, FLOOR + 0.15, AXIS + half], STONE2);
  if (near) abox(out, 'stone', [x0, -0.6, AXIS - half - 0.4], [x1 + 0.9, FLOOR + 0.02, AXIS + half + 0.4], STONE2);
  for (const i of range(6)) {
    const z = AXIS - 4.75 + 1.9 * i;
    for (const x of i % 5 ? [x1 - 0.5] : [x1 - 0.5, x1 - 3.4]) {
      if (near && detail < 3) post(out, [x, z], 0.4, FLOOR + 0.15, beam, 10, 2.2);
      else if (near) column(out, [x, z], 0.4, FLOOR + 0.15, beam, detail, { order: 'corinthian', color: PALE, slot: 'stone', cap: STONE });
      else bar(out, 'stone', [x, 0, z], [x, beam, z], 0.8, PALE);
    }
  }
  const F = east(x1), top = A(126.4);
  abox(out, 'stone', [x0, beam, AXIS - half], [x1, top, AXIS + half], STONE, { bottom: true });
  const o = 0.55;
  if (detail) abox(out, 'trim', [x0, A(125.9), AXIS - half - o], [x1 + o, A(126.4), AXIS + half + o], PALE, { bottom: true });
  abox(out, 'stone', [x0, A(126.4), AXIS - half + 0.4], [x1 - 0.4, A(128), AXIS + half - 0.4], STONE);
  if (near) {
    course(out, F, -half, half, beam + 0.62, beam + 0.74, 0.07, PALE, 'stone');
    abox(out, 'trim', [x0, A(127.7), AXIS - half + 0.25], [x1 - 0.25, A(128.05), AXIS + half - 0.25], PALE, { bottom: true });
    sign(out, 'glass', F, 'HONNEUR ET PATRIE', 0, beam + 0.95, 0.52, 0.03, SHADE, { weight: 0.2 });
  }
  if (detail > 2) for (const i of range(19)) { const u = -half + 0.27 + i * 0.6; fbox(out, 'trim', F, u - 0.13, u + 0.13, A(125.65), A(125.9), 0, 0.4, PALE, { bottom: true }); }
  // The wall behind: a door under a relief.
  const W = east(x0);
  if (!detail) return;
  pane(out, 'glass', W, [[-0.95, FLOOR + 0.1], [-0.95, A(120.3)], [0.95, A(120.3)], [0.95, FLOOR + 0.1]], 0.08, GLASS);
  if (!near) return;
  fbox(out, 'trim', W, -1.35, 1.35, A(120.3), A(120.8), 0, 0.35, PALE, { bottom: true });
  for (const s of [-1, 1]) fbox(out, 'trim', W, s * 1.15 - 0.2, s * 1.15 + 0.2, FLOOR + 0.1, A(120.3), 0, 0.18, PALE);
  fbox(out, 'trim', W, -3, 3, A(122.1), A(123.5), 0, 0.12, RELIEF, { bottom: true });
}

/** The domed rotunda at the back. */
function rotunda(out, detail) {
  const near = detail > 1, c = [-28.4, AXIS], n = [10, 16, 28, 40][detail], r = 6.35;
  lathe(out, 'stone', c, [[FOOT, r + 0.55, r + 0.55], [A(117.3), r + 0.55, r + 0.55], [A(117.3) + 0.02, r, r], [A(125.4), r, r], ...(near ? [[A(125.4) + 0.02, r + 0.5, r + 0.5], [A(126.2), r + 0.5, r + 0.5], [A(126.25), r + 0.95, r + 0.95], [A(126.7), r + 0.95, r + 0.95], [A(126.75), r + 0.45, r + 0.45], [A(127.7), r + 0.45, r + 0.45]] : [[A(126.3), r + 0.8, r + 0.8], [A(127.7), r + 0.5, r + 0.5]])], n, STONE, { capTop: false });
  // Dome: a low copper shell on a step, a flat ring at the top and a finial.
  const D = [[A(127.7), 5.95, 5.95], [A(128.1), 5.95, 5.95]];
  const m = [3, 5, 9, 9][detail];
  for (const i of range(m)) { const a = ((i + 1) / m) * 1.32; D.push([A(128.1) + 5.75 * Math.sin(a), 5.95 * Math.cos(a), 5.95 * Math.cos(a)]); }
  lathe(out, 'stone', c, [[A(127.7), r + 0.45, r + 0.45], [A(127.72), 5.9, 5.9]], n, ROOF, { capTop: false });
  lathe(out, 'copper', c, D, n, COPPER);
  if (!detail) return;
  lathe(out, 'copper', c, [[A(133.6), 1.6, 1.6], [A(134.05), 1.5, 1.5], [A(134.1), 0.3, 0.3], [A(134.7), 0.22, 0.22], [A(134.95), 0.36, 0.36], [A(135.6), 0, 0]], near ? 14 : 8, COPPER2);
  if (!near) return;
  const bay = Math.PI / 6;
  // The half round shows six bays of windows between Corinthian columns, with a figure over each column.
  for (const i of range(7)) {
    const a = Math.PI / 2 + bay * i, p = (q) => [c[0] + Math.cos(a) * q, c[1] - Math.sin(a) * q].map((v, k) => (k ? c[1] + Math.sin(a) * q : v));
    if (i > 0 && i < 6) figure(out, 'trim', p(r + 0.1), A(127.7), 1.75, STONE2, detail);
    if (detail < 3) post(out, p(r + 0.22), 0.34, A(117.32), A(125.42), 8, 2.2);
    else column(out, p(r + 0.22), 0.34, A(117.32), A(125.42), 3, { order: 'corinthian', color: PALE, slot: 'stone', cap: STONE });
    if (detail > 2) { const q = [0, 1, 2, 3, 4, 5].map((k) => 5.98 * Math.cos((k / 5) * 1.2)), y = [0, 1, 2, 3, 4, 5].map((k) => A(128.1) + 5.78 * Math.sin((k / 5) * 1.2)); for (const k of range(5)) bar(out, 'copper', [p(q[k])[0], y[k], p(q[k])[1]], [p(q[k + 1])[0], y[k + 1], p(q[k + 1])[1]], 0.26, COPPER2, 3); }
    if (i === 6) break;
    const m = a + bay / 2, dx = Math.cos(m), dz = Math.sin(m), e = r * Math.cos(Math.PI / n) + 0.06;
    const F = facade([c[0] + dx * e, c[1] + dz * e], [-dz, dx]), G = F.normal[0] * dx + F.normal[1] * dz > 0 ? F : facade([c[0] + dx * e, c[1] + dz * e], [dz, -dx]);
    window1(out, detail, G, 0, 0.62, A(118.3), A(121.3), false);
    fbox(out, 'trim', G, -0.8, 0.8, A(121.95), A(122.9), -0.1, 0.12, RELIEF, { bottom: true });
    roundel(out, detail, G, 0, A(123.85), 0.55);
  }
}
/** A tall window with its cross of bars, a small balustrade under it and, on the flat walls, a pediment. */
function window1(out, detail, F, u, half, y, Y, roofed = true) {
  flat(out, 'glass', F, u - half, u + half, y, Y, 0.07, GLASS);
  for (const [a, b, p, q] of [[u - half - 0.22, u - half, y - 0.1, Y + 0.2], [u + half, u + half + 0.22, y - 0.1, Y + 0.2], [u - half, u + half, Y, Y + 0.2]]) fbox(out, 'trim', F, a, b, p, q, -0.05, 0.2, PALE, { bottom: true });
  course(out, F, u - half - 0.35, u + half + 0.35, y - 0.3, y - 0.08, 0.32, PALE);
  course(out, F, u - half - 0.35, u + half + 0.35, Y + 0.2, Y + 0.4, 0.38, PALE);
  flat(out, 'trim', F, u - 0.06, u + 0.06, y, Y, 0.12, SASH);
  flat(out, 'trim', F, u - half, u + half, Y - 1, Y - 0.86, 0.13, SASH);
  if (roofed) gable(out, F, u, half + 0.45, Y + 0.4, 0.55, 0.36, PALE);
  if (detail > 2) {
    flat(out, 'trim', F, u - half - 0.2, u + half + 0.2, y - 1, y - 0.3, 0.04, SHADE);
    for (const i of range(5)) { const v = u - half + 0.1 + ((2 * half - 0.2) * i) / 4; fbox(out, 'trim', F, v - 0.09, v + 0.09, y - 1, y - 0.3, 0.02, 0.16, PALE); }
    course(out, F, u - half - 0.3, u + half + 0.3, y - 1.14, y - 1, 0.22, PALE);
  }
}
/** A bust in a round frame, drawn as a disc with a ring. */
function roundel(out, detail, F, u, y, r) {
  const n = detail > 2 ? 14 : 8;
  fan(out, 'trim', range(n).map((i) => F.P(u + r * Math.cos((i / n) * 2 * Math.PI), y + r * Math.sin((i / n) * 2 * Math.PI), 0.06)), SHADE);
  ring(out, F, u, y, r, 0.12, n, 0.16, PALE);
  if (detail > 2) { fan(out, 'trim', range(8).map((i) => F.P(u + 0.18 * Math.cos((i / 8) * 2 * Math.PI), y + 0.14 + 0.2 * Math.sin((i / 8) * 2 * Math.PI), 0.16)), PALE); fan(out, 'trim', [[-0.34, -0.36], [0.34, -0.36], [0.24, -0.08], [-0.24, -0.08]].map(([a, b]) => F.P(u + a, y + b, 0.16)), PALE); }
}

/** The museum behind the court and the two wings. */
function palace(out, detail) {
  const near = detail > 1, N = [-30.3, -19], S = [17.2, 28.9], X0 = -28.9, X1 = 58.3;
  abox(out, 'stone', [X0, FOOT, N[0]], [9.6, A(125.2), S[1]], STONE, { bottom: false });
  for (const [z0, z1] of [N, S]) {
    abox(out, 'stone', [X0, z0 === N[0] ? FOOT : FOOT, z0], [X1, TOP, z1], STONE);
    hip(out, 'trim', [X0 + 1, z0 + 1, X1 - 1, z1 - 1], TOP, [X0 + 4, z0 + 3.6, X1 - 4, z1 - 3.6], A(128.8), ROOF);
    if (near) for (const x of [15, 23.8, 32.6, 41.4]) abox(out, 'glass', [x, A(128.7), z0 + 4], [x + 4.6, A(129.4), z1 - 4], SKYGLASS);
  }
  // The blocks between: the cross gallery, the back wall and the sunk roofs with their skylights.
  abox(out, 'stone', [-6.4, A(125), N[1] - 0.5], [9.6, TOP, S[0] + 0.5], STONE);
  hip(out, 'trim', [-5.6, N[1], 5, S[0]], TOP, [-3, N[1] + 3, 1.6, S[0] - 3], A(128.8), ROOF);
  abox(out, 'stone', [X0, A(125), N[1] - 0.5], [X0 + 1.2, A(127.6), S[0] + 0.5], STONE);
  if (near) for (const [a, b] of [[-17.6, -7.6], [6, 15.6]]) hip(out, 'glass', [-17.6, a + (a < 0 ? 0 : 0), -7.4, b], A(125.2), [-15, (a + b) / 2, -10, (a + b) / 2], A(127.4), SKYGLASS);
  // The copper roof of the hall between portico and rotunda.
  const z0 = AXIS - 5.7, z1 = AXIS + 5.7;
  abox(out, 'stone', [X0 + 0.5, A(125), z0], [12.6, A(129), z1], STONE);
  if (near) abox(out, 'trim', [X0 + 0.5, A(128.7), z0 - 0.35], [12.95, A(129.05), z1 + 0.35], PALE, { bottom: true });
  hip(out, 'copper', [X0 + 0.5, z0 - 0.3, 12.9, z1 + 0.3], A(129.05), [X0 + 0.6, AXIS - 0.35, 7, AXIS + 0.35], A(131.8), COPPER, { topColor: COPPER2 });
  if (!detail) return;
  // The long blind sides, the back, the walls to the court.
  wall(out, detail, north(N[0]), -X1, -X0);
  wall(out, detail, south(S[1]), X0, X1);
  wall(out, detail, east(X1), AXIS - N[1], AXIS - N[0], { joints: false });
  wall(out, detail, east(X1), AXIS - S[1], AXIS - S[0], { joints: false });
  for (const [a, b] of [[N[0] - AXIS, -6.6], [6.6, S[1] - AXIS]]) wall(out, detail, west(X0), a, b);
  wingFront(out, detail, AXIS - (N[0] + N[1]) / 2, 5.65);
  wingFront(out, detail, AXIS - (S[0] + S[1]) / 2, 5.85);
  wall(out, detail, south(N[1]), 12.8, X1, { joints: false });
  wall(out, detail, north(S[0]), -X1, -12.8, { joints: false });
  if (!near) return;
  const W = west(X0);
  for (const s of [-1, 1]) for (const i of range(3)) { const u = s * (8.4 + i * 2.6); window1(out, detail, W, u, 0.55, A(118.3), A(121.2)); roundel(out, detail, W, u, A(123.85), 0.5); }
  // Corner strips and the long panels of the sides, the basement windows at their feet.
  for (const [F, a, b] of [[north(N[0]), -X1, -X0], [south(S[1]), X0, X1]]) {
    for (const u of [a + 0.7, b - 0.7]) fbox(out, 'stone', F, u - 0.7, u + 0.7, A(112), A(126.05), 0, 0.16, STONE);
    for (const i of range(5)) {
      const p = a + 3 + i * 16.9, q = p + 14;
      for (const [c, d, y, Y] of [[p, q, A(117.9), A(118.05)], [p, q, A(125.2), A(125.35)], [p, p + 0.18, A(118.05), A(125.2)], [q - 0.18, q, A(118.05), A(125.2)]]) fbox(out, 'stone', F, c, d, y, Y, 0, 0.09, PALE, { bottom: true });
      if (detail > 2) for (const k of range(3)) flat(out, 'glass', F, p + 1.6 + k * 4.4, p + 3.4 + k * 4.4, A(114.4), A(115.7), 0.05, GLASS);
    }
  }
}

/** The court: paving, the glass pyramid over the galleries below, the Thinker on its block. */
function court(out, detail) {
  const near = detail > 1;
  abox(out, 'trim', [9.6, -1, -19], [58.2, FLOOR, 17.2], PAVE);
  if (detail) for (const i of range(2)) abox(out, 'trim', [58, -2, AXIS - 14 + (i ? 1 : 0)], [58.9 + i * 0.7, FLOOR - 0.17 - 0.17 * i, AXIS + 14 - (i ? 1 : 0)], PAVE);
  if (!near) { if (detail) hip(out, 'glass', [23.6, AXIS - 3.4, 30.4, AXIS + 3.4], FLOOR + 0.5, [27, AXIS, 27, AXIS], A(118.9), SKYGLASS, { top: false }); }
  else {
    const c = [27, AXIS], Q = (r, y) => [[r, 0], [0, r], [-r, 0], [0, -r]].map(([x, z]) => [c[0] + x, y, c[1] + z]);
    const base = Q(5.9, 0).map((p) => [p[0], p[2]]);
    mass(out, 'trim', base, FLOOR, FLOOR + 0.62, GRANITE);
    const e = Q(5, FLOOR + 0.66), tip = [c[0], A(118.95), c[1]];
    e.forEach((a, i) => {
      const b = e[(i + 1) % 4], m = mix(a, b, 0.5), d = [m[0] - c[0], 1.5, m[2] - c[1]];
      face(out, 'glass', [a, b, tip], d, SKYGLASS);
      bar(out, 'trim', a, tip, 0.12, PALE);
      if (detail > 2) { bar(out, 'trim', m, tip, 0.08, PALE, 3); const h = mix(a, tip, 0.5), k = mix(b, tip, 0.5); bar(out, 'trim', h, k, 0.08, PALE, 3); bar(out, 'trim', m, h, 0.08, PALE, 3); bar(out, 'trim', m, k, 0.08, PALE, 3); }
    });
  }
  if (!detail) return;
  // The Thinker sits facing the arch.
  const [x, z] = [41.2, AXIS];
  abox(out, 'trim', [x - 1.75, FLOOR, z - 1.75], [x + 1.75, FLOOR + 0.28, z + 1.75], GRANITE);
  abox(out, 'trim', [x - 0.95, FLOOR + 0.28, z - 0.95], [x + 0.95, FLOOR + 2.7, z + 0.95], GRANITE);
  const y = FLOOR + 2.7, n = near ? (detail > 2 ? 10 : 6) : 5, m = detail > 2 ? 7 : 4;
  lathe(out, 'copper', [x - 0.1, z], [[y, 0.85, 0.8], [y + 0.4, 0.75, 0.72], [y + 0.85, 0.5, 0.55]], n, BRONZE);
  ball(out, 'copper', [x - 0.02, y + 1.25, z], [0.42, 0.62, 0.48], n, m, BRONZE);
  ball(out, 'copper', [x + 0.36, y + 1.92, z], [0.22, 0.27, 0.2], n, m, BRONZE);
  if (!near) return;
  for (const s of [-1, 1]) {
    bar(out, 'copper', [x - 0.05, y + 0.95, z + s * 0.24], [x + 0.72, y + 0.98, z + s * 0.26], 0.34, BRONZE, 6);
    bar(out, 'copper', [x + 0.68, y + 1.05, z + s * 0.26], [x + 0.55, y + 0.1, z + s * 0.24], 0.26, BRONZE, 6);
    bar(out, 'copper', [x + 0.08, y + 1.62, z + s * 0.46], [x + 0.56, y + 1.15, z + s * (s > 0 ? 0.3 : 0.1)], 0.22, BRONZE, 6);
  }
  bar(out, 'copper', [x + 0.56, y + 1.15, z - 0.1], [x + 0.5, y + 1.72, z - 0.02], 0.18, BRONZE, 6);
}

function build(out, detail) {
  palace(out, detail);
  court(out, detail);
  // Two walks of columns in front, one along each side of the court, and short ones on either side of the portico.
  const n = detail ? 8 : 3;
  const E = east(57.3), W = west(52.5);
  gallery(out, detail, E, 5.05, 18.25, n, true, { d0: 4.8 });
  gallery(out, detail, E, -17.95, -5.05, n, true, { d0: 4.8 });
  if (detail) {
    gallery(out, detail, W, 5.05, 15.2, 6, false, { d0: 0.86, ceiling: false });
    gallery(out, detail, W, -15.2, -5.05, 6, false, { d0: 0.86, ceiling: false });
  }
  gallery(out, detail, south(-15.95), 12.6, 52.5, detail > 1 ? 17 : detail ? 9 : 4, false, { d0: 3.1, rail: detail > 0 });
  gallery(out, detail, north(14.45), -52.5, -12.6, detail > 1 ? 17 : detail ? 9 : 4, false, { d0: 2.8, rail: detail > 0 });
  if (detail) {
    gallery(out, detail, east(12.8), 5.35, 15.2, 5, false, { d0: 3.3 });
    gallery(out, detail, east(12.8), -15.2, -5.35, 5, false, { d0: 3.3 });
  }
  triumph(out, detail);
  portico(out, detail);
  rotunda(out, detail);
}
const skyline = (out) => build(out, 0);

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

