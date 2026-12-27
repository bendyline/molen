/**
 * Green Gables Heritage Place, Cavendish, Prince Edward Island: the farm that L. M. Montgomery's novel is set on.
 *
 * The model draws the whole yard on its slope: the white farmhouse with its green gables (main block with a gable to
 * the east and the west, kitchen wing with dormers to the north, porch, ramp, picket fences and beds), the shingled
 * barn with its two wings and cupolas, the granary beside it, three small sheds, and the visitors' centre of 2019
 * round its courtyard.
 *
 * Frame: +X east, +Z south; Y = 0 is 13.9 m above the sea, the ground at the farmhouse. The ground is the survey's
 * (`SURVEY`, a node every ten metres). Plans, ridges and eaves come from Canada's one-metre surface model (HRDEM),
 * everything else on the farmhouse and barn from photographs. Each building is drawn in its own turned frame
 * (`placed`), its X axis along the local east.
 */
export const surfaces = {
  boards: { slot: 'wall', graph: 'wood_painted_lap', roughness: 0.88 },
  shingle: { slot: 'door', graph: 'shingle_cedar', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stucco', roughness: 0.9 },
  turf: { slot: 'trim', graph: 'stucco', roughness: 0.95 },
  roof: { slot: 'roof', graph: 'shingle_asphalt', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};

const WHITE = rgb('e9e8e2'),
  GREEN = rgb('2f5a45'),
  ROOF = rgb('4b7360'),
  PALE = WHITE,
  SHADE = rgb('8f8d86'),
  BRICK = rgb('9a6250');
const CEDAR = rgb('9a968d'),
  SHAKE = rgb('bdb9b0'),
  RED = rgb('97403a'),
  STEEL = rgb('8d9294'),
  FLAT = rgb('d2d1cb'),
  TIMBER = rgb('a98d6c'),
  LATTICE = rgb('8b8275');
const GLASS = rgb('4a555a'),
  SASH = rgb('e4e2da'),
  DARK = rgb('3a3734'),
  GILT = rgb('c5a24a');
const TURF = rgb('728f56'),
  GRAVEL = rgb('c0a08a'),
  BED = rgb('7b6a52'),
  LEAF = rgb('58753f'),
  BLOOM = rgb('b4606a');
const OVER = ['turf', 'roof', 'shingle', 'boards', 'trim', 'glass'];
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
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

/** The outline of an opening from its left foot over the head to its right foot, as [u, y]; `rise` is the height of a segmental head, half a width makes it round. */
function hole(u, half, low, top, rise, n) {
  if (rise < 0.02 || n < 2) return [[u - half, low], [u - half, top], [u + half, top], [u + half, low]];
  const r = (half * half + rise * rise) / (2 * rise),
    a = Math.asin(Math.min(1, half / r));
  const over = Array.from({ length: n + 1 }, (_, i) => {
    const t = -a + (2 * a * i) / n;
    return [u + r * Math.sin(t), top - r + r * Math.cos(t)];
  });
  return [[u - half, low], ...over, [u + half, low]];
}

/**
 * A window or door in a wall: a dark pane from afar; nearby a frame round it, a sill and glazing bars.
 * `row` gives what the windows of one storey share.
 */
function win(out, F, u, { low, top, half, rise = 0, frame = 0.24, proud = 0.16, sill = true, bars = [1, 2], glass = GLASS, trim = PALE, sash = SASH, cap = 0, key = false }, detail, d = 0) {
  if (detail < 2) return flat(out, 'glass', F, u - half, u + half, low, top - rise * 0.35, d + 0.1, glass);
  const n = rise ? (detail === 3 ? (rise > half * 0.8 ? 8 : 4) : rise > half * 0.8 ? 4 : 0) : 0;
  const o = hole(u, half, low, top, rise, n);
  pane(out, 'glass', F, o, d + 0.04, glass);
  if (frame) {
    const w = hole(u, half + frame, low, top + frame, rise, n);
    band(out, 'trim', F, o, w, d + proud, trim);
    if (detail === 3) {
      reveal(out, 'trim', F, o, o, d + proud, d + 0.04, trim);
      reveal(out, 'trim', F, w, w, d, d + proud, trim);
    }
  }
  if (sill && detail === 3) course(out, F, u - half - frame - 0.08, u + half + frame + 0.08, low - 0.22, low, d + proud + 0.1, trim);
  else if (sill) flat(out, 'trim', F, u - half - frame - 0.08, u + half + frame + 0.08, low - 0.22, low, d + proud, trim);
  const t = detail === 3 ? 0.08 : 0.12,
    crown = top - rise;
  for (let i = 1; i <= bars[0]; i++) {
    const m = u - half + (2 * half * i) / (bars[0] + 1);
    flat(out, 'trim', F, m - t / 2, m + t / 2, low, crown + rise * (1 - ((m - u) / half) ** 2) * 0.96, d + 0.09, sash);
  }
  const rows = detail === 3 ? bars[1] : 0;
  for (let i = 1; i <= rows; i++) {
    const y = low + ((crown - low) * i) / (rows + (rise > 0.3 ? 0 : 1));
    flat(out, 'trim', F, u - half, u + half, y - t / 2, y + t / 2, d + 0.11, sash);
  }
  if (key && detail === 3) fbox(out, 'trim', F, u - 0.17, u + 0.17, top - 0.04, top + frame + 0.24, d, d + proud + 0.12, trim, { bottom: true });
  if (!cap) return;
  const w = half + frame + 0.2,
    y = top + frame + (key ? 0.24 : 0.1);
  if (detail === 3) course(out, F, u - w, u + w, y, y + cap, d + proud + 0.2, trim);
  else flat(out, 'trim', F, u - w, u + w, y, y + cap, d + proud + 0.04, trim);
}

const grow = ([x0, z0, x1, z1], g, h = g) => [x0 - g, z0 - h, x1 + g, z1 + h];

/** A steep roof of several slopes on a rectangle: `profile` lists [height, how far in]; the top is closed flat. */
function steep(out, slot, rect, profile, color, { topColor = color, topSlot = slot, top = true } = {}) {
  profile.slice(1).forEach(([y, g], i) => {
    const [Y, G] = profile[i];
    const at = (k) => (Array.isArray(k) ? grow(rect, -k[0], -k[1]) : grow(rect, -k));
    hip(out, slot, at(G), Y, at(g), y, color, { top: top && i === profile.length - 2, topColor });
  });
}

/** The ground in metres over the frame's zero: rows run from z = -90 to 80, columns from x = -40 to 50, ten metres apart. */
const SURVEY = [
  [0.0, -0.4, -0.5, -0.6, -0.9, -1.1, -1.4, -1.8, -2.5, -2.8],
  [0.9, -0.1, -0.2, -0.3, -0.5, -0.8, -1.5, -1.8, -2.4, -2.7],
  [1.0, -0.1, -0.1, -0.1, -0.1, -0.6, -1.5, -2.0, -2.3, -2.8],
  [1.2, 0.2, -0.7, -0.9, -0.0, -0.2, -0.7, -1.7, -2.3, -2.7],
  [1.4, 0.8, -0.3, -0.3, -0.0, -0.3, -1.0, -1.3, -2.1, -2.5],
  [1.5, 1.2, -0.2, -0.1, -0.2, -0.5, -1.0, -1.4, -2.0, -2.3],
  [1.5, 1.4, 0.5, 0.7, 0.5, -0.1, -1.1, -1.5, -1.9, -2.6],
  [1.6, 1.4, 0.9, 0.6, 0.5, -0.4, -1.1, -1.5, -1.9, -2.9],
  [1.5, 1.3, 0.6, 0.4, 0.1, -0.5, -1.0, -1.5, -2.3, -3.2],
  [1.4, 1.2, 0.2, 0.3, 0.2, -0.5, -1.0, -1.5, -2.4, -3.5],
  [1.3, 1.1, 0.3, 0.0, -0.4, -0.7, -1.0, -1.6, -2.4, -3.7],
  [1.4, 1.2, 0.5, 0.2, -0.2, -0.5, -0.8, -1.5, -2.7, -4.3],
  [1.5, 0.1, 0.3, 0.3, -0.1, -0.1, -0.4, -1.4, -2.8, -4.9],
  [1.7, 0.9, 0.3, 0.5, -0.0, 0.0, 0.1, -1.4, -2.7, -5.3],
  [1.7, 0.1, -1.3, -1.1, -0.1, 0.0, -0.1, -1.4, -2.5, -5.7],
  [1.8, 0.8, -2.2, -2.0, -0.2, -0.4, -0.4, -1.5, -2.4, -5.3],
  [1.7, 1.5, 0.7, 0.6, -0.3, -0.5, -1.1, -2.2, -2.7, -5.5],
  [1.8, 1.5, 1.3, 0.8, -0.1, -0.5, -1.9, -2.8, -3.1, -6.5],
];

/** The ground's height at a point. */
function ground(x, z) {
  const u = Math.max(0, Math.min(8.999, (x + 40) / 10)),
    v = Math.max(0, Math.min(16.999, (z + 90) / 10)),
    i = Math.floor(u),
    j = Math.floor(v),
    a = u - i,
    b = v - j;
  return (SURVEY[j][i] * (1 - a) + SURVEY[j][i + 1] * a) * (1 - b) + (SURVEY[j + 1][i] * (1 - a) + SURVEY[j + 1][i + 1] * a) * b;
}

/** Whatever is drawn into the result lands turned and moved: its origin at (ox, oz), its X axis along (cx, cz). */
function placed(out, [ox, oz], [cx, cz]) {
  const P = ([x, y, z]) => [ox + cx * x - cz * z, y, oz + cz * x + cx * z],
    N = ([x, y, z]) => [cx * x - cz * z, y, cz * x + cx * z];
  return {
    at: (x, z) => [ox + cx * x - cz * z, oz + cz * x + cx * z],
    addTriangle: (s, r, p, n, uv, c) => out.addTriangle(s, r, p.map(P), N(n), uv, c),
    addQuad: (s, r, p, n, uv, c) => out.addQuad(s, r, p.map(P), N(n), uv, c),
    addConvexPolygon: (s, r, p, n, uv, c) => out.addConvexPolygon(s, r, p.map(P), N(n), uv, c),
  };
}

/** A flat convex face of points [x, y, z] in either order, turned to the side `hint` points to. */
function face(out, slot, points, hint, color) {
  const n = [0, 0, 0];
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length];
    n[0] += (p[1] - q[1]) * (p[2] + q[2]);
    n[1] += (p[2] - q[2]) * (p[0] + q[0]);
    n[2] += (p[0] - q[0]) * (p[1] + q[1]);
  });
  const right = n[0] * hint[0] + n[1] * hint[1] + n[2] * hint[2] >= 0;
  fan(out, slot, right ? points : points.slice().reverse(), color);
}

