/**
 * Vaux-le-Vicomte, Maincy: Louis Le Vau's chateau of 1658-61 for Nicolas Fouquet on its moated platform: the oval dome and
 * lantern over the garden front, four steep slate pavilions, the curved galleries beside the entrance, the forecourt
 * with its lawns and two round basins, the garden terrace, the bridges, and the stone edge of the moat.
 *
 * Frame (footprint.json): origin in the main house, +Z to the garden (south), -Z to the entrance court, +X east. The
 * house is symmetric about x = 0, so the east half is drawn and mirrored. Y = 0 is 66.0 m in the national LiDAR: the moat
 * lies at -2.1, the court at 0.6, the terraces at 1.9. Plan: mapped outline and orthophoto; heights: LiDAR and photographs.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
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
/** Walls along an open run of plan points (outside on the side wallFace looks). */
function wallRun(out, slot, points, y, Y, color) {
  for (let i = 0; i + 1 < points.length; i++) {
    const [a, b] = [points[i], points[i + 1]];
    quad4(out, slot, [a[0], y, a[1]], [b[0], y, b[1]], [b[0], Y, b[1]], [a[0], Y, a[1]], color);
  }
}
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
/** A round or oval window: glass and rim. */
function oculus(out, F, u, y, r, h, detail, { rim = 0.25, color, glass, d = 0.18, slot = 'trim' }) {
  const n = pick(detail, 6, 6, 10, 20);
  pane(out, 'glass', F, ring(u, y, r, h, n), detail < 2 ? 0.12 : 0.06, glass);
  if (detail > 1) hoop(out, slot, F, u, y, r, h, rim, d, n, color);
  if (detail > 2) {
    flat(out, slot, F, u - 0.05, u + 0.05, y - h * 0.98, y + h * 0.98, 0.1, color);
    flat(out, slot, F, u - r * 0.98, u + r * 0.98, y - 0.05, y + 0.05, 0.11, color);
  }
}
/** The facade touching a circle round [x, z] at `turn` degrees from +Z toward +X; u = 0 is the touching point. */
function tangent([x, z], r, turn) {
  const a = (turn * Math.PI) / 180;
  return facade([x + r * Math.sin(a), z + r * Math.cos(a)], [Math.cos(a), -Math.sin(a)]);
}
/** Draws through a rotation about Y (`turn` degrees, +Z toward +X) and a shift; `flip` mirrors x first. */
function placed(out, { x = 0, y = 0, z = 0, turn = 0, flip = false } = {}) {
  const a = (turn * Math.PI) / 180,
    c = Math.cos(a),
    s = Math.sin(a),
    k = flip ? -1 : 1;
  const n = (v) => [k * v[0] * c + v[2] * s, v[1], -k * v[0] * s + v[2] * c],
    m = (p) => {
      const q = n(p);
      return [q[0] + x, q[1] + y, q[2] + z];
    };
  const q = (p) => (flip ? [m(p[0]), ...p.slice(1).reverse().map(m)] : p.map(m));
  const t = (uv) => (flip && Array.isArray(uv) ? [uv[0], ...uv.slice(1).reverse()] : uv);
  return {
    addQuad: (slot, ref, p, v, uv, color) => out.addQuad(slot, ref, q(p), n(v), t(uv), color),
    addTriangle: (slot, ref, p, v, uv, color) => out.addTriangle(slot, ref, q(p), n(v), t(uv), color),
    addConvexPolygon: (slot, ref, p, v, uv, color) => out.addConvexPolygon(slot, ref, q(p), n(v), uv, color),
    addCap: (slot, ref, outer, holes, height, v, uv, color) => {
      const plan = (r) => {
        const w = r.map((p) => m([p[0], 0, p[1]])).map((p) => [p[0], p[2]]);
        return flip ? w.reverse() : w;
      };
      return out.addCap(slot, ref, plan(outer), holes.map(plan), (p) => height(p) + y, v, uv, color);
    },
  };
}
/** Draws a half and its mirror image across x = 0. */
function both(out, draw) {
  draw(placed(out));
  draw(placed(out, { flip: true }));
}
/**
 * A window on a wall. `head`: flat, round, bow (segmental). `hood`: none, gable, bow, slab. Glass sits just
 * proud of the wall; from the street level up it gets a frame, a sill, bars.
 */
function win(out, F, u, low, width, height, detail, o = {}) {
  const { head = 'flat', frame = 0.24, color, glass, bar = color, bars = [1, 2], hood = 'none', slot = 'trim', sill = true, d = 0, depth = 0.16, glassSlot = 'glass', shadow = color } = o;
  const half = width / 2,
    rise = head === 'round' ? half : head === 'bow' ? half * 0.35 : 0;
  const spring = low + height - rise;
  if (detail < 2) return flat(out, glassSlot, F, u - half, u + half, low, low + height - rise * 0.4, d + 0.12, glass);
  const n = detail > 2 ? 5 : 2;
  const line = (e) =>
    head === 'flat'
      ? [[u - half - e, low], [u - half - e, spring + e], [u + half + e, spring + e], [u + half + e, low]]
      : arch(u, half + e, low, spring, head === 'round' ? half + e : rise + e, n);
  const inner = line(0),
    outer = line(frame);
  pane(out, glassSlot, F, inner, d + 0.05, glass);
  if (frame > 0) {
    reveal(out, slot, F, outer, inner, d + depth, d + depth, color);
    if (detail > 2) {
      reveal(out, slot, F, outer, outer, d, d + depth, color);
      reveal(out, slot, F, inner, inner, d + depth, d + 0.05, shadow);
    }
  }
  const w = half + frame + 0.12,
    top = low + height + frame;
  if (hood === 'slab') stud(out, slot, F, u - w - 0.1, u + w + 0.1, top + 0.15, top + 0.4, d, d + depth + 0.25, color, { bottom: detail > 2 });
  if (hood === 'gable') {
    const h = w * 0.42;
    stud(out, slot, F, u - w - 0.15, u + w + 0.15, top + 0.1, top + 0.3, d, d + depth + 0.25, color, { bottom: detail > 2, top: false });
    tri(out, slot, F.P(u - w - 0.15, top + 0.3, d + depth + 0.25), F.P(u + w + 0.15, top + 0.3, d + depth + 0.25), F.P(u, top + 0.3 + h, d + depth + 0.25), color);
    if (detail > 2)
      for (const s of [-1, 1])
        face(out, slot, [F.P(u + s * (w + 0.15), top + 0.3, d), F.P(u + s * (w + 0.15), top + 0.3, d + depth + 0.25), F.P(u, top + 0.3 + h, d + depth + 0.25), F.P(u, top + 0.3 + h, d)], UP, color);
  }
  if (hood === 'bow') {
    const b = [[u - w - 0.15, top + 0.1], ...bowed(w + 0.15, w * 0.4, detail > 2 ? 6 : 3).map(([a, y]) => [u + a, top + 0.3 + y]), [u + w + 0.15, top + 0.1]];
    pane(out, slot, F, b, d + depth + 0.2, color);
    if (detail > 2) reveal(out, slot, F, b, b, d, d + depth + 0.2, color);
  }
  if (detail < 3) return;
  if (sill) stud(out, slot, F, u - half - frame - 0.1, u + half + frame + 0.1, low - 0.24, low, d, d + depth + 0.12, color, { bottom: true });
  const [v, h] = bars;
  for (const i of range(v)) {
    const x = u - half + (width * (i + 1)) / (v + 1);
    flat(out, glassSlot, F, x - 0.05, x + 0.05, low, spring + (rise ? rise * 0.8 * (1 - Math.abs(x - u) / half) : 0), d + 0.1, bar);
  }
  for (const i of range(h)) {
    const y = low + ((spring - low) * (i + 1)) / (rise ? h : h + 1);
    flat(out, glassSlot, F, u - half, u + half, y - 0.05, y + 0.05, d + 0.11, bar);
  }
}
/** A standing figure, h meters tall. */
function figure(out, [x, y, z], h, detail, { slot = 'trim', color } = {}) {
  const r = h * 0.15;
  if (detail < 3) lathe(out, slot, [x, z], [[y, r * 1.1, r * 1.1], [y + h * 0.76, r, r], [y + h, r * 0.3, r * 0.3]], 4, color);
  else lathe(out, slot, [x, z], [[y, r * 1.15, r * 1.15], [y + h * 0.5, r * 0.85, r * 0.85], [y + h * 0.76, r * 1.1, r * 1.1], [y + h * 0.84, r * 0.4, r * 0.4], [y + h * 0.9, r * 0.55, r * 0.55], [y + h, r * 0.2, r * 0.2]], 6, color);
}
/** A stone vase or ball finial. */
const vase = (out, [x, z], y, h, detail, color, slot = 'trim') =>
  detail < 3
    ? lathe(out, slot, [x, z], [[y, h * 0.12, h * 0.12], [y + h * 0.5, h * 0.2, h * 0.2], [y + h, 0, 0]], 4, color)
    : lathe(out, slot, [x, z], [[y, h * 0.17, h * 0.17], [y + h * 0.18, h * 0.08, h * 0.08], [y + h * 0.5, h * 0.2, h * 0.2], [y + h * 0.66, h * 0.09, h * 0.09], [y + h * 0.82, h * 0.13, h * 0.13], [y + h, 0, 0]], 6, color);
