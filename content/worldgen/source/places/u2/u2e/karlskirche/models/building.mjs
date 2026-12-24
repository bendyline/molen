/**
 * Karlskirche in Vienna (Johann Bernhard and Joseph Emanuel Fischer von Erlach, 1716-37): a long oval drum and copper
 * dome over a cross of low arms, and across its front a temple portico between two relief columns and two arched
 * bell pavilions.
 *
 * Frame (footprint.json): origin under the lantern, +X looks over the portico to the pool on Karlsplatz, -X is the choir.
 * Everything is symmetrical about z = 0 (`both`). Plan: OpenStreetMap parts and Otto Wagner's published plan (the mapped
 * dome is drawn too wide; the plan and a long-lens view from behind agree on 27 m over the cornice). Heights: long-lens
 * front and rear views scaled to the 42.5 m column tops. `HALF` is the outline of one half, walked from the
 * choir round to the portico; the order below C1 and the attic below C2 run along all of it. Levels: 0 skyline,
 * 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  facade,
  fan,
  lathe,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// -------------------------------------------------------------------------------------- vocabulary
const pick = (detail, ...values) => values[detail];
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
const UP = [0, 1, 0],
  DOWN = [0, -1, 0];
const out3 = (F, k = 1) => [F.normal[0] * k, 0, F.normal[1] * k];

/** A box growing out of a wall: front, ends and top, an underside when asked, no back. */
function stud(out, slot, F, a, b, y, Y, d0, d1, color, { bottom = false, top = true } = {}) {
  const P = F.P;
  quad4(out, slot, P(a, y, d1), P(b, y, d1), P(b, Y, d1), P(a, Y, d1), color);
  quad4(out, slot, P(a, y, d0), P(a, y, d1), P(a, Y, d1), P(a, Y, d0), color);
  quad4(out, slot, P(b, y, d1), P(b, y, d0), P(b, Y, d0), P(b, Y, d1), color);
  if (top) quad4(out, slot, P(a, Y, d1), P(b, Y, d1), P(b, Y, d0), P(a, Y, d0), color);
  if (bottom) quad4(out, slot, P(a, y, d0), P(b, y, d0), P(b, y, d1), P(a, y, d1), color);
}
/** A free-standing box; its underside only when it hangs over something. */
function block(out, slot, x0, z0, x1, z1, y, Y, color, { bottom = false, top = true } = {}) {
  const F = facade([x0, z1], [1, 0]);
  stud(out, slot, F, 0, x1 - x0, y, Y, z0 - z1, 0, color, { bottom, top });
  quad4(out, slot, [x1, y, z0], [x0, y, z0], [x0, Y, z0], [x1, Y, z0], color);
}

/** Walls along an open run of plan points (outside on the side wallFace looks). */
function wallRun(out, slot, points, y, Y, color) {
  for (let i = 0; i + 1 < points.length; i++) {
    const [a, b] = [points[i], points[i + 1]];
    quad4(out, slot, [a[0], y, a[1]], [b[0], y, b[1]], [b[0], Y, b[1]], [a[0], Y, a[1]], color);
  }
}

/** Moves a path outward by `d` metres, mitring its corners (rings run counterclockwise from above). */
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

/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
function arch(u, half, low, spring, rise, steps) {
  const head = Math.abs(rise - half) < 0.01 ? roundArch(half, steps * 2) : pointedArch(half, rise, steps);
  return [[u - half, low], ...head.map(([a, y]) => [u + a, spring + y]), [u + half, low]];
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
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);

export const surfaces = {
  stone: { slot: 'wall', graph: 'stucco', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.93 },
  copper: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.72, metallic: 0.05 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
  gold: { slot: 'trim', graph: 'metal_painted', roughness: 0.4, metallic: 0.6 },
};

const STONE = rgb('ebe5d6'),
  PALE = rgb('f1ede2'),
  SHADE = rgb('cdc5b3'),
  WHITE = rgb('f3f1ea'),
  RELIEF = rgb('d6cfbf'),
  CARVED = rgb('b7ae9c'),
  PAVE = rgb('b9b2a4');
const COPPER = rgb('78bca2'),
  SEAM = rgb('62a58b'),
  DARKCU = rgb('4f8a75'),
  LEAD = rgb('8fb3a4');
const GLASS = rgb('3a4045'),
  DEEP = rgb('4c463c'),
  DOOR = rgb('4a3226'),
  IRON = rgb('44443f'),
  PLAQUE = rgb('a5705f'),
  GOLD = rgb('d6a93c');

/** Tops of the main cornice and of the attic, and the drum's plinth, eaves and the foot of the dome. */
const C1 = 15.7,
  C2 = 22,
  D0 = 26.4,
  D1 = 34.5,
  D2 = 36.5,
  D3 = 39.2;
/** The half outline, from the choir's back round the +Z side to the portico wall. The bell pavilion is 18..21. */
const HALF = [
  [-31.4, 0], [-31.4, 5.2], [-30.9, 5.2], [-30.9, 16.1], [-21.9, 16.1], [-21.9, 15.5], [-13.6, 15.5], [-13.6, 12.4],
  [-9, 13.8], [-7.5, 13.8], [-7.5, 19.5], [7.9, 19.5], [7.9, 13.6], [10, 14], [14.7, 11.2], [14.7, 8.6], [17, 8.6], [17, 21.1],
  [15.4, 21.1], [15.4, 33.4], [24.4, 33.4], [24.4, 21.1], [23.1, 21.1], [23.1, 14.4], [23.4, 12.9], [24.6, 11.4], [26.5, 10.8], [26.5, 0],
];
const COLUMN = [24.9, 17.7];
const rad = Math.PI / 180;
const range = (n) => Array.from({ length: n }, (_, i) => i);
/** A point on an oval of half axes a, b; t in degrees from the front. */
const oval = (t, a, b) => [a * Math.cos(t * rad), b * Math.sin(t * rad)];

/** Draws the +Z half and its mirror image. */
function both(out, draw) {
  const rev = (a) => [a[0], ...a.slice(1).reverse()];
  const wrap = (s) => {
    const m = (p) => [p[0], p[1], s * p[2]],
      n = (v) => [v[0], v[1], s * v[2]],
      q = (a) => (s > 0 ? a.map(m) : rev(a.map(m)));
    return {
      addQuad: (slot, ref, p, v, uv, c) => out.addQuad(slot, ref, q(p), n(v), uv, c),
      addTriangle: (slot, ref, p, v, uv, c) => out.addTriangle(slot, ref, q(p), n(v), uv, c),
      addConvexPolygon: (slot, ref, p, v, uv, c) => out.addConvexPolygon(slot, ref, q(p), n(v), uv, c),
    };
  };
  draw(wrap(1));
  draw(wrap(-1));
}

// ------------------------------------------------------------------------------------------- small parts