/** The part of a polygon [x, z] on the side of a line where a x + b z <= c. */
function cut(points, a, b, c) {
  const side = ([x, z]) => a * x + b * z - c;
  return points.flatMap((p, i) => {
    const q = points[(i + 1) % points.length],
      s = side(p),
      t = side(q);
    const crossing = s * t < 0 ? [[p[0] + ((q[0] - p[0]) * s) / (s - t), p[1] + ((q[1] - p[1]) * s) / (s - t)]] : [];
    return s <= 0 ? [p, ...crossing] : crossing;
  });
}

/** A convex piece of ground laid over the survey, in squares of `step`. */
function carpet(out, points, step, color, lift = 0) {
  const xs = points.map((p) => p[0]),
    zs = points.map((p) => p[1]);
  const [x0, x1, z0, z1] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
  for (let i = Math.floor(x0 / step); i * step < x1; i++) {
    const column = cut(cut(points, -1, 0, -i * step), 1, 0, (i + 1) * step);
    for (let j = Math.floor(z0 / step); j * step < z1 && column.length > 2; j++) {
      const cell = cut(cut(column, 0, -1, -j * step), 0, 1, (j + 1) * step);
      if (cell.length < 3) continue;
      const p = cell.map(([x, z]) => [x, ground(x, z) + lift, z]);
      for (let k = 1; k + 1 < p.length; k++) {
        const area = (p[k][0] - p[0][0]) * (p[k + 1][2] - p[0][2]) - (p[k][2] - p[0][2]) * (p[k + 1][0] - p[0][0]);
        if (Math.abs(area) > 0.02) face(out, 'turf', [p[0], p[k], p[k + 1]], [0, 1, 0], color);
      }
    }
  }
}

/**
 * A gabled block on a rectangle in its own frame. `axis` is the way the ridge runs; `a` and `b` are the heights of the
 * wall heads on the low and the high side of the other axis, `r` the ridge and `p` where it stands between them.
 * `skip` leaves out sides that lean on another block: a and b for the long walls, s and e for the ends.
 */