/** A balustrade along a path: rails and piers round dark gaps with balusters in them. */
function balustrade(out, path, y, h, detail, { closed = false, color, dark, thick = 0.4, slot = 'trim', step = 0.45, every = 9 } = {}) {
  sweep(out, slot, path, [[0, y], [0, y + h], [-thick, y + h], [-thick, y]], color, { closed });
  if (detail < 2) return;
  const n = closed ? path.length : path.length - 1;
  for (const i of range(n)) {
    const F = wallFace(path[i], path[(i + 1) % path.length]);
    if (F.length < 0.9) continue;
    const bays = Math.max(1, Math.round(F.length / (step * every + 0.5)));
    for (const b of range(bays)) {
      const a0 = (F.length * b) / bays + 0.25,
        a1 = (F.length * (b + 1)) / bays - 0.25;
      if (a1 - a0 < 0.4) continue;
      flat(out, slot, F, a0, a1, y + h * 0.2, y + h * 0.8, 0.05, dark);
      if (detail < 3) continue;
      const m = Math.max(1, Math.round((a1 - a0) / step));
      for (const k of range(m)) {
        const u = a0 + ((a1 - a0) * (k + 0.5)) / m;
        pane(out, slot, F, [[u - step * 0.18, y + h * 0.2], [u - step * 0.3, y + h * 0.42], [u - step * 0.14, y + h * 0.8], [u + step * 0.14, y + h * 0.8], [u + step * 0.3, y + h * 0.42], [u + step * 0.18, y + h * 0.2]], 0.1, color);
      }
    }
  }
}
/** A pediment on a wall line: tympanum, raking cornice, and a gable roof running back `deep` meters. */
function pediment(out, F, u, half, y, rise, d, deep, detail, { stone, color, roof, roofSlot = 'roof', slot = 'trim', wallSlot = 'stone', t = rise * 0.2, set = 0.45 }) {
  const P = F.P,
    slope = rise / half;
  const [L, R, A] = [[u - half, y], [u + half, y], [u, y + rise]];
  for (const s of [-1, 1])
    face(out, roofSlot, [P(u + s * half, y, d), P(...A, d), P(...A, -deep), P(u + s * half, y, -deep)], UP, roof);
  if (detail < 2) return tri(out, wallSlot, P(...L, d), P(...R, d), P(...A, d), detail ? color : stone);
  tri(out, wallSlot, P(...L, d - set), P(...R, d - set), P(...A, d - set), stone);
  for (const s of [-1, 1]) {
    face(out, slot, [P(u + s * half, y, d), P(...A, d), P(u, y + rise - t, d), P(u + s * (half - t / slope), y, d)], out3(F), color);
    face(out, slot, [P(u + s * (half - t / slope), y, d - set), P(u + s * (half - t / slope), y, d), P(u, y + rise - t, d), P(u, y + rise - t, d - set)], DOWN, color);
  }
  face(out, slot, [P(...L, d - set), P(...L, d), P(...R, d), P(...R, d - set)], UP, color);
}
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.93 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.9 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.45 },
};
const STONE = rgb('d3bd90'),
  TRIM = rgb('dccaa2'),
  SHADE = rgb('ab9669'),
  JOINT = rgb('b9a579'),
  OLD = rgb('a39f94'),
  DAMP = rgb('77756d'),
  RAIL = rgb('b4ae9f'),
  GAPS = rgb('85817a'),
  STEP = rgb('bfb7a7'),
  GRAVEL = rgb('d2cab8'),
  PAVED = rgb('aaa69e'),
  LAWN = rgb('62754a'),
  SLATE = rgb('545c69'),
  LEAD = rgb('3f454f'),
  GLASS = rgb('55606a'),
  FRAME = rgb('e4dfd0'),
  BLIND = rgb('1f5a48'),
  POOL = rgb('49553f'),
  GOLD = rgb('c79f3f'),
  DARK = rgb('33353a');
const mix = (a, b, k) => a.map((c, i) => c * (1 - k) + b[i] * k);

const X1 = 36,
  CORNICE = 17.4,
  FLOOR = 1.9,
  COURT = 0.6;
const south = (z) => facade([0, z], [1, 0]),
  north = (z) => facade([0, z], [-1, 0]);