/** Points of an ellipse on a wall, turned so `pane` and `reveal` take it. */
const ring = (u, y, r, h, n) => range(n).map((i) => [u - r * Math.cos((i / n) * 2 * Math.PI), y + h * Math.sin((i / n) * 2 * Math.PI)]);
/** A flat ring standing d proud of the wall, with its outer edge. */
function hoop(out, slot, F, u, y, r, h, w, d, n, color) {
  const a = ring(u, y, r, h, n),
    b = ring(u, y, r + w, h + w, n);
  a.push(a[0]);
  b.push(b[0]);
  reveal(out, slot, F, b, a, d, d, color);
  reveal(out, slot, F, b, b, 0, d, color);
}
/** An arched window: glass, frame and keystone. */
function window(out, F, u, half, low, spring, detail, { frame = 0.34, sill = true } = {}) {
  const n = pick(detail, 1, 2, 2, 5);
  const inner = arch(u, half, low, spring, half, n);
  pane(out, 'glass', F, inner, detail < 2 ? 0.12 : 0.07, GLASS);
  if (detail < 2) return;
  const outer = arch(u, half + frame, low, spring, half + frame, n);
  reveal(out, 'trim', F, outer, inner, 0.22, 0.22, WHITE);
  reveal(out, 'trim', F, outer, outer, 0, 0.22, WHITE);
  if (detail < 3) return;
  reveal(out, 'trim', F, inner, inner, 0.22, 0.05, SHADE);
  if (sill) stud(out, 'trim', F, u - half - 0.5, u + half + 0.5, low - 0.3, low, 0, 0.35, WHITE, { bottom: true });
  stud(out, 'trim', F, u - 0.24, u + 0.24, spring + half - 0.1, spring + half + 0.75, 0, 0.36, WHITE, { bottom: true });
  for (const k of [-1, 0, 1]) flat(out, 'glass', F, u + k * half * 0.5 - 0.045, u + k * half * 0.5 + 0.045, low, spring + half * (k ? 0.84 : 0.98), 0.12, IRON);
  const m = Math.floor((spring - low) / 0.9);
  for (const k of range(m)) flat(out, 'glass', F, u - half, u + half, low + 0.8 + k * 0.9, low + 0.88 + k * 0.9, 0.12, IRON);
}
/** A square window with a frame and, when asked, a little gabled hood. */
function square(out, F, u, half, low, high, detail, { hood = false, d = 0 } = {}) {
  flat(out, 'glass', F, u - half, u + half, low, high, d + (detail < 2 ? 0.12 : 0.07), GLASS);
  if (detail < 2) return;
  for (const s of [-1, 1]) stud(out, 'trim', F, u + s * (half + 0.16) - 0.16, u + s * (half + 0.16) + 0.16, low, high, d, d + 0.2, WHITE, { top: false });
  stud(out, 'trim', F, u - half - 0.34, u + half + 0.34, high, high + 0.3, d, d + 0.24, WHITE, { bottom: true });
  stud(out, 'trim', F, u - half - 0.4, u + half + 0.4, low - 0.28, low, d, d + 0.3, WHITE, { bottom: true });
  if (detail < 3) return;
  for (const k of [-1, 0, 1]) flat(out, 'glass', F, u + k * half * 0.5 - 0.05, u + k * half * 0.5 + 0.05, low, high, d + 0.12, IRON);
  for (const k of [1, 2, 3]) flat(out, 'glass', F, u - half, u + half, low + ((high - low) * k) / 4 - 0.05, low + ((high - low) * k) / 4 + 0.05, d + 0.13, IRON);
  if (!hood) return;
  const y = high + 0.42,
    w = half + 0.65;
  tri(out, 'trim', F.P(u - w, y + 0.14, d + 0.4), F.P(u + w, y + 0.14, d + 0.4), F.P(u, y + 0.75, d + 0.4), WHITE);
  stud(out, 'trim', F, u - w, u + w, y, y + 0.14, d, d + 0.4, WHITE, { bottom: true, top: false });
  for (const s of [-1, 1]) face(out, 'trim', [F.P(u + s * w, y + 0.14, d), F.P(u + s * w, y + 0.14, d + 0.4), F.P(u, y + 0.75, d + 0.4), F.P(u, y + 0.75, d)], UP, LEAD);
}
/** A Corinthian pilaster of the main order. */
function pilaster(out, F, u, detail, half = 0.52, d = 0.26) {
  if (detail < 2) return stud(out, 'trim', F, u - half, u + half, -1.2, 13.7, 0, d, PALE, { top: false });
  stud(out, 'trim', F, u - half, u + half, detail > 2 ? 1 : -1.2, 11.9, 0, d, PALE, { top: false });
  if (detail > 2) stud(out, 'trim', F, u - half - 0.14, u + half + 0.14, -1.2, 1, 0, d + 0.14, PALE);
  const P = F.P,
    [a, b, y, Y, e] = [u - half, u + half, 11.9, 13.2, 0.2];
  quad4(out, 'trim', P(a, y, d), P(b, y, d), P(b + e, Y, d + e), P(a - e, Y, d + e), WHITE);
  quad4(out, 'trim', P(a - e, Y, d + e), P(b + e, Y, d + e), P(b + e, Y, 0), P(a - e, Y, 0), WHITE);
  quad4(out, 'trim', P(a, y, 0), P(a, y, d), P(a - e, Y, d + e), P(a - e, Y, 0), WHITE);
  quad4(out, 'trim', P(b, y, d), P(b, y, 0), P(b + e, Y, 0), P(b + e, Y, d + e), WHITE);
  if (detail < 3) return;
  for (const [q, n, h] of [[0.08, 3, 0.5], [0.62, 2, 0.45]])
    for (const k of range(n)) {
      const v = u + ((k + 0.5) / n - 0.5) * 2 * (half + 0.02);
      pane(out, 'trim', F, [[v - 0.13, y + q], [v - 0.09, y + q + h], [v + 0.09, y + q + h], [v + 0.13, y + q]], d + 0.06 + ((q + h) / 1.3) * e, SHADE);
    }
}
/** A round column with base and leafy capital. */
function column(out, [x, z], r, y, Y, detail, { sides = 10, cap = 1.2, base = 0.5, color = PALE } = {}) {
  if (detail < 3) return lathe(out, 'trim', [x, z], [[y, r, r], [Y, r, r]], detail === 2 ? 6 : 4, color, { capTop: false });
  lathe(out, 'trim', [x, z], [[y, r * 1.35, r * 1.35], [y + base * 0.6, r * 1.35, r * 1.35], [y + base, r, r], [Y - cap, r * 0.86, r * 0.86], [Y - cap * 0.55, r * 1.12, r * 1.12], [Y - cap * 0.5, r * 0.95, r * 0.95], [Y, r * 1.42, r * 1.42]], sides, color, { capTop: false });
}
/** A standing figure, h metres tall; `wings` spread to the sides of the way it looks. */
function figure(out, [x, y, z], h, { slot = 'trim', color = WHITE, sides = 6, wings } = {}) {
  const r = h * 0.15;
  if (sides < 6) lathe(out, slot, [x, z], [[y, r * 1.1, r * 1.1], [y + h * 0.76, r, r], [y + h, r * 0.3, r * 0.3]], sides, color);
  else lathe(out, slot, [x, z], [[y, r * 1.05, r * 1.05], [y + h * 0.5, r * 0.85, r * 0.85], [y + h * 0.76, r * 1.1, r * 1.1], [y + h * 0.84, r * 0.4, r * 0.4], [y + h * 0.9, r * 0.55, r * 0.55], [y + h, r * 0.2, r * 0.2]], sides, color);
  if (!wings) return;
  const [nx, nz] = wings;
  for (const s of [-1, 1]) beam(out, slot, [x - nx * r, y + h * 0.55, z - nz * r], [x - nx * r * 1.6 - s * nz * h * 0.34, y + h * 0.95, z - nz * r * 1.6 + s * nx * h * 0.34], h * 0.22, 0.14, color);
}
/** A flaming vase. */
const vase = (out, [x, z], y, h, detail) => detail < 3 ? lathe(out, 'trim', [x, z], [[y, h * 0.12, h * 0.12], [y + h * 0.5, h * 0.2, h * 0.2], [y + h, 0, 0]], 4, WHITE) : lathe(out, 'trim', [x, z], [[y, h * 0.17, h * 0.17], [y + h * 0.18, h * 0.08, h * 0.08], [y + h * 0.5, h * 0.2, h * 0.2], [y + h * 0.66, h * 0.09, h * 0.09], [y + h * 0.82, h * 0.13, h * 0.13], [y + h, 0, 0]], 6, WHITE);
/** A stone balustrade along a path. */
function balustrade(out, path, y, h, detail, { closed = false } = {}) {
  sweep(out, 'trim', path, [[0, y], [0, y + h], [-0.4, y + h], [-0.4, y]], WHITE, { closed });
  if (detail < 3) return;
  for (let i = 0; i + 1 < path.length; i++) {
    const F = wallFace(path[i], path[i + 1]),
      n = Math.floor((F.length - 0.4) / 0.42);
    for (const k of range(n)) if (k % 9 !== 8) flat(out, 'trim', F, F.length / 2 + (k - (n - 1) / 2) * 0.42 - 0.12, F.length / 2 + (k - (n - 1) / 2) * 0.42 + 0.12, y + h * 0.2, y + h * 0.78, 0.06, CARVED);
  }
}
/** Mutules under a cornice. */
function modillions(out, F, y, d0, d1, step = 0.85) {
  const n = Math.max(1, Math.round(F.length / step));
  for (const k of range(n)) {
    const u = ((k + 0.5) * F.length) / n;
    stud(out, 'trim', F, u - 0.17, u + 0.17, y - 0.24, y, d0, d1, WHITE, { bottom: true, top: false });
  }
}
/** A segmental pediment on a wall: a shallow bow of a cornice over a plain field. */
function bow(out, F, u, half, y, rise, d, detail) {
  const n = pick(detail, 2, 2, 4, 8);
  const r = (half * half + rise * rise) / (2 * rise);
  const line = (e) => range(n + 1).map((i) => {
    const t = -1 + (2 * i) / n;
    return [u + t * (half + e), y + Math.sqrt(Math.max(0, r * r - (t * half) ** 2)) - (r - rise) + e];
  });
  const [low, high] = [line(-0.35), line(0)];
  pane(out, 'stone', F, high, 0.04, STONE);
  if (detail < 2) return;
  reveal(out, 'trim', F, high, low, d, d, WHITE);
  reveal(out, 'copper', F, high, high, 0, d, LEAD);
  reveal(out, 'trim', F, low, low, d, 0.04, SHADE);
}

// ----------------------------------------------------------------------------------- the low cross of arms

const seg = (i, path = HALF) => wallFace(path[i], path[i + 1]);

/** The order below and the attic above, along the whole half outline (the pavilion's arched fronts are left open). */
function walls(out, detail) {
  const upper = offset(HALF, -0.35, false);
  const arched = [18, 20];
  for (const i of range(HALF.length - 1)) {
    if (!arched.includes(i)) wallRun(out, 'stone', [HALF[i], HALF[i + 1]], -1.2, 13.3, STONE);
    wallRun(out, 'stone', [upper[i], upper[i + 1]], C1, C2 - 0.4, STONE);
  }
  const low = pick(detail, [], [[0, 13.2], [0.95, 15.3], [-0.5, C1 + 0.1]], [[0, 13.2], [0.28, 13.25], [0.16, 14.7], [0.95, 15.2], [0.95, 15.5], [-0.5, C1 + 0.12]], [[0, 13.2], [0.28, 13.25], [0.28, 13.9], [0.12, 14], [0.12, 14.7], [0.95, 15.2], [0.95, 15.5], [-0.5, C1 + 0.12]]);
  sweep(out, 'trim', HALF, low.map(([d, y], i) => (i === low.length - 1 ? [d, y, LEAD, 'copper'] : [d, y])), WHITE, { closed: false });
  const high = [[0, C2 - 0.6], [0.55, C2 - 0.15], [0.55, C2 + 0.1], [-0.6, C2 + 0.25]];
  sweep(out, 'trim', upper, detail > 1 ? high : [high[0], high[2], high[3]], WHITE, { closed: false });
  if (detail === 3) for (const i of range(HALF.length - 1)) if (seg(i).length > 1.2) modillions(out, seg(i), 14.98, 0.12, 0.75);
  if (detail < 2) return;
  // A plinth round everything but the arches.
  for (const i of range(HALF.length - 1)) if (!arched.includes(i)) stud(out, 'trim', seg(i), 0, seg(i).length, -1.2, 0.7, 0, 0.12, PALE);
}