function block(out, { rect: [x0, z0, x1, z1], axis = 'x', a, b = a, r, p = 0.5, foot = -1.6, slot = 'shingle', color = CEDAR, roof = SHAKE, rim = CEDAR, over = 0.3, crest, tip, skip = '' }, detail) {
  const X = axis === 'x';
  const [u0, u1, v0, v1] = X ? [x0, x1, z0, z1] : [z0, z1, x0, x1];
  const M = (u, y, v) => (X ? [u, y, v] : [v, y, u]);
  const vr = v0 + (v1 - v0) * p,
    ka = (r - a) / (vr - v0),
    kb = (r - b) / (v1 - vr);
  const o = detail > 0 ? over : 0;
  const has = (k) => !skip.includes(k);
  if (has('a')) face(out, slot, [M(u0, foot, v0), M(u1, foot, v0), M(u1, a, v0), M(u0, a, v0)], M(0, 0, -1), color);
  if (has('b')) face(out, slot, [M(u0, foot, v1), M(u1, foot, v1), M(u1, b, v1), M(u0, b, v1)], M(0, 0, 1), color);
  const ends = [['s', u0, -1], ['e', u1, 1]].filter(([k]) => has(k));
  for (const [, u, s] of ends) {
    if (tip && detail > 0) {
      // The head of the gable in its own colour.
      const va = vr - (r - tip) / ka,
        vb = vr + (r - tip) / kb;
      face(out, slot, [M(u, foot, v0), M(u, foot, v1), M(u, b, v1), M(u, tip, vb), M(u, tip, va), M(u, a, v0)], M(s, 0, 0), color);
      face(out, 'shingle', [M(u, tip, vb), M(u, r, vr), M(u, tip, va)], M(s, 0, 0), GREEN);
    } else face(out, slot, [M(u, foot, v0), M(u, foot, v1), M(u, b, v1), M(u, r, vr), M(u, a, v0)], M(s, 0, 0), color);
  }
  const e0 = u0 - (has('s') ? o : 0),
    e1 = u1 + (has('e') ? o : 0),
    oa = has('a') ? o : 0,
    ob = has('b') ? o : 0,
    t = 0.16;
  const A = (u) => M(u, a - ka * oa + t, v0 - oa),
    B = (u) => M(u, b - kb * ob + t, v1 + ob),
    R = (u) => M(u, r + t, vr);
  face(out, 'roof', [A(e0), A(e1), R(e1), R(e0)], [0, 1, 0], roof);
  face(out, 'roof', [B(e0), B(e1), R(e1), R(e0)], [0, 1, 0], roof);
  if (!o) return { M, vr, ka, kb };
  const down = (q, d) => [q[0], q[1] - d, q[2]];
  const d = 0.3;
  for (const [E, on, s] of [[A, oa, -1], [B, ob, 1]]) if (on) {
    face(out, 'trim', [E(e0), E(e1), down(E(e1), d), down(E(e0), d)], M(0, 0, s), rim);
    if (detail > 1) face(out, 'boards', [down(E(e0), d), down(E(e1), d), M(e1, E(0)[1] - d, s < 0 ? v0 : v1), M(e0, E(0)[1] - d, s < 0 ? v0 : v1)], [0, -1, 0], color);
  }
  for (const [, u, s] of ends) for (const [E, k] of [[A, ka], [B, kb]]) {
    const e = u + s * o,
      w = d * Math.sqrt(1 + k * k) * 0.8;
    face(out, 'trim', [E(e), R(e), down(R(e), w), down(E(e), w)], M(s, 0, 0), rim);
    if (detail > 1) face(out, 'boards', [down(E(e), w), down(R(e), w), down(R(u), w), down(E(u), w)], [0, -1, 0], color);
  }
  if (crest && detail > 1) for (const s of [-1, 1]) {
    const k = s < 0 ? ka : kb;
    face(out, 'trim', [M(e0, r + t + 0.05, vr), M(e1, r + t + 0.05, vr), M(e1, r + t + 0.03 - k * 0.2, vr + s * 0.2), M(e0, r + t + 0.03 - k * 0.2, vr + s * 0.2)], [0, 1, 0], crest);
  }
  return { M, vr, ka, kb };
}

/** A window with its shutters. */
function shuttered(out, F, u, low, top, half, detail, { shut = 0.46, bars = [1, 3], trim = WHITE, leaf = GREEN, pair = false } = {}) {
  if (detail < 1) return;
  const parts = pair ? [u - half / 2, u + half / 2] : [u];
  for (const m of parts) win(out, F, m, { low, top, half: pair ? half / 2 - 0.05 : half, frame: 0.09, proud: 0.07, bars: pair ? [0, 1] : bars, trim: pair ? leaf : trim }, detail);
  if (!shut || detail < 2) return;
  for (const s of [-1, 1]) {
    const c = u + s * (half + 0.1 + shut / 2);
    if (detail === 3) fbox(out, 'trim', F, c - shut / 2, c + shut / 2, low - 0.08, top + 0.08, 0, 0.07, leaf, { bottom: true });
    else flat(out, 'trim', F, c - shut / 2, c + shut / 2, low - 0.08, top + 0.08, 0.06, leaf);
  }
}

/** A plank door: red leaves with a frame, battens close up. */
function plank(out, F, u0, u1, low, top, detail, color = RED, d = 0.07) {
  if (detail < 1) return;
  flat(out, 'boards', F, u0, u1, low, top, d, color);
  if (detail < 3) return;
  for (const y of [low + 0.25, (low + top) / 2, top - 0.35]) fbox(out, 'trim', F, u0 + 0.05, u1 - 0.05, y, y + 0.14, d, d + 0.05, color, { bottom: true });
}

/** A chimney of brick with a stepped head. */
function chimney(out, [x, z], y, Y, detail, [w, l] = [0.36, 0.5]) {
  abox(out, 'trim', [x - w, y, z - l], [x + w, Y, z + l], BRICK, { bottom: false });
  if (detail < 2) return;
  abox(out, 'trim', [x - w - 0.09, Y - 0.42, z - l - 0.09], [x + w + 0.09, Y - 0.1, z + l + 0.09], BRICK);
  abox(out, 'trim', [x - w + 0.12, Y - 0.05, z - l + 0.12], [x + w - 0.12, Y + 0.16, z + l - 0.12], SHADE, { bottom: false });
}

/** A gabled dormer standing on a slope that rises from the wall line `v` (height `y`) in the direction `s` along x. */
function gablet(out, { z, v, y, k, s }, { base, top, peak, half, pair }, detail) {
  if (detail < 1) return;
  const back = (h) => v + (s * (h - y)) / k,
    front = v + s * 0.12;
  const P = (dz, h, x) => [x, h, z + dz];
  face(out, 'boards', [P(-half, base, front), P(half, base, front), P(half, top, front), P(-half, top, front)], [-s, 0, 0], WHITE);
  face(out, 'shingle', [P(-half, top, front), P(half, top, front), P(0, peak, front)], [-s, 0, 0], GREEN);
  for (const e of [-1, 1]) {
    face(out, 'boards', [P(e * half, base, front), P(e * half, top, front), P(e * half, top, back(top)), P(e * half, base, back(base))], [0, 0, e], WHITE);
    const g = half + 0.32,
      low = top - ((peak - top) / half) * 0.32,
      f = front - s * 0.28;
    face(out, 'roof', [P(e * g, low + 0.12, f), P(0, peak + 0.12, f), P(0, peak + 0.12, back(peak + 0.12)), P(e * g, low + 0.12, back(low + 0.12))], [0, 1, 0], ROOF);
    if (detail > 1) {
      face(out, 'trim', [P(e * g, low + 0.12, f), P(0, peak + 0.12, f), P(0, peak - 0.14, f), P(e * g, low - 0.12, f)], [-s, 0, 0], GREEN);
      face(out, 'trim', [P(e * g, low - 0.12, f), P(0, peak - 0.14, f), P(0, peak - 0.14, front), P(e * g, low - 0.12, front)], [0, -1, 0], WHITE);
      face(out, 'trim', [P(e * g, low + 0.12, f), P(e * g, low - 0.12, f), P(e * g, low - 0.12, back(low - 0.12)), P(e * g, low + 0.12, back(low + 0.12))], [0, 0, e], GREEN);
    }
  }
  const F = facade([front, z], [0, s]);
  shuttered(out, F, 0, base + 0.12, top - 0.05, pair ? 0.62 : 0.4, detail, { shut: 0, pair, bars: [0, 1], trim: GREEN });
}