/** A roof over a rectangle with its own ridge [xa, za, xb, zb]. */
function hip(out, [x0, z0, x1, z1], y, [xa, za, xb, zb], Y, color = SLATE) {
  const [p, q, r, s] = [[x0, y, z0], [x0, y, z1], [x1, y, z1], [x1, y, z0]],
    [a, b] = [[xa, Y, za], [xb, Y, zb]];
  if (za === zb) {
    face(out, 'slate', [p, s, b, a], [0, 1, -1], color);
    face(out, 'slate', [q, r, b, a], [0, 1, 1], color);
    face(out, 'slate', [p, q, a], [-1, 1, 0], color);
    face(out, 'slate', [s, r, b], [1, 1, 0], color);
  } else {
    face(out, 'slate', [p, q, b, a], [-1, 1, 0], color);
    face(out, 'slate', [s, r, b, a], [1, 1, 0], color);
    face(out, 'slate', [p, s, a], [0, 1, -1], color);
    face(out, 'slate', [q, r, b], [0, 1, 1], color);
  }
}
/** The steep lower slopes of a roof between two rectangles. */
function slopes(out, a, b, y, Y, color = SLATE) {
  const [A, B] = [rect(...a), rect(...b)];
  for (const i of range(4)) {
    const j = (i + 1) % 4;
    quad4(out, 'slate', [A[i][0], y, A[i][1]], [A[j][0], y, A[j][1]], [B[j][0], Y, B[j][1]], [B[i][0], Y, B[i][1]], color);
  }
}
/** A gilded vase on a dark foot at a ridge's end. */
function finial(out, x, z, y, detail, h = 2.4) {
  if (detail < 1) return;
  if (detail < 2) return lathe(out, 'glass', [x, z], [[y - 0.2, 0.32, 0.32], [y + h, 0, 0]], 3, mix(GOLD, LEAD, 0.4));
  if (detail < 3) return lathe(out, 'glass', [x, z], [[y - 0.2, 0.14, 0.14], [y + h * 0.6, 0.3, 0.3], [y + h, 0, 0]], 4, GOLD);
  lathe(out, 'slate', [x, z], [[y - 0.2, 0.32, 0.32], [y + 0.15, 0.3, 0.3], [y + 0.3, 0.12, 0.12], [y + h * 0.36, 0.12, 0.12]], 6, LEAD);
  lathe(out, 'glass', [x, z], [[y + h * 0.33, 0.12, 0.12], [y + h * 0.42, 0.24, 0.24], [y + h * 0.66, 0.31, 0.31], [y + h * 0.74, 0.14, 0.14], [y + h * 0.82, 0.24, 0.24], [y + h, 0, 0]], 6, GOLD);
}
/** A round window in a lead hood on the roof. */
function eye(out, F, u, detail, y = 17.42, d = 0.5) {
  if (!detail) return;
  const line = arch(u, 0.88, y, y + 0.55, 0.88, detail > 2 ? 4 : detail > 1 ? 2 : 1);
  pane(out, 'slate', F, line, d, LEAD);
  if (detail > 1) for (let i = 1; i + 2 < line.length; i++) quad4(out, 'slate', F.P(...line[i], d - 1.9), F.P(...line[i], d), F.P(...line[i + 1], d), F.P(...line[i + 1], d - 1.9), LEAD);
  if (detail < 2) return flat(out, 'glass', F, u - 0.45, u + 0.45, y + 0.3, y + 1.1, d + 0.12, mix(FRAME, GLASS, 0.5));
  pane(out, 'glass', F, ring(u, y + 0.68, 0.56, 0.5, detail > 2 ? 12 : 6), d + 0.05, FRAME);
  if (detail > 2) for (const [a, b, p, q] of [[-0.44, -0.05, 0.36, 0.64], [0.05, 0.44, 0.36, 0.64], [-0.44, -0.05, 0.72, 1], [0.05, 0.44, 0.72, 1]]) flat(out, 'glass', F, u + a, u + b, y + p, y + q, d + 0.08, GLASS);
}
/** Wide masonry joints, near only: rows about a meter apart, broken at the windows. */
function joints(out, F, a, b, detail, gaps = [], { d = 0.02, y0 = 5.4, y1 = 14.4 } = {}) {
  if (detail < 3) return;
  for (let y = y0; y < y1; y += 0.98) {
    if (y > 10.5 && y < 11.3) continue;
    let free = [[a, b]];
    for (const u of gaps) if (y < 9.9 || y > 11.4) free = free.flatMap(([p, q]) => [[p, Math.min(q, u - 1.12)], [Math.max(p, u + 1.12), q]]).filter(([p, q]) => q - p > 0.12);
    for (const [p, q] of free) flat(out, 'stone', F, p, q, y - 0.04, y + 0.04, d, JOINT);
  }
}
/** One bay: the small barred cellar window, the tall one with its carved panel, and the upper one. */
function bay(out, F, u, detail, { d = 0, w = 1.65, blind = false, cellar = true, only } = {}) {
  if (!detail) return;
  const o = { color: TRIM, glass: GLASS, bar: FRAME, shadow: SHADE, d };
  if (only !== 'top') {
    win(out, F, u, 4.95, w, 3.75, detail, { ...o, frame: 0.24, depth: 0.14, bars: [1, 3] });
    if (blind && detail) flat(out, 'glass', F, u - w / 2, u + w / 2, 6.65, 8.7, d + (detail > 1 ? 0.13 : 0.16), detail > 1 ? BLIND : mix(BLIND, GLASS, 0.3));
    if (detail > 1) flat(out, 'trim', F, u - 0.95, u + 0.95, 9.2, 9.95, d + 0.1, detail > 2 ? SHADE : mix(SHADE, TRIM, 0.4));
    if (detail > 2) for (const s of [-0.62, 0, 0.62]) pane(out, 'trim', F, ring(u + s, 9.57, s ? 0.26 : 0.3, s ? 0.2 : 0.3, 6), d + 0.16, TRIM);
    if (detail > 1 && cellar) flat(out, 'glass', F, u - 0.62, u + 0.62, 2.55, 3.35, d + 0.24, DARK);
  }
  if (only !== 'low') win(out, F, u, 11.75, w - 0.1, 2.6, detail, { ...o, frame: 0.2, depth: 0.12, bars: [1, 2] });
}
/** A colossal Ionic pilaster on its pedestal. */
function order(out, F, u, detail, d = 0.38) {
  if (!detail) return;
  if (detail < 3) return stud(out, 'trim', F, u - 0.62, u + 0.62, 4.5, 14.75, 0, d, TRIM, { top: false, ends: detail > 1 });
  stud(out, 'trim', F, u - 0.78, u + 0.78, 2, 4.5, 0, d + 0.12, TRIM);
  stud(out, 'trim', F, u - 0.74, u + 0.74, 4.5, 4.95, 0, d + 0.1, TRIM);
  stud(out, 'trim', F, u - 0.62, u + 0.62, 4.95, 14.05, 0, d, TRIM, { top: false });
  stud(out, 'trim', F, u - 0.82, u + 0.82, 14.35, 14.75, 0, d + 0.12, TRIM, { bottom: true });
  stud(out, 'trim', F, u - 0.62, u + 0.62, 14.05, 14.35, 0, d + 0.05, SHADE, { top: false, bottom: true });
  for (const s of [-1, 1]) pane(out, 'trim', F, ring(u + s * 0.6, 14.25, 0.24, 0.24, 8), d + 0.14, TRIM);
}
/** Plinth, string course and entablature round a stretch of wall. `full`: the pavilions' tall entablature; else cornice and parapet. */
function bands(out, path, detail, { full = false, foot = true, belt = true, color = TRIM } = {}) {
  const run = (profile) => sweep(out, 'trim', path, profile, color, { closed: false });
  if (!detail) return run([[0, 16.4], [0.75, CORNICE]]);
  if (full) run(detail > 1 ? [[0, 14.75], [0.12, 14.75], [0.12, 15.4], [0.2, 15.45], [0.2, 15.6], [0.06, 15.65], [0.06, 16.35], [0.35, 16.5], [0.4, 16.75], [0.8, 16.9], [0.88, 17.3], [0.88, CORNICE], [-0.6, CORNICE]] : [[0, 14.8], [0.14, 16.4], [0.85, 16.95], [0.85, CORNICE + 0.02]]);
  else run(detail > 1 ? [[0, 14.7], [0.1, 14.7], [0.1, 15], [0.35, 15.2], [0.65, 15.3], [0.68, 15.62], [0.05, 15.75], [0.05, 17.1], [0.2, 17.15], [0.2, CORNICE], [-0.6, CORNICE]] : [[0, 14.7], [0.6, 15.25], [0.6, 15.62], [0.05, 15.75], [0.1, CORNICE], [-0.6, CORNICE]]);
  if (detail < 2) return;
  if (belt) run([[0, 10.6], [0.12, 10.65], [0.12, 11.1], [0.2, 11.15], [0.2, 11.28], [0, 11.32]]);
  if (foot) run([[0.16, 1.4], [0.16, 4.3], [0.28, 4.35], [0.28, 4.55], [0, 4.68]]);
}
/** Blind balusters in a parapet: panels before a darker ground. */
function panels(out, F, a, b, detail, y = 15.98, h = 0.95, d = 0.08) {
  if (detail < 2) return;
  flat(out, 'trim', F, a, b, y, y + h, d, SHADE);
  if (detail > 2) for (const k of range(Math.max(1, Math.round((b - a) / 1)))) {
    const n = Math.max(1, Math.round((b - a) / 1)),
      u = a + ((b - a) * (k + 0.5)) / n;
    flat(out, 'trim', F, u - 0.21, u + 0.21, y, y + h, d + 0.04, TRIM);
  }
}
function chimney(out, x0, z0, x1, z1, y, Y, detail) {
  block(out, 'stone', x0, z0, x1, z1, y, Y, STONE);
  if (detail > 1) sweep(out, 'trim', rect(x0, z0, x1, z1), [[0, Y - 0.55], [0.14, Y - 0.5], [0.14, Y - 0.2], [0.06, Y], [-0.35, Y + 0.02]], TRIM);
}

