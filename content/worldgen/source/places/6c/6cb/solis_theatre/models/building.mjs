/**
 * Teatro Solís, Montevideo (Carlo Zucchi and Francisco Xavier Garmendia, 1842-1856, the wings after 1869, restored 1998-2004): a portico of
 * eight Corinthian columns under a high attic with the name, a pediment with a sun behind it, two wings of two storeys whose rounded ends
 * come forward with curved colonnades carrying balconies, the brown roof of the auditorium, and the glass box over the stage at the back.
 *
 * Frame (footprint.json, heading 200.7 degrees): +Z is the front on Calle Buenos Aires (north-north-west), +X the side of Calle Bartolomé
 * Mitre, -X the side of Calle Juncal; x = 0 is the axis, z = 31 the portico, z = -38 the back on Calle Reconquista; Y = 0 is the forecourt.
 * The streets at both sides fall about four metres towards the back, where a basement storey shows. Levels: 0 skyline … 3 closeup.
 */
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
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.85 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.6 },
  step: { slot: 'foundation', graph: 'stone_marble', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};
const OVER = ['glass'];
const WALL = rgb('cdb995'), PALE = rgb('d2bf9d'), SHADE = rgb('b19c78'), DEEP = rgb('a8926d'), COLUMN = rgb('d6cbb8'), BLIND = rgb('c0a987'), GLASS = rgb('3a454a'), SASH = rgb('d9d6cc'), DARK = rgb('2b2621'),
  BROWN = rgb('5f564b'), GREY = rgb('8d877a'), FLAT = rgb('a39a88'), STEEL = rgb('868a8a'), JADE = rgb('a5cabd'), JADE2 = rgb('97bfb1'), SEAM = rgb('6f9186'), STEP = rgb('dad6cd'), FLOOR = rgb('b5b2ab'), BRONZE = rgb('6d5a34'), IRON = rgb('3c3a3a'), LAMP = rgb('5a2024'), GRILLE = rgb('6b6459');

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** The outline filled in: glass, or a door's darkness. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);

/** A bar standing out from a wall: its front and its two long sides. */
function rib(out, slot, F, u0, u1, y0, y1, d0, d1, color) {
  flat(out, slot, F, u0, u1, y0, y1, d1, color);
  quad4(out, slot, F.P(u0, y0, d0), F.P(u0, y0, d1), F.P(u0, y1, d1), F.P(u0, y1, d0), color);
  quad4(out, slot, F.P(u1, y0, d1), F.P(u1, y0, d0), F.P(u1, y1, d0), F.P(u1, y1, d1), color);
}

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

/** A bar h high laid from a to b ([u, y] of its lower edge) on a wall, between depths d0 and d1: a raking cornice. */
function rake(out, slot, F, a, b, h, d0, d1, color) {
  const [p, q] = a[0] < b[0] ? [a, b] : [b, a];
  const v = (c, up, d) => F.P(c[0], c[1] + up, d);
  quad4(out, slot, v(p, 0, d1), v(q, 0, d1), v(q, h, d1), v(p, h, d1), color);
  quad4(out, slot, v(p, h, d1), v(q, h, d1), v(q, h, d0), v(p, h, d0), color);
  quad4(out, slot, v(p, 0, d0), v(q, 0, d0), v(q, 0, d1), v(p, 0, d1), color);
  quad4(out, slot, v(p, 0, d0), v(p, 0, d1), v(p, h, d1), v(p, h, d0), color);
  quad4(out, slot, v(q, 0, d1), v(q, 0, d0), v(q, h, d0), v(q, h, d1), color);
}

const range = (n) => Array.from({ length: n }, (_, i) => i);

/** A wall under a skyline given as [u, y] points from left to right: front, back, top and both ends. */
function plate(out, slot, F, pts, y0, d0, d1, color, { back = true } = {}) {
  for (let i = 0; i + 1 < pts.length; i++) {
    const [a, y] = pts[i],
      [b, Y] = pts[i + 1];
    if (b - a < 1e-4) continue;
    quad4(out, slot, F.P(a, y0, d1), F.P(b, y0, d1), F.P(b, Y, d1), F.P(a, y, d1), color);
    if (back) quad4(out, slot, F.P(b, y0, d0), F.P(a, y0, d0), F.P(a, y, d0), F.P(b, Y, d0), color);
    quad4(out, slot, F.P(a, y, d1), F.P(b, Y, d1), F.P(b, Y, d0), F.P(a, y, d0), color);
  }
  const [a, y] = pts[0],
    [b, Y] = pts.at(-1);
  if (y > y0 + 1e-4) quad4(out, slot, F.P(a, y0, d0), F.P(a, y0, d1), F.P(a, y, d1), F.P(a, y, d0), color);
  if (Y > y0 + 1e-4) quad4(out, slot, F.P(b, y0, d1), F.P(b, y0, d0), F.P(b, Y, d0), F.P(b, Y, d1), color);
}

/** A moulding h high laid along such a skyline. */
function mould(out, slot, F, pts, h, d0, d1, color) {
  for (let i = 0; i + 1 < pts.length; i++) if (pts[i + 1][0] - pts[i][0] > 1e-4) rake(out, slot, F, pts[i], pts[i + 1], h, d0, d1, color);
}

/** Points of an elliptic arc from angle a to b (degrees, 0 = right, 90 = up). */
const arc = (cu, cy, ru, ry, a, b, n) => range(n + 1).map((i) => { const t = ((a + ((b - a) * i) / n) * Math.PI) / 180; return [cu + ru * Math.cos(t), cy + ry * Math.sin(t)]; });