/** The farmhouse: +X is its front; the main block lies south of z = 0, the kitchen wing north of it. */
function farmhouse(out, detail) {
  const main = { rect: [-3.1, 0, 6.8, 8.6], axis: 'x', a: 4.0, r: 8.0, slot: 'boards', color: WHITE, roof: ROOF, rim: GREEN, over: 0.38, crest: WHITE, tip: 6.3 };
  const wing = { rect: [-4.2, -8.35, 3.9, 0], axis: 'z', a: 3.9, r: 8.1, slot: 'boards', color: WHITE, roof: ROOF, rim: GREEN, over: 0.38, crest: WHITE, tip: 6.3, skip: 'e' };
  block(out, main, detail);
  block(out, wing, detail);
  // The wing's ridge runs on into the slope of the main roof; west of that block its own end shows.
  const t = 0.16;
  face(out, 'roof', [[-3.48, 4.65 + t, 0], [-0.15, 8.1 + t, 0], [-0.15, 8.1 + t, 4.35], [-3.48, 4.65 + t, 0.72]], [-1, 1, 0], ROOF);
  face(out, 'roof', [[-0.15, 8.1 + t, 0], [3.82, 4 + t, 0], [-0.15, 8.1 + t, 4.35]], [1, 1, 0], ROOF);
  face(out, 'boards', [[-4.2, -1.6, 0], [-3.1, -1.6, 0], [-3.1, 5.05, 0], [-4.2, 3.9, 0]], [0, 0, 1], WHITE);
  if (detail > 0) face(out, 'trim', [[-4.58, 3.67, 0], [-3.48, 4.81, 0], [-3.48, 4.5, 0], [-4.58, 3.37, 0]], [0, 0, 1], GREEN);
  chimney(out, [2.4, 4.3], 7.3, 9.9, detail);
  chimney(out, [-0.15, -4.3], 7.3, 9.9, detail);
  if (detail < 1) return;
  const E = facade([6.8, 4.3], [0, -1]),
    S = facade([1.85, 8.6], [1, 0]),
    W = facade([-3.1, 4.3], [0, 1]),
    N = facade([-0.15, -8.35], [-1, 0]),
    KE = facade([3.9, -4.175], [0, -1]),
    KW = facade([-4.2, -4.175], [0, 1]);
  // The front.
  for (const u of [-1.16, 1.57]) shuttered(out, E, u, 3.95, 5.35, 0.46, detail);
  for (const u of [-2.3, 0.05]) shuttered(out, E, u, 0.85, 2.6, 0.48, detail);
  for (const u of [-1.35, 1.35]) shuttered(out, W, u, 3.95, 5.35, 0.42, detail);
  shuttered(out, W, 1.5, 0.75, 2.4, 0.42, detail);
  for (const u of [-1.3, 0.55]) shuttered(out, S, u, 0.85, 2.6, 0.46, detail);
  for (const u of [-1.7, 1.7]) {
    shuttered(out, N, u, 3.9, 5.3, 0.42, detail);
    shuttered(out, N, u, 0.85, 2.4, 0.42, detail);
  }
  win(out, N, 0, { low: 6.55, top: 7.3, half: 0.24, frame: 0.07, proud: 0.06, bars: [1, 1], trim: WHITE }, detail);
  shuttered(out, KE, -1.2, 0.85, 2.35, 0.66, detail, { pair: true });
  for (const u of [-0.2, 2.2]) shuttered(out, KW, u, 0.9, 1.85, 0.3, detail, { shut: 0.32, bars: [1, 1] });
  flat(out, 'boards', KW, -2.75, -1.85, 0.05, 2.2, 0.06, DARK);
  if (detail > 1) for (const [a, b] of [[-2.87, -2.75], [-1.85, -1.73]]) flat(out, 'trim', KW, a, b, 0.05, 2.3, 0.09, GREEN);
  if (detail > 1) flat(out, 'trim', KW, -2.87, -1.73, 2.2, 2.34, 0.1, GREEN);
  gablet(out, { z: -2.9, v: 3.9, y: 3.9, k: -(-4.2 / 4.05), s: -1 }, { base: 3.65, top: 5.0, peak: 5.95, half: 0.85, pair: true }, detail);
  gablet(out, { z: -4.6, v: -4.2, y: 3.9, k: 4.2 / 4.05, s: 1 }, { base: 3.65, top: 5.0, peak: 5.75, half: 0.6 }, detail);
  // The porch in the corner of the front.
  const pe = 8.05,
    [pz0, pz1] = [0.12, 2.75];
  face(out, 'boards', [[6.8, -1, pz1], [pe, -1, pz1], [pe, 2.75, pz1], [6.8, 2.75, pz1]], [0, 0, 1], WHITE);
  face(out, 'boards', [[6.8, -1, pz0], [pe, -1, pz0], [pe, 2.75, pz0], [6.8, 2.75, pz0]], [0, 0, -1], WHITE);
  face(out, 'trim', [[pe, -1, pz0], [pe, -1, pz1], [pe, 2.75, pz1], [pe, 2.75, pz0]], [1, 0, 0], GREEN);
  const D = facade([pe, (pz0 + pz1) / 2], [0, -1]);
  flat(out, 'boards', D, -0.42, 0.42, 0.12, 2.15, 0.05, DARK);
  if (detail > 1) {
    for (const s of [-1, 1]) {
      flat(out, 'glass', D, s * 0.7 - 0.13, s * 0.7 + 0.13, 0.95, 2.15, 0.06, GLASS);
      flat(out, 'trim', D, s * 0.7 - 0.13, s * 0.7 + 0.13, 0.15, 0.9, 0.06, WHITE);
    }
    flat(out, 'glass', D, -0.85, 0.85, 2.25, 2.5, 0.06, GLASS);
    abox(out, 'trim', [pe, -0.4, 0.5], [pe + 0.55, 0.05, 2.4], BED, { bottom: false });
  }
  hip(out, 'roof', [6.72, pz0 - 0.3, pe + 0.32, pz1 + 0.3], 2.8, [6.72, 1.2, 7.1, 1.7], 3.95, ROOF, { sides: 'nes' });
  abox(out, 'trim', [6.8, 2.6, pz0 - 0.3], [pe + 0.32, 2.8, pz1 + 0.3], GREEN);
  if (detail < 2) return;
  // Corner boards and the foot of the walls.
  for (const [x, z, sx, sz] of [[6.8, 0, 1, -1], [6.8, 8.6, 1, 1], [-3.1, 8.6, -1, 1], [3.9, -8.35, 1, -1], [-4.2, -8.35, -1, -1], [-4.2, 0, -1, 1]]) {
    abox(out, 'trim', [x - (sx > 0 ? 0.16 : 0.05), -0.4, z - (sz > 0 ? 0.16 : 0.05)], [x + (sx > 0 ? 0.05 : 0.16), 3.8, z + (sz > 0 ? 0.05 : 0.16)], GREEN, { bottom: false });
  }
  // The cellar hatch, the trellises, the well cover and the ramp to the kitchen door.
  quad4(out, 'boards', [2.6, 0.55, 8.62], [2.6, 0, 10], [4.2, 0, 10], [4.2, 0.55, 8.62], WHITE);
  for (const [x, h] of [[2.6, -1], [4.2, 1]]) face(out, 'boards', [[x, -0.6, 8.62], [x, 0.55, 8.62], [x, 0, 10], [x, -0.6, 10]], [h, 0, 0], WHITE);
  face(out, 'boards', [[2.6, -0.6, 10], [4.2, -0.6, 10], [4.2, 0, 10], [2.6, 0, 10]], [0, 0, 1], WHITE);
  for (const [F, u] of [[KE, 2.2], [W, -2.6]]) {
    flat(out, 'trim', F, u - 0.6, u + 0.6, 0.35, 2.0, 0.1, LATTICE);
    if (detail === 3) for (let i = 0; i <= 4; i++) fbox(out, 'trim', F, u - 0.6 + i * 0.3 - 0.03, u - 0.6 + i * 0.3 + 0.03, 0, 2.1, 0.1, 0.15, LATTICE);
  }
  steep(out, 'boards', [-8.2, 0.6, -6.2, 2.4], [[-0.5, 0], [1.7, 0.72]], WHITE);
  abox(out, 'boards', [-5.6, -0.8, -7.6], [-4.2, 0.06, -5.6], TIMBER, { bottom: false });
  quad4(out, 'boards', [-5.6, 0.06, -5.6], [-5.6, -0.12, 0.2], [-4.2, -0.12, 0.2], [-4.2, 0.06, -5.6], TIMBER);
  for (const [z, x] of [[-7.6, -5.6], [-5.6, -5.6], [-3.6, -5.6], [-1.6, -5.6], [0.2, -5.6], [-7.6, -4.35]]) abox(out, 'trim', [x - 0.1, -0.9, z - 0.1], [x + 0.1, 1.15, z + 0.1], GREEN);
  if (detail === 3) for (const y of [0.3, 0.6, 0.9]) {
    abox(out, 'trim', [-5.64, y, -7.6], [-5.56, y + 0.12, 0.6], GREEN);
    abox(out, 'trim', [-5.6, y, -7.64], [-4.35, y + 0.12, -7.56], GREEN);
  }
}