/** The corner and main pavilions of the east half, with the walls between them. */
function wings(out, detail) {
  const wall = detail ? STONE : mix(STONE, GLASS, 0.1),
    low = -5;
  // Walls: the pavilions stand in the moat, the links on the platform.
  const NP = [22.8, -21, X1, -9.4],
    MP = [14.6, -14.2, 30.4, 1],
    SP = [19, 0.1, X1, 11.2];
  block(out, 'stone', ...NP, low, CORNICE - 0.2, wall, { top: false });
  block(out, 'stone', ...MP, low, CORNICE - 0.2, wall, { top: false });
  block(out, 'stone', ...SP, low, CORNICE - 0.2, wall, { top: false });
  if (detail) {
    // The battered foot below the plinth, down into the water.
    for (const p of [[[30.4, -9.4], [X1, -9.4], [X1, -21], [32.6, -21]], [[32.6, 11.2], [X1, 11.2], [X1, 0.1], [30.4, 0.1]], [[30.4, 0.1], [30.4, -9.4]]])
      sweep(out, 'trim', p, detail > 1 ? [[1, low], [0.55, 0.3], [0.65, 0.4], [0.65, 0.7], [0.3, 0.85], [0.28, 1.4], [0.16, 1.45]] : [[1, low], [0.5, 0.6], [0.16, 1.4]], OLD, { closed: false });
  }
  bands(out, [[22.8, -9.6], [22.8, -21], [X1, -21]].reverse(), detail, { full: true });
  bands(out, [[30.4, -9.4], [X1, -9.4], [X1, -21]], detail, { full: true });
  bands(out, [[19, 6.9], [19, 11.2], [X1, 11.2], [X1, 0.1], [30.4, 0.1]], detail, { full: true });
  bands(out, [[30.4, 0.1], [30.4, -9.4]], detail);
  bands(out, [[22.8, -14.2], [14.6, -14.2], [14.6, -9.6]], detail);

  // North pavilion: two bays, three pilasters, a pediment with a round window.
  const N = north(-21);
  for (const x of [26.25, 32.55]) bay(out, N, -x, detail);
  for (const x of [23.5, 29.4, 35.3]) order(out, N, -x, detail);
  joints(out, N, -X1, -22.8, detail, [-26.25, -32.55]);
  if (detail) pediment(out, N, -29.4, 7.45, CORNICE, 3.1, 0.88, 5.4, detail, { stone: STONE, color: TRIM, roof: SLATE, roofSlot: 'slate', set: 0.5, t: 0.55 });
  if (detail > 1) oculus(out, north(-21.38), -29.4, 18.75, 0.62, 0.62, detail, { color: TRIM, glass: FRAME, rim: 0.2, d: 0.14 });
  const inner = facade([22.8, 0], [0, 1]);
  bay(out, inner, -17.7, detail);
  joints(out, inner, -21, -14.2, detail, [-17.7]);
  // Its and the south pavilion's outer sides, and the recess between them.
  const E = facade([X1, 0], [0, -1]);
  for (const z of [-18, -12.6, 3, 8.3]) bay(out, E, -z, detail, { cellar: false });
  for (const z of [-20.3, -15.3, -10.1, 0.8, 5.65, 10.5]) order(out, E, -z, detail, 0.3);
  joints(out, E, 9.4, 21, detail, [18, 12.6]);
  joints(out, E, -11.2, -0.1, detail, [-3, -8.3]);
  const R = facade([30.4, 0], [0, -1]);
  for (const z of [-7.2, -4.65, -2.1]) bay(out, R, -z, detail, { cellar: false, w: 1.45 });
  joints(out, R, -0.1, 9.4, detail, [7.2, 4.65, 2.1]);
  if (detail) {
    bay(out, south(-9.4), 33.2, detail, { cellar: false });
    bay(out, north(0.1), -33.2, detail, { cellar: false });
  }
  // Main pavilion to the court.
  const M = north(-14.2);
  for (const x of [17.1, 20.9]) bay(out, M, -x, detail);
  joints(out, M, -22.8, -14.6, detail, [-17.1, -20.9]);
  panels(out, M, -21.9, -20, detail);
  panels(out, M, -18, -16.1, detail);
  if (detail > 2) for (const y of [7, 12.9]) figure(out, [19, y - 0.7, -14.5], 1.5, 3, { color: TRIM });
  const I = facade([14.6, 0], [0, 1]);
  for (const z of [-12.8, -10.8]) bay(out, I, z, detail, { only: 'top', w: 1.35 });
  panels(out, I, -13.4, -10.4, detail);
  // South pavilion: three bays between four pilasters.
  const S = south(11.2);
  for (const x of [22.6, 27.5, 32.4]) bay(out, S, x, detail, { blind: true });
  for (const x of [20.1, 25.05, 30, 34.95]) order(out, S, x, detail, 0.42);
  joints(out, S, 19, X1, detail, [22.6, 27.5, 32.4]);
  if (detail) for (const x of [19.9, 25.05, 30, 35.2]) detail > 1 ? vase(out, [x, 11.65], CORNICE, 3.1, detail, TRIM) : lathe(out, 'trim', [x, 11.65], [[CORNICE, 0.55, 0.55], [CORNICE + 3, 0, 0]], 4, TRIM);

  // Roofs.
  hip(out, [22, detail ? -21.2 : -21.8, X1 + 0.8, -8.6], CORNICE, [26, -16.6, 31.6, -16.6], 26.6);
  slopes(out, [14, -14.8, 31.2, 3], [17.2, -11.3, 25.2, 0.6], CORNICE, 23.2);
  hip(out, [17.2, -11.3, 25.2, 0.6], 23.2, [21, -8, 21, -2.3], 26.4);
  hip(out, [18.2, -0.7, X1 + 0.8, 12], CORNICE, [22.6, 4.7, 32.2, 4.7], 26.8);
  if (detail) {
    for (const x of [22.6, 27.5, 32.4]) eye(out, S, x, detail);
    for (const x of [17.1, 20.9]) eye(out, M, -x, detail, 17.42, 0.3);
    for (const z of [-12.4, -10]) eye(out, I, z, detail, 17.42, 0.3);
    for (const z of [-18, -12.6, 3, 8.3]) eye(out, E, -z, detail);
    for (const z of [-7.2, -4.65, -2.1]) eye(out, R, -z, detail);
    eye(out, inner, -17.7, detail);
  }
  if (detail) {
    chimney(out, 18.6, 3.2, 19.9, 6.7, 17.2, 28, detail);
    chimney(out, 28, 3.4, 29.2, 5.9, 24, 28.3, detail);
    chimney(out, 28.8, -18, 30, -15.4, 24, 28, detail);
    if (detail > 1) chimney(out, 22.7, -9.8, 23.9, -7.4, 22.5, 27.8, detail);
    chimney(out, 25, -4.9, 27.6, -3.7, 21, 27, detail);
  } else block(out, 'stone', 18.6, 3.2, 19.9, 6.7, 17.2, 28, STONE);
  for (const [x, z, y] of [[26, -16.6, 26.6], [31.6, -16.6, 26.6], [21, -8, 26.4], [21, -2.3, 26.4], [22.6, 4.7, 26.8], [32.2, 4.7, 26.8]]) finial(out, x, z, y, detail);
}

/** The middle of the house in its east half: the link with its roofs, the curved gallery, the rotunda's flank. */
function middle(out, detail) {
  const wall = detail ? STONE : mix(STONE, GLASS, 0.1);
  const S = south(10.2),
    N = north(-9.6);
  quad4(out, 'stone', S.P(0, 0.6, 0), S.P(19, 0.6, 0), S.P(19, CORNICE - 0.2, 0), S.P(0, CORNICE - 0.2, 0), wall);
  quad4(out, 'stone', N.P(-14.6, 2, 0), N.P(0, 2, 0), N.P(0, 15.3, 0), N.P(-14.6, 15.3, 0), wall);
  bands(out, [[10.4, 10.2], [19, 10.2]], detail);
  for (const x of [12.9, 17]) bay(out, S, x, detail, { blind: true });
  joints(out, S, 10.4, 19, detail, [12.9, 17]);
  panels(out, S, 11.7, 14.1, detail);
  panels(out, S, 15.8, 18.2, detail);
  if (detail > 2) for (const y of [7, 12.9]) figure(out, [14.95, y - 0.7, 10.5], 1.5, 3, { color: TRIM });
  for (const x of [8.3, 12.3]) bay(out, N, -x, detail, { only: 'top', w: 1.5 });
  joints(out, N, -14.6, -6, detail, [-8.3, -12.3], { y0: 11.9 });
  if (detail) sweep(out, 'trim', [[14.6, -9.6], [6, -9.6]], [[0, 14.6], [0.1, 14.7], [0.5, 15.1], [0.55, 15.5], [-0.3, 15.55]], TRIM, { closed: false });
  // Roof: steep to the court, broken near the top, gentler to the garden.
  const line = [[-10.2, 15.45], [-4.4, 21.5], [-0.4, 23.7], [4.2, 21.2], [10.4, CORNICE]];
  for (const i of range(4)) face(out, 'slate', [[0, line[i][1], line[i][0]], [20, line[i][1], line[i][0]], [20, line[i + 1][1], line[i + 1][0]], [0, line[i + 1][1], line[i + 1][0]]], [0, 1, i < 2 ? -1 : 1], SLATE);
  if (detail) {
    for (const x of [8.3, 12.3]) eye(out, N, -x, detail, 15.52, 0.4);
    for (const x of [12.9, 17]) eye(out, S, x, detail, 17.42, 0.1);
  }

  // The curved one-story gallery between the main pavilion and the porch.
  const all = [[14.6, -13.6], [13.3, -12.85], [12, -12.35], [10.2, -12], [8, -11.85], [5.9, -11.8]],
    g = detail ? all : [all[0], all[3], all[5]];
  const at = [...g, [5.9, -9.5], [14.6, -9.5]];
  extrude(out, 'stone', at, 0.4, detail ? 10.1 : 11.7, wall, { topSlot: 'trim', topColor: STEP });
  if (detail) {
    sweep(out, 'trim', g, detail > 1 ? [[0, 9.8], [0.12, 9.9], [0.12, 10.3], [0.45, 10.55], [0.48, 10.8], [-0.4, 10.85], [-0.4, 10.1]] : [[0, 9.9], [0.4, 10.5], [0.4, 10.8], [-0.4, 10.8]], RAIL, { closed: false });
    balustrade(out, offset(g, -0.05, false), 10.8, 0.95, detail, { color: RAIL, dark: GAPS, thick: 0.35, step: 1, every: 2.6 });
    if (detail > 1) sweep(out, 'trim', g, [[0.16, 2.4], [0.16, 4.3], [0.28, 4.35], [0.28, 4.55], [0, 4.68]], TRIM, { closed: false });
    const [A, B] = [wallFace(g[2], g[3]), wallFace(g[3], g[4])];
    bay(out, A, 0.6, detail, { only: 'low', w: 1.75 });
    bay(out, B, 1.75, detail, { only: 'low', w: 1.75 });
  }

  // The rotunda's flank, in two faces beside the garden porch.
  const r = [[5.6, 15], [6.6, 14.6], [9, 13], [10.4, 10.2]];
  wallRun(out, 'stone', r, 1.2, CORNICE - 0.2, wall);
  bands(out, r, detail);
  for (const [i, u, w] of [[1, 1.44, 1.65], [2, 1.56, 1.45]]) {
    const F = wallFace(r[i], r[i + 1]);
    bay(out, F, u, detail, { w });
    joints(out, F, 0, F.length, detail, [u]);
    panels(out, F, 0.35, F.length - 0.35, detail);
  }
}