/** Capitals as strokes on a grid 4 wide and 6 high: each group is x0 y0 x1 y1. */
const GLYPH = {
  A: '0026 2640 1232', B: '0006 0636 3645 4544 4433 3303 3342 4241 4130 3000', C: '4536 3616 1605 0501 0110 1030 3041', D: '0006 0626 2644 4442 4220 2000',
  E: '4000 0006 0646 0333', F: '0006 0646 0333', G: '4536 3616 1605 0501 0110 1030 3041 4143 4323', H: '0006 4046 0343', I: '2026', J: '4641 4130 3010 1001',
  L: '0600 0040', M: '0006 0623 2346 4640', N: '0006 0640 4046', O: '1030 3041 4145 4536 3616 1605 0501 0110', P: '0006 0636 3645 4544 4433 3303', Q: '1030 3041 4145 4536 3616 1605 0501 0110 2240',
  R: '0006 0636 3645 4544 4433 3303 2340', S: '4536 3616 1605 0504 0413 1333 3342 4241 4130 3010 1001', T: '2026 0646', U: '0601 0110 1030 3041 4146', V: '0620 2046', X: '0046 0640', Y: '0623 2346 2320', Z: '0646 4600 0040', '.': '2021',
};
/** Writes a line of capitals centred on u, its feet at y, `size` high and at most `room` wide, on a face given as P(u, y, d). */
function write(out, slot, P, text, u, y, size, d, color, { room = Infinity, weight = 0.13 } = {}) {
  const wide = (c) => ('I.'.includes(c) ? 2 : c === ' ' ? 3 : 5.6),
    total = [...text].reduce((s, c) => s + wide(c), 0) - 1.6,
    k = Math.min(size / 6, room / total),
    r = Math.min(size / 6, k * 1.12),
    w = r * 3 * weight;
  let at = u - (total * k) / 2;
  for (const c of text) {
    const thin = 'I.'.includes(c) ? 2 : 0;
    for (const s of (GLYPH[c] ?? '').split(' ').filter(Boolean)) {
      const [a, b, e, f] = [...s].map(Number),
        p = [at + (a - thin) * k, y + b * r],
        q = [at + (e - thin) * k, y + f * r],
        l = Math.hypot(q[0] - p[0], q[1] - p[1]),
        t = [((q[0] - p[0]) / l) * w, ((q[1] - p[1]) / l) * w];
      quad4(out, slot, P(p[0] - t[0] + t[1], p[1] - t[1] - t[0], d), P(q[0] + t[0] + t[1], q[1] + t[1] - t[0], d), P(q[0] + t[0] - t[1], q[1] + t[1] + t[0], d), P(p[0] - t[0] - t[1], p[1] - t[1] + t[0], d), color);
    }
    at += wide(c) * k;
  }
}

/** A frame standing at [x, z] and looking along [nx, nz]. */
const look = (x, z, nx, nz) => facade([x, z], [nz, -nx]);
const BASE = 0.8, // the floor of the portico
  BALCONY = 7.4,
  CORNICE = 11.9,
  PARAPET = 13.1,
  HALF = 12.75, // half the portico
  BACK = 27, // the wall behind its columns
  FRONT = 31.4,
  REAR = -38.3,
  SIDE = 29.9;
/** Corners along a round corner, turned from angle a to b, with a flat face in its middle for a window. */
const bend = (cx, cz, r, a, b, detail) => (detail === 0 ? [0, 0.5, 1] : detail === 3 ? [0, 1 / 6, 1 / 3, 2 / 3, 5 / 6, 1] : [0, 1 / 3, 2 / 3, 1]).map((t) => { const q = ((a + (b - a) * t) * Math.PI) / 180; return [cx + r * Math.cos(q), cz + r * Math.sin(q)]; });
/** The outer walls from the right of the portico round the back to its left. */
function outline(detail) {
  const right = [[17.7, BACK], ...bend(21.7, 34.5, 4, 180, 90, detail), ...bend(25.9, 34.5, 4, 90, 0, detail), ...bend(SIDE - 3, REAR + 3, 3, 0, -90, detail)];
  return [[HALF - 0.3, BACK], ...right, ...right.slice().reverse().map(([x, z]) => [-x, z]), [0.3 - HALF, BACK]];
}
/** The curved edge of the right colonnade from the portico to its outer end, brought in by d. */
function curve(detail, d = 0) {
  const n = [2, 4, 6, 12][detail];
  return [[HALF + 0.15 + d, FRONT - 0.4], [HALF + 0.15 + d, 34], ...range(n).map((i) => { const a = Math.PI - (Math.PI / 2) * ((i + 1) / n); return [22 + (9.1 - d) * Math.cos(a), 34 + (9.4 - d) * Math.sin(a)]; }), [27 - d, 43.4 - d], [27 - d, 38.4]];
}
const flip = (p) => p.slice().reverse().map(([x, z]) => [-x, z]);

/** The corners of a path moved d out, each corner mitred. */
function offset(pts, d) {
  const N = pts.slice(1).map(([x, z], i) => { const [a, b] = [x - pts[i][0], z - pts[i][1]], l = Math.hypot(a, b); return [-b / l, a / l]; });
  return pts.map(([x, z], i) => {
    const p = N[Math.max(0, i - 1)],
      q = N[Math.min(N.length - 1, i)],
      k = d / (1 + p[0] * q[0] + p[1] * q[1]);
    return [x + (p[0] + q[0]) * k, z + (p[1] + q[1]) * k];
  });
}
/** A band along a path between two heights, from d0 to d1 out from it; `s` says which faces are drawn: front, top, under, back, ends. */
function sweep(out, slot, pts, y, Y, d0, d1, color, s = 'ft') {
  const a = offset(pts, d0),
    b = offset(pts, d1);
  for (let i = 0; i + 1 < pts.length; i++) {
    const [p, q, P, Q] = [a[i], a[i + 1], b[i], b[i + 1]];
    if (s.includes('f')) quad4(out, slot, [P[0], y, P[1]], [Q[0], y, Q[1]], [Q[0], Y, Q[1]], [P[0], Y, P[1]], color);
    if (s.includes('t')) quad4(out, slot, [P[0], Y, P[1]], [Q[0], Y, Q[1]], [q[0], Y, q[1]], [p[0], Y, p[1]], color);
    if (s.includes('u')) quad4(out, slot, [p[0], y, p[1]], [q[0], y, q[1]], [Q[0], y, Q[1]], [P[0], y, P[1]], color);
    if (s.includes('b')) quad4(out, slot, [q[0], y, q[1]], [p[0], y, p[1]], [p[0], Y, p[1]], [q[0], Y, q[1]], color);
  }
  if (!s.includes('e')) return;
  const [p, P, q, Q] = [a[0], b[0], a.at(-1), b.at(-1)];
  quad4(out, slot, [p[0], y, p[1]], [P[0], y, P[1]], [P[0], Y, P[1]], [p[0], Y, p[1]], color);
  quad4(out, slot, [Q[0], y, Q[1]], [q[0], y, q[1]], [q[0], Y, q[1]], [Q[0], Y, Q[1]], color);
}
/** A flat polygon facing up (or down), whatever the order of its corners. */
function lid(out, slot, pts, y, color, down = false) {
  const area = pts.reduce((s, [x, z], i) => { const [a, b] = pts[(i + 1) % pts.length]; return s + x * b - a * z; }, 0);
  const p = pts.map(([x, z]) => [x, y, z]);
  fan(out, slot, area < 0 !== down ? p : p.reverse(), color);
}
/** Calls draw(frame, u) at even steps along a path, a frame for each of its straight parts. */
function along(pts, step, draw) {
  for (let i = 0; i + 1 < pts.length; i++) {
    const F = wallFace(pts[i], pts[i + 1]),
      n = Math.round(F.length / step);
    for (let k = 0; k < n; k++) draw(F, (F.length * (k + 0.5)) / n);
  }
}