/** The barn: its frame has the south wall of the long wing at z = 4.1 and the middle of that wing at x = 0. */
function barn(out, detail) {
  block(out, { rect: [-16, -4.1, 10.3, 4.1], axis: 'x', a: 4.5, r: 8.95, foot: -2.6, skip: 's' }, detail);
  block(out, { rect: [-16, -24.4, -7.2, 0], axis: 'z', a: 4.35, r: 8.95, foot: -1.8, skip: 'e' }, detail);
  // The end of the long wing shows its gable over the low wing and against the back wing.
  face(out, 'shingle', [[-16, -1.6, -4.1], [-16, -1.6, 4.1], [-16, 4.5, 4.1], [-16, 8.95, 0], [-16, 4.35, -4.1]], [-1, 0, 0], CEDAR);
  block(out, { rect: [-22.6, -1.4, -16, 4.1], axis: 'x', a: 2.75, r: 4.75, foot: -0.8, over: 0.2, skip: 'e' }, detail);
  const cupola = ([x, z], y, s) => {
    abox(out, 'shingle', [x - s, y - 0.8, z - s], [x + s, y + 0.95, z + s], CEDAR, { bottom: false });
    hip(out, 'roof', [x - s - 0.2, z - s - 0.2, x + s + 0.2, z + s + 0.2], y + 0.95, [x, z, x, z], y + 1.6, SHAKE);
    if (detail > 1) for (const [at, along] of [[[x, z + s], [1, 0]], [[x, z - s], [-1, 0]], [[x + s, z], [0, -1]], [[x - s, z], [0, 1]]]) {
      const F = facade(at, along);
      if (detail === 3) for (let i = 0; i < 4; i++) flat(out, 'trim', F, -s * 0.7, s * 0.7, y + 0.2 + i * 0.17, y + 0.3 + i * 0.17, 0.03, SHADE);
      else flat(out, 'trim', F, -s * 0.7, s * 0.7, y + 0.2, y + 0.85, 0.03, SHADE);
    }
  };
  if (detail > 0) {
    cupola([-10.6, 0], 9, 0.55);
    cupola([6.4, 0], 9, 0.55);
    cupola([-20, 1.35], 4.8, 0.5);
    cupola([-11.6, -16], 9, 0.55);
  }
  if (detail < 1) return;
  const S = facade([0, 4.1], [1, 0]);
  // The threshing floor's doors, folded back, with the dark barn behind them.
  flat(out, 'boards', S, -6.4, -2.6, -0.15, 3.45, 0.05, DARK);
  for (const [a, b] of [[-8.5, -6.4], [-2.6, -0.5]]) plank(out, S, a, b, -0.1, 3.5, detail, RED, 0.12);
  flat(out, 'boards', S, -15.6, -13.8, 0, 2.3, 0.05, DARK);
  if (detail > 1) {
    fbox(out, 'trim', S, -6.6, -2.4, 3.45, 3.62, 0, 0.14, RED, { bottom: true });
    for (const [a, b] of [[-15.75, -15.6], [-13.8, -13.65]]) flat(out, 'trim', S, a, b, 0, 2.42, 0.08, RED);
    flat(out, 'trim', S, -15.75, -13.65, 2.3, 2.45, 0.09, RED);
    for (const [u, y, w, h] of [[-13, 1.5, 0.4, 0.75], [2.6, 0.45, 0.32, 0.6], [7.6, 0.6, 0.3, 0.95]]) win(out, S, u, { low: y, top: y + h, half: w, frame: 0.1, proud: 0.07, bars: [1, 1], trim: RED, sill: false }, detail);
  }
  for (const [a, b, y, Y] of [[3.8, 5, 1.75, 3.2], [1.2, 2.1, -0.7, 0.9], [4, 6.9, -1, 0.9], [8.7, 9.9, -1.1, 0.95]]) plank(out, S, a, b, y, Y, detail);
  // The low wing.
  const L = facade([-19.3, 4.1], [1, 0]);
  shuttered(out, L, -1.55, 0.95, 1.95, 0.85, detail, { shut: 0, bars: [3, 1], trim: RED });
  plank(out, L, -0.35, 0.7, 0.1, 2.2, detail);
  flat(out, 'glass', L, 0.95, 1.75, 0.5, 2.1, 0.05, GLASS);
  if (detail > 1) for (const [a, b] of [[0.8, 0.95], [1.75, 1.9]]) flat(out, 'trim', L, a, b, 0.1, 2.25, 0.08, RED);
  // Doors and windows of the sides turned to the court and the track, in the barn's own manner.
  const EE = facade([10.3, 0], [0, -1]),
    NN = facade([1.6, -4.1], [-1, 0]),
    BE = facade([-7.2, -14.2], [0, -1]),
    BW = facade([-16, -12.2], [0, 1]),
    BN = facade([-11.6, -24.4], [-1, 0]);
  plank(out, EE, -1.4, 1.4, -1.6, 1, detail);
  plank(out, BE, -1.8, 1.8, 0, 3.1, detail);
  plank(out, BN, -1.5, 1.5, 0, 2.9, detail);
  plank(out, NN, 2.6, 6.4, -0.2, 3.3, detail);
  if (detail > 1) {
    for (const [F, us, y] of [[EE, [0], 5.3], [BN, [0], 5.6], [BE, [-7, -4.4, 4.4, 7], 1.2], [BW, [-8, -4, 0, 4, 8], 1.3], [NN, [-6, -3, 0], 1.2]]) for (const u of us) win(out, F, u, { low: y, top: y + 0.9, half: 0.4, frame: 0.1, proud: 0.07, bars: [1, 1], trim: RED, sill: false }, detail);
  }
}