/** The dome over the oval salon, with its lantern. */
function dome(out, detail) {
  const n = pick(detail, 12, 20, 32, 48),
    m = pick(detail, 3, 4, 8, 12),
    H = 10.07;
  const layers = [...(detail ? [[16.9, 10.72, 8.3]] : []), ...range(m + 1).map((i) => {
    const t = (i / m) * Math.acos(3.5 / 10.6),
      rx = 10.6 * Math.cos(t);
    return [17.6 + H * Math.sin(t), rx, 3.3 + ((8.2 - 3.3) * (rx - 3.5)) / 7.1];
  })];
  lathe(out, 'slate', [0, 6.6], layers, n, mix(SLATE, LEAD, 0.6), { capTop: false });
  const c = [0, 6.6],
    k = pick(detail, 6, 8, 16, 24);
  const ringOf = (layers2, color, o = {}, slot = 'slate', q = k) => lathe(out, slot, c, layers2.map(([y, r]) => [y, r, r]), q, color, { capTop: false, ...o });
  if (!detail) {
    ringOf([[26.6, 3.7], [28.6, 3.7]], LEAD, { capTop: true });
    ringOf([[28.6, 2.3], [33.4, 2.4], [35.4, 1.2]], LEAD, { capTop: true });
    return lathe(out, 'glass', c, [[35.4, 0.45, 0.45], [36.6, 0.55, 0.55], [38.4, 0, 0]], 4, GOLD);
  }
  // Gallery round the lantern's foot.
  if (detail < 2) ringOf([[26.7, 3.5], [27.2, 3.8], [28.7, 3.7], [28.7, 2.5], [29.3, 2.4]], LEAD, { capTop: true });
  else ringOf([[26.7, 3.55], [27.1, 3.9], [27.45, 3.9], [27.5, 3.6], [28.55, 3.6], [28.55, 3.75], [28.75, 3.75], [28.75, 3.5], [27.6, 3.5], [27.55, 2.5]], LEAD);
  if (detail > 2) for (const i of range(24)) {
    // Posts of its railing.
    const F = tangent(c, 3.6 * Math.cos(Math.PI / 24), (i + 0.5) * 15);
    flat(out, 'slate', F, -0.24, 0.24, 27.62, 28.5, 0.03, SLATE);
  }
  if (detail > 1) ringOf([[27.5, 2.55], [29, 2.5], [29.1, 2.65], [29.3, 2.65], [29.35, 1.9]], LEAD);
  // Eight piers and arches, open all round.
  const R = 2.15,
    half = R * Math.tan(Math.PI / 8);
  for (const i of range(8)) {
    const F = tangent(c, R, i * 45);
    if (detail < 2) {
      fbox(out, 'slate', tangent(c, R, i * 45 + 22.5), -0.36, 0.36, 29.3, 32.3, -0.5, 0.08, LEAD);
      continue;
    }
    const hole = arch(0, half - 0.34, 29.3, 31.5, half - 0.34, 3);
    pierced(out, 'slate', F, -half, half, 29.3, 32.4, hole, 0, LEAD);
    reveal(out, 'slate', F, hole, hole, 0, -0.45, SLATE);
    // Inside the wall, seen through the opposite arches.
    const back = facade([F.P(0, 0, -0.45)[0], F.P(0, 0, -0.45)[2]], [-F.along[0], -F.along[1]]);
    pierced(out, 'slate', back, -half + 0.18, half - 0.18, 29.3, 32.4, hole, 0, SLATE);
    if (detail > 2) stud(out, 'slate', tangent(c, R / Math.cos(Math.PI / 8), i * 45 + 22.5), -0.24, 0.24, 29.3, 32.4, -0.3, 0.14, LEAD, { top: false });
  }
  ringOf([[32.3, 0.1], [32.3, 2.35], ...(detail > 1 ? [[32.6, 2.4], [32.65, 2.55], [32.9, 2.6], [33.1, 2.95], [33.3, 2.95], [33.35, 2.55]] : [[33, 2.6], [33.2, 2.95]]), ...range(pick(detail, 0, 3, 5, 7)).map((i) => {
    const a = (i / pick(detail, 1, 3, 5, 7)) * 1.35;
    return [33.4 + 2.05 * Math.sin(a), 2.5 * Math.cos(a)];
  }), [35.45, 0.5]], LEAD);
  ringOf(detail > 1 ? [[35.35, 0.55], [35.6, 0.6], [35.75, 0.3], [36, 0.28], [36.1, 0.5], [36.25, 0.45]] : [[35.35, 0.55], [36.2, 0.4]], LEAD, {}, 'slate', detail > 2 ? 10 : 6);
  ringOf(detail > 1 ? [[36.1, 0.3], [36.3, 0.55], [36.9, 0.6], [37.5, 0.36], [38, 0.05]] : [[36.1, 0.3], [36.6, 0.65], [38, 0.05]], GOLD, {}, 'glass', detail > 2 ? 10 : detail > 1 ? 6 : 4);
  if (detail > 1) lathe(out, 'slate', c, [[37.9, 0.06, 0.06], [40.2, 0.03, 0.03]], 4, LEAD);
}