function arms(out, detail) {
  walls(out, detail);
  const upper = offset(HALF, -0.35, false);
  const up = (i) => wallFace(upper[i], upper[i + 1]);
  const roof = (pts) => face(out, 'copper', pts, UP, LEAD);
  // Flat roofs behind the cornices.
  const y = C2 + 0.2;
  roof([[-31, y, 0], [-31, y, 15.7], [-13.6, y, 15.2], [-13.6, y, 0]]);
  roof([[-13.7, y, 0], [-13.7, y, 12], [-8.2, y, 13.7], [10, y, 13.7], [15.1, y, 10.7], [17.1, y, 7.7], [17.1, y, 0]]);
  roof([[17.1, y, 0], [17.1, y, 21.8], [22.8, y, 21.8], [22.8, y, 14.4], [23.4, y, 12.6], [26.2, y, 10.4], [26.2, y, 0]]);

  // Transept: an end wall with paired pilasters, lunette and pediment, its gable roof running back to the drum.
  const T = seg(10),
    TU = up(10);
  for (const u of [0.75, 2.05, T.length - 2.05, T.length - 0.75]) pilaster(out, T, u, detail);
  if (detail > 1) {
    for (const u of [0.75, 2.05]) pilaster(out, seg(9), seg(9).length - u, detail);
    for (const u of [0.75, 2.05]) pilaster(out, seg(11), u, detail);
    flat(out, 'trim', T, 3.4, T.length - 3.4, 1.8, 11.6, 0.07, PALE);
    stud(out, 'trim', T, 0, T.length, 0.7, 0.95, 0, 0.2, PALE);
  }
  const mid = TU.length / 2;
  const lune = arch(mid, 2.9, 17.4, 17.4, 2.9, pick(detail, 1, 2, 4, 6)).slice(1, -1);
  pane(out, 'glass', TU, lune, detail < 2 ? 0.12 : 0.07, GLASS);
  if (detail > 1) {
    const o = arch(mid, 3.35, 17.4, 17.4, 3.35, detail === 3 ? 6 : 4).slice(1, -1);
    reveal(out, 'trim', TU, o, lune, 0.22, 0.22, WHITE);
    reveal(out, 'trim', TU, o, o, 0, 0.22, WHITE);
    stud(out, 'trim', TU, mid - 3.4, mid + 3.4, 17.05, 17.4, 0, 0.3, WHITE, { bottom: true });
    for (const s of [-1, 1]) flat(out, 'trim', TU, mid + s * 5.3 - 0.9, mid + s * 5.3 + 0.9, 17, 20.6, 0.07, PALE);
  }
  if (detail === 3) for (const k of [-2, -1, 0, 1, 2]) flat(out, 'glass', TU, mid + k * 0.95 - 0.05, mid + k * 0.95 + 0.05, 17.4, 17.4 + Math.sqrt(2.9 ** 2 - (k * 0.95) ** 2), 0.13, IRON);
  const [w, base, top] = [TU.length / 2 + 0.5, C2 + 0.1, 25.3];
  const slope = (top - base) / w,
    t = 0.45;
  tri(out, 'stone', TU.P(mid - w, base, 0.02), TU.P(mid + w, base, 0.02), TU.P(mid, top, 0.02), STONE);
  for (const s of [-1, 1]) {
    face(out, 'copper', [TU.P(mid + s * (w + 0.1), base, 0.6), TU.P(mid, top + 0.05, 0.6), TU.P(mid, top + 0.05, -9), TU.P(mid + s * (w + 0.1), base, -9)], UP, COPPER);
    if (detail < 2) continue;
    face(out, 'trim', [[s * w, base], [0, top], [0, top - t], [s * (w - t / slope), base]].map(([u, v]) => TU.P(mid + u, v, 0.55)), out3(TU), WHITE);
    face(out, 'trim', [TU.P(mid + s * (w - t / slope), base, 0.02), TU.P(mid + s * (w - t / slope), base, 0.55), TU.P(mid, top - t, 0.55), TU.P(mid, top - t, 0.02)], DOWN, SHADE);
  }

  // The chapels between the arms: a round window under a blind arch.
  for (const i of [7, 13]) {
    const F = seg(i),
      U = up(i),
      m = U.length / 2;
    window(out, F, F.length / 2, 1, 4.5, 9, detail);
    if (detail < 2) flat(out, 'glass', U, m - 0.9, m + 0.9, 17.7, 19.6, 0.12, GLASS);
    else {
      pane(out, 'glass', U, ring(m, 18.7, 1.05, 1.05, detail === 3 ? 12 : 8), 0.07, GLASS);
      hoop(out, 'trim', U, m, 18.7, 1.05, 1.05, 0.35, 0.22, detail === 3 ? 12 : 8, WHITE);
    }
  }
  // Wings between the portico block and the pavilions: two storeys of windows on both sides.
  const back = seg(16);
  for (const u of [6, 10.2]) {
    square(out, back, u, 0.95, 2.2, 5.6, detail);
    square(out, back, u, 0.95, 9.4, 11.2, detail);
    square(out, up(16), u, 1, 17.6, 20, detail);
  }
  const bend = seg(24),
    curve = up(24);
  square(out, curve, curve.length / 2, 0.75, 17.3, 19.9, detail, { hood: true });
  window(out, bend, bend.length / 2, 0.75, 6.4, 9.9, detail, { frame: 0.25 });
  for (const i of [22]) pilaster(out, seg(i), seg(i).length - 0.6, detail);
}

/** The choir: a pedimented attic bay over each corner, belfry turrets, and a raised dome-roofed middle. */
function choir(out, detail) {
  const upper = offset(HALF, -0.35, false);
  const up = (i) => wallFace(upper[i], upper[i + 1]);
  const [R, S, L, C] = [seg(2), seg(3), seg(5), seg(0)];
  for (const [F, us] of [[R, [0.8, 3, R.length - 2, R.length - 0.7]], [S, [0.7, 2, S.length - 0.7]], [L, [2.6, 7.4]], [C, [C.length - 0.7]]]) for (const u of us) pilaster(out, F, u, detail);
  for (const u of [5.4, 8]) square(out, R, u, 0.75, 5.8, 11, detail);
  for (const u of [1.3, 5]) square(out, L, u, 0.75, 5.8, 11, detail);
  square(out, S, 4.6, 0.8, 8, 11.4, detail);
  const m = C.length;
  if (detail > 1) flat(out, 'trim', C, 0, m - 1.6, 2, 11.6, 0.07, PALE);
  // Attic: windows under gabled hoods, bowed pediments, and a block over each corner.
  for (const [F, u, w] of [[up(2), 6.5, 3.6], [up(3), up(3).length / 2, 3.6]]) {
    square(out, F, u, 0.95, 17.3, 19.9, detail, { hood: true });
    bow(out, F, u, w, C2, 1.5, 0.55, detail);
  }
  for (const u of [2, 5.6]) square(out, up(5), u, 0.7, 17.5, 19.6, detail);
  const lune = arch(0, 1.8, 17.3, 17.3, 1.8, pick(detail, 1, 2, 3, 5)).slice(1, -1);
  const M = facade([-31.05, 0], [0, 1]);
  pane(out, 'glass', M, lune.filter(([u]) => u >= -1e-6).length ? [[0, 17.3], ...lune.filter(([u]) => u >= -1e-6)] : lune, 0.12, GLASS);
  const box = (x0, z0, x1, z1, y, Y, slot, color, o) => block(out, slot, x0, z0, x1, z1, y, Y, color, o);
  box(-30.4, 6.6, -22, 15.4, C2, 25.2, 'stone', STONE);
  if (detail > 1) sweep(out, 'trim', [[-30.4, 6.6], [-30.4, 15.4], [-22, 15.4], [-22, 6.6]], [[0, 24.7], [0.35, 25], [0.35, 25.3], [-0.6, 25.35]], WHITE, { closed: true });
  // Belfry turret: eight sides, four openings, a small dome.
  const at = [-26.2, 11.6];
  const o = { rotation: Math.PI / 8 };
  lathe(out, 'stone', at, [[25.2, 1.55, 1.55], [28.9, 1.55, 1.55]], detail > 1 ? 8 : 4, STONE, detail > 1 ? { ...o, capTop: false } : { rotation: Math.PI / 4, capTop: false });
  lathe(out, 'copper', at, detail > 1 ? [[28.8, 1.45, 1.45], [29, 1.95, 1.95], [29.25, 1.95, 1.95], [30, 1.75, 1.75], [30.7, 1.15, 1.15], [31.1, 0.2, 0.2], [31.7, 0, 0]] : [[28.8, 1.4, 1.4], [29.1, 1.9, 1.9], [30.2, 1.5, 1.5], [31.3, 0, 0]], pick(detail, 4, 6, 8, 12), COPPER, { capTop: false });
  if (detail > 1) for (const [d, x, z] of [[[0, 1], -1.43, 0], [[1, 0], 0, 1.43], [[0, -1], 1.43, 0], [[-1, 0], 0, -1.43]]) window(out, facade([at[0] + x, at[1] + z], d), 0, 0.42, 26, 27.7, detail === 3 ? 2 : 1, { frame: 0.14 });
}
/** The raised middle of the choir, drawn once: a barrel-ended block, its shallow dome and the lantern turret. */
function choirMiddle(out, detail) {
  const n = pick(detail, 2, 3, 5, 8);
  const [x0, x1, w, y] = [-30.9, -20.5, 5.2, C2 + 0.2];
  const B = facade([x0, 0], [0, 1]),
    G = facade([x1, 0], [0, -1]);
  const head = [[-w, y], ...arch(0, w, 24, 24.2, 4.4, n).slice(1, -1), [w, y]];
  pane(out, 'stone', B, head, 0, STONE);
  pane(out, 'stone', G, head, 0, STONE);
  for (let i = 0; i + 1 < head.length; i++) {
    const [a, b] = [head[i], head[i + 1]];
    const wall = i === 0 || i === head.length - 2;
    face(out, wall ? 'stone' : 'copper', [B.P(...a, 0), B.P(...b, 0), B.P(...b, x0 - x1), B.P(...a, x0 - x1)], wall ? [0, 0, a[0] + b[0]] : UP, wall ? STONE : COPPER);
  }
  if (detail > 1) {
    const o = head.slice(1, -1),
      i = o.map(([u, v]) => [u * 0.9, 24 + (v - 24) * 0.88]);
    reveal(out, 'trim', B, o, i, 0.35, 0.35, WHITE);
    reveal(out, 'copper', B, o, o, -0.2, 0.35, LEAD);
    reveal(out, 'trim', B, i, i, 0.35, 0, SHADE);
    pane(out, 'glass', B, arch(0, 1.7, 23, 25.2, 1.7, detail === 3 ? 5 : 3), 0.1, GLASS);
    if (detail === 3) hoop(out, 'trim', B, 0, 25.1, 1.75, 1.75, 0.01, 0.12, 10, WHITE);
  } else flat(out, 'glass', B, -1.7, 1.7, 23, 26.6, 0.12, GLASS);
  // Lantern turret over it.
  const at = [-26, 0];
  lathe(out, 'copper', at, [[27.4, 3.2, 3.2], [29.4, 1.9, 1.9], [30, 1.6, 1.6]], detail > 1 ? 12 : 6, COPPER, { capTop: false });
  lathe(out, 'stone', at, [[29.6, 1.45, 1.45], [33, 1.45, 1.45]], detail > 1 ? 8 : 4, STONE, { rotation: Math.PI / 8, capTop: false });
  lathe(out, 'copper', at, detail > 1 ? [[32.9, 1.35, 1.35], [33.05, 1.85, 1.85], [33.3, 1.85, 1.85], [34.1, 1.6, 1.6], [34.7, 1, 1], [35.1, 0.2, 0.2], [35.7, 0, 0]] : [[32.9, 1.3, 1.3], [33.2, 1.8, 1.8], [34.2, 1.4, 1.4], [35.3, 0, 0]], pick(detail, 4, 6, 8, 12), COPPER, { capTop: false });
  if (detail > 1) for (const k of range(4)) {
    const [c, s] = [Math.round(Math.cos((k * Math.PI) / 2)), Math.round(Math.sin((k * Math.PI) / 2))];
    window(out, facade([at[0] + c * 1.34, s * 1.34], [s, -c]), 0, 0.42, 30.6, 32, detail === 3 ? 2 : 1, { frame: 0.14 });
  }
}

