/**
 * The Fairmont San Francisco on Nob Hill (Reid Brothers, 1902-1907, finished by Julia Morgan after the earthquake): a white palace of
 * granite and terracotta round a court, with a banded arcade, pavilions between giant Corinthian pilasters and a crested cornice; the porch
 * with its flags and black awning faces Mason Street. Behind it a terrace with a garden stands high over Powell Street, and in its corner
 * the slab tower of 1961.
 *
 * Frame (footprint.json): -X is the front on Mason Street (west), +Z California Street (south). Y = 0 is 87.6 m above sea level, the
 * pavement in front; the hill falls 21 m to the far corner, so the walls run down to 63 m. Heights are written as `A(metres above sea
 * level)`, read from the public lidar survey of 2023.
 */

import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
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

/** The band between two outlines of one arch, in a plane d out from the wall. */
function band(out, slot, F, inner, outer, d, color) {
  for (let i = 0; i + 1 < inner.length; i++)
    quad4(out, slot, F.P(...outer[i], d), F.P(...inner[i], d), F.P(...inner[i + 1], d), F.P(...outer[i + 1], d), color);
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
  trim: { slot: 'trim', graph: 'concrete_plain', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};
const STONE = rgb('d3cec2'),
  STONE2 = rgb('c4bfb3'),
  PALE = rgb('dcd8cd'),
  BASE = rgb('c2beb4'),
  WASH = rgb('dcdad3'),
  SHADE = rgb('9d978b'),
  CREST = rgb('c9bfa9'),
  CREAM = rgb('d8d1c0'),
  ROOF = rgb('a9a59c'),
  SKIN = rgb('b9bbb8'),
  FIN = rgb('d0d1cd'),
  GLASS = rgb('39434b'),
  TINT = rgb('5d676d'),
  SASH = rgb('30353a'),
  SHELL = rgb('dedbd0'),
  LAWN = rgb('6f7a50'),
  HEDGE = rgb('4a5c3b'),
  PAVE = rgb('b3aca0'),
  POOL = rgb('5a93a5'),
  BLACK = rgb('26272a'),
  PATINA = rgb('a3bda5'),
  GILT = rgb('b59a58');
const OVER = ['glass', 'trim', 'stone'];
const A = (y) => y - 87.6;
const FOOT = A(63);

/** The outer walls of the old hotel, from its south-west corner along California Street and round, so that every wall looks outward. */
const RING = [
  [-47.4, 41.5], [-29.6, 41.5], [-29.6, 40.1], [0.6, 40.1], [0.6, 41.5], [18.4, 41.5],
  [18.4, 21.5], [16.6, 21.5], [16.6, 17], [18.4, 17], [18.4, -16.5], [16.6, -16.5], [16.6, -25], [18.4, -25], [18.4, -41.5],
  [0.6, -41.5], [0.6, -40.1], [-29.6, -40.1], [-29.6, -41.5], [-47.4, -41.5],
  [-47.4, -24.3], [-45.5, -24.3], [-45.5, -10.5], [-47.4, -10.5], [-47.4, 10.5], [-45.5, 10.5], [-45.5, 24.3], [-47.4, 24.3],
];
/** What stands on each wall: three bays between pilasters, the colonnade of the middle, or plain rows (w a window, s a pair of slits). */
const WALLS = { 0: 'bays', 2: 'wswwwwwsw', 4: 'bays', 5: 'wwwww', 7: 'w', 9: 'wwwwwwwww', 11: 'ww', 13: 'wwww', 14: 'bays', 16: 'wswwwwwsw', 18: 'bays', 19: 'bays', 21: 'wwws', 23: 'colonnade', 25: 'swww', 27: 'bays' };
const RECT = [[-47.4, 41.5], [18.4, 41.5], [18.4, -41.5], [-47.4, -41.5]];

const edges = (ring) => ring.map((a, i) => { const b = ring[(i + 1) % ring.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return { a, b, l, d, n: [-d[1], d[0]], F: facade(a, d) }; });
/** Runs a profile of [how far out, height] round the ring with mitred corners. */
function sweep(out, slot, ring, profile, color) {
  const E = edges(ring), N = ring.length;
  const at = (i, d) => { const p = E[(i + N - 1) % N].n, q = E[i % N].n, v = ring[i % N]; return [v[0] + (p[0] + q[0]) * d, v[1] + (p[1] + q[1]) * d]; };
  for (let k = 0; k + 1 < profile.length; k++) {
    const [d, y] = profile[k], [D, Y] = profile[k + 1];
    E.forEach((e, i) => {
      const p = at(i, d), q = at(i + 1, d), r = at(i + 1, D), s = at(i, D);
      face(out, slot, [[p[0], y, p[1]], [q[0], y, q[1]], [r[0], Y, r[1]], [s[0], Y, s[1]]], [e.n[0] * (Y - y), d - D, e.n[1] * (Y - y)], color);
    });
  }
}
/** Where the windows of a wall of length l stand. */
function places(kind, l) {
  if (kind === 'bays') return range(3).map((i) => ({ u: l / 2 + (i - 1) * 5.1, half: 0.85, gable: true }));
  if (kind === 'colonnade') return range(5).map((i) => ({ u: l / 2 + (i - 2) * 3.16, half: 0.8, gable: true }));
  const w = [...kind].map((c) => (c === 's' ? 0.75 : 1)), sum = w.reduce((s, v) => s + v, 0), r = [];
  let p = 0;
  [...kind].forEach((c, i) => { const u = ((p + w[i] / 2) / sum) * l; p += w[i]; r.push({ u, half: c === 's' ? 0.3 : 0.8, slit: c === 's' }); });
  return r;
}
const ROWS = range(5).map((i) => A(100.4) + 3.15 * i);

/** A sash window: dark glass, a frame, a meeting rail and a sill, on a wall that stands `base` in front of the wall line. */
function sashes(out, detail, F, u, half, y, Y, base = 0) {
  flat(out, 'glass', F, u - half, u + half, y, Y, base + 0.05, GLASS);
  if (detail < 2) return;
  if (detail === 2) return flat(out, 'trim', F, u - half - 0.2, u + half + 0.2, y - 0.3, y, base + 0.06, PALE);
  for (const [a, b, p, q] of [[u - half - 0.24, u - half, y, Y + 0.24], [u + half, u + half + 0.24, y, Y + 0.24], [u - half, u + half, Y, Y + 0.24]]) fbox(out, 'trim', F, a, b, p, q, 0, base + 0.14, PALE, { bottom: true });
  course(out, F, u - half - 0.35, u + half + 0.35, y - 0.24, y, base + 0.26, PALE);
  flat(out, 'glass', F, u - half, u + half, (y + Y) / 2 - 0.05, (y + Y) / 2 + 0.05, base + 0.08, SASH);
}

function walls(out, detail) {
  const near = detail > 1, ring = detail ? RING : RECT;
  const fine = detail > 2;
  sweep(out, 'stone', ring, [[0.3, FOOT], [0.3, A(88.1)]], WASH);
  sweep(out, 'stone', ring, fine ? [[0.3, A(88.1)], [0.45, A(88.15)], [0.45, A(88.5)], [0, A(88.55)], [0, A(95.2)]] : [[0.3, A(88.1)], [0, A(88.4)], [0, A(95.2)]].slice(detail ? 0 : 1), BASE);
  sweep(out, 'stone', ring, fine ? [[0, A(95.2)], [0.42, A(95.45)], [0.42, A(95.75)], [0.05, A(95.85)], [0.05, A(99.2)]] : detail ? [[0, A(95.2)], [0.42, A(95.6)], [0, A(95.9)], [0, A(99.2)]] : [[0, A(95.2)], [0, A(99.2)]], STONE);
  sweep(out, 'stone', ring, fine ? [[0.05, A(99.2)], [0.36, A(99.35)], [0.36, A(99.6)], [0, A(99.65)], [0, A(115.9)]] : near ? [[0, A(99.2)], [0.36, A(99.45)], [0, A(99.65)], [0, A(115.9)]] : [[0, A(99.2)], [0, A(detail ? 115.9 : 116.4)]], STONE);
  sweep(out, 'trim', ring, fine ? [[0, A(115.9)], [0.2, A(115.95)], [0.24, A(116.4)], [0.1, A(116.45)], [0.1, A(117.1)], [0.35, A(117.4)], [0.4, A(117.75)]] : near ? [[0, A(115.9)], [0.2, A(116.2)], [0.4, A(117.75)]] : [[0, A(detail ? 115.9 : 116.4)], [0.4, A(117.75)]], CREAM);
  sweep(out, 'trim', ring, near ? [[0.4, A(117.75)], [1.15, A(117.8)], [1.2, A(118.45)]] : [[0.4, A(117.75)], [1.2, A(118.2)], [1.2, A(118.45)]].slice(0, 3), CREAM);
  sweep(out, 'trim', ring, [[1.2, A(118.45)], [1.05, A(119)], [-2.2, A(119)], [-2.2, A(116.9)]], CREST);
  if (!detail) {
    // From far off each bay is one dim stripe.
    for (const [F, n, l] of [[facade([-47.4, 41.5], [1, 0]), 9, 65.8], [facade([18.4, -41.5], [-1, 0]), 9, 65.8], [facade([-47.4, -41.5], [0, 1]), 11, 83], [facade([18.4, 41.5], [0, -1]), 10, 83]])
      for (const i of range(n)) { const u = ((i + 0.5) * l) / n; flat(out, 'glass', F, u - 1.1, u + 1.1, A(100.6), A(115), 0.1, mix(GLASS, STONE, 0.5)); }
    return;
  }
  // Banded masonry of the ground floor.
  if (detail > 2) for (const i of range(8)) sweep(out, 'stone', ring, [[0, A(88.72) + i * 0.8], [0.16, A(88.76) + i * 0.8], [0.16, A(89.26) + i * 0.8], [0, A(89.3) + i * 0.8]], BASE);
  if (detail > 2) for (const i of range(4)) sweep(out, 'stone', ring, [[0.05, A(96.55) + i * 0.75], [0.1, A(96.56) + i * 0.75], [0.1, A(96.62) + i * 0.75], [0.05, A(96.63) + i * 0.75]], SHADE);
  edges(RING).forEach(({ F, l }, i) => {
    const kind = WALLS[i];
    if (!kind) return;
    for (const w of places(kind, l)) {
      if (!near) {
        // At this distance a bay is a low window, a small one, and one dim stripe for the five floors.
        const h = w.slit ? 0.9 : 0.95;
        flat(out, 'glass', F, w.u - h, w.u + h, A(100.4), A(115.1), 0.05, mix(GLASS, STONE, w.slit ? 0.55 : 0.32));
        flat(out, 'glass', F, w.u - h, w.u + h, A(96.4), A(98.6), 0.05, GLASS);
        if (!w.slit) flat(out, 'glass', F, w.u - 0.95, w.u + 0.95, A(88.7), A(93.5), 0.05, GLASS);
        continue;
      }
      const us = w.slit ? [w.u - 0.65, w.u + 0.65] : [w.u];
      for (const u of us) { sashes(out, detail, F, u, w.half, A(96.4), A(98.6), detail > 2 ? 0.1 : 0); for (const [k, y] of ROWS.entries()) { sashes(out, detail, F, u, w.half, y, y + 2.05); if (w.gable && k === 0) { course(out, F, u - 1.3, u + 1.3, y + 2.3, y + 2.5, 0.5, PALE); gable(out, F, u, 1.3, y + 2.5, 0.62, 0.45, PALE); if (detail > 2) for (const e of [-1, 1]) fbox(out, 'trim', F, u + e * 1.12 - 0.13, u + e * 1.12 + 0.13, y - 0.1, y + 2.3, 0, 0.34, PALE); } } }
      if (w.slit) continue;
      // The tall arched window of the ground floor under its wedge stones.
      const o = arch({ u: w.u, half: 1, low: A(88.7), spring: A(92.7), round: true }, [2, 3, 4, 8][detail]), D = detail > 2 ? 0.2 : 0.05;
      pane(out, 'glass', F, o, D, GLASS);
      for (const v of [-0.34, 0.34]) flat(out, 'glass', F, w.u + v - 0.05, w.u + v + 0.05, A(88.7), A(93.5), D + 0.05, SASH);
      flat(out, 'glass', F, w.u - 1, w.u + 1, A(92.4), A(92.7), D + 0.07, SASH);
      const n = detail > 2 ? 7 : 1;
      for (const k of range(n)) { const t = Math.PI * ((k + 0.5) / n), h = (Math.PI / n) * 0.42, mid = k === (n - 1) / 2, R = 2 + (mid ? 0.45 : 0), y = A(92.7), q = (a, r) => F.P(w.u + r * Math.cos(a), y + r * Math.sin(a), mid ? 0.42 : 0.3); face(out, 'stone', [q(t - h, 1), q(t + h, 1), q(t + h, R), q(t - h, R)], normalOf(F), STONE); }
    }
    // Giant pilasters or columns under the cornice.
    const y0 = A(99.65), y1 = A(115.9);
    if (kind === 'bays') for (const u of [1.05, l / 2 - 2.55, l / 2 + 2.55, l - 1.05]) {
      const h = u < 2 || u > l - 2 ? 1.05 : 0.6;
      fbox(out, 'stone', F, u - h, u + h, y0, near ? y1 - 1.5 : y1 - 0.95, 0, 0.32, PALE);
      if (near) fbox(out, 'trim', F, u - h - 0.12, u + h + 0.12, y1 - 1.5, y1 - 0.95, 0, 0.42, CREAM, { bottom: true });
      fbox(out, 'trim', F, u - h - 0.28, u + h + 0.28, y1 - 0.95, y1, 0, 0.6, CREAM, { bottom: true });
      if (near) fbox(out, 'stone', F, u - h - 0.14, u + h + 0.14, y0, y0 + 0.7, 0, 0.45, PALE);
    }
    if (kind === 'colonnade') for (const u of [0.75, 2.1, ...range(4).map((k) => l / 2 + (k - 1.5) * 3.16), l - 2.1, l - 0.75]) { const p = F.P(u, 0, 0.42); column(out, [p[0], p[2]], 0.52, y0, y1, detail > 2 ? 3 : 1, { order: 'corinthian', color: PALE, slot: 'stone', cap: CREAM }); }
    if (detail > 2) {
      // Brackets under the cornice and the crest of palmettes on it.
      const n = Math.max(1, Math.round((l + 1) / 1.15));
      for (const k of range(n)) { const u = ((k + 0.5) * l) / n; fbox(out, 'trim', F, u - 0.17, u + 0.17, A(117.35), A(117.78), 0.4, 1.05, PALE, { bottom: true }); }
    }
    if (near) {
      const n = Math.max(1, Math.round((l + 1.6) / (detail > 2 ? 1.75 : 3.5))), w = detail > 2 ? 0.42 : 0.6;
      for (const k of range(n + 1)) { const u = -0.8 + ((l + 1.6) * k) / n; for (const s of [1, -1]) face(out, 'trim', [F.P(u - w, A(118.95), 0.85 + 0.1 * s), F.P(u + w, A(118.95), 0.85 + 0.1 * s), F.P(u + 0.12, A(119.75), 0.85 + 0.02 * s), F.P(u - 0.12, A(119.75), 0.85 + 0.02 * s)], normalOf(F).map((v) => v * s), CREST); }
    }
  });
  // Small openings in the plinth where the streets fall away.
  if (near) for (const F of [facade([-47.4, 41.8], [1, 0]), facade([18.4, -41.8], [-1, 0])]) {
    const s = F.P(1, 0, 0)[0] > F.P(0, 0, 0)[0] ? (x) => x + 47.4 : (x) => 18.4 - x;
    for (const [x, y, Y] of [[-24, 85.6, 87.2], [-19, 85.6, 87.2], [-14, 85.4, 87.2], [-9, 85, 87.2], [-4, 84.6, 87], [3, 84.2, 87], [8.5, 84, 87], [14, 84, 87], [3, 80.6, 82.8], [8.5, 80.4, 82.8], [14, 80.2, 82.8]]) sashes(out, detail, F, s(x), 0.95, A(y), A(Y));
  }
}
const normalOf = (F) => { const a = F.P(0, 0, 0), b = F.P(0, 0, 1); return [b[0] - a[0], 0, b[2] - a[2]]; };

/** A plain block with rows of windows on the sides given as F-facing letters. */
function block(out, detail, x0, x1, z0, z1, y0, y1, color = CREAM, roof = ROOF, sills = []) {
  abox(out, 'trim', [x0, y0, z0], [x1, y1 - 0.02, z1], color);
  face(out, 'trim', [[x0 + 0.25, y1, z0 + 0.25], [x1 - 0.25, y1, z0 + 0.25], [x1 - 0.25, y1, z1 - 0.25], [x0 + 0.25, y1, z1 - 0.25]], UP, roof);
  if (detail < 2) return;
  for (const [F, l] of [[facade([x0, z1], [1, 0]), x1 - x0], [facade([x1, z1], [0, -1]), z1 - z0], [facade([x1, z0], [-1, 0]), x1 - x0], [facade([x0, z0], [0, 1]), z1 - z0]])
    for (const y of sills) { const n = Math.max(1, Math.round(l / 3.6)); for (const i of range(n)) flat(out, 'glass', F, ((i + 0.5) * l) / n - 0.6, ((i + 0.5) * l) / n + 0.6, y, y + 1.6, 0.05, GLASS); }
}

/** Roofs, the court with its three shells, and what stands on the roof. */
function roofs(out, detail) {
  const y = A(116.9), C = [-25.5, -2.5, -20.3, 19.8];
  for (const [x0, z0, x1, z1] of [[-45.4, -39.6, C[0], 39.6], [C[1], -39.6, 16.4, 39.6], [C[0], -39.6, C[1], C[2]], [C[0], C[3], C[1], 39.6]]) face(out, 'trim', [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], UP, ROOF);
  // The court.
  for (const [F, l] of [[facade([C[0], C[2]], [1, 0]), C[1] - C[0]], [facade([C[1], C[3]], [-1, 0]), C[1] - C[0]], [facade([C[0], C[3]], [0, -1]), C[3] - C[2]], [facade([C[1], C[2]], [0, 1]), C[3] - C[2]]]) {
    flat(out, 'trim', F, 0, l, A(96.6), y, 0, CREAM);
    if (detail > 2) for (const r of ROWS) { const n = Math.round(l / 3.4); for (const i of range(n)) flat(out, 'glass', F, ((i + 0.5) * l) / n - 0.6, ((i + 0.5) * l) / n + 0.6, r, r + 1.9, 0.05, GLASS); }
  }
  abox(out, 'trim', [C[0], A(96), C[2]], [C[1], A(96.7), C[3]], SHELL);
  for (const z of [-11.4, 0.2, 11.6]) lathe(out, 'trim', [-12, z], [[A(96.7), 5.8, 5.8], [A(97.2), 5.7, 5.7], [A(98.4), 4, 4], [A(99), 1.6, 1.6], [A(99.1), 0, 0]].slice(detail ? 0 : 1), [8, 12, 16, 24][detail], WASH);
  // Penthouses and machine rooms.
  block(out, detail, -44, -13, 24.4, 39.2, A(116), A(120.4), CREAM, ROOF, [A(117.9)]);
  block(out, detail, -12.5, -1, 22.4, 38.4, A(116), A(125.5), CREAM, ROOF, [A(118.3), A(122)]);
  block(out, detail, -1, 8, 28.6, 39, A(116), A(129.8), CREAM, ROOF, [A(118.3), A(122), A(125.9)]);
  block(out, detail, 8, 16.2, 24.6, 38.4, A(116), A(126.2), CREAM, ROOF, [A(118.3), A(122)]);
  block(out, detail, -1, 16.2, -6.6, 15.4, A(116), A(125.4), CREAM, ROOF, [A(118.3), A(122)]);
  block(out, detail, -14, -6, -38, -25.4, A(116), A(122.1), SHELL);
  if (!detail) return;
  block(out, detail, -28, -15.2, -31.8, -24.6, A(116), A(119.2), CREAM);
  block(out, detail, -0.6, 6.6, -21.8, -8, A(116), A(121.6), CREAM);
  lathe(out, 'trim', [5.8, 20], [[A(116), 4.8, 4.8], [A(126.4), 4.8, 4.8], [A(126.6), 5.1, 5.1], [A(127.6), 4.2, 4.2], [A(128.6), 2.2, 2.2], [A(129), 0, 0]], detail > 1 ? 20 : 10, PATINA);
  if (detail > 1) for (const [x, z, h] of [[-46.2, 0, 8.5], [-46.2, 7.4, 6.5]]) { rod(out, [x + 2.2, A(119), z], [x + 2.2, A(119) + h, z]); for (const s of [1, -1]) face(out, 'trim', [[x + 2.3, A(119) + h - 1.4, z], [x + 4.5, A(119) + h - 1.5, z + 0.4], [x + 4.5, A(119) + h - 0.3, z + 0.4], [x + 2.3, A(119) + h - 0.1, z]], [0, 0, s], PALE); }
}
const rod = (out, a, b, w = 0.16, color = PALE) => bar(out, 'trim', a, b, w, color, 4);

/** The porch on Mason Street: banded corner piers, Ionic columns round an arched door, a balustrade with flags, and the black awning. */
function porch(out, detail) {
  const near = detail > 1, X = -57, Z = [-10.6, 10.8], F = facade([X, Z[0]], [0, 1]), L = Z[1] - Z[0], top = A(98.6);
  abox(out, 'stone', [X + 0.35, FOOT, Z[0] + 0.3], [-45, A(96.5), Z[1] - 0.3], BASE);
  abox(out, 'trim', [X, A(96.5), Z[0]], [-46, A(97.9), Z[1]], STONE2, { bottom: true });
  abox(out, 'trim', [X - 0.6, A(97.9), Z[0] - 0.6], [-46, top, Z[1] + 0.6], STONE2, { bottom: true });
  const G = facade([-47.4, Z[0]], [-1, 0]), H = facade([X, Z[1]], [1, 0]); // the two ends
  for (const [Q, l] of [[F, L], [G, 9.6], [H, 9.6]]) {
    balustrade(out, Q, 0, l, top, A(100), 0.1, detail, { pier: 4.2, color: STONE2, slot: 'trim', thick: 0.4, step: 0.6 });
    if (!detail) continue;
    // Piers of thick bands at the corners.
    const at = Q === F ? [[-0.2, 3], [l - 3, l + 0.2]] : Q === G ? [[l - 2.6, l + 0.2]] : [[-0.2, 2.6]];
    for (const [a, b] of at) { fbox(out, 'stone', Q, a, b, FOOT, A(89), -1, 0.2, BASE); if (detail < 3) fbox(out, 'stone', Q, a, b, A(89), A(96.5), -1, 0.1, BASE); else for (const i of range(9)) fbox(out, 'stone', Q, a, b, A(89.05) + i * 0.82, A(89.05) + i * 0.82 + 0.68, -0.6, 0.18, BASE, { bottom: true }); }
    const m = Q === F ? l / 2 : Q === G ? 4 : 5.6, o = arch({ u: m, half: 1.75, low: A(88.1), spring: A(93), round: true }, [2, 3, 5, 10][detail]);
    pane(out, 'glass', Q, o, -0.24, GLASS);
    if (!near) continue;
    band(out, 'trim', Q, o, arch({ u: m, half: 2.25, low: A(88.1), spring: A(93), round: true }, [2, 3, 5, 10][detail]), -0.1, PALE);
    for (const v of [-0.6, 0.6]) flat(out, 'glass', Q, m + v - 0.07, m + v + 0.07, A(88.1), A(94.4), -0.18, SASH);
    flat(out, 'glass', Q, m - 1.75, m + 1.75, A(92.5), A(92.8), -0.16, SASH);
  }
  if (!near) return;
  for (const s of [-1, 1]) {
    for (const v of [2.9, 3.95, 6.9]) { const p = F.P(L / 2 + s * v, 0, 0.05); column(out, [p[0], p[2]], 0.42, A(88.2), A(96.5), detail, { color: PALE, slot: 'stone', along: [0, 1] }); }
    const u = L / 2 + s * 5.45;
    flat(out, 'glass', F, u - 0.85, u + 0.85, A(88.4), A(92.6), -0.2, GLASS);
    // The cartouche over the side doors.
    for (const [r, d, c] of [[0.95, -0.12, PALE], [0.5, 0.02, STONE2]]) fan(out, 'trim', range(10).map((i) => F.P(u + r * Math.cos((i / 10) * 2 * Math.PI), A(94.6) + r * 1.15 * Math.sin((i / 10) * 2 * Math.PI), d)), c);
  }
  if (detail > 2) for (const [Q, l] of [[F, L], [G, 9.6], [H, 9.6]]) for (const i of range(Math.round(l / 0.9))) { const u = ((i + 0.5) * l) / Math.round(l / 0.9); fbox(out, 'trim', Q, u - 0.16, u + 0.16, A(97.55), A(97.9), 0, 0.45, PALE, { bottom: true }); }
  // Flags on slanting poles along the balustrade.
  const HUES = ['a4343a', '2f4a86', 'e6e3da', '3f7a4f', 'd9b23c'].map(rgb);
  for (const [Q, a, b, n] of [[F, 1, L - 1, 15], [H, 1.2, 7.5, 5]]) for (const i of range(n)) {
    const u = a + ((b - a) * i) / (n - 1), p = Q.P(u, A(99.6), 0), q = Q.P(u, A(102), 1.7), m = mix(p, q, 0.42), c = [HUES[(i * 2) % 5], HUES[(i * 3 + 1) % 5]];
    if (detail > 2) rod(out, p, q, 0.1);
    const w = (t) => { const v = mix(m, q, t); return [v, [v[0], v[1] - 1.05, v[2]].map((k, j) => k + (j === 1 ? 0 : (Q.P(u + 0.45, 0, 0)[j] - Q.P(u, 0, 0)[j])))]; };
    for (const [t0, t1, k] of [[0, 0.5, 0], [0.5, 1, 1]]) { const [e, f] = w(t0), [g, h] = w(t1), d = [Q.P(1, 0, 0)[0] - Q.P(0, 0, 0)[0], 0.2, Q.P(1, 0, 0)[2] - Q.P(0, 0, 0)[2]]; face(out, 'trim', [e, g, h, f], d, c[k]); face(out, 'trim', [e, g, h, f], d.map((v) => -v), c[k]); }
  }
  // The awning over the drive: a flat black roof that rises in a bow in the middle, on two posts.
  const n = detail > 2 ? 10 : 6, x0 = -63.2, x1 = X, za = -3.4, zb = 3.6, lift = (t) => A(91.5) + 0.75 * Math.exp(-(((t - 0.5) * 4.4) ** 2)), P = range(n + 1).map((i) => [za + ((zb - za) * i) / n, lift(i / n)]);
  for (const i of range(n)) {
    const [z, y] = P[i], [w, Y] = P[i + 1];
    face(out, 'trim', [[x0, y, z], [x1, y, z], [x1, Y, w], [x0, Y, w]], UP, BLACK);
    face(out, 'trim', [[x0, y - 0.95, z], [x1, y - 0.95, z], [x1, Y - 0.95, w], [x0, Y - 0.95, w]], DOWN, STONE2);
    face(out, 'trim', [[x0, y - 0.95, z], [x0, Y - 0.95, w], [x0, Y, w], [x0, y, z]], [-1, 0, 0], BLACK);
    face(out, 'trim', [[x0 - 0.03, y - 0.95, z], [x0 - 0.03, Y - 0.95, w], [x0 - 0.03, Y - 0.82, w], [x0 - 0.03, y - 0.82, z]], [-1, 0, 0], PALE);
  }
  for (const [z, s, y] of [[za, -1, P[0][1]], [zb, 1, P[n][1]]]) { face(out, 'trim', [[x0, y - 0.95, z], [x1, y - 0.95, z], [x1, y, z], [x0, y, z]], [0, 0, s], BLACK); face(out, 'trim', [[x0, y - 0.95, z + 0.03 * s], [x1, y - 0.95, z + 0.03 * s], [x1, y - 0.82, z + 0.03 * s], [x0, y - 0.82, z + 0.03 * s]], [0, 0, s], PALE); lathe(out, 'trim', [x0 + 0.25, z], [[A(87.4), 0.11, 0.11], [A(90.7), 0.1, 0.1]], 8, GILT); }
  sign(out, 'trim', facade([x0 - 0.05, 0.1], [0, 1]), 'FAIRMONT', 0, A(91.35), 0.42, 0.03, GILT, { weight: 0.2 });
}

/** Lawns, hedges and cypresses between the hotel and Mason Street. */
function garden(out, detail) {
  for (const s of [-1, 1]) {
    const z = [13.5 * s, 43 * s].sort((a, b) => a - b);
    abox(out, 'trim', [-63.8, FOOT + 14, z[0]], [-47, A(88.15), z[1]], PAVE);
    abox(out, 'trim', [-63.3, A(88), z[0] + 0.5], [-47.5, A(88.3), z[1] - 0.5], LAWN);
    if (detail) { abox(out, 'trim', [-63.2, A(88.2), z[0] + 0.6], [-62.2, A(89.2), z[1] - 0.6], HEDGE); const e = s > 0 ? [z[1] - 1.6, z[1] - 0.6] : [z[0] + 0.6, z[0] + 1.6]; abox(out, 'trim', [-62.2, A(88.2), e[0]], [-49, A(89.2), e[1]], HEDGE); }
    if (detail) for (const [x, q, h] of [[-53, 15.6, 9.5], [-52, 24, 6.5]]) lathe(out, 'trim', [x, q * s], [[A(88.2), 1.1, 1.1], [A(88.2) + h * 0.25, 1.75, 1.75], [A(88.2) + h * 0.6, 1.6, 1.6], [A(88.2) + h * 0.88, 0.9, 0.9], [A(88.2) + h, 0, 0]], detail > 1 ? 10 : 6, HEDGE);
  }
  abox(out, 'trim', [-63.8, FOOT + 14, -13.5], [-47, A(87.95), 13.5], PAVE);
}

/** The terrace over Powell Street with its garden, low halls and corner pavilion. */
function terrace(out, detail) {
  const near = detail > 1, x0 = 18, x1 = 64, z0 = -42.4, z1 = 42.2, y = A(88.4);
  abox(out, 'stone', [x0, FOOT, z0], [x1, y, z1], WASH);
  const S = [[facade([x0, z1], [1, 0]), x1 - x0], [facade([x1, z1], [0, -1]), z1 - z0], [facade([x1, z0], [-1, 0]), x1 - x0]];
  for (const [F, l] of S) {
    if (F !== S[2][0]) fbox(out, 'trim', F, 0, l - (F === S[1][0] ? 23 : 0), y, y + 0.95, -0.35, 0.1, PALE);
    if (!detail) continue;
    course(out, F, 0, l, y - 0.7, y - 0.2, 0.3, PALE, 'stone');
    if (!near) continue;
    const n = Math.round(l / 6);
    for (const i of range(n + 1)) { const u = Math.min(l - 0.45, Math.max(0.45, (i * l) / n)); fbox(out, 'stone', F, u - 0.45, u + 0.45, FOOT, y - 0.7, 0, 0.22, STONE); }
  }
  abox(out, 'trim', [40, y - 0.1, -16.5], [62.6, y + 0.16, 19], LAWN);
  abox(out, 'trim', [20, y - 0.1, -14], [38.4, y + 0.35, 14], ROOF);
  if (detail) {
    for (const [a, b] of [[[50.6, -16.4], [53.4, 19]], [[40.1, 0.9], [62.5, 3.7]]]) abox(out, 'trim', [a[0], y, a[1]], [b[0], y + 0.22, b[1]], PAVE);
    lathe(out, 'trim', [52, 2.3], [[y, 3.1, 3.1], [y + 0.6, 3.1, 3.1], [y + 0.62, 2.7, 2.7]], near ? 20 : 10, PALE);
    lathe(out, 'glass', [52, 2.3], [[y + 0.5, 2.7, 2.7], [y + 0.66, 2.7, 2.7]], near ? 20 : 10, POOL);
    for (const [a, b] of [[[61.6, -16], [62.5, 18.6]], [[40.2, -16], [41, 18.6]], [[41, -16.4], [50, -15.6]], [[54, -16.4], [61.6, -15.6]]]) abox(out, 'trim', [a[0], y, a[1]], [b[0], y + 1, b[1]], HEDGE);
    for (const [x, z, r, h] of [[47, -7, 2.6, 8], [57.5, 8.5, 3, 9.5], [58, -10, 2.2, 6], [46, 12, 2.1, 5.5]]) { lathe(out, 'trim', [x, z], [[y, 0.25, 0.25], [y + h * 0.5, 0.2, 0.2]], 6, SHADE); ball(out, 'trim', [x, y + h * 0.68, z], [r, h * 0.34, r], near ? 9 : 6, near ? 6 : 4, HEDGE); }
  }
  // The arcade along California Street and the hipped hall at the corner.
  block(out, detail, 19.6, 47.2, 25, 32.4, y, A(91.3), WASH, ROOF);
  if (near) for (const i of range(9)) flat(out, 'glass', facade([19.6, 32.4], [1, 0]), 0.6 + i * 3, 2.9 + i * 3, y + 0.3, A(90.8), 0.05, GLASS);
  abox(out, 'trim', [47.6, y, 23.8], [63.4, A(92.6), 41.8], WASH);
  hip(out, 'trim', [46.9, 23.1, 64, 42.4], A(92.6), [55, 32, 56, 33.4], A(94.6), SHELL);
  if (near) for (const [F, l] of [[facade([47.6, 41.8], [1, 0]), 15.8], [facade([63.4, 41.8], [0, -1]), 18], [facade([63.4, 23.8], [-1, 0]), 15.8]]) for (const i of range(5)) flat(out, 'glass', F, (l * i) / 5 + 0.3, (l * (i + 1)) / 5 - 0.3, y + 1.1, A(92.2), 0.05, GLASS);
}

/** The tower of 1961: a blank slab in the west, ribs and windows on the long sides, a glass lift climbing its end over Powell Street. */
function tower(out, detail) {
  const near = detail > 1, x0 = 25.6, xm = 39, x1 = 63, z0 = -42, z1 = -20.2, top = A(162.4), high = A(168.4);
  abox(out, 'trim', [xm, FOOT, z0], [x1, top, z1], SKIN);
  abox(out, 'trim', [x0, FOOT, z0 - 0.35], [xm, high, z1 + 0.35], SKIN);
  abox(out, 'trim', [x0 + 3, high, z0 + 4], [xm - 1.4, A(170.9), z1 - 5], FIN);
  abox(out, 'trim', [18.2, FOOT, -41.4], [x0, A(96.7), -23], WASH);
  if (detail) { abox(out, 'trim', [xm, top, z0 - 0.3], [x1 + 0.3, top + 0.8, z0 + 0.2], FIN); abox(out, 'trim', [xm, top, z1 - 0.2], [x1 + 0.3, top + 0.8, z1 + 0.3], FIN); abox(out, 'trim', [x1 - 0.2, top, z0], [x1 + 0.3, top + 0.8, z1], FIN); }
  // The lift.
  abox(out, 'glass', [x1, A(75), -35.4], [x1 + 0.9, A(169.4), -28.6], TINT);
  abox(out, 'trim', [x1 - 4.5, top, -36], [x1 + 1, A(170.4), -28], FIN);
  if (near) for (const z of [-35.4, -32, -28.6]) abox(out, 'trim', [x1 + 0.7, A(75), z - 0.2], [x1 + 1.1, A(169.4), z + 0.2], FIN);
  const y0 = A(90), n = 22, h = (A(161.8) - y0) / n, w = (x1 - xm) / 8;
  for (const F of [facade([xm, z1], [1, 0]), facade([x1, z0], [-1, 0])]) {
    if (detail < 2) { for (const i of range(detail ? 8 : 4)) { const q = (x1 - xm) / (detail ? 8 : 4); flat(out, 'glass', F, i * q + q * 0.16, i * q + q * 0.84, y0, A(161.6), 0.08, mix(GLASS, SKIN, 0.45)); } continue; }
    for (const i of range(9)) { const u = Math.min(x1 - xm - 0.22, Math.max(0.22, i * w)); fbox(out, 'trim', F, u - 0.2, u + 0.2, y0 - 1, A(162.4), 0, 0.5, FIN); }
    for (const i of range(8)) for (const k of range(n)) flat(out, 'glass', F, i * w + 0.45, (i + 1) * w - 0.45, y0 + k * h + 0.95, y0 + k * h + 2.75, 0.06, GLASS);
  }
  // On the blank west wall a balcony and one line of small windows; more on the end over Powell Street.
  const W = facade([x0, z0 - 0.35], [0, 1]);
  if (near) { for (const k of range(20)) flat(out, 'glass', W, 16.6, 18.2, y0 + 8 + k * h + 0.9, y0 + 8 + k * h + 2.1, 0.05, GLASS); flat(out, 'glass', W, 14.2, 18.4, A(159), A(161), 0.05, GLASS); fbox(out, 'trim', W, 13.8, 18.8, A(157.9), A(158.9), 0, 1.3, FIN, { bottom: true }); }
}

function build(out, detail) {
  walls(out, detail);
  roofs(out, detail);
  porch(out, detail);
  garden(out, detail);
  terrace(out, detail);
  tower(out, detail);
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