/** A seated or reclining figure on a slope. */
function resting(out, x, y, z, s, detail, color = RAIL) {
  if (detail < 2) return;
  lathe(out, 'trim', [x, z], [[y, 0.5, 0.45], [y + 0.55, 0.42, 0.38], [y + 1.2, 0.5, 0.36], [y + 1.4, 0.18, 0.18], [y + 1.55, 0.24, 0.24], [y + 1.9, 0.08, 0.08]], detail > 2 ? 7 : 4, color);
  const F = south(z + 0.35);
  face(out, 'trim', [F.P(x + s * 0.2, y + 0.75, 0), F.P(x + s * 1.7, y - 0.35, 0), F.P(x + s * 1.6, y - 0.75, 0), F.P(x, y, 0)], [0, 0, 1], color);
  face(out, 'trim', [F.P(x + s * 0.2, y + 0.75, -0.7), F.P(x + s * 1.7, y - 0.35, -0.7), F.P(x + s * 1.6, y - 0.75, -0.7), F.P(x, y, -0.7)], [0, 0, -1], color);
  face(out, 'trim', [F.P(x + s * 0.2, y + 0.75, 0), F.P(x + s * 1.7, y - 0.35, 0), F.P(x + s * 1.7, y - 0.35, -0.7), F.P(x + s * 0.2, y + 0.75, -0.7)], UP, color);
}
/** A round-headed door in a porch. */
function gate(out, F, u, y, w, spring, detail, d = 0, open = false) {
  const top = spring + w / 2;
  if (detail < 2) return flat(out, 'glass', F, u - w / 2, u + w / 2, y, top - 0.2, d + 0.14, GLASS);
  win(out, F, u, y, w, top - y, detail, { head: 'round', color: TRIM, glass: GLASS, bar: FRAME, bars: [3, 3], frame: 0.3, depth: 0.16, d, sill: false, shadow: SHADE });
  flat(out, 'glass', F, u - w / 2, u + w / 2, y, y + 1.15, d + 0.13, FRAME);
  if (open) flat(out, 'glass', F, u, u + w / 2 - 0.06, y, spring, d + 0.14, DARK);
  if (detail > 2) {
    flat(out, 'glass', F, u - w / 2, u + w / 2, spring - 0.1, spring + 0.08, d + 0.14, FRAME);
    stud(out, 'trim', F, u - 0.22, u + 0.22, top - 0.1, top + 0.85, d, d + 0.35, TRIM, { bottom: true });
    for (const s of [-1, 1]) pane(out, 'trim', F, ring(u + s * (w / 2 + 0.05), top + 0.1, 0.32, 0.32, 8), d + 0.1, SHADE);
  }
}
/** A banded Doric column on its pedestal. */
function banded(out, x, z, y, Y, r, detail) {
  if (detail < 2) return lathe(out, 'trim', [x, z], [[y, r, r], [Y, r, r]], 4, TRIM, { capTop: false });
  block(out, 'trim', x - r * 1.45, z - r * 1.45, x + r * 1.45, z + r * 1.45, y - 0.4, y + 1.05, TRIM);
  const n = detail > 2 ? 12 : 7,
    y0 = y + 1.05,
    h = Y - 0.35 - y0,
    drums = detail > 2 ? 4 : 0;
  const rings = [[y0, r * 1.15, r * 1.15], [y0 + 0.15, r * 1.12, r * 1.12]];
  for (const i of range(drums)) {
    const [a, b] = [y0 + h * (0.09 + i * 0.235), y0 + h * (0.2 + i * 0.235)];
    rings.push([a, r * 0.95, r * 0.95], [a, r * 1.1, r * 1.1], [b, r * 1.1, r * 1.1], [b, r * 0.95, r * 0.95]);
  }
  rings.push([Y - 0.55, r * 0.9, r * 0.9], [Y - 0.35, r * 1.2, r * 1.2]);
  lathe(out, 'trim', [x, z], rings, n, TRIM, { capTop: false });
  block(out, 'trim', x - r * 1.3, z - r * 1.3, x + r * 1.3, z + r * 1.3, Y - 0.35, Y, TRIM, { bottom: true, top: false });
}

/** The entrance porch on the court side: three doors behind four columns, a clock over the parapet. */
function porch(out, detail) {
  const wall = detail ? STONE : mix(STONE, GLASS, 0.1),
    W = 6.2,
    zf = -12.9,
    F = north(zf);
  block(out, 'stone', -W, zf, W, -6, 1.2, detail ? 17.2 : 19, wall, { topSlot: 'trim', topColor: STEP });
  const round = [[W, -6], [W, zf], [-W, zf], [-W, -6]];
  if (detail) {
    sweep(out, 'trim', round, detail > 1 ? [[0, 16.5], [0.12, 16.6], [0.12, 16.95], [0.45, 17.15], [0.5, 17.5], [-0.05, 17.6], [-0.05, 17.6]] : [[0, 16.6], [0.45, 17.1], [0.45, 17.5], [-0.05, 17.6]], TRIM, { closed: false });
    for (const [a, b] of [[-W, -2.1], [2.1, W]]) balustrade(out, [[b, zf + 0.05], [a, zf + 0.05]], 17.5, 1.65, detail, { color: TRIM, dark: SHADE, thick: 0.4, step: 1, every: 2.6 });
    for (const s of [-1, 1]) balustrade(out, s > 0 ? [[W - 0.05, -6.6], [W - 0.05, zf + 0.46]] : [[-W + 0.05, zf + 0.46], [-W + 0.05, -6.6]], 17.5, 1.65, detail, { color: TRIM, dark: SHADE, thick: 0.4, step: 1, every: 2.6 });
  }
  // The clock in its bowed gable.
  const gable = [[-2.15, 17.5], [-2.15, 19.4], [-1.75, 19.9], ...bowed(1.6, 1.25, pick(detail, 1, 2, 4, 8)).map(([u, y]) => [u, 20.1 + y]), [1.75, 19.9], [2.15, 19.4], [2.15, 17.5]];
  if (detail) {
    pane(out, 'trim', F, gable, 0.12, TRIM);
    reveal(out, 'trim', F, gable, gable, -0.5, 0.12, TRIM);
    pane(out, 'trim', facade([0, zf + 0.5], [1, 0]), gable, 0, TRIM);
  }
  if (detail > 1) {
    const n = detail > 2 ? 20 : 10;
    pane(out, 'glass', F, ring(0, 19.65, 1.15, 1.15, n), 0.17, DARK);
    hoop(out, 'trim', F, 0, 19.65, 1.15, 1.15, 0.25, 0.28, n, SHADE, 0.12);
    if (detail > 2) {
      hoop(out, 'glass', F, 0, 19.65, 0.78, 0.78, 0.2, 0.2, n, GOLD, 0.17);
      flat(out, 'glass', F, -0.05, 0.05, 19.65, 20.4, 0.24, GOLD);
      flat(out, 'glass', F, 0, 0.55, 19.6, 19.7, 0.25, GOLD);
    }
  }
  // Roof: steep, then a low top running back to the dome.
  slopes(out, [-5.4, -12.3, 5.4, 2], [-2.8, -9.4, 2.8, 2], detail ? 17.7 : 18.6, 23.4);
  hip(out, [-2.8, -9.4, 2.8, 2], 23.4, [0, -7.2, 0, 1.99], 26);
  finial(out, 0, -7.2, 26, detail, 2);
  if (detail < 1) return stud(out, 'trim', F, -W, W, 1.2, 12.6, 0, 1.9, wall);
  // Arched upper windows, half hidden by the resting figures.
  for (const u of [-3.6, 3.6]) win(out, F, u, 12.9, 1.45, 3.2, detail, { head: 'round', color: TRIM, glass: GLASS, bar: FRAME, bars: [1, 3], frame: 0.3, depth: 0.16, shadow: SHADE, sill: false });
  joints(out, F, -W, W, detail, [-3.6, 3.6], { y0: 13.2, y1: 16.5 });
  // Portico.
  for (const u of [-3.6, 0, 3.6]) gate(out, F, u, 3.65, 2.05, 7.7, detail, 0, !u);
  for (const u of [-5.35, -1.8, 1.8, 5.35]) banded(out, u, zf - 1.35, 3.6, 10.4, 0.46, detail);
  if (detail > 1) for (const u of [-5.85, -1.8, 1.8, 5.85]) stud(out, 'trim', F, u - 0.34, u + 0.34, 3.6, 10.4, 0, 0.3, STONE, { top: false });
  const line = [[W + 0.05, zf], [W + 0.05, zf - 1.9], [-W - 0.05, zf - 1.9], [-W - 0.05, zf]];
  sweep(out, 'trim', line, detail > 1 ? [[0, 10.4], [0, 11], [0.06, 11.05], [0.06, 11.45], [0.45, 11.6], [0.5, 11.85], [-0.4, 11.86]] : [[0, 10.4], [0, 11.4], [0.45, 11.6], [0.45, 11.85], [-0.4, 11.86]], TRIM, { closed: false });
  face(out, 'trim', [F.P(-W, 10.4, 0), F.P(W, 10.4, 0), F.P(W, 10.4, 1.9), F.P(-W, 10.4, 1.9)], DOWN, SHADE);
  pediment(out, F, 0, W + 0.5, 11.85, 2.5, 2.4, 0, detail, { stone: TRIM, color: TRIM, roof: STEP, roofSlot: 'trim', set: 0.55, t: 0.5, wallSlot: 'trim' });
  if (detail > 2) {
    const T = north(zf - 1.85);
    pane(out, 'trim', T, ring(0, 12.75, 0.72, 0.8, 12), 0.1, SHADE);
    for (const s of [-1, 1]) for (const [u, r] of [[1.4, 0.55], [2.5, 0.42], [3.5, 0.3]]) pane(out, 'trim', T, ring(s * u, 12.15 + r * 0.8, r, r * 0.95, 7), 0.08, STONE);
  }
  for (const s of [-1, 1]) resting(out, s * 2.3, 13.55, zf - 1.1, s, detail);
}