/** The granary south of the barn's low wing: doors to the yard on the east. */
function granary(out, detail) {
  block(out, { rect: [-3.4, -5.1, 3.4, 5.1], axis: 'z', a: 2.85, r: 6.95, foot: -1.2 }, detail);
  block(out, { rect: [0.2, 5.1, 3.4, 6.6], axis: 'x', a: 2.3, b: 2.3, r: 2.9, foot: -1.2, over: 0.15, skip: 's' }, detail);
  if (detail < 1) return;
  const E = facade([3.4, 0], [0, -1]),
    N = facade([0, -5.1], [-1, 0]);
  plank(out, E, 1.9, 4.1, 0.1, 2.3, detail);
  flat(out, 'boards', E, -1.5, -0.7, 0.1, 2.2, 0.05, DARK);
  plank(out, E, -2.4, -1.5, 0.1, 2.25, detail);
  plank(out, N, -0.45, 0.45, 3.6, 4.8, detail);
  chimney(out, [0, -4.2], 6.2, 7.9, detail, [0.32, 0.4]);
}

/** The visitors' centre: gabled halls of cedar shingles under steel roofs round a glazed, flat-roofed lobby. */
function centre(out, detail) {
  const wall = (g, F, u0, u1, y0, y1, n) => {
    flat(g, 'glass', F, u0, u1, y0, y1, 0.05, GLASS);
    if (detail > 1) for (let i = 0; i <= n; i++) {
      const u = u0 + ((u1 - u0) * i) / n;
      flat(g, 'trim', F, u - 0.06, u + 0.06, y0, y1, 0.09, STEEL);
    }
  };
  // The flat roofs.
  const slab = (ring, y, foot, sides) => {
    const mid = [0, 1].map((k) => ring.reduce((s, p) => s + p[k], 0) / ring.length);
    face(out, 'roof', ring.map(([x, z]) => [x, y, z]), [0, 1, 0], FLAT);
    ring.forEach((a, i) => {
      if (!sides.includes(i)) return;
      const b = ring[(i + 1) % ring.length],
        out1 = [b[1] - a[1], -(b[0] - a[0])],
        s = Math.sign(out1[0] * (a[0] - mid[0]) + out1[1] * (a[1] - mid[1]));
      const hint = [s * out1[0], 0, s * out1[1]];
      face(out, 'shingle', [[a[0], foot, a[1]], [b[0], foot, b[1]], [b[0], y, b[1]], [a[0], y, a[1]]], hint, CEDAR);
      if (detail < 1) return;
      const F = s > 0 ? facade([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], [a[0] - b[0], a[1] - b[1]]) : facade([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], [b[0] - a[0], b[1] - a[1]]);
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2;
      if (detail > 1) fbox(out, 'trim', F, -l, l, y - 0.45, y + 0.12, 0, 0.12, STEEL, { bottom: true });
      if (l > 4) wall(out, F, -l + 0.8, l - 0.8, -0.2, 3.3, Math.round(l / 0.9));
    });
  };
  slab([[-16, -71.4], [4, -73.2], [5.8, -64.6], [3.4, -45.4], [-11, -45.4]], 4.1, -1.8, [0, 1, 3]);
  slab([[-25, -57.5], [-13, -60], [-11, -48.3], [-23.1, -48.3]], 4.1, -1.4, [3, 2]);
  // The hall in the west: a long roof to the road, a short steep one to the lobby.
  const A = placed(out, [-18.4, -67.1], [0.974, -0.225]);
  block(A, { rect: [-8.6, -10.4, 4.6, 10.4], axis: 'z', a: 4.5, b: 4.2, r: 9.2, p: 0.63, foot: -1.8, color: CEDAR, roof: STEEL, rim: STEEL, over: 0.25 }, detail);
  // The small hall at the court.
  const B = placed(out, [-15.4, -44.8], [0.974, -0.225]);
  block(B, { rect: [-4.4, -4, 4.4, 3.6], axis: 'z', a: 4.3, r: 9.0, foot: -1.6, roof: STEEL, rim: STEEL, over: 0.25 }, detail);
  // The lantern over the lobby falls towards the court.
  const C = placed(out, [-5.2, -60.5], [0.995, -0.1]);
  const [lx, l0, l1] = [3.7, -11, 11.6];
  const tilt = (z) => 8.5 - ((z - l0) * 2.6) / (l1 - l0);
  face(C, 'roof', [[-lx, tilt(l0), l0], [lx, tilt(l0), l0], [lx, tilt(l1), l1], [-lx, tilt(l1), l1]], [0, 1, 0], STEEL);
  for (const s of [-1, 1]) face(C, 'shingle', [[s * lx, 3.8, l0], [s * lx, 3.8, l1], [s * lx, tilt(l1), l1], [s * lx, tilt(l0), l0]], [s, 0, 0], CEDAR);
  face(C, 'shingle', [[-lx, 3.8, l1], [lx, 3.8, l1], [lx, tilt(l1), l1], [-lx, tilt(l1), l1]], [0, 0, 1], CEDAR);
  face(C, 'shingle', [[-lx, -1.4, l0], [lx, -1.4, l0], [lx, tilt(l0), l0], [-lx, tilt(l0), l0]], [0, 0, -1], CEDAR);
  // The shop in the east.
  const G = placed(out, [16.2, -50.7], [0.994, 0.11]);
  block(G, { rect: [-13.4, -4.9, 13.2, 4.9], axis: 'x', a: 4.0, r: 9.25, foot: -3, roof: STEEL, rim: STEEL, over: 0.25 }, detail);
  abox(G, 'shingle', [-11.2, -3, -12.7], [8.6, 4.1, -4.9], CEDAR, { bottom: false });
  face(G, 'roof', [[-11.2, 4.14, -12.7], [8.6, 4.14, -12.7], [8.6, 4.14, -4.9], [-11.2, 4.14, -4.9]], [0, 1, 0], FLAT);
  // Its veranda on the court.
  abox(G, 'roof', [-13.4, 3.7, 4.9], [8.4, 4.1, 9.2], FLAT);
  for (let i = 0; i < 6; i++) if (detail > 0) {
    const x = -13 + i * 4.2;
    abox(G, 'trim', [x - 0.13, -2.6, 8.85], [x + 0.13, 3.7, 9.1], TIMBER, { bottom: false });
  }
  if (detail < 1) return;
  const at = (g, p, q) => facade(p, q);
  wall(C, at(C, [0, l0], [-1, 0]), -2.9, 2.9, 0, 6.6, 5);
  wall(C, at(C, [0, l1], [1, 0]), -3, 3, 4.5, 5.5, 5);
  wall(G, at(G, [13.2, 0], [0, -1]), -2.6, 2.6, -1.1, 4.6, 4);
  wall(G, at(G, [-2, 4.9], [1, 0]), -10, 9, -0.6, 3, 12);
  wall(G, at(G, [-1.3, -12.7], [-1, 0]), -8, 8, 0.4, 2.8, 10);
  wall(G, at(G, [8.6, -8.8], [0, -1]), -2.4, 2.4, 0, 2.8, 3);
  wall(B, at(B, [0, 3.6], [1, 0]), -2.1, 2.1, -0.3, 4.6, 4);
  wall(A, at(A, [0, -10.4], [-1, 0]), -1.6, 2.6, -0.3, 4.4, 4);
  if (detail > 1) for (const u of [-7, -3.5, 0, 3.5, 7]) wall(A, at(A, [-8.6, 0], [0, 1]), u - 0.5, u + 0.5, 0.6, 3, 1);
}