/** A turned baluster. */
function baluster(out, [x, , z], y, Y, detail, r = 0.1) {
  const h = Y - y;
  if (detail === 3) lathe(out, 'trim', [x, z], [[y, r * 0.8, r * 0.8], [y + h * 0.3, r * 1.1, r * 1.1], [y + h * 0.7, r * 0.45, r * 0.45], [Y, r * 0.8, r * 0.8]], 4, PALE, { capTop: false });
}
/** A window's little balustrade. */
function sill(out, F, u, half, y, Y, detail) {
  if (detail < 2) return;
  flat(out, 'trim', F, u - half, u + half, y, Y, 0.06, detail === 3 ? DEEP : SHADE);
  if (detail < 3) return;
  fbox(out, 'trim', F, u - half - 0.12, u + half + 0.12, Y - 0.12, Y, 0, 0.3, PALE, { bottom: true });
  const n = 5;
  for (let i = 0; i < n; i++) rib(out, 'trim', F, u - half + (2 * half * (i + 0.5)) / n - 0.06, u - half + (2 * half * (i + 0.5)) / n + 0.06, y, Y - 0.12, 0.06, 0.22, PALE);
}
/** A framed window of two leaves under a light. */
function pair(out, F, u, half, low, top, detail, { blind = false, head = false, frame = 0.2, d = 0.06 } = {}) {
  const slot = blind ? 'trim' : 'glass';
  flat(out, slot, F, u - half, u + half, low, top, d, blind ? BLIND : GLASS);
  if (detail < 2) return;
  if (detail === 2) return flat(out, 'trim', F, u - half - 0.45, u + half + 0.45, top + 0.35, top + 0.75, 0.14, PALE);
  for (const s of [-1, 1]) rib(out, 'trim', F, Math.min(u + s * half, u + s * (half + frame)), Math.max(u + s * half, u + s * (half + frame)), low, top, 0, 0.16, PALE);
  fbox(out, 'trim', F, u - half - frame, u + half + frame, top, top + frame, 0, 0.16, PALE, { bottom: true });
  if (!blind) {
    flat(out, 'trim', F, u - 0.06, u + 0.06, low, top - 0.7, d + 0.05, SASH);
    flat(out, 'trim', F, u - half, u + half, top - 0.76, top - 0.64, d + 0.055, SASH);
    for (const s of [-1, 1]) flat(out, 'trim', F, u + s * (half - 0.05) - 0.05, u + s * (half - 0.05) + 0.05, low, top, d + 0.05, SASH);
  }
  if (!head) return;
  const w = half + frame + 0.2,
    y = top + frame + 0.12;
  fbox(out, 'trim', F, u - w, u + w, y, y + 0.12, 0, 0.4, PALE, { bottom: true });
  const p = arc(u, y + 0.1, w, 0.36, 180, 0, 6);
  fan(out, 'trim', p.slice().reverse().map(([a, b]) => F.P(a, b, 0.3)), PALE);
  for (let i = 0; i < 6; i++) quad4(out, 'trim', F.P(...p[i], 0.3), F.P(...p[i + 1], 0.3), F.P(...p[i + 1], 0), F.P(...p[i], 0), PALE);
}
/** A flat pillar with its foot and its leafy head. */
function pilaster(out, F, u, y, Y, detail, { half = 0.24, d = 0.14, color = PALE } = {}) {
  if (detail < 2) return;
  if (detail === 2) return flat(out, 'trim', F, u - half, u + half, y, Y, d, color);
  rib(out, 'trim', F, u - half, u + half, y + 0.3, Y - half * 2, 0, d, color);
  fbox(out, 'trim', F, u - half - 0.08, u + half + 0.08, y, y + 0.3, 0, d + 0.08, color);
  fbox(out, 'trim', F, u - half - 0.05, u + half + 0.05, Y - half * 2, Y - 0.12, 0, d + 0.07, SHADE, { bottom: true });
  fbox(out, 'trim', F, u - half - 0.14, u + half + 0.14, Y - 0.12, Y, 0, d + 0.14, color, { bottom: true });
}
/** Two storeys of one bay. */
function bay(out, F, u, detail, { blind = [false, false], half = 0.66 } = {}) {
  if (!detail) return;
  pair(out, F, u, half, 2.1, 4.8, detail, { blind: blind[0] });
  pair(out, F, u, half, 8.2, 10.4, detail, { blind: blind[1], head: true });
  sill(out, F, u, half, 1.3, 2.1, detail);
  sill(out, F, u, half, 7.55, 8.2, detail);
}
/** The two pillars, one over the other, between two bays. */
function pillars(out, F, u, detail) {
  pilaster(out, F, u, 1.05, 5.9, detail);
  pilaster(out, F, u, 7.9, 11, detail, { half: 0.21 });
}
/** A segmental opening in the basement. */
function vault(out, F, u, half, low, top, detail) {
  if (detail < 2) return;
  const o = [[u - half, low], ...arc(u, top - 0.35, half, 0.35, 180, 0, detail === 3 ? 6 : 2), [u + half, low]];
  pane(out, 'glass', F, o, 0.06, DARK);
  if (detail < 3) return;
  for (let i = 1; i < 6; i++) flat(out, 'trim', F, u - half + (half * i) / 3 - 0.03, u - half + (half * i) / 3 + 0.03, low, top - 0.1, 0.11, GRILLE);
  fbox(out, 'trim', F, u - 0.16, u + 0.16, top - 0.05, top + 0.45, 0, 0.16, PALE, { bottom: true });
}
/** The ground at the walls, falling from the front to the back. */
const ground = (x, z) => (z > 34 ? 0 : ((z - 34) / 72) * (x < 0 ? 3.2 : 4.6));