/** The garden porch before the rotunda: columns below, statues before the upper windows, a pediment under the dome. */
function garden(out, detail) {
  const wall = detail ? STONE : mix(STONE, GLASS, 0.1),
    W = 5.7,
    zb = 15,
    S = south(zb);
  block(out, 'stone', -W, 9, W, zb, 1.2, 18, wall, { top: false });
  if (!detail) stud(out, 'stone', S, -W, W, 1.2, 11.6, 0, 1.8, wall);
  pediment(out, S, 0, W + 0.45, 18, 2.4, 0.55, 5, detail, { stone: STONE, color: TRIM, roof: LEAD, roofSlot: 'slate', set: 0.4, t: 0.48 });
  if (!detail) return;
  const box = (d, e) => [[-e, 11], [-e, zb + d], [e, zb + d], [e, 11]];
  sweep(out, 'trim', box(0, W), detail > 1 ? [[0, 16.7], [0.1, 16.75], [0.1, 17.3], [0.4, 17.55], [0.45, 18], [-0.3, 18]] : [[0, 16.8], [0.4, 17.5], [0.4, 18], [-0.3, 18]], TRIM, { closed: false });
  sweep(out, 'trim', box(1.9, W), detail > 1 ? [[0, 10.05], [0, 10.6], [0.06, 10.65], [0.06, 11.05], [0.4, 11.2], [0.45, 11.5], [-0.4, 11.52]] : [[0, 10.05], [0, 11], [0.4, 11.2], [0.4, 11.5], [-0.4, 11.52]], TRIM, { closed: false });
  face(out, 'trim', [S.P(-W + 0.4, 11.5, 0), S.P(W - 0.4, 11.5, 0), S.P(W - 0.4, 11.5, 1.5), S.P(-W + 0.4, 11.5, 1.5)], UP, STEP);
  face(out, 'trim', [S.P(-W, 10.05, 0), S.P(-W, 10.05, 1.9), S.P(W, 10.05, 1.9), S.P(W, 10.05, 0)], DOWN, SHADE);
  for (const u of [-3.3, 0, 3.3]) {
    gate(out, S, u, 4.15, 2.05, 7.9, detail);
    win(out, S, u, 12.1, 1.7, 2.4, detail, { color: TRIM, glass: GLASS, bar: FRAME, bars: [2, 2], frame: 0.18, depth: 0.12, shadow: SHADE });
    if (detail > 1) {
      pane(out, 'trim', S, arch(u, 0.95, 14.85, 15.45, 0.95, detail > 2 ? 4 : 2), 0.08, SHADE);
      if (detail > 2) for (const [a, r] of [[-0.42, 0.3], [0.05, 0.36], [0.5, 0.26]]) pane(out, 'trim', S, ring(u + a, 15.35, r, r, 7), 0.12, TRIM);
    }
  }
  for (const u of [-5, -1.65, 1.65, 5]) {
    banded(out, u, zb + 1.35, 4.15, 10.05, 0.42, detail);
    if (detail > 1) stud(out, 'trim', S, u - 0.36, u + 0.36, 11.5, 16.7, 0, 0.2, TRIM, { top: false });
    if (detail > 1) block(out, 'trim', u - 0.42, zb + 0.95, u + 0.42, zb + 1.75, 11.5, 11.95, TRIM);
    if (detail < 2) lathe(out, 'trim', [u, zb + 1.35], [[11.9, 0.4, 0.4], [14.3, 0.15, 0.15]], 3, RAIL, { capTop: false });
    else figure(out, [u, 11.95, zb + 1.35], 2.35, detail, { color: RAIL });
  }
  if (detail > 2) {
    const T = south(zb + 0.13);
    figure(out, [0, 18.35, zb + 0.35], 1.6, 3, { color: RAIL });
    for (const s of [-1, 1]) for (const [u, r] of [[0.95, 0.5], [1.9, 0.38], [2.8, 0.26]]) pane(out, 'trim', T, ring(s * u, 18.12 + r, r, r * 0.9, 7), 0.06, TRIM);
  }
}

const RAILS = { color: RAIL, dark: GAPS, thick: 0.45, step: 1, every: 2.4 };
/** East half of the moated platform: battered walls, balustrades, court, lawns, basin, stairs, terrace. */
function platform(out, detail) {
  const terrace = [[1.9, 26.5], [15, 26.5], [15, 27.7], [18, 27.7], [18, 24.4], [17, 24.4], [17, 19.5], [33.3, 19.5], [33.3, 11]],
    strip = [[33.3, -20.5], [33.3, -66.9], [35.5, -66.9], [35.5, -84.3], [18.2, -84.3], [18.2, -82.2]],
    front = detail ? [[18.2, -82.2], [10.5, -82.2], [9.6, -85.2], [8, -86.8], [6.2, -87.8], [4, -88.7], [1.9, -89.2]] : [[18.2, -82.2], [10.5, -82.2], [8, -86.8], [1.9, -89.2]];
  const wall = (path, top) => {
    const f = top - FLOOR;
    sweep(out, 'trim', path, detail > 1 ? [[1, -5, DAMP], [0.6, -1.3 + f * 0.4, DAMP], [0.36, -0.25 + f * 0.6, OLD], [0.6, -0.15 + f * 0.6, OLD], [0.6, 0.15 + f * 0.6, DAMP], [0.25, 0.3 + f * 0.6, DAMP], [0.12, top - 0.35, OLD], [0.3, top - 0.28, RAIL], [0.3, top - 0.05, RAIL], [-0.6, top, RAIL]] : detail ? [[1, -5], [0.35, -0.1 + f * 0.6, mix(OLD, DAMP, 0.4)], [-0.3, top, OLD]] : [[0.4, -5], [-0.3, top, mix(OLD, DAMP, 0.3)]], OLD, { closed: false });
  };
  wall(terrace.slice(0, 9), FLOOR);
  wall(strip, FLOOR);
  wall(front, COURT + 0.1);
  if (detail) {
    balustrade(out, [[2.2, 26.4], [15, 26.4]], FLOOR, 0.95, detail, RAILS);
    balustrade(out, [[16.9, 24.4], [16.9, 19.4], [33.2, 19.4], [33.2, 11.9]], FLOOR, 0.95, detail, RAILS);
    balustrade(out, [[33.2, -21.3], [33.2, -67], [35.4, -67], [35.4, -84.2], [18.3, -84.2], [18.3, -82.2]], FLOOR, 0.95, detail, RAILS);
    balustrade(out, offset(front, -0.1, false), COURT + 0.1, 0.95, detail, RAILS);
  }
  // Floors.
  const floor = (points, y, color, slot = 'trim') => cap(out, slot, points, y, color);
  floor([[0, -26.5], [0, -89.2], ...front.slice().reverse(), [18.4, -66.9], [19, -66.9], [19, -26.5]], COURT, GRAVEL);
  floor([[19, -26.5], [19, -66.9], [18.4, -66.9], [18.4, -84], [35.3, -84], [35.3, -67.1], [33.1, -67.1], [33.1, -26.5]], FLOOR, GRAVEL);
  floor([[0, 10], [0, 26.4], [15, 26.4], [15, 27.5], [17.9, 27.5], [17.9, 24.4], [16.8, 24.4], [16.8, 19.3], [33.1, 19.3], [33.1, 11], [19, 11], [19, 10]], FLOOR, GRAVEL);
  // The step from the court up to the side strips.
  wallRun(out, 'trim', [[18.3, -82.2], [18.3, -66.9], [19, -66.9], [19, -26.5], [detail ? 9.4 : 0, -26.5]], COURT - 0.2, FLOOR, OLD);
  // Terrace before the house: rising a little, then stairs to the porch.
  const Z = [-26.5, -19.4];
  face(out, 'trim', [[0, FLOOR, Z[0]], [33.1, FLOOR, Z[0]], [33.1, 2.5, Z[1]], [0, 2.5, Z[1]]], UP, GRAVEL);
  floor([[0, -19.4], [23, -19.4], [23, -14], [14.5, -14], [14.5, -9.6], [0, -9.6]], 2.5, GRAVEL);
  const flight = (list, y, Y, n) => {
    // A flight round an open path: each step is the path moved out.
    for (const i of range(n)) {
      const top = Y - ((Y - y) * i) / n,
        d = i * 0.42;
      sweep(out, 'trim', list, [[d, y - 0.4], [d, top], [d - 0.45, top]], i % 2 ? STEP : mix(STEP, GRAVEL, 0.3), { closed: false });
    }
  };
  const n = pick(detail, 0, 1, 4, 7);
  if (detail) {
    floor([[0, -9.6], [0, -16.4], [12.6, -16.4], [14.2, -13.8], [14.4, -9.6]], 3.6, STEP);
    flight([[14.4, -11], [14.2, -13.8], [12.6, -16.4], [0, -16.4]], 2.5, 3.6, n);
    // From the court: stairs with returning ends.
    flight([[9.4, -26.4], [9, -27.2], [0, -27.2]], COURT, FLOOR, n);
    floor([[0, -26.4], [9.5, -26.4], [9, -27.25], [0, -27.25]], FLOOR, STEP);
  }
  // Garden side: a raised half octagon round the rotunda with its steps.
  const oct = [[0, 20.2], [6.4, 20.2], [11, 15.6], [11.6, 11], [11.6, 10]];
  floor([[0, 10], ...oct], 3.1, STEP);
  if (detail) {
    flight(oct, FLOOR, 3.1, n);
    floor([[0, 14], [0, 18.2], [5.9, 18.2], [6.6, 14]], 4.1, STEP);
    flight([[0, 18.2], [5.9, 18.2], [6.6, 14]], 3.1, 4.1, pick(detail, 0, 1, 3, 6));
  } else wallRun(out, 'trim', oct, FLOOR, 3.1, STEP);
  // Corner pedestals with their groups.
  if (detail) {
    block(out, 'trim', 15.3, 24.7, 17.7, 27.4, FLOOR, 3.35, RAIL);
    if (detail > 1) sweep(out, 'trim', rect(15.3, 24.7, 17.7, 27.4), [[0, 3.1], [0.16, 3.15], [0.16, 3.35], [0, 3.36]], RAIL);
    resting(out, 16.2, 3.4, 26, 1, detail, RAIL);
  }
  // Lawns and the bastion's basin.
  const lift = detail > 1 ? 0.05 : 0.09;
  const lawn = (x0, z0, x1, z1) => floor(rect(x0, z0, x1, z1), FLOOR + lift, LAWN);
  lawn(21.6, -65.6, 31, -28.4);
  if (detail) {
    lawn(20.4, -81.6, 33, -69.4);
    const c = [26.75, -75.6],
      m = pick(detail, 8, 8, 18, 32);
    lathe(out, 'trim', c, detail < 2 ? [[FLOOR + 0.05, 5.5, 5.5], [FLOOR + 0.4, 5.3, 5.3], [FLOOR + 0.12, 4.9, 4.9]] : [[FLOOR, 5.45, 5.45], [FLOOR + 0.38, 5.45, 5.45], [FLOOR + 0.38, 4.95, 4.95], [FLOOR + 0.12, 4.95, 4.95]], m, RAIL, { capTop: false });
    lathe(out, 'glass', c, [[FLOOR + 0.1, 5, 5], [FLOOR + 0.2, 4.97, 4.97]].slice(detail < 2 ? 1 : 0).concat(detail < 2 ? [[FLOOR + 0.21, 4.9, 4.9]] : []), m, POOL);
  }
  // The paved way through the court.
  const way = [[4.9, -88], [4.9, -39], [8, -37.5], [11.5, -33], [12.6, -27.3]];
  for (const i of range(way.length - 1)) face(out, 'trim', [[0, COURT + lift, way[i][1]], [way[i][0], COURT + lift, way[i][1]], [way[i + 1][0], COURT + lift, way[i + 1][1]], [0, COURT + lift, way[i + 1][1]]], UP, PAVED);
}

