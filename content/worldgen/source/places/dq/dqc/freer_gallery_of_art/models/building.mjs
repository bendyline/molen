/**
 * The Freer Gallery of Art on the National Mall (Charles A. Platt, 1923): a square palazzo of pale Milford granite, 70 by 60 m, round
 * an open court. Rusticated walls carry blind round-headed niches, small barred windows, a full Doric entablature and a balustrade; in
 * the middle of the north front three arches between flat pilasters open into a vaulted porch at the head of the steps.
 *
 * Frame (footprint.json): +X east, +Z south; the front looks north. Y = 0 is the ground at 10 m. Plan, roof lights and heights are
 * read off the 2014 airborne laser survey, the north front off a photograph; the other three sides are a guess in its manner. One
 * recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  facade,
  fan,
  lathe,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// ------------------------------------------------------------------------------------- vocabulary

const pick = (detail, ...values) => values[detail];
const range = (n) => Array.from({ length: n }, (_, i) => i);
const UP = [0, 1, 0];
const DOWN = [0, -1, 0];
const out3 = (F, k = 1) => [F.normal[0] * k, 0, F.normal[1] * k];
/** A flat patch on a wall. */
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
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
/** A box growing out of a wall: front, ends and top, an underside when asked, no back. */
function stud(out, slot, F, a, b, y, Y, d0, d1, color, { bottom = false, top = true, ends = true } = {}) {
  const P = F.P;
  quad4(out, slot, P(a, y, d1), P(b, y, d1), P(b, Y, d1), P(a, Y, d1), color);
  if (ends) {
    quad4(out, slot, P(a, y, d0), P(a, y, d1), P(a, Y, d1), P(a, Y, d0), color);
    quad4(out, slot, P(b, y, d1), P(b, y, d0), P(b, Y, d0), P(b, Y, d1), color);
  }
  if (top) quad4(out, slot, P(a, Y, d1), P(b, Y, d1), P(b, Y, d0), P(a, Y, d0), color);
  if (bottom) quad4(out, slot, P(a, y, d0), P(b, y, d0), P(b, y, d1), P(a, y, d1), color);
}
/** A free-standing box; its underside only when it hangs over something. */
function block(out, slot, x0, z0, x1, z1, y, Y, color, { bottom = false, top = true, topSlot = slot, topColor = color } = {}) {
  const F = facade([x0, z1], [1, 0]);
  stud(out, slot, F, 0, x1 - x0, y, Y, z0 - z1, 0, color, { bottom, top: false });
  quad4(out, slot, [x1, y, z0], [x0, y, z0], [x0, Y, z0], [x1, Y, z0], color);
  if (top) quad4(out, topSlot, [x0, Y, z1], [x1, Y, z1], [x1, Y, z0], [x0, Y, z0], topColor);
}
/** The corners of a rectangle, in the order `sweep` and `extrude` want them. */
const rect = (x0, z0, x1, z1) => [[x0, z0], [x0, z1], [x1, z1], [x1, z0]];
/** Moves a path outward by `d` meters, mitring its corners (rings run counterclockwise from above). */
function offset(path, d, closed = true) {
  const n = path.length;
  const dir = (q, r) => {
    const l = Math.hypot(r[0] - q[0], r[1] - q[1]);
    return [(r[0] - q[0]) / l, (r[1] - q[1]) / l];
  };
  return path.map((p, i) => {
    const a = closed || i > 0 ? path[(i + n - 1) % n] : null,
      b = closed || i + 1 < n ? path[(i + 1) % n] : null;
    const u = a ? dir(a, p) : dir(p, b),
      v = b ? dir(p, b) : u;
    const n1 = [-u[1], u[0]],
      n2 = [-v[1], v[0]];
    const k = d / (1 + n1[0] * n2[0] + n1[1] * n2[1]);
    return [p[0] + (n1[0] + n2[0]) * k, p[1] + (n1[1] + n2[1]) * k];
  });
}
/** Sweeps a profile of [outward, y, color?, slot?] along a path, from its foot to its top. */
function sweep(out, slot, path, profile, color, { closed = true } = {}) {
  const rings = profile.map(([d]) => offset(path, d, closed));
  const n = closed ? path.length : path.length - 1;
  for (let k = 0; k + 1 < profile.length; k++) {
    const [, y] = profile[k],
      [, Y, tint = color, own = slot] = profile[k + 1];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % path.length;
      const [a, b, c, e] = [rings[k][i], rings[k][j], rings[k + 1][j], rings[k + 1][i]];
      quad4(out, own, [a[0], y, a[1]], [b[0], y, b[1]], [c[0], Y, c[1]], [e[0], Y, e[1]], tint);
    }
  }
}
/** A horizontal cap over a closed plan ring, with courtyards. */
function cap(out, slot, outer, y, color, { holes = [], down = false } = {}) {
  const inner = holes.map((h) => outwardRing(h).reverse());
  if (!out.addCap(slot, 'palette:#ffffff', outwardRing(outer), inner, () => y, [0, down ? -1 : 1, 0], (p) => p, color))
    throw new Error('cap: triangulation failed');
}
/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
function arch(u, half, low, spring, rise, steps) {
  const head = Math.abs(rise - half) < 0.01 ? roundArch(half, steps * 2) : rise < half ? bowed(half, rise, steps * 2) : pointedArch(half, rise, steps);
  return [[u - half, low], ...head.map(([a, y]) => [u + a, spring + y]), [u + half, low]];
}
/** A shallow (segmental) arch head. */
function bowed(half, rise, steps) {
  const r = (half * half + rise * rise) / (2 * rise);
  return range(steps + 1).map((i) => {
    const u = -half + (2 * half * i) / steps;
    return [u, Math.sqrt(Math.max(0, r * r - u * u)) - (r - rise)];
  });
}
/** A wall panel u0..u1, y0..y1 with one arched hole in it, seen from the front or from behind. */
function pierced(out, slot, F, u0, u1, y0, y1, hole, d, color, back = false) {
  const dir = out3(F, back ? -1 : 1);
  const put = (...q) => face(out, slot, q.map(([u, y]) => F.P(u, y, d)), dir, color);
  const inner = hole.slice(1, -1);
  const [left, low] = hole[0],
    right = hole.at(-1)[0];
  if (left > u0 + 0.01) put([u0, y0], [left, y0], [left, y1], [u0, y1]);
  if (right < u1 - 0.01) put([right, y0], [u1, y0], [u1, y1], [right, y1]);
  if (low > y0 + 0.01) put([left, y0], [right, y0], [right, low], [left, low]);
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, y] = inner[i],
      [b, Y] = inner[i + 1];
    if (b - a > 1e-4) put([a, y], [b, Y], [b, y1], [a, y1]);
  }
}
/** The strip between two outlines of one arch: front at dA, back at dB (a reveal, or an archivolt). */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}
/** An outline filled in: glass, a door's darkness, a niche. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);
/** Points of an ellipse on a wall, turned so `pane` and `reveal` take it. */
const ring = (u, y, r, h, n) =>
  range(n).map((i) => [u - r * Math.cos((i / n) * 2 * Math.PI), y + h * Math.sin((i / n) * 2 * Math.PI)]);