/** The mouldings that run round the whole house. */
function belts(out, detail) {
  const P = outline(detail);
  sweep(out, 'wall', P, -6.5, PARAPET, 0, 0, WALL, 'f');
  if (!detail) return sweep(out, 'trim', P, 11.4, CORNICE, 0, 0.6, SHADE, 'ftu');
  sweep(out, 'trim', P, 11.45, CORNICE, 0, 0.62, PALE, 'ftu');
  sweep(out, 'wall', P, PARAPET - 0.7, PARAPET, -0.35, 0, WALL, 'b');
  sweep(out, 'trim', P, PARAPET - 0.02, PARAPET + 0.1, -0.4, 0.08, PALE, detail === 3 ? 'ftub' : 'ft');
  // Where the tall windows of the back begin, the ledge under the upper storey breaks off.
  const cut = P.findIndex(([, z]) => z < REAR + 0.01),
    halves = [[...P.slice(0, cut + 1), [14, REAR]], [[-14, REAR], ...P.slice(cut + 1)]];
  for (const h of halves) {
    sweep(out, 'trim', h, 7, BALCONY, 0, 0.5, SHADE, detail > 1 ? 'ftue' : 'fte');
    if (detail === 3) sweep(out, 'trim', h, 6.6, 7.02, 0, 0.2, PALE, 'fue');
    if (detail === 3) sweep(out, 'trim', h, 5.95, 6.15, 0, 0.12, PALE, 'ftue');
    if (detail === 3) sweep(out, 'trim', h, 7.7, 7.88, 0, 0.1, PALE, 'ftue');
  }
  if (detail < 2) return;
  sweep(out, 'trim', P, 0.72, 1, 0, 0.2, PALE, detail === 3 ? 'ftu' : 'ft');
  if (detail < 3) return;
  sweep(out, 'trim', P, 11, 11.46, 0, 0.22, PALE, 'fu');
  along(P, 0.78, (F, u) => { if (F.length > 0.6) fbox(out, 'trim', F, u - 0.12, u + 0.12, 11.2, 11.46, 0.2, 0.5, SHADE, { bottom: true }); });
}

/** The long side, its back and its front corner with their windows. */
function sides(out, detail) {
  for (const s of [-1, 1]) {
    const F = look(s * SIDE, 0, s, 0),
      n = 16,
      step = (34 - REAR - 3.4) / n;
    for (let i = 0; i < n; i++) {
      const z = 34.2 - step * (i + 0.5),
        u = -s * z;
      bay(out, F, u, detail, { blind: [[7, 8, 9, 10, 11].includes(i) || (s > 0 && i > 13), i === 4 || i === 9] });
      pillars(out, F, -s * (z + step / 2), detail);
      const g = ground(s, z);
      if (g < -1.7) vault(out, F, u, 0.72, Math.max(g + 0.45, -2.6), -0.35, detail);
      if (detail === 3 && g < -0.9) for (const y of [-0.55, -1.5, -2.45, -3.4]) if (y > g) for (const e of [-1, 1]) flat(out, 'trim', F, Math.min(u + e * 0.95, u + e * step * 0.5), Math.max(u + e * 0.95, u + e * step * 0.5), y - 0.04, y + 0.04, 0.05, DEEP);
    }
    pillars(out, F, -s * (34.2 - step * n), detail);
    // The windows on the rounded corners.
    if (detail) {
      const q = Math.SQRT1_2,
        chord = Math.cos(Math.PI / 12);
      bay(out, look(s * (25.9 + 4 * chord * q), 34.5 + 4 * chord * q, s * q, q), 0, detail);
      bay(out, look(s * (SIDE - 3 + 3 * chord * q), REAR + 3 - 3 * chord * q, s * q, -q), 0, detail, { half: 0.52 });
    }
    // The end over the balcony: a window between pairs of pillars, and the curved gable.
    const E = look(s * 23.8, 38.5, 0, 1);
    for (const u of [-1.85, -1.3, 1.3, 1.85]) pilaster(out, E, u, 7.6, 11, detail, { half: 0.19 });
    if (detail) pair(out, E, 0, 0.6, BALCONY + 0.05, 10.4, detail, { head: true });
    if (detail) pair(out, E, 0, 0.8, BASE + 0.02, 4.8, detail);
    const g = arc(0, PARAPET, 1.95, 1.25, 180, 0, [2, 4, 6, 12][detail]);
    if (detail) plate(out, 'wall', E, g, PARAPET - 0.7, -0.5, 0.06, PALE);
    if (detail === 3) {
      band(out, 'trim', E, arc(0, PARAPET, 1.65, 0.98, 180, 0, 12), g, 0.2, PALE);
      reveal(out, 'trim', E, g, g, 0.06, 0.2, PALE);
      reveal(out, 'trim', E, arc(0, PARAPET, 1.65, 0.98, 180, 0, 12), arc(0, PARAPET, 1.65, 0.98, 180, 0, 12), 0.2, 0.06, PALE);
      ring(out, E, 0, PARAPET + 0.42, 0.3, 0.12, 8, 0.16, SHADE);
      for (const e of [-1, 1]) for (const k of [0.62, 1.05]) ring(out, E, e * k, PARAPET + 0.26, 0.17 - (k - 0.62) * 0.1, 0.12, 6, 0.1, SHADE);
    }
    // Windows and doors on the curve towards the court.
    if (!detail) continue;
    const C = look(s * (21.7 - 4 * Math.cos(Math.PI / 12) * Math.SQRT1_2), 34.5 + 4 * Math.cos(Math.PI / 12) * Math.SQRT1_2, -s * Math.SQRT1_2, Math.SQRT1_2),
      I = look(s * 17.7, 0, -s, 0);
    for (const [G, u] of [[C, 0], [I, s * 32.4], [I, s * 29.3]]) {
      pair(out, G, u, 0.6, 8.2, 10.4, detail, { head: true });
      sill(out, G, u, 0.6, 7.55, 8.2, detail);
      pair(out, G, u, 0.75, BASE + 0.02, 4.8, detail);
    }
    const L = look(s * 15.2, BACK, 0, 1);
    pair(out, L, 0, 0.75, 8, 10.4, detail, { head: true });
  }
}