/** Fences: `p` white pickets, `r` white rails, each a line of points. */
const FENCES = [
  ['p', [6.6, 32.2], [6.4, 24], [6, 18.2], [-1.5, 20.6]],
  ['r', [6, 18.2], [21, 17.6], [26, 18.2], [40.8, 18.4], [41.4, 33], [43, 60]],
  ['p', [14.6, 33.4], [21, 34.4]],
  ['p', [17.6, 41.6], [22.4, 42.8]],
  ['p', [7.6, 50], [2.8, 50.6]],
  ['r', [8.8, 58], [8.3, 68]],
];

function fences(out, detail) {
  for (const [kind, ...line] of FENCES) line.slice(1).forEach((q, i) => {
    const p = line[i],
      l = Math.hypot(q[0] - p[0], q[1] - p[1]),
      n = Math.max(1, Math.round(l / 2.4)),
      ax = (q[0] - p[0]) / l,
      az = (q[1] - p[1]) / l;
    const h = kind === 'p' ? 1.15 : 1.25;
    for (let k = 0; k < n; k++) {
      const a = [p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n],
        b = [p[0] + ((q[0] - p[0]) * (k + 1)) / n, p[1] + ((q[1] - p[1]) * (k + 1)) / n],
        ya = ground(...a),
        yb = ground(...b);
      const strip = (y0, y1, d) => {
        for (const s of [-1, 1]) {
          const o = [s * -az * d, s * ax * d];
          face(out, 'boards', [[a[0] + o[0], ya + y0, a[1] + o[1]], [b[0] + o[0], yb + y0, b[1] + o[1]], [b[0] + o[0], yb + y1, b[1] + o[1]], [a[0] + o[0], ya + y1, a[1] + o[1]]], [o[0], 0, o[1]], WHITE);
        }
      };
      if (detail < 3) strip(kind === 'p' ? 0.15 : 0.3, h - 0.1, 0.03);
      else if (kind === 'r') for (const y of [0.25, 0.55, 0.85, 1.12]) strip(y, y + 0.14, 0.025);
      else {
        for (const y of [0.35, 0.8]) strip(y, y + 0.09, 0.02);
        const m = Math.round(l / n / 0.24);
        for (let j = 0; j < m; j++) {
          const t = (j + 0.5) / m,
            x = a[0] + (b[0] - a[0]) * t,
            z = a[1] + (b[1] - a[1]) * t,
            y = ya + (yb - ya) * t;
          for (const s of [-1, 1]) {
            const [dx, dz] = [s * -az * 0.045, s * ax * 0.045];
            const P = (w, v) => [x + ax * w + dx, y + v, z + az * w + dz];
            face(out, 'boards', [P(-0.05, 0.08), P(0.05, 0.08), P(0.05, h - 0.08), P(0, h), P(-0.05, h - 0.08)], [dx, 0, dz], WHITE);
          }
        }
      }
      if (detail > 1) abox(out, 'boards', [a[0] - 0.07, ya - 0.5, a[1] - 0.07], [a[0] + 0.07, ya + h + 0.08, a[1] + 0.07], WHITE, { bottom: false });
    }
  });
}

/** What stands about in the yard: a buggy, barrels, benches, tables, and the apple tree before the house. */
function things(out, detail) {
  const at = (x, z, w, d, y0, y1, color, slot = 'boards') => {
    const y = ground(x, z);
    abox(out, slot, [x - w, y + y0, z - d], [x + w, y + y1, z + d], color);
  };
  // The tree.
  const [tx, tz] = [22.8, 37.2],
    ty = ground(tx, tz);
  lathe(out, 'trim', [tx, tz], [[ty - 0.4, 0.22, 0.22], [ty + 1.9, 0.16, 0.16]], 5, LATTICE);
  for (const [dx, y, dz, r] of [[0, 3.1, 0, 1.9], [1.1, 2.7, 0.8, 1.3], [-1, 2.8, -0.9, 1.4]].slice(0, detail === 3 ? 3 : 1)) ball(out, 'trim', [tx + dx, ty + y, tz + dz], [r, r * 0.72, r], detail === 3 ? 9 : 6, detail === 3 ? 6 : 4, LEAF);
  if (detail < 3) return;
  // Barrels by the rails, benches along the barn and the fence, tables on the lawn.
  for (const [x, z] of [[-1, 19.2], [-0.2, 18.9], [-11.9, 0.4]]) {
    const y = ground(x, z);
    lathe(out, 'boards', [x, z], [[y - 0.1, 0.24, 0.24], [y + 0.45, 0.32, 0.32], [y + 0.9, 0.25, 0.25], [y + 0.9, 0, 0]], 8, LATTICE);
  }
  for (const [x, z] of [[-5.5, -2.6], [-15, 9.6], [2.4, 18.4]]) {
    at(x, z, 0.8, 0.17, 0.38, 0.46, RED);
    for (const s of [-0.6, 0.6]) at(x + s, z, 0.05, 0.14, -0.2, 0.38, RED);
  }
  for (const [x, z] of [[11, 14.4], [15.6, 13.6], [30, 24]]) {
    at(x, z, 0.95, 0.38, 0.68, 0.76, LATTICE);
    for (const s of [-1, 1]) at(x, z + s * 0.72, 0.95, 0.13, 0.4, 0.46, LATTICE);
    for (const s of [-0.65, 0.65]) {
      at(x + s, z, 0.05, 0.75, -0.2, 0.4, LATTICE);
      at(x + s, z, 0.05, 0.2, 0.4, 0.68, LATTICE);
    }
  }
  // The buggy with its hood up, shafts on the ground.
  const by = ground(1.5, 7) + 0.02,
    g = placed(out, [1.5, 7], [0.86, 0.5]);
  for (const [x, r] of [[-0.75, 0.62], [0.75, 0.5]]) for (const z of [-0.68, 0.68]) {
    const n = 12,
      rim = (q, k) => [x + q * Math.cos((k * 2 * Math.PI) / n), by + r + q * Math.sin((k * 2 * Math.PI) / n), z];
    for (let k = 0; k < n; k++) for (const s of [-1, 1]) face(g, 'trim', [rim(r, k), rim(r, k + 1), rim(r - 0.07, k + 1), rim(r - 0.07, k)].map(([a, b, c]) => [a, b, c + s * 0.03]), [0, 0, s], DARK);
    for (let k = 0; k < 3; k++) {
      const c = Math.cos((k * Math.PI) / 3) * r,
        d = Math.sin((k * Math.PI) / 3) * r,
        w = 0.025;
      for (const s of [-1, 1]) face(g, 'trim', [[x + c, by + r + d - w, z], [x + c, by + r + d + w, z], [x - c, by + r - d + w, z], [x - c, by + r - d - w, z]].map((p) => [p[0], p[1], p[2] + s * 0.01]), [0, 0, s], DARK);
    }
  }
  for (const [x, r] of [[-0.75, 0.62], [0.75, 0.5]]) abox(g, 'trim', [x - 0.03, by + r - 0.03, -0.7], [x + 0.03, by + r + 0.03, 0.7], DARK);
  abox(g, 'trim', [-0.95, by + 0.7, -0.42], [0.85, by + 1.0, 0.42], DARK);
  abox(g, 'trim', [-0.95, by + 1.0, -0.5], [-0.8, by + 2.0, 0.5], DARK);
  abox(g, 'trim', [-0.95, by + 1.95, -0.52], [0.1, by + 2.05, 0.52], DARK);
  for (const z of [-0.51, 0.51]) for (const [k, n] of [[1, z], [0.96, -z]]) face(g, 'trim', [[-0.9, by + 1.05, z * k], [-0.35, by + 1.05, z * k], [0.1, by + 2, z * k], [-0.9, by + 2, z * k]], [0, 0, n], DARK);
  for (const z of [-0.35, 0.35]) face(g, 'trim', [[0.85, by + 0.55, z - 0.03], [0.85, by + 0.55, z + 0.03], [2.9, by + 0.06, z + 0.03], [2.9, by + 0.06, z - 0.03]], [0, 1, 0], DARK);
}