// ------------------------------------------------------------------------------------- bell pavilions

/** A pavilion: an arched passage, a windowed storey with its clock, scrolled bell gables and a flared copper cap. */
function pavilion(out, detail) {
  const upper = offset(HALF, -0.35, false);
  const [x0, x1, z0, z1, zc] = [15.4, 24.4, 21.1, 33.4, 27.25];
  const [half, spring] = [2.35, 7.3];
  const n = pick(detail, 1, 2, 4, 7);
  const hole = arch(0, half, 0, spring, half, n);
  const fronts = [facade([x1, zc], [0, -1]), facade([x0, zc], [0, 1])];
  const W = (z1 - z0) / 2;
  for (const F of fronts) {
    if (detail < 2) {
      flat(out, 'stone', F, -W, W, -1.2, 13.3, 0, STONE);
      pane(out, 'glass', F, hole, 0.12, DEEP);
    } else {
      pierced(out, 'stone', F, -W, W, -1.2, 13.3, hole, 0, STONE);
      const o = arch(0, half + 0.55, 0, spring, half + 0.55, n);
      reveal(out, 'trim', F, o, hole, 0.25, 0.25, WHITE);
      reveal(out, 'trim', F, o, o, 0, 0.25, WHITE);
      reveal(out, 'trim', F, hole, hole, 0.25, 0, WHITE);
      for (const s of [-1, 1]) {
        stud(out, 'trim', F, s * (half + 0.3) - 0.42, s * (half + 0.3) + 0.42, spring - 0.35, spring + 0.05, 0, 0.4, WHITE, { bottom: true });
        stud(out, 'trim', F, s > 0 ? half + 0.55 : -W, s > 0 ? W : -half - 0.55, -1.2, 0.7, 0, 0.12, PALE);
      }
      stud(out, 'trim', F, -0.35, 0.35, spring + half, spring + half + 1, 0, 0.45, WHITE, { bottom: true });
      if (detail === 3) for (const s of [-1, 1]) beam(out, 'trim', F.P(s * 2.6, 12.1, 0.12), F.P(s * 0.4, 11.5, 0.12), 0.35, 0.2, SHADE);
    }
    for (const s of [-1, 1]) for (const u of [W - 0.7, W - 2]) pilaster(out, F, s * u, detail);
  }
  if (detail > 1) {
    // The passage: its vault, sides and floor.
    const [F, G] = fronts;
    const mirror = hole.map(([u, y]) => [-u, y]);
    for (let i = 0; i + 1 < hole.length; i++) {
      const [a, b, c, e] = [hole[i], hole[i + 1], mirror[i], mirror[i + 1]];
      const wall = i === 0 || i === hole.length - 2;
      face(out, 'stone', [F.P(...a, 0), F.P(...b, 0), G.P(...e, 0), G.P(...c, 0)], wall ? [0, 0, a[0]] : [0, -1, ((a[0] + b[0]) / 2) * 0.5], wall ? STONE : SHADE);
    }
    face(out, 'trim', [F.P(-half, 0.02, 0), F.P(half, 0.02, 0), G.P(-half, 0.02, 0), G.P(half, 0.02, 0)], UP, PAVE);
  }
  const side = seg(19);
  if (detail) for (const u of [0.7, 2, side.length - 2, side.length - 0.7]) pilaster(out, side, u, detail);
  window(out, side, side.length / 2, 0.8, 5.6, 9.4, detail);
  // First floor: hooded window between panels, then the bow with the clock (wreathed on the outer side).
  const U = [18, 19, 20].map((i) => wallFace(upper[i], upper[i + 1]));
  for (const [i, F] of U.entries()) {
    const m = F.length / 2;
    square(out, F, m, i === 1 ? 0.8 : 1.3, 17.3, 19.9, detail, { hood: true });
    if (detail > 1) for (const s of [-1, 1]) flat(out, 'trim', F, m + s * (F.length / 2 - 1.5) - 0.85, m + s * (F.length / 2 - 1.5) + 0.85, 16.8, 20.7, 0.07, PALE);
    if (i === 1) continue;
    bow(out, F, m, 4.9, C2 + 0.05, 2.1, 0.6, detail);
    if (detail === 1) flat(out, 'trim', F, m - 0.8, m + 0.8, 22.2, 23.7, 0.16, WHITE);
    else {
      pane(out, 'trim', F, ring(m, 22.85, 0.98, 0.98, detail === 3 ? 16 : 8), 0.14, WHITE);
      hoop(out, 'gold', F, m, 22.85, 0.6, 0.6, 0.1, 0.2, detail === 3 ? 12 : 6, GOLD);
      if (detail === 3) {
        for (const k of range(12)) {
          const a = (k * Math.PI) / 6;
          pane(out, 'gold', F, ring(m + 0.82 * Math.cos(a), 22.85 + 0.82 * Math.sin(a), 0.09, 0.09, 4), 0.2, rgb('3b4a7a'));
        }
        flat(out, 'gold', F, m - 0.05, m + 0.05, 22.85, 23.35, 0.24, GOLD);
        flat(out, 'gold', F, m, m + 0.4, 22.8, 22.9, 0.24, GOLD);
      }
    }
  }
  // The attic block above the bows.
  const [a0, a1, b0, b1] = [x0 + 0.5, x1 - 0.5, z0 + 0.5, z1 - 0.5];
  block(out, 'stone', a0, b0, a1, b1, C2 - 0.2, 24.5, STONE);
  const loop = [[a0, b0], [a0, b1], [a1, b1], [a1, b0]];
  if (detail > 1) sweep(out, 'trim', loop, [[0, 24.1], [0.35, 24.4], [0.35, 24.65], [-0.8, 24.75]], WHITE);
  // Two crossed scrolled gables round a square belfry.
  const xc = (x0 + x1) / 2;
  const curl = (w, k) => {
    const c = pick(detail, 2, 2, 3, 6);
    const right = [[w, 24.4], [w, 25.6]];
    for (const i of range(c + 1)) {
      const t = i / c;
      right.push([w - 0.5 - (w - 0.5 - k) * Math.sin(t * Math.PI * 0.5), 25.9 + 2.3 * (1 - Math.cos(t * Math.PI * 0.5))]);
    }
    right.push([k, 29.6]);
    return right;
  };
  const slab = (F, w, k, depth) => {
    const r = curl(w, k);
    // A concave outline: cut into a strip across, from the axis to the edge.
    for (const s of [-1, 1]) for (const [d, dir] of [[0, 1], [-depth, -1]])
      for (let i = 0; i + 1 < r.length; i++) {
        const [a, b] = [r[i], r[i + 1]];
        if (b[1] - a[1] < 1e-3) continue;
        face(out, 'stone', [F.P(0, a[1], d), F.P(s * a[0], a[1], d), F.P(s * b[0], b[1], d), F.P(0, b[1], d)], out3(F, dir), STONE);
      }
    for (const s of [-1, 1])
      for (let i = 0; i + 1 < r.length; i++) {
        const [a, b] = [r[i], r[i + 1]];
        const up = [b[1] - a[1], a[0] - b[0]];
        const dir = [0, 1, 2].map((q) => F.P(s * up[0], up[1], 0)[q] - F.P(0, 0, 0)[q]);
        face(out, i > 1 && i < r.length - 2 ? 'copper' : 'trim', [F.P(s * a[0], a[1], 0), F.P(s * b[0], b[1], 0), F.P(s * b[0], b[1], -depth), F.P(s * a[0], a[1], -depth)], dir, i > 1 && i < r.length - 2 ? LEAD : WHITE);
      }
  };
  const [ex, ez] = [a1 - a0 - 0.4, b1 - b0 - 0.5];
  const Z = [facade([a1 - 0.2, zc], [0, -1]), facade([a0 + 0.2, zc], [0, 1])],
    X = [facade([xc, b1 - 0.25], [1, 0]), facade([xc, b0 + 0.25], [-1, 0])];
  slab(Z[0], ez / 2 - 0.07, 3.05, ex);
  // Low round-headed dormers on the flanks, under one copper barrel.
  const low = arch(0, 1.7, 24.5, 26.2, 1.7, pick(detail, 1, 2, 3, 6));
  for (const F of X) pane(out, 'stone', F, low, 0, STONE);
  for (let i = 0; i + 1 < low.length; i++) {
    const [a, b] = [low[i], low[i + 1]];
    const wall = i === 0 || i === low.length - 2;
    face(out, wall ? 'stone' : 'copper', [X[0].P(...a, 0), X[0].P(...b, 0), X[0].P(...b, -ez), X[0].P(...a, -ez)], wall ? [a[0], 0, 0] : [a[0] + b[0], 2, 0], wall ? STONE : COPPER);
  }
  for (const [F, w, h] of [...Z.map((F) => [F, 1.15, 5.2]), ...X.map((F) => [F, 0.85, 0])]) {
    window(out, F, 0, w, h ? 25.7 : 25, h ? 27.4 : 26.2, detail, { frame: h ? 0.4 : 0.3, sill: false });
    if (detail === 3) {
      if (h) for (const k of range(6)) flat(out, 'glass', F, -w * 0.95, w * 0.95, 25.85 + k * 0.32, 25.95 + k * 0.32, 0.16, DEEP);
      if (h) for (const s of [-1, 1]) hoop(out, 'trim', F, s * (h - 0.75), 25.5, 0.12, 0.12, 0.4, 0.16, 8, SHADE);
    }
  }
  if (detail > 1) for (const [x, z] of [[a0 + 0.9, zc - 4.3], [a0 + 0.9, zc + 4.3], [a1 - 0.9, zc - 4.3], [a1 - 0.9, zc + 4.3]]) vase(out, [x, z], 26, 2.9, detail);
  // Cornice, flared skirt, cushion and the figure on top.
  block(out, 'trim', xc - ex / 2 - 0.3, zc - 3.4, xc + ex / 2 + 0.3, zc + 3.4, 29.6, 30.1, WHITE, { bottom: true });
  const k = Math.SQRT2;
  const cap = [[30.1, 3.7, 3.1], [30.6, 3.05, 2.7], [31.3, 2.65, 2.35], [31.5, 3, 2.7], [31.8, 3.35, 3], [32.3, 3.25, 2.95], [32.6, 2.6, 2.3], [33, 1.35, 1.2], [34, 0.8, 0.7]];
  lathe(out, 'copper', [xc, zc], (detail > 1 ? cap : [cap[0], cap[2], cap[4], cap[7], cap[8]]).map(([y, a, b]) => [y, a * k, b * k]), 4, COPPER, { rotation: Math.PI / 4 });
  if (detail === 3) for (const F of [facade([xc + 3.35, zc], [0, -1]), facade([xc - 3.35, zc], [0, 1])]) for (const s of range(7)) stud(out, 'copper', F, -2.6 + s * 0.867 - 0.1, -2.6 + s * 0.867 + 0.1, 31.55, 32.35, -0.25, 0.06, SEAM);
  block(out, 'trim', xc - 0.45, zc - 0.45, xc + 0.45, zc + 0.45, 33.9, 34.5, WHITE);
  if (detail) figure(out, [xc, 34.5, zc], 2.4, { sides: detail === 3 ? 6 : 4 });
}