/** The back: tall lights between giant pillars, three bays at either side, the basement in full. */
function rear(out, detail) {
  const F = look(0, REAR, 0, -1),
    step = 3.9;
  if (detail === 0) return;
  for (let i = -3; i <= 3; i++) {
    const u = i * step,
      shut = Math.abs(i) === 3;
    flat(out, shut ? 'trim' : 'glass', F, u - 0.95, u + 0.95, 1.2, 8.3, 0.06, shut ? BLIND : rgb('8fb0ae'));
    if (detail < 2) continue;
    flat(out, 'glass', F, u - 0.95, u + 0.95, -3.2, -0.1, 0.06, DARK);
    flat(out, 'trim', F, u - 1.3, u + 1.3, 9.6, 10.9, 0.07, SHADE);
    if (detail < 3) continue;
    flat(out, 'trim', F, u - 1.15, u + 1.15, 9.75, 10.75, 0.11, PALE);
    ring(out, F, u, 10.25, 0.27, 0.16, 8, 0.12, SHADE);
    for (const e of [-1, 1]) strip(out, 'trim', F, [u + e * 0.4, 10.1], [u + e * 0.85, 10.45], 0.16, 0.14, SHADE);
    if (!shut) for (const y of [2.6, 4.0, 5.4, 6.8]) flat(out, 'trim', F, u - 0.95, u + 0.95, y - 0.03, y + 0.03, 0.11, SASH);
    if (!shut) for (const e of [-1, 1]) flat(out, 'trim', F, u + e * 0.32 - 0.03, u + e * 0.32 + 0.03, 1.2, 8.3, 0.105, SASH);
    for (const y of [-0.55, -1.5, -2.45, -3.4]) flat(out, 'trim', F, u + step / 2 - 0.8, u + step / 2 + 0.8, y - 0.04, y + 0.04, 0.05, DEEP);
  }
  for (let i = 0; i < 8; i++) {
    const u = (i - 3.5) * step;
    if (detail < 2) flat(out, 'trim', F, u - 0.36, u + 0.36, 1, 9, 0.14, PALE);
    else pilaster(out, F, u, 1.05, 9.1, detail, { half: 0.34, d: 0.24 });
  }
  for (const s of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const u = s * (15.9 + 3.95 * i);
      bay(out, F, u, detail, { blind: [i === 0, i === 0] });
      pillars(out, F, s * (17.9 + 3.95 * i), detail);
      vault(out, F, u, 0.85, -2.6, -0.3, detail);
    }
}

/** The portico: steps, eight columns, the entablature and the attic with the name. */
function portico(out, detail) {
  const F = look(0, FRONT, 0, 1),
    W = look(0, BACK, 0, 1);
  if (detail === 0) {
    abox(out, 'wall', [-HALF, 9.85, BACK - 0.2], [HALF, 14.3, FRONT], PALE, { bottom: true });
    return range(8).forEach((i) => { flat(out, 'trim', F, -12.75 + 3.5 * i, -11.75 + 3.5 * i, 0, 9.85, -0.1, COLUMN); });
  }
  for (let i = 0; i < 8; i++) column(out, [(i - 3.5) * 3.5, FRONT - 0.62], 0.49, BASE, 9.85, detail, { order: 'corinthian', color: COLUMN });
  // The beam over the columns, its ceiling and the attic.
  abox(out, 'wall', [-HALF, 9.85, BACK - 0.2], [HALF, 14, FRONT - 0.1], WALL, { bottom: true });
  const A = [[-HALF, BACK - 0.2], [-HALF, FRONT - 0.1], [HALF, FRONT - 0.1], [HALF, BACK - 0.2]];
  sweep(out, 'trim', A, 11.45, CORNICE + 0.05, 0, 0.8, SHADE, 'ftue');
  sweep(out, 'wall', A, 13.98, 14.35, -0.45, 0, WALL, 'ftbe');
  if (detail > 1) {
    sweep(out, 'trim', A, 13.75, 13.92, 0, 0.12, PALE, 'ftue');
    sweep(out, 'trim', A, 10.55, 10.7, 0, 0.1, PALE, 'ftue');
  }
  if (detail === 3) {
    sweep(out, 'trim', A, 11.05, 11.47, 0, 0.3, PALE, 'fue');
    sweep(out, 'trim', A, 10.15, 10.28, 0, 0.07, PALE, 'ftue');
    along(A, 0.62, (G, u) => { fbox(out, 'trim', G, u - 0.11, u + 0.11, 11.2, 11.46, 0.28, 0.68, PALE, { bottom: true }); });
  }
  if (detail > 1) write(out, 'trim', look(0, FRONT - 0.1, 0, 1).P, 'TEATRO SOLIS', 0, 12.55, 0.74, 0.08, BRONZE, { room: 8, weight: 0.19 });
  // The wall behind: seven doors with windows over them between flat pillars.
  if (detail < 2) return range(7).forEach((i) => { flat(out, 'glass', W, (i - 3) * 3.5 - 0.95, (i - 3) * 3.5 + 0.95, BASE, 8.8, 0.06, GLASS); });
  flat(out, 'wall', W, -HALF + 0.3, HALF - 0.3, BASE, 9.85, 0, DEEP);
  for (let i = 0; i < 7; i++) {
    const u = (i - 3) * 3.5;
    pair(out, W, u, 0.98, BASE + 0.02, 4.9, detail);
    pair(out, W, u, 0.8, 6.5, 9, detail);
    sill(out, W, u, 0.8, 5.75, 6.5, detail);
  }
  for (let i = 0; i < 8; i++) pilaster(out, W, Math.max(-12, Math.min(12, (i - 3.5) * 3.5)), BASE, 9.8, detail, { half: 0.4, d: 0.22, color: SHADE });
}

/** Floors and steps of the portico and of both colonnades. */
function floors(out, detail) {
  const c = curve(detail),
    all = [...flip(c), ...c],
    room = [...c.slice(0, -1), [27, BACK], [HALF, BACK]];
  if (!detail) return sweep(out, 'step', all, -1.2, BASE, -0.5, 0.6, STEP, 'ft');
  const n = [0, 2, 3, 5][detail];
  for (let i = 0; i < n; i++) sweep(out, 'step', all, i === n - 1 ? -1.2 : BASE - (BASE * (i + 1)) / n - 0.02, BASE - (BASE * i) / n, i ? 0.02 + (1.5 * i) / n : -0.4, 0.1 + (1.5 * (i + 1)) / n, STEP, 'fte');
  for (const s of [-1, 1]) lid(out, 'step', room.map(([x, z]) => [s * x, z]), BASE - 0.015, FLOOR);
  lid(out, 'step', [[-HALF - 0.2, BACK], [HALF + 0.2, BACK], [HALF + 0.2, FRONT + 0.2], [-HALF - 0.2, FRONT + 0.2]], BASE - 0.015, FLOOR);
}