/** A flat ring standing d proud of the wall, with its outer edge. */
function hoop(out, slot, F, u, y, r, h, w, d, n, color, base = 0) {
  const a = ring(u, y, r, h, n),
    b = ring(u, y, r + w, h + w, n);
  a.push(a[0]);
  b.push(b[0]);
  reveal(out, slot, F, b, a, d, d, color);
  reveal(out, slot, F, b, b, base, d, color);
}
/** A hipped roof over a rectangle, closed below its eaves; `gables` leaves the short ends upright. */
function hipRoof(out, slot, x0, z0, x1, z1, y, Y, color, { over = 0.5, thick = 0.25, gables = false, endSlot = slot, endColor = color } = {}) {
  const [a, b, c, e] = [x0 - over, z0 - over, x1 + over, z1 + over];
  const long = c - a >= e - b,
    half = (long ? e - b : c - a) / 2,
    inset = gables ? 0 : half;
  const [mx, mz] = [(a + c) / 2, (b + e) / 2];
  const R = long ? [[a + inset, Y, mz], [c - inset, Y, mz]] : [[mx, Y, b + inset], [mx, Y, e - inset]];
  const [p, q, r, s] = [[a, y, b], [a, y, e], [c, y, e], [c, y, b]];
  if (thick > 0) sweep(out, slot, rect(a, b, c, e), [[0, y - thick], [0, y]], color);
  if (over > 0) quad4(out, slot, [a, y - thick, b], [c, y - thick, b], [c, y - thick, e], [a, y - thick, e], color);
  const put = (pts, dir, end = false) => face(out, end && gables ? endSlot : slot, pts, dir, end && gables ? endColor : color);
  const same = Math.hypot(R[0][0] - R[1][0], R[0][2] - R[1][2]) < 0.05;
  if (long) {
    put(same ? [q, r, R[0]] : [q, r, R[1], R[0]], [0, 1, 1]);
    put(same ? [p, s, R[0]] : [p, s, R[1], R[0]], [0, 1, -1]);
    put([p, q, R[0]], [-1, 0.2, 0], true);
    put([r, s, R[1]], [1, 0.2, 0], true);
  } else {
    put(same ? [p, q, R[0]] : [p, q, R[1], R[0]], [-1, 1, 0]);
    put(same ? [r, s, R[0]] : [s, r, R[1], R[0]], [1, 1, 0]);
    put([p, s, R[0]], [0, 0.2, -1], true);
    put([q, r, R[1]], [0, 0.2, 1], true);
  }
}
/** Stairs climbing toward -d in front of a wall: `n` steps between two heights. */
function stairs(out, slot, F, a, b, y, Y, d0, d1, n, color) {
  for (const i of range(n)) {
    const lo = y + ((Y - y) * i) / n,
      hi = y + ((Y - y) * (i + 1)) / n,
      dA = d1 + ((d0 - d1) * i) / n,
      dB = d1 + ((d0 - d1) * (i + 1)) / n;
    flat(out, slot, F, a, b, i ? lo : lo - 1.2, hi, dA, color);
    quad4(out, slot, F.P(a, hi, dA), F.P(b, hi, dA), F.P(b, hi, dB), F.P(a, hi, dB), color);
    face(out, slot, [F.P(a, y - 1.2, dA), F.P(a, hi, dA), F.P(a, hi, dB), F.P(a, y - 1.2, dB)], [-F.along[0], 0, -F.along[1]], color);
    face(out, slot, [F.P(b, y - 1.2, dA), F.P(b, hi, dA), F.P(b, hi, dB), F.P(b, y - 1.2, dB)], [F.along[0], 0, F.along[1]], color);
  }
}
/** A ring of wedge blocks standing `d` proud round an arch of radius r, out to R. */
function wedges(out, F, u, spring, r, R, detail, { color, slot = 'stone', d = 0.22, n = pick(detail, 3, 3, 5, 13), step = 0.05 } = {}) {
  if (detail < 2) return;
  const at = (rad, a) => [u - rad * Math.cos(a), spring + rad * Math.sin(a)];
  for (const i of range(n)) {
    const g = detail > 2 ? 0.07 : 0,
      a = ((i + g) * Math.PI) / n,
      b = ((i + 1 - g) * Math.PI) / n,
      e = d + (detail > 2 && i % 2 ? step : 0);
    const [p, q, s, t] = [at(r, a), at(R, a), at(R, b), at(r, b)];
    quad4(out, slot, F.P(...p, e), F.P(...t, e), F.P(...s, e), F.P(...q, e), color);
    if (detail < 3) continue;
    quad4(out, slot, F.P(...q, 0), F.P(...q, e), F.P(...s, e), F.P(...s, 0), color);
    quad4(out, slot, F.P(...p, 0), F.P(...p, e), F.P(...q, e), F.P(...q, 0), color);
    quad4(out, slot, F.P(...s, 0), F.P(...s, e), F.P(...t, e), F.P(...t, 0), color);
  }
}
/** A light three-sided bar between two points, open at its hidden ends. */
function strut(out, slot, a, b, w, color) {
  const d = b.map((v, i) => v - a[i]),
    l = Math.hypot(...d),
    t = d.map((v) => v / l);
  const e = Math.abs(t[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0];
  let u = [t[1] * e[2] - t[2] * e[1], t[2] * e[0] - t[0] * e[2], t[0] * e[1] - t[1] * e[0]];
  const m = Math.hypot(...u);
  u = u.map((v) => v / m);
  const v = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]];
  const at = (p, i) => {
    const c = Math.cos((i * 2 * Math.PI) / 3) * w * 0.6,
      s = Math.sin((i * 2 * Math.PI) / 3) * w * 0.6;
    return p.map((q, k) => q + u[k] * c + v[k] * s);
  };
  for (const i of range(3)) quad4(out, slot, at(a, i), at(a, i + 1), at(b, i + 1), at(b, i), color);
}
/** The part of a convex polygon in space on the kept side of upright planes [nx, nz, c]: nx x + nz z <= c. */
function clip(points, planes) {
  let p = points;
  for (const [nx, nz, c] of planes) {
    const f = ([x, , z]) => nx * x + nz * z - c,
      q = [];
    p.forEach((a, i) => {
      const b = p[(i + 1) % p.length],
        u = f(a),
        v = f(b);
      if (u <= 0) q.push(a);
      if (u < -1e-6 !== v < -1e-6 && Math.abs(u - v) > 1e-6 && Math.abs(u) > 1e-6 && Math.abs(v) > 1e-6) q.push(a.map((w, k) => w + ((b[k] - w) * u) / (u - v)));
    });
    p = q;
    if (p.length < 3) return [];
  }
  return p.filter((a, i) => {
    const b = p[(i + 1) % p.length];
    return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) > 0.02;
  });
}
/** A skin between two lines in space with the same stations, looking the way `dir` (or its function of the station) points. */
function skin(out, slot, A, B, dir, color, { planes = null, closed = false } = {}) {
  const n = closed ? A.length : A.length - 1;
  for (const i of range(n)) {
    const j = (i + 1) % A.length,
      d = typeof dir === 'function' ? dir(i) : dir;
    let p = [A[i], A[j], B[j], B[i]].filter((a, k, all) => {
      const b = all[(k + 1) % 4];
      return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) > 0.02;
    });
    if (planes) p = clip(p, planes);
    if (p.length < 3) continue;
    const tint = typeof color === 'function' ? color(i) : color;
    if (p.length === 4) {
      // Two triangles, since the four corners are seldom in one plane.
      face(out, slot, [p[0], p[1], p[2]], d, tint);
      face(out, slot, [p[0], p[2], p[3]], d, tint);
    } else face(out, slot, p, d, tint);
  }
}
export const surfaces = {
  granite: { slot: 'wall', graph: 'stone_granite', roughness: 0.8 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.9 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.55 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};

const STONE = rgb('cdbea9'),
  PALE = rgb('d8cbb8'),
  SHADE = rgb('a49682'),
  JOINT = rgb('988a77'),
  TONES = [rgb('cdbea9'), rgb('c4b49e'), rgb('d3c6b3'), rgb('c8baa6'), rgb('bfb09b')];
const LEAD = rgb('8d938f'),
  DECK = rgb('a7a59d'),
  LIGHT = rgb('b4c0c2'),
  DARK = rgb('2c2a28'),
  BARK = rgb('33251d'),
  GREEN = rgb('6f9c8c'),
  GLOBE = rgb('f1ecdc'),
  LEAF = rgb('56703f');

/** The outside wall, counterclockwise from above, starting at the north-west corner. */
const PLAN = [[-35.1, -28.7], [-35.1, 28.3], [-11.2, 28.3], [-11.2, 29.4], [9.7, 29.4], [9.7, 28.3], [34.9, 28.3], [34.9, -28.7], [20.9, -28.7], [20.9, -31.9], [11.5, -31.9], [11.5, -31.4], [-11.5, -31.4], [-11.5, -31.9], [-20.9, -31.9], [-20.9, -28.7]];
/** Middles of the niches along each wall of PLAN. */
const NICHES = [[4.75, 14.25, 23.75, 33.25, 42.75, 52.25], [6.2, 17.7], [], [4.3, 16.6], [], [7.4, 18.9], [4.75, 14.25, 23.75, 33.25, 42.75, 52.25], [7], [], [4.7], [], [], [], [4.7], [], [7.1]];
const PORCH = 11, // the wall of PLAN with the three arches
  SOUTH = 3;
const [SPRING, SILL, WALL, FRIEZE, CORNICE, RAIL] = [5.85, 3.25, 8.9, 9.6, 11.5, 13.85];
const edge = (i) => wallFace(PLAN[i], PLAN[(i + 1) % PLAN.length]);
const tone = (i, k) => TONES[(((i * 7 + k * 13 + ((i * k) % 5) * 3) % 11) + 11) % 5];

/** Rows of rough blocks between two heights, stopping at `free(y, Y)`: a list of [from, to]. */
function blocks(out, F, y, Y, rows, detail, free, seed) {
  const fine = detail > 2,
    n = fine ? rows : Math.max(1, Math.round(rows / 2)),
    gap = fine ? 0.03 : 0,
    size = fine ? 1.3 : 2.6;
  for (const i of range(n)) {
    const lo = y + ((Y - y) * i) / n,
      hi = y + ((Y - y) * (i + 1)) / n;
    for (const [a, b] of free(lo, hi)) {
      if (b - a < 0.12) continue;
      const m = Math.max(1, Math.round((b - a) / size));
      const cuts = [a, ...range(m - (i % 2 ? 0 : 1)).map((k) => a + ((b - a) * (k + (i % 2 ? 0.5 : 1))) / m), b];
      for (const k of range(cuts.length - 1)) flat(out, 'granite', F, cuts[k] + gap, cuts[k + 1] - gap, lo + gap, hi - gap, 0.07, tone(i + seed, k));
    }
  }
}

/** Free lengths of wall between `spots`, each [middle, half width]. */
const between = (L, spots) => {
  const marks = [0, ...spots.flatMap(([u, h]) => (h > 0 ? [u - h, u + h] : [])), L];
  return range(marks.length / 2).map((i) => [marks[2 * i], marks[2 * i + 1]]);
};

/** A blind niche with its ring of long wedge stones, and the small barred window at the ground under it. */
function niche(out, F, u, detail) {
  const steps = pick(detail, 2, 2, 4, 7),
    hole = arch(u, 0.85, SILL, SPRING, 0.85, steps);
  if (detail < 2) {
    pane(out, 'granite', F, hole, 0.14, SHADE);
    if (detail) flat(out, 'glass', F, u - 0.62, u + 0.62, 0.55, 2, 0.14, DARK);
    return;
  }
  reveal(out, 'granite', F, hole, hole, 0, -0.55, SHADE);
  pane(out, 'granite', F, hole, -0.55, tone(3, 1));
  face(out, 'granite', [F.P(u - 0.85, SILL, 0), F.P(u + 0.85, SILL, 0), F.P(u + 0.85, SILL, -0.55), F.P(u - 0.85, SILL, -0.55)], UP, PALE);
  // The moulded ring and its imposts.
  const rim = arch(u, 1.12, SPRING, SPRING, 1.12, steps),
    lip = arch(u, 0.85, SPRING, SPRING, 0.85, steps);
  reveal(out, 'granite', F, rim, lip, 0.16, 0.16, PALE);
  reveal(out, 'granite', F, rim, rim, 0, 0.16, PALE);
  reveal(out, 'granite', F, lip, lip, 0.16, 0, SHADE);
  for (const s of [-1, 1]) {
    const [a, b] = [u + s * 0.85, u + s * 1.3].sort((p, q) => p - q);
    stud(out, 'granite', F, a, b, SPRING - 0.35, SPRING, 0, 0.18, PALE, { bottom: true });
    flat(out, 'granite', F, a, b - 0.06, SILL, SPRING - 0.35, 0.07, tone(2, s + 1));
  }
  const ground = (r) => arch(u, r, SPRING, SPRING, r, steps);
  reveal(out, 'granite', F, ground(2.95), ground(1.1), 0.045, 0.045, STONE);
  wedges(out, F, u, SPRING, 1.14, 2.45, detail, { color: detail > 2 ? tone(5, 2) : STONE, slot: 'granite', d: 0.07, n: detail > 2 ? 11 : 6, step: 0.025 });
  // The window at the ground.
  flat(out, 'granite', F, u - 1, u + 1, 0.4, 2.75, 0.06, PALE);
  flat(out, 'glass', F, u - 0.62, u + 0.62, 0.55, 2, 0.11, DARK);
  if (detail < 3) return;
  for (const v of [-0.31, 0, 0.31]) flat(out, 'metal', F, u + v - 0.02, u + v + 0.02, 0.55, 2, 0.16, LEAD);
  for (const y of [0.85, 1.27, 1.7]) flat(out, 'metal', F, u - 0.62, u + 0.62, y - 0.02, y + 0.02, 0.17, LEAD);
  hoop(out, 'granite', F, u, 2.4, 0.05, 0.05, 0.07, 0.13, 8, SHADE, 0.06);
}

/** One rusticated wall from the ground to the entablature. */
function wall(out, i, detail) {
  const F = edge(i),
    L = F.length,
    at = NICHES[i];
  const door = i === SOUTH ? L / 2 : null;
  if (detail < 2) {
    flat(out, 'granite', F, 0, L, -1.5, WALL, 0, STONE);
    for (const u of at) niche(out, F, u, detail);
    if (door) pane(out, 'glass', F, arch(door, 1.5, 0.3, 4.6, 1.5, 2), 0.14, DARK);
    return;
  }
  const back = detail > 2 ? JOINT : SHADE;
  // The wall behind the blocks, open at the niches.
  let from = 0;
  for (const u of at) {
    flat(out, 'granite', F, from, u - 1.3, -1.5, WALL, 0, back);
    pierced(out, 'granite', F, u - 1.3, u + 1.3, -1.5, WALL, arch(u, 0.85, SILL, SPRING, 0.85, pick(detail, 2, 2, 4, 7)), 0, back);
    from = u + 1.3;
  }
  flat(out, 'granite', F, from, L, -1.5, WALL, 0, back);
  const spots = (half) => [...at.map((u) => [u, half]), ...(door ? [[door, 0]] : [])].sort((p, q) => p[0] - q[0]);
  const withDoor = (list, y) => list.map(([u, h]) => [u, u === door ? (y < 4.6 ? 1.95 : Math.sqrt(Math.max(0, 9 - (y - 4.6) ** 2))) : h]);
  blocks(out, F, 0.4, 2.75, 5, detail, (y) => between(L, withDoor(spots(1), y)), i);
  blocks(out, F, SILL, WALL, 12, detail, (y) => between(L, withDoor(spots(y < SPRING - 0.1 ? 1.3 : Math.sqrt(Math.max(0, 2.45 ** 2 - (y - SPRING) ** 2))), y)), i + 40);
  for (const u of at) niche(out, F, u, detail);
  // Plinth and the string course with its running wave.
  for (const [a, b] of door ? [[0, door - 1.95], [door + 1.95, L]] : [[0, L]]) {
    stud(out, 'granite', F, a, b, -1.5, 0.4, 0, 0.16, PALE);
    stud(out, 'granite', F, a, b, 2.75, SILL, 0, 0.13, PALE, { bottom: true });
    if (detail < 3 || b - a < 2) continue;
    const n = Math.round((b - a) / 0.62);
    for (const k of range(n)) hoop(out, 'granite', F, a + ((k + 0.5) * (b - a)) / n, 2.98, 0.07, 0.07, 0.05, 0.17, 5, STONE, 0.16);
  }
  if (L > 9) for (const [a, b] of [[0, 1.1], [L - 1.1, L]]) {
    stud(out, 'granite', F, a, b, 8.35, 8.62, 0, 0.16, PALE, { bottom: true });
    stud(out, 'granite', F, a, b, 8.62, WALL, 0, 0.3, PALE, { bottom: true });
  }
  if (!door) return;
  // The south door: one arch, a dark door, three steps.
  const hole = arch(door, 1.5, 0.35, 4.6, 1.5, 6),
    rim = arch(door, 1.95, 0.35, 4.6, 1.95, 6);
  pane(out, 'glass', F, hole, 0.08, DARK);
  reveal(out, 'granite', F, rim, hole, 0.2, 0.2, PALE);
  reveal(out, 'granite', F, rim, rim, 0, 0.2, PALE);
  reveal(out, 'granite', F, hole, hole, 0.2, 0.05, SHADE);
  reveal(out, 'granite', F, arch(door, 3.5, 4.6, 4.6, 3.5, 6), arch(door, 1.9, 4.6, 4.6, 1.9, 6), 0.045, 0.045, STONE);
  wedges(out, F, door, 4.6, 1.97, 3, detail, { color: tone(5, 2), slot: 'granite', d: 0.07, n: detail > 2 ? 13 : 7, step: 0.025 });
  flat(out, 'metal', F, door - 1.4, door - 0.04, 0.4, 3.9, 0.14, BARK);
  flat(out, 'metal', F, door + 0.04, door + 1.4, 0.4, 3.9, 0.14, BARK);
  flat(out, 'granite', F, door - 1.5, door + 1.5, 3.95, 4.3, 0.17, PALE);
  stairs(out, 'granite', F, door - 2.6, door + 2.6, 0, 0.36, 0, 1.2, 3, PALE);
}

/** Capped flat pier of the porch, on its pedestal. */
function pier(out, F, u, detail, floor) {
  const h = 0.6;
  if (detail < 2) return flat(out, 'granite', F, u - h, u + h, floor, WALL, 0.14, PALE);
  stud(out, 'granite', F, u - h, u + h, floor, 8.4, 0, 0.16, PALE, { top: false });
  stud(out, 'granite', F, u - h - 0.14, u + h + 0.14, floor - 0.6, floor + 0.68, 0, 0.36, STONE);
  stud(out, 'granite', F, u - h - 0.04, u + h + 0.04, 8.25, 8.33, 0, 0.2, PALE, { bottom: true });
  stud(out, 'granite', F, u - h - 0.1, u + h + 0.1, 8.45, 8.66, 0, 0.26, PALE, { bottom: true });
  stud(out, 'granite', F, u - h - 0.22, u + h + 0.22, 8.66, WALL, 0, 0.4, PALE, { bottom: true });
}

/** The three arches, the vaulted porch behind them, the steps and the two lamps. */
function porch(out, detail) {
  const F = facade([0, -31.4], [-1, 0]),
    P = F.P,
    B = 5.44,
    R = 2.1,
    [floor, spring] = [1.25, 5.98],
    deep = -5.2,
    skin = -0.9;
  const bays = [-1, 0, 1].map((k) => k * B);
  if (detail < 2) {
    flat(out, 'granite', F, -11.5, 11.5, -1.5, WALL, 0, PALE);
    for (const u of bays) {
      pane(out, 'granite', F, arch(u, R, floor, spring, R, 2), 0.12, rgb('7d705f'));
      if (detail && !u) flat(out, 'glass', F, -1.1, 1.1, floor, 5.2, 0.24, BARK);
    }
    if (detail) for (const s of [-1.5, -0.5, 0.5, 1.5]) pier(out, F, s * B, detail, floor);
    stairs(out, 'granite', F, -10.8, 10.8, 0.1, 1.25, 0, 3.9, detail ? 3 : 1, PALE);
    return;
  }
  const steps = detail > 2 ? 9 : 4;
  for (const u of bays) {
    const hole = arch(u, R, floor, spring, R, steps),
      rim = arch(u, R + 0.32, spring, spring, R + 0.32, steps),
      lip = arch(u, R, spring, spring, R, steps);
    pierced(out, 'granite', F, u - B / 2, u + B / 2, floor, WALL, hole, 0, PALE);
    reveal(out, 'granite', F, hole, hole, 0, skin, STONE);
    pierced(out, 'granite', F, u - B / 2, u + B / 2, floor, WALL, hole, skin, STONE, true);
    // Moulded ring, imposts, scroll at the crown.
    reveal(out, 'granite', F, rim, lip, 0.1, 0.1, PALE);
    reveal(out, 'granite', F, rim, rim, 0, 0.1, SHADE);
    stud(out, 'granite', F, u - 0.17, u + 0.17, spring + R - 0.05, spring + R + 0.46, 0, 0.3, PALE, { bottom: true });
    for (const s of [-1, 1]) {
      if (detail > 2) {
        stud(out, 'granite', F, u + s * 0.09 - 0.07, u + s * 0.09 + 0.07, spring + R + 0.02, spring + R + 0.4, 0.3, 0.35, STONE, { bottom: true });
        hoop(out, 'granite', F, u + s * 1.86, 7.9, 0.1, 0.1, 0.1, 0.09, 10, PALE);
        pane(out, 'granite', F, ring(u + s * 1.86, 7.9, 0.07, 0.07, 6), 0.1, PALE);
      }
      // Impost block, on the jamb behind the pier.
      const [a, b] = [u + s * (R - 0.07), u + s * (R + 0.02)].sort((p, q) => p - q);
      stud(out, 'granite', F, a, b, spring - 0.3, spring, skin, 0.13, PALE, { bottom: true });
    }
    // A cross vault over the bay.
    const [n, m] = detail > 2 ? [12, 10] : [6, 4],
      H = B / 2,
      D = (skin - deep) / 2,
      mid = (skin + deep) / 2,
      rise = 2.35;
    const top = (a, d) => spring + rise * Math.sqrt(Math.max(0, 1 - Math.min(Math.abs(a / H), Math.abs(d / D)) ** 2));
    const [us, ds] = [range(n + 1).map((i) => -H * Math.cos((i * Math.PI) / n)), range(m + 1).map((i) => -D * Math.cos((i * Math.PI) / m))];
    for (const i of range(n)) for (const j of range(m)) {
      const q = [[us[i], ds[j]], [us[i + 1], ds[j]], [us[i + 1], ds[j + 1]], [us[i], ds[j + 1]]].map(([a, d]) => P(u + a, top(a, d), mid + d));
      face(out, 'granite', [q[0], q[1], q[2]], DOWN, STONE);
      face(out, 'granite', [q[0], q[2], q[3]], DOWN, STONE);
    }
  }
  // Back and end walls, floor.
  const E = 1.5 * B;
  flat(out, 'granite', F, -E, E, floor, WALL, deep, STONE);
  for (const s of [-1, 1]) face(out, 'granite', [P(s * E, floor, skin), P(s * E, WALL, skin), P(s * E, WALL, deep), P(s * E, floor, deep)], [-s * F.along[0], 0, 0], STONE);
  face(out, 'granite', [P(-E, floor, 0.42), P(E, floor, 0.42), P(E, floor, deep), P(-E, floor, deep)], UP, SHADE);
  // The door.
  flat(out, 'granite', F, -1.62, 1.62, floor, 5.75, deep + 0.08, PALE);
  stud(out, 'granite', F, -1.8, 1.8, 5.55, 5.85, deep, deep + 0.35, PALE, { bottom: true });
  for (const s of [-1, 1]) {
    const [a, b] = [s * 0.03, s * 1.22].sort((p, q) => p - q);
    flat(out, 'metal', F, a, b, floor + 0.02, 5.3, deep + 0.14, BARK);
    if (detail > 2) for (const [y, Y] of [[1.45, 2.1], [2.25, 3.7], [3.85, 5.15]]) flat(out, 'metal', F, a + 0.16, b - 0.16, y, Y, deep + 0.2, rgb('46352a'));
  }
  // A barred window and a medallion in each side bay.
  for (const s of [-1, 1]) {
    const u = s * B;
    flat(out, 'granite', F, u - 0.72, u + 0.72, 3.35, 5.35, deep + 0.07, PALE);
    flat(out, 'glass', F, u - 0.52, u + 0.52, 3.55, 5.15, deep + 0.13, DARK);
    if (detail > 2) {
      const bar = (a, y, b, Y) => pane(out, 'metal', F, [[a - 0.022, y], [b - 0.022, Y], [b + 0.022, Y], [a + 0.022, y]], deep + 0.2, rgb('8a7d68'));
      for (const k of range(4)) {
        const y = 3.55 + k * 0.4;
        for (const q of [-0.5, -0.17, 0.17]) {
          bar(u + q, y, u + q + 0.33, y + 0.4);
          bar(u + q + 0.33, y, u + q, y + 0.4);
        }
      }
    }
  }
  for (const u of bays) if (detail > 2) {
    hoop(out, 'granite', F, u, 7.35, 0.33, 0.42, 0.1, deep + 0.1, 12, PALE, deep);
    pane(out, 'granite', F, ring(u, 7.35, 0.18, 0.3, 8), deep + 0.08, SHADE);
  }
  // Plain bays beside the arches, and the wall under the porch.
  flat(out, 'granite', F, -11.5, 11.5, -1.5, floor, 0, STONE);
  for (const s of [-1, 1]) {
    const span = (a, b) => [s * a, s * b].sort((p, q) => p - q);
    flat(out, 'granite', F, ...span(E, 11.5), floor, WALL, 0, STONE);
    const [a, b] = span(9, 10.6);
    flat(out, 'granite', F, a, b, 5.85, 8.15, 0.07, PALE);
    flat(out, 'granite', F, a, b, floor + 0.3, 5.15, 0.07, PALE);
    stud(out, 'granite', F, a - 0.1, b + 0.1, 5.3, 5.62, 0, 0.14, PALE, { bottom: true });
    const [c, d] = span(10.75, 11.5);
    stud(out, 'granite', F, c, d, -1.5, 8.45, 0, 0.12, PALE, { top: false });
    stud(out, 'granite', F, c - 0.1, d + 0.1, 8.45, WALL, 0, 0.3, PALE, { bottom: true });
    // Lamp on its block at the end of the steps.
    const x = -s * 11.75,
      z = -34.7;
    block(out, 'granite', x - 0.78, z - 0.78, x + 0.78, z + 0.78, -1.2, 0.72, STONE);
    block(out, 'granite', x - 0.62, z - 0.62, x + 0.62, z + 0.62, 0.72, 0.95, PALE);
    const n = detail > 2 ? 10 : 5;
    lathe(out, 'metal', [x, z], [[0.95, 0.42, 0.42], [1.12, 0.4, 0.4], [1.25, 0.2, 0.2], [1.5, 0.3, 0.3], [1.62, 0.17, 0.17], [2.6, 0.14, 0.14], [2.95, 0.2, 0.2], [3.2, 0.11, 0.11], [3.35, 0.2, 0.2]], n, GREEN);
    lathe(out, 'glass', [x, z], [[3.33, 0.12, 0.12], [3.45, 0.26, 0.26], [3.66, 0.33, 0.33], [3.87, 0.26, 0.26], [3.98, 0.08, 0.08]], n, GLOBE);
    lathe(out, 'metal', [x, z], [[3.96, 0.1, 0.1], [4.2, 0, 0]], 5, GREEN);
  }
  for (const s of [-1.5, -0.5, 0.5, 1.5]) pier(out, F, s * B, detail, floor);
  // Steps in two flights with a landing between.
  const n = detail > 2 ? 4 : 2;
  stairs(out, 'granite', F, -9, 9, 0.68, floor, 0.42, 1.5, n, PALE);
  face(out, 'granite', [P(-10.9, 0.68, 0), P(10.9, 0.68, 0), P(10.9, 0.68, 2.8), P(-10.9, 0.68, 2.8)], UP, STONE);
  stairs(out, 'granite', F, -10.9, 10.9, 0.05, 0.68, 2.8, 4, n, PALE);
  for (const s of [-1, 1]) face(out, 'granite', [P(s * 10.9, -1.2, 0), P(s * 10.9, 0.68, 0), P(s * 10.9, 0.68, 2.8), P(s * 10.9, -1.2, 2.8)], [s * F.along[0], 0, 0], STONE);
  if (detail < 3) return;
  // The name, as rows of short strokes, and the hanging lantern.
  let u = 1.93;
  for (const word of [5, 7, 2, 3]) {
    for (const k of range(word)) {
      flat(out, 'granite', F, u - 0.03, u, 8.6, 8.84, 0.05, JOINT);
      if (k % 2) flat(out, 'granite', F, u - 0.14, u - 0.03, 8.8, 8.84, 0.05, JOINT);
      else flat(out, 'granite', F, u - 0.14, u - 0.11, 8.6, 8.84, 0.05, JOINT);
      u -= 0.205;
    }
    u -= 0.14;
  }
  const at = [0, -31.4 + 0.5];
  lathe(out, 'metal', at, [[6.75, 0.025, 0.025], [8.4, 0.025, 0.025]], 3, DARK);
  lathe(out, 'metal', at, [[5.75, 0.03, 0.03], [5.85, 0.2, 0.2], [6.1, 0.33, 0.33], [6.35, 0.3, 0.3], [6.55, 0.14, 0.14], [6.75, 0.04, 0.04]], 8, rgb('6a6552'));
  lathe(out, 'metal', at, [[6.12, 0.33, 0.33], [6.12, 0.46, 0.46], [6.17, 0.46, 0.46], [6.17, 0.33, 0.33]], 12, DARK);
}

/** The Doric entablature: triglyphs with their drops, and an ornament in every field between. */
function frieze(out, detail) {
  const whole = pick(detail, 0, 1, 2, 3);
  const profile = whole < 2
    ? [[0, WALL], [0.06, WALL], [0.06, 10.8], [1, 11.15], [1, CORNICE], [-0.15, CORNICE]]
    : [[0, WALL], [0.08, WALL], [0.08, 9.45], [0.2, 9.45], [0.2, FRIEZE], [0.06, FRIEZE], [0.06, 10.72], [0.26, 10.72], [0.3, 10.92], [0.85, 10.96], [0.85, 11.16], [1.04, 11.38], [1.04, CORNICE], [-0.15, CORNICE + 0.06]];
  sweep(out, 'granite', PLAN, profile, whole < 2 ? PALE : STONE);
  if (detail < 2) return;
  for (const i of range(PLAN.length)) {
    const F = edge(i),
      n = Math.max(1, Math.round(F.length / 1.35)),
      w = F.length / n;
    if (F.length < 1) continue;
    for (const k of range(n)) {
      const u = (k + 0.5) * w;
      if (detail < 3) {
        flat(out, 'granite', F, u - 0.29, u + 0.29, FRIEZE, 10.72, 0.16, PALE);
        continue;
      }
      stud(out, 'granite', F, u - 0.29, u + 0.29, FRIEZE, 10.72, 0.06, 0.17, PALE, { top: false });
      for (const s of [-1, 1]) flat(out, 'granite', F, u + s * 0.1 - 0.035, u + s * 0.1 + 0.035, FRIEZE + 0.02, 10.55, 0.21, JOINT);
      stud(out, 'granite', F, u - 0.29, u + 0.29, 9.33, 9.45, 0.08, 0.19, PALE, { bottom: true, top: false });
      if (k === n - 1) continue;
      const m = u + w / 2,
        y = (FRIEZE + 10.72) / 2,
        kind = (k + i) % 4;
      const shape = (pts, d, color) => pane(out, 'granite', F, pts.map(([a, b]) => [m + a, y + b]), d, color);
      if (kind % 2 === 0) {
        pane(out, 'granite', F, ring(m, y, 0.34, 0.4, 10), 0.13, PALE);
        hoop(out, 'granite', F, m, y, 0.18, 0.21, 0.04, 0.17, 8, SHADE, 0.13);
      } else if (kind === 1) shape([[-0.1, -0.42], [-0.12, -0.3], [-0.28, 0], [-0.2, 0.25], [-0.26, 0.42], [0.26, 0.42], [0.2, 0.25], [0.28, 0], [0.12, -0.3], [0.1, -0.42]], 0.14, PALE);
      else shape([[-0.24, -0.4], [-0.36, -0.12], [-0.1, 0], [-0.2, 0.4], [0.22, 0.36], [0.12, 0], [0.38, -0.1], [0.24, -0.4]], 0.14, PALE);
    }
  }
}

/** The parapet: solid over the porch, elsewhere pairs of open balustrades over each niche. */
function parapet(out, detail) {
  const [y0, y1, y2] = [CORNICE, 12.05, 13.38],
    [f, b] = [-0.18, -1];
  if (detail < 2) {
    sweep(out, 'granite', PLAN, [[-0.15, y0], [-0.15, RAIL], [b, RAIL], [b, y0]], STONE);
    if (detail) for (const i of range(PLAN.length)) for (const u of NICHES[i]) flat(out, 'granite', edge(i), u - 2.9, u + 2.9, y1, y2, -0.02, SHADE);
    return;
  }
  sweep(out, 'granite', PLAN, [[-0.1, y0], [-0.1, y1 - 0.12], [f, y1], [b, y1], [b - 0.08, y1 - 0.12], [b - 0.08, y0]], PALE);
  sweep(out, 'granite', PLAN, [[b, y2], [f, y2], [-0.06, y2 + 0.1], [-0.06, RAIL - 0.08], [-0.12, RAIL], [b - 0.06, RAIL], [b - 0.06, y2 + 0.1], [b, y2]], PALE);
  const gaps = range(PLAN.length).flatMap((i) => NICHES[i].flatMap((u) => [[i, u - 2.95, u - 0.42], [i, u + 0.42, u + 2.95]]));
  if (detail < 3) {
    sweep(out, 'granite', PLAN, [[f, y1], [f, y2]], STONE);
    sweep(out, 'granite', PLAN, [[b, y2], [b, y1]], STONE);
    for (const [i, a, c] of gaps) flat(out, 'granite', edge(i), a, c, y1 + 0.05, y2 - 0.05, f + 0.06, SHADE);
  } else {
    // Solid lengths run from one opening round any corners to the next.
    for (const g of range(gaps.length)) {
      const [i, , from] = gaps[g],
        [j, to] = gaps[(g + 1) % gaps.length];
      const point = (k, u) => {
        const q = edge(k).P(u, 0, 0);
        return [q[0], q[2]];
      };
      const path = [point(i, from)];
      for (let k = i; k !== j; k = (k + 1) % PLAN.length) path.push(PLAN[(k + 1) % PLAN.length]);
      path.push(point(j, to));
      sweep(out, 'granite', path, [[f, y1], [f, y2]], STONE, { closed: false });
      sweep(out, 'granite', path, [[b, y2], [b, y1]], STONE, { closed: false });
    }
    for (const [i, a, c] of gaps) {
      const F = edge(i);
      for (const [u, s] of [[a, 1], [c, -1]]) face(out, 'granite', [F.P(u, y1, f), F.P(u, y2, f), F.P(u, y2, b), F.P(u, y1, b)], [s * F.along[0], 0, s * F.along[1]], SHADE);
      const n = 6;
      for (const k of range(n)) {
        const p = F.P(a + ((k + 0.5) * (c - a)) / n, 0, (f + b) / 2);
        lathe(out, 'granite', [p[0], p[2]], [[y1, 0.13, 0.13], [y1 + 0.2, 0.09, 0.09], [y1 + 0.48, 0.17, 0.17], [y1 + 1, 0.08, 0.08], [y2, 0.13, 0.13]], 5, PALE, { capTop: false });
      }
    }
  }
  // Strips over the piers of the porch.
  const F = edge(PORCH);
  for (const s of [-1.5, -0.5, 0.5, 1.5]) stud(out, 'granite', F, 11.5 + s * 5.44 - 0.62, 11.5 + s * 5.44 + 0.62, y0, y2 + 0.1, f, 0.02, PALE, { top: false });
}

/** A long low roof light: metal curb, glass in two slopes, ribs. */
function light(out, x0, z0, x1, z1, eave, top, detail) {
  block(out, 'roof', x0, z0, x1, z1, CORNICE, eave, LEAD, { top: false });
  hipRoof(out, 'glass', x0, z0, x1, z1, eave, top, LIGHT, { over: 0, thick: 0 });
  if (detail < 2) return;
  const long = x1 - x0 >= z1 - z0,
    half = (long ? z1 - z0 : x1 - x0) / 2,
    [a, b] = long ? [x0, x1] : [z0, z1],
    mid = long ? (z0 + z1) / 2 : (x0 + x1) / 2;
  const at = (u, y, v) => (long ? [u, y, v] : [v, y, u]);
  strut(out, 'metal', at(a + half, top, mid), at(b - half, top, mid), detail > 2 ? 0.14 : 0.25, LEAD);
  if (detail < 3) return;
  const n = Math.max(1, Math.round((b - a - 2 * half) / 1.6));
  for (const k of range(n + 1)) {
    const u = a + half + ((b - a - 2 * half) * k) / n;
    for (const s of [-1, 1]) strut(out, 'metal', at(u, eave, mid + s * half), at(u, top, mid), 0.09, LEAD);
  }
}

/** Roof decks, roof lights, and the court with its arcades. */
function inside(out, detail) {
  const outer = offset(PLAN, -0.9),
    well = rect(-13.9, -12, 13.5, 17.9),
    court = rect(-9.4, -6.8, 9.5, 13.5),
    turned180 = (r) => r.slice().reverse();
  cap(out, 'roof', outer, CORNICE + 0.05, DECK, { holes: [well] });
  sweep(out, 'granite', turned180(well), [[0, 9.3], [0, 12.8], [-0.4, 12.8], [-0.4, CORNICE]], STONE);
  cap(out, 'roof', well, 9.45, DECK, { holes: [court] });
  cap(out, 'granite', court, 2.95, SHADE);
  const walls = turned180(court);
  sweep(out, 'granite', walls, detail < 2 ? [[0, 8.8], [0, 10.6], [-0.4, 10.6], [-0.4, 9.4]] : [[0, 8.8], [0.12, 8.8], [0.12, 9.1], [0.35, 9.3], [0.35, 9.5], [0, 9.6], [0, 10.6], [-0.4, 10.6], [-0.4, 9.4]], PALE);
  for (const i of range(4)) {
    const F = wallFace(walls[i], walls[(i + 1) % 4]),
      n = detail ? 5 : 3,
      w = F.length / n;
    for (const k of range(n)) {
      const u = (k + 0.5) * w;
      if (detail < 2) {
        flat(out, 'granite', F, k * w, (k + 1) * w, 2.9, 8.8, 0, STONE);
        pane(out, 'glass', F, arch(u, 1.3, 2.95, 6.4, 1.3, 2), 0.12, DARK);
        continue;
      }
      const hole = arch(u, 1.3, 2.95, 6.4, 1.3, detail > 2 ? 6 : 3);
      pierced(out, 'granite', F, k * w, (k + 1) * w, 2.9, 8.8, hole, 0, STONE);
      reveal(out, 'granite', F, hole, hole, 0, -0.45, PALE);
      pane(out, 'glass', F, hole, -0.45, rgb('39464b'));
      if (detail < 3) continue;
      for (const v of [-0.43, 0.43]) flat(out, 'metal', F, u + v - 0.03, u + v + 0.03, 2.95, 7.5, -0.38, BARK);
      flat(out, 'metal', F, u - 1.3, u + 1.3, 6.35, 6.43, -0.37, BARK);
      stud(out, 'granite', F, u - 0.12, u + 0.12, 7.62, 8.05, 0, 0.14, PALE, { bottom: true });
    }
  }
  if (detail > 1) {
    const n = detail > 2 ? 16 : 8;
    lathe(out, 'granite', [-0.3, 3.5], [[2.9, 2.3, 2.3], [3.35, 2.3, 2.3], [3.35, 2, 2], [3.12, 2, 2]], n, PALE, { capTop: false });
    lathe(out, 'glass', [-0.3, 3.5], [[3.1, 2.02, 2.02], [3.18, 0.3, 0.3]], n, rgb('6f8d92'), { capTop: false });
    lathe(out, 'granite', [-0.3, 3.5], [[3.1, 0.3, 0.3], [3.9, 0.14, 0.14], [4.05, 0.75, 0.75], [4.15, 0.75, 0.75]], n / 2, PALE);
    for (const [x, z] of [[-7.4, -4.8], [7.4, -4.8], [-7.4, 11.4], [7.4, 11.4]]) lathe(out, 'metal', [x, z], [[2.9, 1.2, 1.2], [3.7, 1.7, 1.7], [5.3, 1.3, 1.3], [6.2, 0.15, 0.15]], detail > 2 ? 8 : 5, LEAF);
  }
  const lights = [[-32.6, -26, -9, -20.4, 12.3, 13.85], [-32.6, -18.6, -9, -12.8, 12.6, 13.85], [-33.2, -12.2, -27.4, 19.4, 12.3, 13.85], [-22.6, -8, -15.5, 14.4, 12.5, 14.3], [15.1, -8, 22, 14.4, 12.5, 14.5], [26.8, -12.2, 33.2, 19.4, 12.3, 13.9], [8.8, -26, 14.4, -13, 12.3, 13.85], [15.7, -26, 21.3, -13, 12.3, 13.85], [22.6, -26, 33.2, -13, 12.3, 14.6], [-33.2, 20, -4.6, 25.8, 12.3, 13.85], [4.8, 20, 33.2, 25.8, 12.3, 13.85]];
  for (const l of lights) light(out, ...l, detail);
  block(out, 'roof', -4.6, 19, 4.8, 26.2, CORNICE, 13, LEAD, { topColor: DECK });
  block(out, 'roof', -3.2, -25.4, 2.6, -22.2, CORNICE, 14.2, LEAD, { topColor: DECK });
  if (detail) lathe(out, 'metal', [-0.2, -27.6], [[CORNICE, 0.16, 0.16], [22.3, 0.07, 0.07]], detail > 2 ? 6 : 3, GLOBE, { capTop: true });
}

function build(out, detail) {
  for (const i of range(PLAN.length)) if (i !== PORCH) wall(out, i, detail);
  porch(out, detail);
  frieze(out, detail);
  parapet(out, detail);
  inside(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['granite', 'metal', 'glass'] });
export const raw = { skyline: (out) => build(out, 0), district: (out) => build(out, 1), street: (out) => build(out, 2), closeup: (out) => build(out, 3) };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