/** Both bridges and the moat's outer edge, east half. */
function edges(out, detail) {
  // North: a narrow bridge to a landing that widens to the esplanade.
  const bank = [[1.9, -93.8], [4.4, -93.8], [4.4, -97.6], [9.8, -103], [50.9, -103]];
  if (detail) {
    sweep(out, 'trim', bank, [[0.5, -5], [0, 0.7], [0.12, 0.75], [0.12, 0.95], [-0.7, 1]], OLD, { closed: false });
    cap(out, 'trim', [[0, -93.8], [4.4, -93.8], [4.4, -97.6], [9.8, -103], [9.8, -104.5], [0, -104.5]], 0.98, GRAVEL);
    balustrade(out, [[1.9, -93.8], [4.4, -93.8], [4.4, -97.6], [9.8, -103]].map(([x, z]) => [x, z]), 0.95, 0.95, detail, RAILS);
  }
  if (detail) cap(out, 'trim', [[9.8, -103], [50.9, -103], [51.5, -103], [51.5, -105.6], [9.8, -105.6]], 0.97, GRAVEL);
  // A low stone curb round the rest of the moat.
  if (detail) sweep(out, 'trim', [[50.9, -103], [50.9, 41.7], [13, 41.7]], [[0, -5], [0, -1.32], [-0.6, -1.32], ...(detail > 1 ? [[-0.6, -2.6]] : [])], RAIL, { closed: false });
  // South: bridge, landing, and stairs spreading to the garden.
  const pier = [[3.4, 30], [3.4, 36.4], [6.4, 37.6], [9.4, 40.4], [9.6, 41.8]];
  const foot = [[9.6, 41.8], [9.4, 40.4], [6.4, 37.6], [3.4, 36.4], [3.4, 30], [0, 30]];
  sweep(out, 'trim', foot, [[0.6, -5], [0, -0.2]], OLD, { closed: false });
  wallRun(out, 'trim', [[3.4, 36.4], [3.4, 30], [0, 30]], -0.2, 1.42, OLD);
  cap(out, 'trim', [[0, 30], [3.4, 30], [3.4, 36.4], [0, 36.4]], 1.42, GRAVEL);
  cap(out, 'trim', [[0, 36.4], ...pier.slice(1), [0, 41.8]], -0.1, STEP);
  if (detail < 2) {
    // The stairs as plain slopes.
    for (const [x0, z0, y, x1, z1, Y] of [[3.4, 36.4, 1.42, 4.6, 39.4, -0.1], [9.6, 41.8, -0.1, 13, 45.7, -1.7]]) {
      face(out, 'trim', [[0, y, z0], [x0, y, z0], [x1, Y, z1], [0, Y, z1]], UP, STEP);
      face(out, 'trim', [[x0, y, z0], [x1, Y, z1], [x1, Y - 1, z1], [x0, Y - 1, z0]], [1, 0, 0], OLD);
    }
    if (!detail) return;
  }
  else face(out, 'trim', [[0, -2.6, 41.8], [9.6, -2.6, 41.8], [9.6, -0.1, 41.8], [0, -0.1, 41.8]], [0, 0, 1], STEP);
  const n = pick(detail, 0, 0, 5, 9);
  for (const i of range(n)) {
    // Down from the landing, then on to the garden.
    const y = 1.42 - (1.5 * (i + 1)) / (n + 1),
      z = 36.4 + (2.9 * i) / n;
    block(out, 'trim', -3.4 - i * 0.3, z, 3.4 + i * 0.3, z + 2.9 / n, -0.3, y, STEP);
    const Y = -0.1 - (1.6 * (i + 1)) / n,
      q = 41.8 + (3.9 * i) / n;
    block(out, 'trim', 0, q, 9.6 + (3.4 * (i + 1)) / n, q + 3.9 / n, -2.6, Y, STEP);
  }
  balustrade(out, [[3.3, 36.4], [3.3, 30.1], [1.9, 30.1]], 1.42, 0.95, detail, RAILS);
}
/** The two narrow bridges, drawn once. */
function bridges(out, detail) {
  for (const [z0, z1, y, Y] of [[-94.2, -89, 0.95, 0.65], [26.3, 30.3, FLOOR, 1.45]]) {
    const E = facade([1.9, (z0 + z1) / 2], [0, -1]),
      W = facade([-1.9, (z0 + z1) / 2], [0, 1]),
      half = (z1 - z0) / 2,
      low = Math.min(y, Y) - 0.02;
    face(out, 'trim', [[-1.9, y, z0], [1.9, y, z0], [1.9, Y, z1], [-1.9, Y, z1]], UP, PAVED);
    const hole = arch(0, half - 0.5, -5, detail ? -1.4 : -1.2, detail ? 1.3 : 1, pick(detail, 1, 2, 4, 6));
    for (const F of [E, W]) {
      pierced(out, 'trim', F, -half, half, -5, low, hole, 0, OLD);
      if (detail) fbox(out, 'trim', F, -half, half, low - 0.35, Math.max(y, Y) + 0.85, -0.35, 0.06, RAIL);
    }
    reveal(out, 'trim', E, hole, hole, 0, -3.8, DAMP);
  }
}

function build(out, detail) {
  both(out, (half) => {
    wings(half, detail);
    middle(half, detail);
    platform(half, detail);
    edges(half, detail);
  });
  porch(out, detail);
  garden(out, detail);
  dome(out, detail);
  bridges(out, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['stone', 'slate', 'trim', 'glass'] });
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