/** The curved colonnade in front of a wing and its balcony. */
function gallery(out, s, detail) {
  const side = (p) => (s > 0 ? p : flip(p)),
    c = side(curve(detail, 0.35)),
    room = [...curve(detail, 0.5).slice(0, -1), [26.5, BACK], [HALF, BACK]].map(([x, z]) => [s * x, z]);
  sweep(out, 'wall', c, 5.8, 7, -0.75, 0, PALE, detail ? 'fbue' : 'fu');
  sweep(out, 'trim', c, 7, BALCONY, -0.75, 0.38, SHADE, detail ? 'ftue' : 'ft');
  if (detail === 3) sweep(out, 'trim', c, 6.45, 6.58, 0, 0.08, PALE, 'ftue');
  if (detail === 3) along(c, 0.55, (F, u) => { if (F.length > 0.5) fbox(out, 'trim', F, u - 0.09, u + 0.09, 6.78, 7.01, 0, 0.28, PALE, { bottom: true }); });
  lid(out, 'trim', room, BALCONY - 0.03, FLOOR);
  lid(out, 'trim', room, 5.86, PALE, true);
  // The balustrade.
  if (detail < 2) sweep(out, 'trim', c, BALCONY - 0.05, 8.35, -0.3, 0, PALE, 'ftbe');
  else {
    sweep(out, 'trim', c, BALCONY - 0.02, BALCONY + 0.18, -0.32, 0.02, PALE, 'ftbe');
    sweep(out, 'trim', c, 8.18, 8.35, -0.32, 0.04, PALE, 'ftube');
    if (detail === 2) sweep(out, 'trim', c, BALCONY, 8.2, -0.18, -0.14, SHADE, 'fb');
    else along(c, 0.33, (F, u) => { baluster(out, F.P(u, 0, -0.15), BALCONY + 0.16, 8.2, 3); });
  }
  // The columns: pairs at both ends, single ones round the curve.
  const at = curve(3, 0.75),
    spots = [[13.65, 32.2], [13.65, 33.2], ...[0.2, 0.4, 0.6, 0.8].map((t) => { const a = Math.PI * (1 - t / 2); return [22 + 8.35 * Math.cos(a), 34 + 8.65 * Math.sin(a)]; }), [21.6, 42.65], [22.6, 42.65], [25.25, 42.65], [26.25, 42.65], [26.25, 39.4]];
  if (detail === 0) return at.length;
  for (const [x, z] of spots) {
    column(out, [s * x, z], 0.33, BASE, 5.8, detail === 3 ? 3 : 1, { order: 'corinthian', color: COLUMN });
    if (detail < 2) continue;
    abox(out, 'trim', [s * x - 0.4, BALCONY, z - 0.4 + (z > 42 ? 0.35 : 0)], [s * x + 0.4, 8.45, z + 0.4 + (z > 42 ? 0.35 : 0)], PALE);
  }
}

/** The block behind the attic with the sun in its pediment, the lantern and the flagpoles. */
function pedimentBlock(out, detail) {
  const F = look(0, BACK, 0, 1),
    w = 12.3,
    Y = 16.9;
  abox(out, 'wall', [-w, 12.4, 14.4], [w, Y, BACK], WALL);
  const rakes = [[-w - 0.45, Y], [0, 20.2], [w + 0.45, Y]];
  plate(out, 'wall', F, [[-w, Y], [0, 20.1], [w, Y]], Y - 0.1, -1.1, -0.02, WALL);
  mould(out, 'trim', F, rakes, 0.38, -1.2, 0.45, SHADE);
  if (!detail) return;
  const S = [[-w, 14.4], [-w, BACK], [w, BACK], [w, 14.4]];
  sweep(out, 'trim', S, 16.45, Y, 0, 0.45, SHADE, 'ftue');
  for (const s of [-1, 1]) {
    const [a, b] = [Math.min(s * 7.6, s * w), Math.max(s * 7.6, s * w)];
    abox(out, 'wall', [a, Y - 0.05, BACK - 1.9], [b, 18.2, BACK - 1.15], WALL);
    if (detail > 1) abox(out, 'trim', [s * 11.65 - 0.6, 18.15, BACK - 2.05], [s * 11.65 + 0.6, 18.42, BACK - 1], PALE, { bottom: true });
    if (detail > 1) lathe(out, 'trim', [s * 11.65, BACK - 1.5], [[18.4, 0.07, 0.07], [21.6, 0.04, 0.04]], 4, IRON);
  }
  // Three half-round openings, half hidden by the attic.
  for (const u of [-6.9, 0, 6.9]) pane(out, 'glass', F, arc(u, 15.25, 0.8, 0.82, 180, 0, [2, 4, 6, 10][detail]), 0.06, DARK);
  if (detail === 3) for (const u of [-6.9, 0, 6.9]) { const o = arc(u, 15.25, 0.8, 0.82, 180, 0, 10), q = arc(u, 15.25, 0.98, 1, 180, 0, 10); band(out, 'trim', F, o, q, 0.14, PALE); reveal(out, 'trim', F, q, q, 0, 0.14, PALE); }
  // The sun: a face among long and short rays.
  if (detail > 1) {
    const n = detail === 3 ? 41 : 17,
      cy = 18.25;
    for (let i = 0; i < n; i++) {
      const a = -0.24 + ((Math.PI + 0.48) * i) / (n - 1),
        [c, k] = [Math.cos(a), Math.sin(a)],
        top = Math.min(k > 0.02 ? 1.55 / k : 99, k < -0.02 ? -1.2 / k : 99, 5.7 / Math.abs(c), 1.5 + 4.4 * c * c) * (i % 2 ? 1 : 0.86),
        e = detail === 3 ? 0.075 : 0.13;
      const p = [-k * e, c * e];
      tri(out, 'trim', F.P(c * 0.4 + p[0] * 0.4, cy + k * 0.4 + p[1] * 0.4, 0.07), F.P(c * 0.4 - p[0] * 0.4, cy + k * 0.4 - p[1] * 0.4, 0.07), F.P(c * top - p[0], cy + k * top - p[1], 0.12), PALE);
      tri(out, 'trim', F.P(c * 0.4 + p[0] * 0.4, cy + k * 0.4 + p[1] * 0.4, 0.07), F.P(c * top - p[0], cy + k * top - p[1], 0.12), F.P(c * top + p[0], cy + k * top + p[1], 0.12), SHADE);
    }
    const m = detail === 3 ? 14 : 8;
    fan(out, 'trim', range(m).map((i) => F.P(0.42 * Math.cos((2 * Math.PI * i) / m), cy + 0.46 * Math.sin((2 * Math.PI * i) / m), 0.2)), PALE);
    for (let i = 0; i < m; i++) { const p = (j, d) => F.P(0.42 * Math.cos((2 * Math.PI * j) / m), cy + 0.46 * Math.sin((2 * Math.PI * j) / m), d); quad4(out, 'trim', p(i, 0), p(i + 1, 0), p(i + 1, 0.2), p(i, 0.2), PALE); }
    if (detail === 3) {
      for (const s of [-1, 1]) flat(out, 'trim', F, s * 0.15 - 0.06, s * 0.15 + 0.06, cy + 0.06, cy + 0.12, 0.25, DEEP);
      flat(out, 'trim', F, -0.03, 0.03, cy - 0.12, cy + 0.08, 0.26, DEEP);
      flat(out, 'trim', F, -0.1, 0.1, cy - 0.24, cy - 0.19, 0.25, DEEP);
    }
  }
  // The pedestal, the red lantern and the flagpole.
  const z = BACK - 0.5;
  abox(out, 'wall', [-0.72, 19.6, z - 0.72], [0.72, 21.45, z + 0.72], PALE);
  if (detail > 1) abox(out, 'trim', [-0.86, 21.35, z - 0.86], [0.86, 21.62, z + 0.86], PALE, { bottom: true });
  if (detail > 1) abox(out, 'trim', [-0.62, 21.6, z - 0.62], [0.62, 21.85, z + 0.62], PALE);
  lathe(out, 'trim', [0, z], [[21.6, 0.09, 0.09], [22.5, 0.09, 0.09], [22.55, 0.42, 0.42], [23.45, 0.48, 0.48], [23.6, 0.3, 0.3], [23.95, 0.1, 0.1]], detail > 1 ? 6 : 4, LAMP);
  if (detail === 3) for (let i = 0; i < 6; i++) { const a = (Math.PI * i) / 3; abox(out, 'trim', [0.46 * Math.cos(a) - 0.04, 22.5, z + 0.46 * Math.sin(a) - 0.04], [0.46 * Math.cos(a) + 0.04, 23.5, z + 0.46 * Math.sin(a) + 0.04], IRON); }
  if (detail > 1) lathe(out, 'trim', [0, z - 0.95], [[18.5, 0.08, 0.08], [25.6, 0.04, 0.04]], 5, IRON);
}