// ------------------------------------------------------------------------------------- the relief columns

/** One of the two columns: pedestal, shaft with its climbing band of reliefs, eagles and the little belfry. */
function reliefColumn(out, detail) {
  const [x, z] = COLUMN;
  block(out, 'trim', x - 2.9, z - 3.1, x + 2.9, z + 3.1, -1.2, 7.4, PALE);
  if (detail > 1) {
    block(out, 'trim', x - 3.2, z - 3.35, x + 3.2, z + 3.35, -1.2, 1.1, PALE);
    block(out, 'trim', x - 3.2, z - 3.35, x + 3.2, z + 3.35, 6.8, 7.4, WHITE, { bottom: true });
  }
  const sides = pick(detail, 6, 8, 12, 20);
  const foot = [[7.4, 2.75, 2.75], [8.1, 2.75, 2.75], [8.3, 2.3, 2.3], [8.7, 2.45, 2.45], [9.2, 2.05, 2.05]];
  const R = (y) => 2 - (0.2 * (y - 9.2)) / 30.4;
  if (detail > 1) lathe(out, 'trim', [x, z], foot, sides, RELIEF);
  else lathe(out, 'trim', [x, z], [[7.4, 2.6, 2.6], [9.2, 2, 2]], sides, RELIEF);
  lathe(out, 'trim', [x, z], [[9.2, 2, 2], [39.6, 1.8, 1.8]], sides, RELIEF, { capTop: false });
  if (detail > 1) lathe(out, 'trim', [x, z], [[39.6, 1.8, 1.8], [39.7, 1.95, 1.95], [40, 1.95, 1.95], [40.2, 1.75, 1.75], [41.35, 2.38, 2.38]], sides, WHITE, { capTop: false });
  else lathe(out, 'trim', [x, z], [[39.6, 1.8, 1.8], [41.4, 2.38, 2.38]], sides, WHITE, { capTop: false });
  if (detail > 1) {
    // The raised edge winds up in ten turns; figures stand between its turns as shallow patches.
    const turns = 10,
      per = detail === 3 ? 20 : 12,
      rise = 30.4 / turns;
    const q = (i, y, d) => {
      const a = (-i / per) * 2 * Math.PI;
      return [x + (R(y) + d) * Math.cos(a), y, z + (R(y) + d) * Math.sin(a)];
    };
    for (const i of range(turns * per - per / 4)) {
      const [y, Y] = [9.4 + (i * rise) / per, 9.4 + ((i + 1) * rise) / per];
      quad4(out, 'trim', q(i, y, 0.12), q(i + 1, Y, 0.12), q(i + 1, Y + 0.22, 0.12), q(i, y + 0.22, 0.12), WHITE);
      if (detail < 3) continue;
      quad4(out, 'trim', q(i, y + 0.22, 0.12), q(i + 1, Y + 0.22, 0.12), q(i + 1, Y + 0.22, -0.03), q(i, y + 0.22, -0.03), WHITE);
      quad4(out, 'trim', q(i, y, -0.03), q(i + 1, Y, -0.03), q(i + 1, Y, 0.12), q(i, y, 0.12), CARVED);
      if (i >= turns * per - per) continue;
      const h = [1.7, 2.1, 1.5, 1.9, 1.3][(i * 7) % 5],
        s = 0.2 + ((i * 13) % 7) * 0.05;
      const m = (t, v) => q(i + t, y + 0.45 + t * (Y - y) + v, 0.05);
      quad4(out, 'trim', m(s, 0), m(s + 0.42, 0), m(s + 0.36, h), m(s + 0.06, h), i % 3 ? CARVED : SHADE);
    }
  }
  // Abacus, four gilded eagles, and a round belfry with a copper cap and crown.
  block(out, 'trim', x - 2.4, z - 2.4, x + 2.4, z + 2.4, 41.3, 42.3, WHITE, { bottom: true });
  if (detail === 0) block(out, 'gold', x - 2.5, z - 2.5, x + 2.5, z + 2.5, 42.3, 43.4, GOLD);
  else if (detail === 1) sweep(out, 'gold', [[x - 2.3, z - 2.3], [x - 2.3, z + 2.3], [x + 2.3, z + 2.3], [x + 2.3, z - 2.3]], [[0, 42.3], [0.3, 43.6], [-0.4, 43.6], [-0.4, 42.3]], GOLD);
  else {
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const c = [x + sx * 2.15, z + sz * 2.15];
      lathe(out, 'gold', c, [[42.3, 0.35, 0.35], [43, 0.5, 0.5], [43.6, 0.32, 0.32], [44, 0.24, 0.24], [44.3, 0, 0]], 6, GOLD);
      beam(out, 'gold', [c[0], 44, c[1]], [c[0] + sx * 0.5, 43.9, c[1] + sz * 0.5], 0.2, 0.2, GOLD);
      // Wings spread along both edges until they meet the neighbour's.
      for (const [dx, dz] of [[-sx, 0], [0, -sz]]) {
        beam(out, 'gold', [c[0], 43.2, c[1]], [c[0] + dx * 1.2, 43.45, c[1] + dz * 1.2], 0.2, 0.8, GOLD);
        beam(out, 'gold', [c[0] + dx * 1.1, 43.4, c[1] + dz * 1.1], [c[0] + dx * 2.15, 43.2, c[1] + dz * 2.15], 0.18, 0.7, GOLD);
      }
    }
  }
  const o = { capTop: false };
  const t = pick(detail, 6, 8, 10, 16);
  lathe(out, 'stone', [x, z], [[42.3, 1.45, 1.45], [47.1, 1.38, 1.38]], t, STONE, o);
  lathe(out, 'copper', [x, z], (detail > 1 ? [[47, 1.4, 1.4], [47.1, 1.75, 1.75], [47.4, 1.75, 1.75], [48.2, 1.6, 1.6], [48.9, 1.15, 1.15], [49.3, 0.4, 0.4]] : [[46.9, 1.3, 1.3], [47.2, 1.75, 1.75], [48.4, 1.4, 1.4], [49.3, 0.4, 0.4]]), t, COPPER, o);
  lathe(out, 'gold', [x, z], [[49.2, 0.4, 0.4], [49.6, 0.65, 0.65], [50, 0.55, 0.55], [50.3, 0.12, 0.12], [51, 0, 0]], 6, GOLD);
  if (detail) for (const [d, p] of [[[0, -1], [x + 1.3, z]], [[0, 1], [x - 1.3, z]], [[1, 0], [x, z + 1.3]], [[-1, 0], [x, z - 1.3]]]) window(out, facade(p, d), 0, 0.5, 43.8, 45.8, Math.min(detail, 2), { frame: 0.18 });
}

// --------------------------------------------------------------------------------------------- the portico