/** Beds of flowers and low hedges: rectangles with a colour and a height. */
const BEDS = [
  [18.4, 45.2, 19.4, 50.3, LEAF, 0.6],
  [14.2, 33.6, 15.2, 40.4, LEAF, 0.5],
  [10.6, 25.4, 18.8, 27.6, LEAF, 0.9],
  [24, 36.2, 27.4, 38.8, BLOOM, 0.5],
  [2.6, 34.6, 3.9, 40.4, BLOOM, 0.35],
  [8, 19.4, 12.4, 21.2, LEAF, 0.8],
  [26, 62, 40, 63.6, LEAF, 0.9],
  [-9, -36.4, -1, -35, LEAF, 0.6],
  [4, -34.6, 16, -33.4, LEAF, 0.6],
];

const LOT = [[-33, -83], [6, -83], [24, -69], [44, -60], [44, 72], [-33, 72]];
const PATHS = [
  // The yard and its way past the house.
  [[-14.2, -1.6], [17.2, -9.4], [24, -7], [23, 11], [5.6, 17], [-13, 14.5]],
  [[-6, 15.6], [5.2, 17], [5.4, 33], [-1.4, 33]],
  [[-1.4, 33], [5.4, 33], [4, 52], [-0.6, 52]],
  [[-0.6, 52], [4, 52], [7.6, 60], [5.4, 72], [2.4, 72], [4.2, 61]],
  // The front walk.
  [[20, 11.6], [22.4, 11.6], [22.6, 46.4], [20.8, 46.4]],
  [[18, 43.4], [20.8, 43], [20.8, 45.6], [18, 45.6]],
  // The court of the visitors' centre, and its forecourt towards the car park.
  [[-10.6, -45], [1, -45], [1.4, -36], [-10, -37]],
  [[1, -41.8], [25, -39.4], [27, -33], [1.4, -36]],
  [[24, -38], [27, -33], [27, -12], [23.6, -10]],
  [[-14, -72], [3, -73.4], [6, -83], [-12, -83]],
  [[3, -73.4], [6.6, -65.5], [24.6, -63.6], [24, -69], [6, -83]],
];

/** The ground: turf over the whole lot, and the red gravel of the yard and walks on it. */
function yard(out, detail) {
  const step = [40, 20, 10, 10][detail];
  // Cut into convex halves: the lot's outline is convex already.
  carpet(out, LOT, step, TURF);
  if (detail > 0) for (const p of PATHS) carpet(out, p, step, GRAVEL, 0.07);
  LOT.forEach((a, i) => {
    const b = LOT[(i + 1) % LOT.length],
      n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (detail > 1 ? 10 : 40)));
    for (let k = 0; k < n; k++) {
      const [p, q] = [k, k + 1].map((m) => [a[0] + ((b[0] - a[0]) * m) / n, a[1] + ((b[1] - a[1]) * m) / n]);
      face(out, 'turf', [[p[0], ground(...p), p[1]], [q[0], ground(...q), q[1]], [q[0], ground(...q) - 1.6, q[1]], [p[0], ground(...p) - 1.6, p[1]]], [b[1] - a[1], 0, a[0] - b[0]], TURF);
    }
  });
  if (detail < 2) return;
  for (const [x0, z0, x1, z1, color, h] of BEDS) {
    const n = detail === 3 ? Math.max(1, Math.round(Math.max(x1 - x0, z1 - z0) / 1.6)) : 1,
      X = x1 - x0 > z1 - z0;
    for (let i = 0; i < n; i++) {
      const [a, b] = X ? [x0 + ((x1 - x0) * i) / n, z0] : [x0, z0 + ((z1 - z0) * i) / n],
        [c, d] = X ? [x0 + ((x1 - x0) * (i + 1)) / n, z1] : [x1, z0 + ((z1 - z0) * (i + 1)) / n],
        y = ground((a + c) / 2, (b + d) / 2);
      steep(out, 'trim', [a, b, c, d], [[y - 0.4, 0], [y + h * (i % 2 ? 0.82 : 1), 0.22]], i % 3 === 1 ? LEAF : color);
    }
  }
}

function build(out, detail) {
  yard(out, detail);
  farmhouse(placed(out, [10, 41.6], [0.999, 0.043]), detail);
  barn(placed(out, [5.6, -10.1], [0.97, -0.242]), detail);
  granary(placed(out, [-18.4, 4.6], [0.97, -0.242]), detail);
  centre(out, detail);
  // Three sheds west of the house.
  for (const [at, along, rect, a, r] of [
    [[-12.8, 24], [0.968, -0.25], [-2.9, -7.2, 2.9, 7.2], 2.2, 4.1],
    [[-22.3, 46.4], [0.866, -0.5], [-2.1, -6, 2.1, 6], 2.2, 3.9],
    [[-14.2, 56.5], [0.87, -0.49], [-2.4, -4.2, 2.4, 4.2], 2.4, 4.6],
  ]) {
    const g = placed(out, at, along),
      y = Math.min(...[[rect[0], rect[1]], [rect[2], rect[1]], [rect[0], rect[3]], [rect[2], rect[3]]].map((p) => ground(...g.at(...p)))),
      Y = ground(...at);
    block(g, { rect, axis: 'z', a: Y + a, r: Y + r, foot: y - 0.8, over: 0.25 }, detail);
    const F = facade([rect[2], 0], [0, -1]);
    plank(g, F, -1, 0.2, Y + 0.05, Y + 2.05, detail);
    if (detail > 1) win(g, F, 2.4, { low: Y + 0.95, top: Y + 1.75, half: 0.4, frame: 0.1, proud: 0.07, bars: [1, 1], trim: RED, sill: false }, detail);
  }
  if (detail > 0) fences(out, detail);
  if (detail > 1) things(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles, ground: ['turf'] }), { over: OVER });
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