/** The brown roof of the auditorium with its lantern along the ridge and the parted half-round window in its gable. */
function hall(out, detail) {
  const [z0, z1] = [14.4, -13.6],
    O = [[-13.7, 14.5], [-9, 19.6], [0, 23.4], [9, 19.6], [13.7, 14.5]],
    F = look(0, z0, 0, 1);
  plate(out, 'wall', F, [[-13.1, 14.9], [-9, 19.3], [0, 23.1], [9, 19.3], [13.1, 14.9]], 12.3, z1 - z0, 0, WALL, { back: false });
  for (let i = 0; i < 4; i++) {
    const [a, b] = [O[i], O[i + 1]];
    quad4(out, 'roof', [a[0], a[1], z0 + 0.45], [b[0], b[1], z0 + 0.45], [b[0], b[1], z1], [a[0], a[1], z1], BROWN);
    if (!detail) continue;
    quad4(out, 'roof', [a[0], a[1] - 0.4, z0 + 0.45], [b[0], b[1] - 0.4, z0 + 0.45], [b[0], b[1], z0 + 0.45], [a[0], a[1], z0 + 0.45], BROWN);
    quad4(out, 'roof', [a[0], a[1] - 0.4, z0], [b[0], b[1] - 0.4, z0], [b[0], b[1] - 0.4, z0 + 0.45], [a[0], a[1] - 0.4, z0 + 0.45], BROWN);
  }
  for (const s of [-1, 1]) {
    const E = look(s * 13.7, 0, s, 0),
      [a, b] = [-s * z0 - s * 0.45, -s * z1].sort((p, q) => p - q);
    flat(out, 'roof', E, a, b, 14.1, 14.5, 0, BROWN);
    quad4(out, 'roof', E.P(a, 14.1, -0.62), E.P(b, 14.1, -0.62), E.P(b, 14.1, 0), E.P(a, 14.1, 0), BROWN);
  }
  if (!detail) return;
  // The lantern along the ridge.
  const [a, b] = [10, -10.4];
  abox(out, 'wall', [-2.6, 22, b], [2.6, 24.1, a], BROWN);
  for (const s of [-1, 1]) {
    const E = look(s * 2.6, 0, s, 0);
    if (detail > 1) for (let i = 0; i < 8; i++) flat(out, 'glass', E, (i - 3.9) * 2.45 - 1.05, (i - 3.9) * 2.45 + 1.05, 23.2, 23.95, 0.06, GLASS);
  }
  const R = [[-3.4, 24.05], [0, 24.75], [3.4, 24.05]];
  for (let i = 0; i < 2; i++) quad4(out, 'roof', [...R[i], a + 0.8], [...R[i + 1], a + 0.8], [...R[i + 1], b - 0.6], [...R[i], b - 0.6], BROWN);
  for (const [z, d] of [[a + 0.8, 1], [b - 0.6, -1]]) tri(out, 'roof', ...(d > 0 ? [[-3.4, 24.05, z], [3.4, 24.05, z], [0, 24.75, z]] : [[3.4, 24.05, z], [-3.4, 24.05, z], [0, 24.75, z]]), BROWN);
  quad4(out, 'roof', [-3.4, 24.05, b - 0.6], [3.4, 24.05, b - 0.6], [3.4, 24.05, a + 0.8], [-3.4, 24.05, a + 0.8], BROWN);
  // The window: a tall middle light and a quarter round at each side.
  if (detail < 2) return;
  const y = 17.6,
    r = 4.6,
    n = detail === 3 ? 6 : 3;
  const high = (u) => y + Math.sqrt(r * r - u * u) * 0.86;
  const lights = [[-1.15, 1.15], [1.75, 4.2], [-4.2, -1.75]];
  for (const [p, q] of lights) {
    const top = range(n + 1).map((i) => { const u = p + ((q - p) * i) / n; return [u, high(u)]; });
    pane(out, 'glass', F, [[p, y], ...top, [q, y]], 0.06, GLASS);
    if (detail < 3) continue;
    for (const u of [p + 0.06, (p * 2 + q) / 3, (p + q * 2) / 3, q - 0.06]) flat(out, 'trim', F, u - 0.06, u + 0.06, y, high(u) - 0.02, 0.12, SASH);
    for (const v of [y + 0.06, y + 1, y + 1.95, y + 2.9]) { const end = Math.sqrt(Math.max(0, r * r - ((v - y) / 0.86) * ((v - y) / 0.86))); if (Math.min(q, end) - Math.max(p, -end) > 0.4) flat(out, 'trim', F, Math.max(p, -end), Math.min(q, end), v - 0.06, v + 0.06, 0.125, SASH); }
    for (let i = 0; i < n; i++) strip(out, 'trim', F, [top[i][0], top[i][1] - 0.05], [top[i + 1][0], top[i + 1][1] - 0.05], 0.13, 0.12, SASH);
  }
}