function portico(out, detail) {
  const F = facade([26.5, 0], [0, -1]);
  const [x0, x1, w, floor, top] = [26.5, 32.1, 9.85, 2.6, 13.2];
  const P = facade([x1, 0], [0, -1]);
  // Podium and steps down to the forecourt.
  block(out, 'trim', x0 - 0.37, -w - 0.3, x1 + 0.1, w + 0.3, -1.2, floor, PAVE);
  const n = pick(detail, 2, 4, 7, 14),
    run = 5.8;
  const S = facade([x1 + 0.1 + run, 0], [0, -1]);
  for (const i of range(n)) {
    const y = (floor * (i + 1)) / n;
    flat(out, 'trim', S, -8.5, 8.5, i ? y - floor / n : -1.2, y, (-run * i) / n, PALE);
    face(out, 'trim', [[-8.5, -i], [8.5, -i], [8.5, -i - 1], [-8.5, -i - 1]].map(([u, k]) => S.P(u, y, (run * k) / n)), UP, PAVE);
  }
  for (const s of [-1, 1]) {
    block(out, 'trim', x1, s > 0 ? 8.5 : -10.15, x1 + 6, s > 0 ? 10.15 : -8.5, -1.2, floor, PALE);
    block(out, 'trim', x1 + 3.4, s > 0 ? 8.3 : -10.35, x1 + 6.2, s > 0 ? 10.35 : -8.3, -1.2, 3.6, WHITE);
    if (detail > 1) block(out, 'trim', x1 + 3.2, s > 0 ? 8.1 : -10.55, x1 + 6.4, s > 0 ? 10.55 : -8.1, 3.6, 3.95, WHITE, { bottom: true });
    if (detail) figure(out, [x1 + 4.8, 3.9, s * 9.33], 4.4, { wings: detail > 1 ? [1, 0] : undefined, sides: detail === 3 ? 8 : 4 });
    if (detail === 3) {
      const c = [x1 + 5.6, s * 9.33 + 0.9];
      beam(out, 'gold', [c[0], 4, c[1]], [c[0], 8.4, c[1]], 0.16, 0.16, DARKCU);
      beam(out, 'gold', [c[0], 7.4, c[1] - 0.8], [c[0], 7.4, c[1] + 0.8], 0.16, 0.16, DARKCU);
    }
  }
  // Six columns, pilasters behind them, door and inscription.
  const at = [2.25, 5.65, 9.1];
  for (const s of [-1, 1])
    for (const z of at) {
      column(out, [31.2, s * z], 0.62, floor, top, detail, { sides: 12, color: RELIEF });
      if (detail > 1) block(out, 'trim', 30.35, s * z - 0.85, 32.05, s * z + 0.85, floor - 0.02, floor + 0.3, PALE);
      if (detail > 1) stud(out, 'trim', F, s * z - 0.55, s * z + 0.55, floor, top, 0, 0.25, PALE, { top: false });
    }
  flat(out, 'glass', F, -1.35, 1.35, floor, 8.2, 0.12, DOOR);
  if (detail > 1) {
    for (const s of [-1, 1]) stud(out, 'trim', F, s * 1.6 - 0.25, s * 1.6 + 0.25, floor, 8.2, 0, 0.3, WHITE, { top: false });
    stud(out, 'trim', F, -2, 2, 8.2, 8.7, 0, 0.5, WHITE, { bottom: true });
    flat(out, 'trim', F, -1.35, 1.35, 9.5, 12.7, 0.12, PLAQUE);
    flat(out, 'glass', F, -0.05, 0.05, floor, 8.2, 0.18, IRON);
  }
  // Entablature on the columns, open below, with its coffered ceiling.
  const [y0, y1] = [top, 15.1];
  block(out, 'trim', x0 - 0.3, -w, x1, w, y0, y1, WHITE, { bottom: true });
  const e = 0.75;
  const loop = [[x0 - 0.2, w], [x1, w], [x1, -w], [x0 - 0.2, -w]];
  sweep(out, 'trim', loop, detail > 1 ? [[0.05, 13.9], [0.12, 14], [0.12, 14.9], [e, 15.3], [e, 15.7]] : [[0.02, 14.6], [e, 15.3], [e, 15.7]], WHITE, { closed: false });
  if (detail === 3) {
    modillions(out, wallFace([x1, w], [x1, -w]), 15.12, 0.1, 0.6, 0.7);
    for (const s of [-1, 1]) modillions(out, s > 0 ? wallFace([x0, w], [x1, w]) : wallFace([x1, -w], [x0, -w]), 15.12, 0.1, 0.6, 0.7);
    // VOTA MEA REDDAM IN CONSPECTU TIMENTIUM DEUM
    let u = -8.1;
    for (const count of [4, 3, 6, 2, 9, 8, 4]) {
      for (const k of range(count)) flat(out, 'gold', P, u + k * 0.4, u + k * 0.4 + 0.26, 14.2, 14.7, 0.17, GOLD);
      u += count * 0.4 + 0.35;
    }
  }
  // Pediment and its roof.
  const [b, apex, W, d] = [15.7, 19.6, w + e, e];
  const slope = (apex - b) / W,
    t = 0.6;
  for (const s of [-1, 1]) face(out, 'copper', [P.P(s * W, b, d), P.P(0, apex, d), P.P(0, apex, x0 - x1), P.P(s * W, b, x0 - x1)], UP, LEAD);
  if (detail < 2) return tri(out, 'trim', P.P(-W, b, d), P.P(W, b, d), P.P(0, apex, d), WHITE);
  tri(out, 'trim', P.P(-W + t / slope, b, 0.05), P.P(W - t / slope, b, 0.05), P.P(0, apex - t, 0.05), RELIEF);
  face(out, 'trim', [P.P(-W, b, 0), P.P(W, b, 0), P.P(W, b, d), P.P(-W, b, d)], UP, LEAD);
  for (const s of [-1, 1]) {
    const q = [[s * W, b], [0, apex], [0, apex - t], [s * (W - t / slope), b]];
    face(out, 'trim', q.map(([u, v]) => P.P(u, v, d)), out3(P), WHITE);
    face(out, 'trim', [P.P(...q[2], 0.05), P.P(...q[2], d), P.P(...q[3], d), P.P(...q[3], 0.05)], DOWN, SHADE);
  }
  if (detail === 3) {
    for (const k of range(15)) {
      const u = (k - 7) * 1.05,
        h = Math.min(2.1, (apex - t - b - Math.abs(u) * slope) * 0.86) * (0.8 + ((k * 5) % 4) * 0.07);
      if (h > 0.5) figure(out, P.P(u, b, 0.42), h, { sides: 5 });
    }
  }
  // The saint on the apex and four virtues on the attic.
  figure(out, P.P(0, apex - 0.1, -0.2), 3, { sides: detail === 3 ? 8 : 4 });
  for (const s of [-1, 1]) {
    const c = P.P(s * 1.2, apex - 0.7, -0.2);
    lathe(out, 'trim', [c[0], c[2]], [[c[1], 0.8, 0.8], [c[1] + 0.9, 0.7, 0.7], [c[1] + 1.6, 0.25, 0.25], [c[1] + 1.9, 0, 0]], 6, WHITE);
    for (const z of [6.9, 10]) {
      block(out, 'trim', 26.3, s * z - 0.6, 27.6, s * z + 0.6, 15.7, 17.8, WHITE);
      figure(out, [27, 17.8, s * z], 2.9, { sides: detail === 3 ? 6 : 4 });
    }
  }
}
/** The attic behind the pediment, and the balustrades along the roof terrace. */
function terrace(out, detail) {
  const A = facade([26.15, 0], [0, -1]);
  for (const s of [-1, 1]) {
    if (detail > 1) {
      pane(out, 'glass', A, ring(s * 8.4, 19.9, 0.55, 0.55, 10), 0.08, GLASS);
      flat(out, 'glass', A, s * 4 - 0.38, s * 4 + 0.38, 20.1, 20.8, 0.08, GLASS);
    }
  }
  const path = [[23.1, 21], [23.1, 14.4], [23.4, 12.9], [24.6, 11.4], [26.5, 10.8], [26.5, -10.8], [24.6, -11.4], [23.4, -12.9], [23.1, -14.4], [23.1, -21]];
  balustrade(out, offset(path, -0.3, false), C2 + 0.2, 1.15, detail);
  for (const s of [-1, 1]) balustrade(out, s > 0 ? [[17.2, 9.4], [17.2, 21]] : [[17.2, -21], [17.2, -9.4]], C2 + 0.2, 1.15, detail);
}

// ------------------------------------------------------------------------------------------ drum and dome

/** Window bays and piers round the drum, in degrees from the front. */
const PIERS = [[33, 46], [66, 78], [102, 114], [134, 147]];
const AXES = [15.5, 12.4];
/** The drum's outline at `grow` metres out, `step` further at the piers; walked with the outside on the left. */
function drumRing(detail, grow, step) {
  const piers = [...PIERS, ...PIERS.map(([a, b]) => [360 - b, 360 - a]).reverse()];
  const pts = [];
  const add = (t, d) => pts.push(oval(t, AXES[0] + d, AXES[1] + d));
  const fill = (a, b) => {
    const n = b - a > 40 ? 3 : detail === 3 ? 1 : 0;
    if (n === 3) for (const t of [a + (b - a) * 0.29, a + (b - a) * 0.71]) add(t, grow);
  };
  for (const [i, [a, b]] of piers.entries()) {
    if (detail > 1) add(a, grow);
    add(a, grow + (detail ? step : step / 2));
    add(b, grow + (detail ? step : step / 2));
    if (detail > 1) add(b, grow);
    fill(b, i + 1 < piers.length ? piers[i + 1][0] : 360 + piers[0][0]);
  }
  return pts.reverse();
}
/** The wall of a window bay between two angles. */
const bay = (a, b, d = 0) => wallFace(oval(b, AXES[0] + d, AXES[1] + d), oval(a, AXES[0] + d, AXES[1] + d));