/** The box of greenish glass over the stage, on its grey plinth. */
function stage(out, detail) {
  abox(out, 'trim', [-19, 12.3, -35.6], [19, 16.2, -13.4], STEEL);
  if (detail > 1) sweep(out, 'trim', [[19, -13.4], [19, -35.6], [-19, -35.6], [-19, -13.4]], 15.6, 16.25, -0.3, 0.14, STEEL, 'ftue');
  const [w, a, b, y, Y] = [13.9, -13.6, -33.2, 16.2, 25.2];
  abox(out, 'trim', [-w, y - 0.1, b], [w, Y, a], detail > 1 ? SEAM : JADE);
  if (detail < 1) return;
  const faces = [[look(0, a, 0, 1), 27.8, 20], [look(0, b, 0, -1), 27.8, 20], [look(w, (a + b) / 2, 1, 0), a - b, 14], [look(-w, (a + b) / 2, -1, 0), a - b, 14]];
  for (const [F, l, n] of faces) {
    if (detail === 1) { flat(out, 'glass', F, -l / 2, l / 2, y, Y, 0.06, JADE); continue; }
    const [m, k] = detail === 3 ? [n, 6] : [n / 2, 3];
    for (let i = 0; i < m; i++) for (let j = 0; j < k; j++) flat(out, 'glass', F, -l / 2 + (l * i) / m + 0.05, -l / 2 + (l * (i + 1)) / m - 0.05, y + ((Y - y) * j) / k + 0.05, y + ((Y - y) * (j + 1)) / k - 0.05, 0.06, (i * 7 + j * 5 + ((i * j) % 3)) % 4 < 2 ? JADE : JADE2);
  }
}

/** The flat roofs behind the parapets and the low metal roofs over the ends of the wings. */
function roofs(out, detail) {
  const P = offset(outline(detail), -0.3),
    k = P.findIndex(([, z]) => z < 0),
    back = P.slice(k - 1, P.length - k + 1);
  lid(out, 'trim', [[29.5, BACK], ...back.slice(1, -1), [-29.5, BACK]], 12.42, FLAT);
  for (const s of [-1, 1]) {
    const front = P.slice(1, k - 1).filter(([, z]) => z >= BACK - 0.01);
    lid(out, 'trim', [...front, [29.5, BACK]].map(([x, z]) => [s * x, z]), 12.42, FLAT);
    lid(out, 'trim', [[s * 12, BACK - 1], [s * 18.2, BACK - 1], [s * 18.2, BACK - 0.3], [s * 12, BACK - 0.3]], 12.42, FLAT);
    if (!detail) continue;
    // A low roof with a rounded end.
    const q = offset(outline(Math.min(detail, 2)), -0.75).slice(2).filter(([x, z]) => z > 30 && x > 0),
      base = [[18.45, 17], ...q, [29.15, 17]].map(([x, z]) => [s * x, 12.85, z]),
      A = [s * 23.8, 14.6, 32],
      B = [s * 23.8, 14.6, 21],
      up = (...p) => { const o = s > 0 ? p : p.slice().reverse(); fan(out, 'roof', o, GREY); };
    up(base[0], base[1], A, B);
    for (let i = 1; i + 2 < base.length; i++) up(base[i], base[i + 1], A);
    up(base.at(-2), base.at(-1), B, A);
    up(base.at(-1), base[0], B);
    sweep(out, 'trim', s > 0 ? [[29.15, 17], [18.45, 17]] : [[-18.45, 17], [-29.15, 17]], 12.4, 12.85, -0.1, 0, FLAT, 'f');
  }
}

/** The ramp up to the portico, of dark metal. */
function ramp(out, detail) {
  if (detail < 2) return;
  const [x0, x1, z0, z1] = [6.3, 7.9, FRONT + 1.4, FRONT + 9];
  quad4(out, 'trim', [x0, 0.35, z1], [x1, 0.35, z1], [x1, BASE + 0.05, z0], [x0, BASE + 0.05, z0], STEEL);
  for (const x of [x0, x1]) for (const s of [-1, 1]) {
    const p = [[x + s * 0.05, -0.5, z1], [x + s * 0.05, -0.5, z0 - 0.6], [x + s * 0.05, BASE + 0.95, z0 - 0.6], [x + s * 0.05, 0.75, z1]];
    fan(out, 'trim', s > 0 ? p : p.slice().reverse(), IRON);
  }
  for (const x of [x0, x1]) {
    quad4(out, 'trim', [x - 0.05, 0.75, z1], [x + 0.05, 0.75, z1], [x + 0.05, BASE + 0.95, z0 - 0.6], [x - 0.05, BASE + 0.95, z0 - 0.6], IRON);
    quad4(out, 'trim', [x - 0.05, -0.5, z1], [x + 0.05, -0.5, z1], [x + 0.05, 0.75, z1], [x - 0.05, 0.75, z1], IRON);
  }
}

function build(out, detail) {
  belts(out, detail);
  sides(out, detail);
  rear(out, detail);
  floors(out, detail);
  portico(out, detail);
  for (const s of [-1, 1]) gallery(out, s, detail);
  pedimentBlock(out, detail);
  hall(out, detail);
  stage(out, detail);
  roofs(out, detail);
  ramp(out, detail);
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