function drum(out, detail) {
  const run = (path) => [...path, path[0]];
  const wall = drumRing(detail, 0, 0.55),
    plinth = drumRing(detail, 0.45, 0.6);
  wallRun(out, 'stone', run(plinth), C2, D0, STONE);
  sweep(out, 'trim', plinth, detail > 1 ? [[0, D0 - 0.4], [0.2, D0 - 0.2], [0.2, D0], [-0.6, D0 + 0.05]] : [[0, D0], [-0.6, D0 + 0.05]], WHITE);
  wallRun(out, 'stone', run(wall), D0, D1, STONE);
  sweep(out, 'trim', wall, pick(detail, [], [[0, D1 - 0.05], [0.85, D1 + 1.5], [-0.5, D2 + 0.1]], [[0, D1], [0.2, D1 + 1.1], [0.85, D1 + 1.5], [0.85, D2 - 0.15], [-0.5, D2 + 0.1]], [[0, D1], [0.2, D1 + 0.05], [0.2, D1 + 0.7], [0.1, D1 + 0.75], [0.1, D1 + 1.15], [0.85, D1 + 1.5], [0.85, D2 - 0.15], [-0.5, D2 + 0.1]]), WHITE);
  const attic = drumRing(detail, -0.15, 0.4);
  wallRun(out, 'stone', run(attic), D2, D3 - 0.3, STONE);
  sweep(out, 'trim', attic, detail > 1 ? [[0, D3 - 0.45], [0.3, D3 - 0.25], [0.3, D3], [-1.15, D3 + 0.1]] : [[0, D3 - 0.3], [-1.3, D3 + 0.1]], WHITE);
  const windows = [[-14, 14, 1.42], [46, 66, 1.3], [78, 102, 1.4], [114, 134, 1.3], [166, 194, 1.42], [226, 246, 1.3], [258, 282, 1.4], [294, 314, 1.3]];
  for (const [i, [a, b, half]] of windows.entries()) {
    const F = i === 0 || i === 4 ? bay(a + (i ? 0.7 : 0.4), b - (i ? 0.7 : 0.4)) : bay(a, b, detail === 1 ? 0.6 : 0);
    window(out, F, F.length / 2, half, 27.2, 31.8, detail, { frame: 0.42 });
    // The oval windows at the foot of the dome, in white frames with bowed heads.
    const L = bay((a + b) / 2 - 9, (a + b) / 2 + 9, -0.1),
      m = L.length / 2;
    const frame = [[-2.2, D3 - 0.2], [-1.9, 43.2], [-1.35, 44.3], [0, 44.9], [1.35, 44.3], [1.9, 43.2], [2.2, D3 - 0.2]].map(([u, y]) => [m + u, y]);
    pane(out, 'trim', L, frame, 0, WHITE);
    reveal(out, 'trim', L, frame, frame, -2.6, 0, WHITE);
    if (detail < 2) flat(out, 'glass', L, m - 1, m + 1, 39.9, 42.9, 0.12, GLASS);
    else {
      const k = detail === 3 ? 14 : 8;
      pane(out, 'glass', L, ring(m, 41.4, 1.3, 1.7, k), 0.06, GLASS);
      hoop(out, 'trim', L, m, 41.4, 1.3, 1.7, 0.3, 0.24, k, WHITE);
      if (detail === 3) {
        for (const s of [-1, 1]) stud(out, 'trim', L, m + s * 2 - 0.3, m + s * 2 + 0.3, D3, 43.3, -0.3, 0.3, WHITE);
        const [p, q] = [arch(m, 2.35, 43.2, 43.2, 1.75, 5).slice(1, -1), arch(m, 2, 43.2, 43.2, 1.4, 5).slice(1, -1)];
        reveal(out, 'trim', L, p, q, 0.42, 0.42, WHITE);
        reveal(out, 'trim', L, p, p, -0.6, 0.42, WHITE);
        reveal(out, 'trim', L, q, q, 0.42, 0, SHADE);
        for (const v of [-0.65, 0, 0.65]) flat(out, 'glass', L, m + v - 0.04, m + v + 0.04, 41.4 - 1.7 * Math.sqrt(1 - (v / 1.3) ** 2), 41.4 + 1.7 * Math.sqrt(1 - (v / 1.3) ** 2), 0.11, IRON);
        for (const v of [-0.85, 0, 0.85]) flat(out, 'glass', L, m - 1.3 * Math.sqrt(1 - (v / 1.7) ** 2), m + 1.3 * Math.sqrt(1 - (v / 1.7) ** 2), 41.36 + v, 41.44 + v, 0.12, IRON);
      }
    }
  }
  if (detail < 2) return;
  // Paired columns and an angel on every pier; flat pilasters on the broad bays at front and back.
  for (const [a, b] of [...PIERS, ...PIERS.map(([p, q]) => [360 - q, 360 - p])]) {
    for (const t of [0.22, 0.78]) column(out, oval(a + (b - a) * t, AXES[0] + 0.72, AXES[1] + 0.72), 0.46, D0, D1, detail, { sides: 8, cap: 1, base: 0.5 });
    const [x, z] = oval((a + b) / 2, AXES[0] + 1.05, AXES[1] + 1.05),
      l = Math.hypot(x / AXES[0], z / AXES[1]);
    const nx = x / AXES[0] / l,
      nz = z / AXES[1] / l;
    if (detail === 3) figure(out, [x, D0, z], 2.9, { wings: [nx, nz] });
    for (const t of [0.15, 0.85]) vase(out, oval(a + (b - a) * t, AXES[0] - 0.15, AXES[1] - 0.15), D3 + 0.05, 2.9, detail);
  }
  for (const [a, b] of [[14, 33], [-33, -14], [147, 166], [194, 213]]) {
    const F = bay(a, b);
    for (const t of [0.28, 0.68]) {
      stud(out, 'trim', F, F.length * t - 0.42, F.length * t + 0.42, D0, D1 - 1, 0, 0.22, PALE, { top: false });
      stud(out, 'trim', F, F.length * t - 0.55, F.length * t + 0.55, D1 - 1, D1, 0, 0.34, WHITE, { bottom: true, top: false });
    }
  }
}

/** Half widths of the dome at each height, read off the long-lens view from behind. */
const SHELL = [[38.6, 11.5], [41.5, 11.9], [44.2, 11.55], [46.2, 10.9], [47.7, 10.15], [49.6, 8.9], [51.3, 7.4], [52.8, 5.75], [54, 4.3], [54.8, 3.4]];
const long = (b) => b * (1 + 0.27 * (b / 11.9));
function dome(out, detail) {
  const pickRows = pick(detail, [0, 2, 5, 9], [0, 2, 4, 6, 7, 9], [0, 2, 3, 4, 5, 6, 7, 9], range(10));
  const rows = pickRows.map((i) => SHELL[i]);
  const n = pick(detail, 12, 16, 20, 40);
  lathe(out, 'copper', [0, 0], rows.map(([y, b]) => [y, long(b), b]), n, COPPER);
  if (detail > 1) {
    const ribs = [...PIERS, ...PIERS.map(([a, b]) => [360 - b, 360 - a])].flatMap(([a, b]) => [a + 1, b - 1]);
    const at = (t, [y, b], d) => {
      const [x, z] = oval(t, long(b) + d, b + d);
      return [x, y, z];
    };
    for (const t of ribs)
      for (let i = 0; i + 1 < rows.length; i++) {
        const w = (b) => 1.5 * (11.9 / (b + 3)) * 0.55;
        const [p, q] = [rows[i], rows[i + 1]];
        const a = [at(t + w(p[1]), p, 0.2), at(t - w(p[1]), p, 0.2), at(t - w(q[1]), q, 0.2), at(t + w(q[1]), q, 0.2)];
        const b = [at(t + w(p[1]), p, -0.1), at(t - w(p[1]), p, -0.1), at(t - w(q[1]), q, -0.1), at(t + w(q[1]), q, -0.1)];
        const o = [Math.cos(t * rad), 0.4, Math.sin(t * rad)],
          side = [-Math.sin(t * rad), 0, Math.cos(t * rad)];
        for (const three of [[a[0], a[1], a[2]], [a[0], a[2], a[3]]]) face(out, 'copper', three, o, SEAM);
        if (detail < 3) continue;
        for (const [i0, i1, k] of [[0, 3, 1], [1, 2, -1]]) for (const three of [[a[i0], a[i1], b[i1]], [a[i0], b[i1], b[i0]]]) face(out, 'copper', three, side.map((v) => v * k), DARKCU);
      }
    // Hatches high on the shell.
    for (const t of [0, 56, 90, 124, 180, 236, 270, 304]) {
      const [x, z] = oval(t, long(9.6) + 0.35, 9.6 + 0.35),
        l = Math.hypot(Math.cos(t * rad) / 1.27, Math.sin(t * rad));
      const [c, s] = [Math.cos(t * rad) / 1.27 / l, Math.sin(t * rad) / l];
      const F = facade([x, z], [s, -c]);
      stud(out, 'copper', F, -0.75, 0.75, 48, 49.5, -1.6, 0, DARKCU, { bottom: true });
      pane(out, 'glass', F, ring(0, 48.75, 0.5, 0.5, 8), 0.08, GLASS);
    }
  }
  if (detail > 1) lantern(out, detail);
}

function lantern(out, detail) {
  const o = { capTop: false },
    k = pick(detail, 6, 8, 8, 16);
  lathe(out, 'copper', [0, 0], [[54.7, 3.9, 3.7], [55.2, 4.1, 3.9], [55.6, 4.1, 3.9]], k, DARKCU);
  if (detail > 1) {
    const rail = range(16).map((i) => oval(-i * 22.5, 3.95, 3.75));
    sweep(out, 'glass', rail, [[0, 55.6], [0, 56.6], [-0.15, 56.6], [-0.15, 55.6]], IRON);
  }
  lathe(out, 'stone', [0, 0], [[55.6, 2.6, 2.6], [61.5, 2.6, 2.6]], 8, STONE, { ...o, rotation: Math.PI / 8 });
  lathe(out, 'trim', [0, 0], [[61.4, 2.6, 2.6], [61.8, 3, 3], [62.2, 3.05, 3.05], [62.3, 2.8, 2.8]], 8, WHITE, { rotation: Math.PI / 8 });
  lathe(out, 'copper', [0, 0], detail > 1 ? [[62.2, 2.75, 2.75], [62.7, 2.3, 2.3], [63.4, 1.85, 1.85], [64.4, 1.55, 1.55]] : [[62.2, 2.75, 2.75], [63.2, 1.9, 1.9], [64.4, 1.5, 1.5]], 8, COPPER, { rotation: Math.PI / 8 });
  lathe(out, 'gold', [0, 0], [[64.4, 1.6, 1.6], [64.9, 1.55, 1.55]], 8, GOLD, { rotation: Math.PI / 8 });
  lathe(out, 'copper', [0, 0], [[64.9, 1.35, 1.35], [65.4, 1.65, 1.65], [65.9, 1.4, 1.4], [66.4, 0.8, 0.8], [67.4, 0.25, 0.25]], detail === 3 ? 12 : 8, COPPER);
  lathe(out, 'gold', [0, 0], [[67.3, 0.2, 0.2], [67.6, 0.5, 0.5], [68.2, 0.72, 0.72], [68.8, 0.5, 0.5], [69.05, 0.08, 0.08]], detail === 3 ? 12 : 6, GOLD);
  beam(out, 'gold', [0, 68.9, 0], [0, 71.2, 0], 0.16, 0.16, GOLD);
  if (detail) beam(out, 'gold', [0, 70.4, -0.6], [0, 70.4, 0.6], 0.16, 0.16, GOLD);
  for (const i of range(8)) {
    const a = (i * Math.PI) / 4,
      [c, s] = [Math.cos(a), Math.sin(a)];
    const F = facade([c * 2.4, s * 2.4], [s, -c]);
    if (detail) window(out, F, 0, 0.55, 57, 60.2, detail > 2 ? 2 : 1, { frame: 0.14 });
    if (detail < 2) continue;
    const b = a + Math.PI / 8,
      [q, r] = [Math.cos(b), Math.sin(b)];
    column(out, [q * 2.65, r * 2.65], 0.24, 55.6, 61.5, detail, { sides: 6, cap: 0.6, base: 0.4 });
    vase(out, [q * 2.65, r * 2.65], 62.2, 1.7, detail);
  }
}

// --------------------------------------------------------------------------------------------------- levels

function build(out, detail) {
  both(out, (half) => {
    arms(half, detail);
    choir(half, detail);
    pavilion(half, detail);
    reliefColumn(half, detail);
  });
  choirMiddle(out, detail);
  portico(out, detail);
  terrace(out, detail);
  drum(out, detail);
  dome(out, detail);
  if (detail > 1) return;
  spike(out);
  for (const k of range(4)) {
    const [c, s] = [Math.round(Math.cos((k * Math.PI) / 2)), Math.round(Math.sin((k * Math.PI) / 2))];
    flat(out, 'glass', facade([c * 2.7, s * 2.7], [s, -c]), -0.6, 0.6, 57, 60.8, 0.12, GLASS);
  }
}

/** From kilometres away: dome and lantern, the two columns, pavilions, portico and the arms as plain masses. */
function skyline(out) {
  const dark = (F, u, U, y, Y) => flat(out, 'glass', F, u, U, y, Y, 0.3, GLASS);
  block(out, 'stone', 16.9, -21.2, 26.2, 21.2, -1.2, C2 + 0.8, STONE);
  block(out, 'stone', -30.9, -15.7, -13.6, 15.7, -1.2, C2 + 0.2, STONE);
  block(out, 'stone', -13.7, -13, 17, 13, -1.2, C2 + 0.2, STONE);
  both(out, (half) => {
    block(half, 'stone', -7.5, 12.9, 7.9, 19.5, -1.2, C2, STONE);
    const T = facade([0.2, 19.5], [1, 0]);
    tri(half, 'stone', T.P(-7.7, C2, 0), T.P(7.7, C2, 0), T.P(0, 25.2, 0), STONE);
    for (const s of [-1, 1]) face(half, 'copper', [T.P(s * 7.7, C2, 0), T.P(0, 25.2, 0), T.P(0, 25.2, -9), T.P(s * 7.7, C2, -9)], UP, COPPER);
    flat(half, 'glass', T, -2.6, 2.6, 17.4, 20, 0.3, GLASS);
    block(half, 'stone', -30.4, 6.6, -22, 15.4, C2 + 0.1, 25.2, STONE);
    lathe(half, 'copper', [-26.2, 11.6], [[25.2, 1.5, 1.5], [29.4, 1.8, 1.8], [31.4, 0, 0]], 4, LEAD);
    // Pavilion.
    block(half, 'stone', 15.4, 21.1, 24.4, 33.4, -1.2, 24.4, STONE);
    for (const F of [facade([24.4, 27.25], [0, -1]), facade([15.4, 27.25], [0, 1])]) {
      flat(half, 'glass', F, -2.3, 2.3, 0, 9.2, 0.3, DEEP);
      flat(half, 'glass', F, -1.2, 1.2, 17.3, 19.9, 0.3, GLASS);
      stud(half, 'trim', F, -6.3, 6.3, 14.8, 15.7, 0, 0.8, WHITE, { bottom: true });
    }
    const k = Math.SQRT2;
    lathe(half, 'stone', [19.9, 27.25], [[24.4, 3.8 * k, 5.2 * k], [27, 3.8 * k, 3.3 * k], [30.1, 3.8 * k, 3.1 * k]], 4, STONE, { rotation: Math.PI / 4 });
    lathe(half, 'copper', [19.9, 27.25], [[30, 3.8 * k, 3.2 * k], [31.3, 2.6 * k, 2.3 * k], [32, 3.3 * k, 3 * k], [34, 0.5, 0.5], [36.6, 0, 0]], 4, COPPER, { rotation: Math.PI / 4, capTop: false });
    // Relief column.
    const [x, z] = COLUMN;
    block(half, 'trim', x - 2.9, z - 3.1, x + 2.9, z + 3.1, -1.2, 7.8, PALE);
    lathe(half, 'trim', [x, z], [[7.8, 2.1, 2.1], [40.4, 1.85, 1.85]], 6, RELIEF, { capTop: false });
    block(half, 'trim', x - 2.4, z - 2.4, x + 2.4, z + 2.4, 40.4, 42.3, WHITE, { bottom: true });
    block(half, 'gold', x - 2.5, z - 2.5, x + 2.5, z + 2.5, 42.3, 43.5, GOLD, { bottom: true });
    lathe(half, 'stone', [x, z], [[43.5, 1.45, 1.45], [47.2, 1.45, 1.45]], 5, STONE, { capTop: false });
    lathe(half, 'copper', [x, z], [[46.9, 1.3, 1.3], [47.3, 1.75, 1.75], [51, 0, 0]], 5, COPPER, { capTop: false });
  });
  // Portico.
  const P = facade([32.1, 0], [0, -1]);
  block(out, 'trim', 26, -10, 38, 10, -1.2, 2.4, PAVE);
  for (const s of [-1, 1]) for (const z of [2.25, 5.65, 9.1]) block(out, 'trim', 30.7, s * z - 0.6, 31.8, s * z + 0.6, 2.4, 13.4, WHITE);
  block(out, 'trim', 26, -10.4, 32.6, 10.4, 13.3, 15.8, WHITE, { bottom: true });
  tri(out, 'trim', P.P(-10.4, 15.8, 0.5), P.P(10.4, 15.8, 0.5), P.P(0, 19.6, 0.5), WHITE);
  for (const s of [-1, 1]) face(out, 'copper', [P.P(s * 10.4, 15.8, 0.5), P.P(0, 19.6, 0.5), P.P(0, 19.6, -6), P.P(s * 10.4, 15.8, -6)], UP, LEAD);
  // Choir roof, drum, dome, lantern.
  lathe(out, 'copper', [-26, 0], [[C2, 6, 6], [26, 5, 5], [29.6, 1.6, 1.6], [33.3, 1.7, 1.7], [35.6, 0, 0]], 6, COPPER, { capTop: false });
  const o = { capTop: false, rotation: Math.PI / 16 };
  lathe(out, 'stone', [0, 0], [[C2, 16.4, 13.2], [D0, 16.1, 12.9], [D1, 16.1, 12.9]], 16, STONE, o);
  lathe(out, 'trim', [0, 0], [[D1, 16.1, 12.9], [D2, 17, 13.8], [D2 + 0.2, 15.6, 12.4], [D3, 15.3, 12.1], [D3 + 0.1, 13.6, 10.7]], 16, WHITE, o);
  for (const t of [0, 45, 90, 135, 180, 225, 270, 315]) {
    const a = oval(t - 7, 16.3, 13.1),
      b = oval(t + 7, 16.3, 13.1);
    const F = wallFace(b, a),
      u = F.length / 2;
    dark(F, u - 1.3, u + 1.3, 27.2, 33);
    const G = wallFace(oval(t + 7, 15.1, 11.9), oval(t - 7, 15.1, 11.9));
    flat(out, 'trim', G, u - 1.9, u + 1.9, D3, 44, 0.3, WHITE);
    flat(out, 'glass', G, u - 1.1, u + 1.1, 40, 43, 0.6, GLASS);
  }
  dome(out, 0);
  spike(out);
}
/** The lantern as one spike, for the far levels. */
function spike(out) {
  const t = { capTop: false };
  lathe(out, 'stone', [0, 0], [[54.2, 3.2, 3.2], [54.8, 3.9, 3.9], [55.6, 2.7, 2.7], [61.8, 2.7, 2.7]], 6, STONE, t);
  lathe(out, 'copper', [0, 0], [[61.6, 2.5, 2.5], [62, 3, 3], [64.4, 1.5, 1.5], [67.4, 0.3, 0.3]], 6, COPPER, t);
  lathe(out, 'gold', [0, 0], [[67.3, 0.2, 0.2], [68.2, 0.75, 0.75], [69, 0.1, 0.1]], 4, GOLD);
  beam(out, 'gold', [0, 68.9, 0], [0, 71.2, 0], 0.2, 0.2, GOLD);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'copper', 'trim', 'gold', 'glass'] });
/** The floor under the building, so nothing looks up into it. */
const sole = (draw) => (out) => {
  draw(out);
  both(out, (half) => {
    const r = (x0, z0, x1, z1) => quad4(half, 'stone', [x0, -1.2, z0], [x1, -1.2, z0], [x1, -1.2, z1], [x0, -1.2, z1], SHADE);
    r(-31.4, 0, -13.6, 16.1);
    r(-13.6, 0, 17, 14);
    r(-7.5, 14, 7.9, 19.5);
    r(17, 0, 26.5, 21.1);
    r(15.4, 21.1, 24.4, 33.4);
    r(26.5, 0, 38.4, 10.4);
  });
};
const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: sole((out) => build(out, 2)),
  closeup: sole((out) => build(out, 3)),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
