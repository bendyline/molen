/**
 * Place Stanislas, Nancy: Emmanuel Here's royal square of 1752-55: the town hall along its south side, four tall pavilions east
 * and west (fine arts museum and Pavillon Jacquet, opera and Grand Hotel), the two low ones to the north with their blocks along
 * the Rue Here, Jean Lamour's gilded iron gates with the Neptune and Amphitrite fountains, and the statue of Stanislas.
 *
 * Frame (footprint.json): origin near the middle of the square, +Z to the town hall (south-southeast), -Z to the Rue Here and
 * its arch (a model of its own), +X to the opera (east). Y = 0 is 200.3 m in the national LiDAR, the ground along the fronts;
 * the paving swells to 0.8 m round the statue. Plan: mapped outlines and LiDAR; heights: LiDAR and photographs.
 * Each building is drawn in its own frame, front to +Z, and placed. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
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
/** A flat pilaster with base and a flaring leafy capital. */
function pilaster(out, F, u, half, y, Y, d, detail, { color, tip = color, leaf = tip, slot = 'trim', cap: c = 1.1, base = 0.6, deep = 0 } = {}) {
  if (detail < 2) return stud(out, slot, F, u - half, u + half, y, Y, deep, d, color, { top: false });
  const P = F.P,
    y1 = Y - c,
    e = half * 0.28;
  stud(out, slot, F, u - half, u + half, y, y1, deep, d, color, { top: false });
  if (detail > 2 && base) stud(out, slot, F, u - half - 0.12, u + half + 0.12, y, y + base, deep, d + 0.12, color);
  quad4(out, slot, P(u - half, y1, d), P(u + half, y1, d), P(u + half + e, Y, d + e), P(u - half - e, Y, d + e), tip);
  quad4(out, slot, P(u - half, y1, deep), P(u - half, y1, d), P(u - half - e, Y, d + e), P(u - half - e, Y, deep), tip);
  quad4(out, slot, P(u + half, y1, d), P(u + half, y1, deep), P(u + half + e, Y, deep), P(u + half + e, Y, d + e), tip);
  if (detail < 3) return;
  stud(out, slot, F, u - half - 0.05, u + half + 0.05, y1 - 0.12, y1, deep, d + 0.07, tip, { bottom: true });
  for (const k of [-1, 0, 1]) {
    const v = u + k * half * 0.66,
      g = half * 0.24;
    pane(out, slot, F, [[v - g, y1 + 0.05], [v - g * 0.6, y1 + c * 0.55], [v + g * 0.6, y1 + c * 0.55], [v + g, y1 + 0.05]], d + 0.1 + e * 0.35, leaf);
  }
}
/** A standing figure, h meters tall. */
function figure(out, [x, y, z], h, detail, { slot = 'trim', color } = {}) {
  const r = h * 0.15;
  if (detail < 3) lathe(out, slot, [x, z], [[y, r * 1.1, r * 1.1], [y + h * 0.76, r, r], [y + h, r * 0.3, r * 0.3]], 4, color);
  else lathe(out, slot, [x, z], [[y, r * 1.15, r * 1.15], [y + h * 0.5, r * 0.85, r * 0.85], [y + h * 0.76, r * 1.1, r * 1.1], [y + h * 0.84, r * 0.4, r * 0.4], [y + h * 0.9, r * 0.55, r * 0.55], [y + h, r * 0.2, r * 0.2]], 6, color);
}
/** Brackets under a cornice, along one wall. */
function brackets(out, F, y, h, d0, d1, step, width, color, slot = 'trim') {
  const n = Math.max(1, Math.round(F.length / step));
  for (const k of range(n)) {
    const u = ((k + 0.5) * F.length) / n;
    stud(out, slot, F, u - width / 2, u + width / 2, y - h, y, d0, d1, color, { bottom: true, top: false });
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
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.45 },
};
const STONE = rgb('dacbad'),
  TRIM = rgb('e2d6bc'),
  WARM = rgb('d3b993'),
  PLAIN = rgb('dbd5c8'),
  SHADE = rgb('ae9c7b'),
  JOINT = rgb('bba987'),
  GAPS = rgb('8d8069'),
  PAVE = rgb('d5cec0'),
  LINE = rgb('a39d93'),
  ZINC = rgb('8c97a2'),
  SLATE = rgb('626b77'),
  COPPER = rgb('9cc3ae'),
  GLASS = rgb('4d5a66'),
  FRAME = rgb('e6e2d6'),
  DOOR = rgb('c9cbc6'),
  IRON = rgb('26272b'),
  GRILLE = rgb('6d614c'),
  GOLD = rgb('d1a63c'),
  LEAD = rgb('56616a'),
  ROCK = rgb('b9a585'),
  BRONZE = rgb('4a4139'),
  WATER = rgb('5b7a80'),
  BLUE = rgb('2b5fa8');
const mix = (a, b, k) => a.map((c, i) => c * (1 - k) + b[i] * k);

// The order all the tall fronts share.
const SLAB = 6.85,
  FRIEZE = 16.2,
  CORNICE = 18.2,
  RAIL = 19.6;
const seen = (detail, color = STONE) => (detail ? color : mix(color, GLASS, 0.12));

/** A wall with round, bowed or flat-headed openings cut into it, glazed `deep` behind its face. */
function storey(out, F, a, b, y, Y, us, detail, { w = 2, low, top, head = 'round', deep = 0.35, color = STONE, d = 0, doors = [], rows = 3 }) {
  const rise = head === 'round' ? w / 2 : head === 'bow' ? 0.3 : 0.001;
  const glassAt = (u, D) => {
    const door = doors.includes(u);
    if (detail < 2) return flat(out, 'glass', F, u - w / 2, u + w / 2, low, top - rise * 0.35, d + 0.14, mix(GLASS, FRAME, 0.15));
    pane(out, 'glass', F, arch(u, w / 2, low, top - rise, rise, head === 'round' ? (detail > 2 ? 4 : 2) : 1), D, detail > 2 ? GLASS : mix(GLASS, FRAME, 0.22));
    if (door) flat(out, 'glass', F, u - w / 2, u + w / 2, low, top - rise, D + 0.05, DOOR);
    if (detail < 3) return;
    const s = top - rise;
    flat(out, 'glass', F, u - 0.07, u + 0.07, low, s, D + 0.08, door ? SHADE : FRAME);
    if (door) return;
    if (head === 'round') flat(out, 'glass', F, u - w / 2, u + w / 2, s - 0.12, s + 0.1, D + 0.09, FRAME);
    for (const k of range(rows)) {
      const v = low + ((s - low) * (k + 1)) / (rows + 1);
      flat(out, 'glass', F, u - w / 2, u + w / 2, v - 0.05, v + 0.05, D + 0.07, FRAME);
    }
    if (head === 'round') for (const k of [-0.25, 0.25]) flat(out, 'glass', F, u + k * w - 0.03, u + k * w + 0.03, low, top - rise * 0.35, D + 0.06, FRAME);
  };
  if (detail < 3 || deep === 0) {
    if (detail) for (const u of us) glassAt(u, d + 0.06);
    return;
  }
  us.forEach((u, i) => {
    const u0 = i ? (us[i - 1] + u) / 2 : a,
      u1 = i + 1 < us.length ? (us[i + 1] + u) / 2 : b;
    const hole = arch(u, w / 2, low, top - rise, rise, head === 'round' ? (detail > 2 ? 4 : 2) : 1);
    pierced(out, 'stone', F, u0, u1, y, Y, hole, d, color);
    reveal(out, 'stone', F, hole, hole, d, d - deep, mix(color, SHADE, 0.35));
    quad4(out, 'trim', F.P(u - w / 2, low, d), F.P(u + w / 2, low, d), F.P(u + w / 2, low, d - deep), F.P(u - w / 2, low, d - deep), TRIM);
    glassAt(u, d - deep);
  });
}
/** Dark channels between the ground floor's stone courses, broken at the arches. */
function channels(out, F, a, b, us, detail, { w = 2, top = 5.45, y0 = 0.5, y1 = 6.4, d = 0.03 } = {}) {
  if (detail < 3) return;
  for (let y = y0; y < y1; y += 0.98) {
    let free = [[a, b]];
    const s = top - w / 2,
      e = y > top ? -1 : y < s ? w / 2 + 0.05 : Math.sqrt(Math.max(0, (w * w) / 4 - (y - s) * (y - s))) + 0.05;
    if (e > 0) for (const u of us) free = free.flatMap(([p, q]) => [[p, Math.min(q, u - e)], [Math.max(p, u + e), q]]).filter(([p, q]) => q - p > 0.12);
    for (const [p, q] of free) flat(out, 'stone', F, p, q, y - 0.045, y + 0.045, d, JOINT);
  }
}
/** An iron railing before a window: a dark sheet between bars with gilded scrolls. */
function railing(out, F, u, half, y, h, d0, d1, detail) {
  if (detail < 2) return;
  stud(out, 'glass', F, u - half, u + half, y, y + h, d0, d1, GRILLE, { top: false, ends: detail > 2 && d1 - d0 > 0.2 });
  if (detail < 3) return flat(out, 'glass', F, u - half * 0.5, u + half * 0.5, y + h * 0.25, y + h * 0.7, d1 + 0.05, GOLD);
  flat(out, 'glass', F, u - half, u + half, y + h - 0.09, y + h, d1 + 0.05, IRON);
  pane(out, 'glass', F, ring(u, y + h * 0.48, h * 0.26, h * 0.34, 6), d1 + 0.05, GOLD);
  for (const s of [-1, 1]) pane(out, 'glass', F, [[u + s * half * 0.62 - 0.22, y + h * 0.2], [u + s * half * 0.62 - 0.12, y + h * 0.78], [u + s * half * 0.62 + 0.22, y + h * 0.7], [u + s * half * 0.62 + 0.1, y + h * 0.16]], d1 + 0.05, GOLD);
}
/** What stands on a balustrade's pedestals: flaming urns, urns with a child, and trophies at the corners. */
function finial(out, F, u, y, d, detail, kind = 'urn') {
  if (!detail) return;
  const [x, , z] = F.P(u, 0, d);
  const c = [x, z];
  if (kind === 'trophy') {
    if (detail < 2) return lathe(out, 'trim', c, [[y, 0.6, 0.6], [y + 2.3, 0, 0]], 4, TRIM, { capBottom: true });
    lathe(out, 'trim', c, detail > 2 ? [[y, 0.34, 0.34], [y + 1.5, 0.24, 0.24], [y + 1.9, 0.7, 0.7], [y + 2.35, 0.55, 0.55]] : [[y, 0.34, 0.34], [y + 1.5, 0.24, 0.24], [y + 2.2, 0.7, 0.7]], detail > 2 ? 7 : 4, TRIM);
    const s = F.P(u, 0, d + 0.1),
      t = F.P(u + (u > 0 ? -0.75 : 0.75), 0, d + 0.05);
    if (detail > 2) figure(out, [t[0], y, t[2]], 1.55, detail, { color: TRIM });
    if (detail > 2) figure(out, [s[0] + (t[0] - s[0]) * 0.45, y, s[2] + (t[2] - s[2]) * 0.45], 1.1, 2, { color: SHADE });
    return;
  }
  if (detail < 2) return lathe(out, 'trim', c, [[y, 0.42, 0.42], [y + 1.9, 0, 0]], 3, TRIM, { capBottom: true });
  if (detail < 3) return lathe(out, 'trim', c, [[y, 0.18, 0.18], [y + 0.95, 0.5, 0.5], [y + 2, 0.02, 0.02]], 3, TRIM, { capTop: false });
  lathe(out, 'trim', c, [[y, 0.2, 0.2], [y + 0.32, 0.14, 0.14], [y + 1, 0.45, 0.45], [y + 1.35, 0.24, 0.24], [y + 2.1, 0, 0]], 5, TRIM, { capTop: false });
  if (kind === 'child' && detail > 2) {
    const t = F.P(u + 0.5, 0, d);
    figure(out, [t[0], y, t[2]], 1.35, 2, { color: TRIM });
  }
}
/** A balustrade between pedestals at `us`, its finials on top. */
function parapet(out, F, us, y, h, detail, { d = 0, thick = 0.42, kinds = [], tops = true, dark = GAPS } = {}) {
  if (!detail) return;
  const [a, b] = [us[0] - 0.42, us.at(-1) + 0.42];
  fbox(out, 'trim', F, a, b, y, y + h, d - thick, detail > 2 ? d - 0.1 : d, TRIM);
  if (detail > 2) {
    stud(out, 'trim', F, a, b, y, y + h * 0.22, d - 0.1, d + 0.02, TRIM);
    stud(out, 'trim', F, a, b, y + h * 0.84, y + h, d - 0.1, d + 0.02, TRIM, { bottom: true });
  }
  if (detail < 2) flat(out, 'trim', F, a + 0.9, b - 0.9, y + h * 0.22, y + h * 0.84, d + 0.12, mix(dark, TRIM, 0.5));
  us.forEach((u, i) => {
    if (detail > 1) stud(out, 'trim', F, u - 0.42, u + 0.42, y, y + h + 0.06, d - thick, d + 0.1, TRIM, detail > 2 ? {} : { top: false, ends: false });
    if (tops) finial(out, F, u, y + h, d - 0.2, detail, kinds[i] ?? (i % 3 === 2 ? 'child' : 'urn'));
    if (i + 1 === us.length || detail < 2) return;
    const [p, q] = [u + 0.5, us[i + 1] - 0.5];
    if (q - p < 0.4) return;
    flat(out, 'trim', F, p, q, y + h * 0.22, y + h * 0.84, d + (detail > 2 ? -0.05 : 0.05), dark);
    if (detail > 2) {
      const n = Math.max(1, Math.round((q - p) / 1));
      for (const k of range(n)) {
        const v = p + ((q - p) * (k + 0.5)) / n;
        pane(out, 'trim', F, [[v - 0.15, y + h * 0.22], [v - 0.27, y + h * 0.45], [v - 0.12, y + h * 0.84], [v + 0.12, y + h * 0.84], [v + 0.27, y + h * 0.45], [v + 0.15, y + h * 0.22]], d, TRIM);
      }
    }
  });
}
/** The full entablature along a path; its cornice carries the balustrade. */
function entablature(out, path, detail, { closed = false, y = FRIEZE, Y = CORNICE, dentils = true } = {}) {
  const h = Y - y;
  sweep(out, 'trim', path, detail > 1
    ? [[0, y], [0.1, y], [0.1, y + h * 0.27], [0.2, y + h * 0.3], [0.04, y + h * 0.34], [0.04, y + h * 0.62], [0.4, y + h * 0.7], [0.9, y + h * 0.78], [0.98, Y - 0.04], [-1, Y]]
    : detail ? [[0, y], [0.08, y + h * 0.6], [0.9, y + h * 0.78], [0.95, Y - 0.04], [-1, Y]] : [[0, Y - 0.7], [0.8, Y - 0.25], [0.8, Y - 0.02], [-1, Y]], TRIM, { closed });
  if (detail < 3 || !dentils) return;
  for (const i of range(closed ? path.length : path.length - 1)) {
    const F = wallFace(path[i], path[(i + 1) % path.length]);
    if (F.length > 2) brackets(out, F, y + h * 0.77, 0.24, 0.3, 0.82, 1.7, 0.75, SHADE);
  }
}
/** The balcony slab that runs along the fronts above the ground floor. */
function slab(out, path, detail, reach = 0.5) {
  if (detail < 1) return;
  sweep(out, 'trim', path, detail > 1 ? [[0, 6.45], [reach * 0.5, 6.5], [reach, 6.65], [reach, SLAB], [0, SLAB + 0.02]] : [[0, 6.4], [0.4, 6.6], [0.4, SLAB], [0, SLAB + 0.02]], TRIM, { closed: false });
}
/** Carving round a tall first-floor window: archivolt, scrolled hood and shell. */
function hood(out, F, u, d, detail, w = 1.98, top = 11.65) {
  if (detail < 2) return;
  const s = top - w / 2,
    n = detail > 2 ? 4 : 2;
  const a = arch(u, w / 2, s, s, w / 2, n),
    b = arch(u, w / 2 + 0.34, s, s, w / 2 + 0.34, n);
  reveal(out, 'trim', F, b, a, d + 0.1, d + 0.1, TRIM);
  if (detail < 3) return;
  reveal(out, 'trim', F, b, b, d, d + 0.1, TRIM);
  for (const e of [-1, 1]) stud(out, 'trim', F, u + e * 1.2 - 0.3, u + e * 1.2 + 0.3, s - 0.22, s, d, d + 0.16, TRIM, { ends: false, bottom: true });
  const at = (r, t) => [u - r * Math.cos(t), s + r * Math.sin(t)],
    m = 3,
    [r0, r1] = [w / 2 + 0.36, w / 2 + 0.62];
  for (const i of range(m)) {
    const [p, q] = [0.62 + (i / m) * 1.9, 0.62 + ((i + 1) / m) * 1.9];
    const [A, B, C, D] = [at(r0, p), at(r1, p), at(r1, q), at(r0, q)];
    quad4(out, 'trim', F.P(...A, d + 0.3), F.P(...D, d + 0.3), F.P(...C, d + 0.3), F.P(...B, d + 0.3), TRIM);
    quad4(out, 'trim', F.P(...B, d), F.P(...B, d + 0.3), F.P(...C, d + 0.3), F.P(...C, d), TRIM);
    quad4(out, 'trim', F.P(...D, d), F.P(...D, d + 0.3), F.P(...A, d + 0.3), F.P(...A, d), SHADE);
  }
  pane(out, 'trim', F, ring(u, top + 0.55, 0.36, 0.46, 7), d + 0.42, SHADE);
}
/** Mask or console on a keystone. */
const mask = (out, F, u, y, d, detail, h = 0.75) => {
  if (detail < 3) return;
  const [A, B, C, D] = [F.P(u - 0.2, y, d), F.P(u + 0.2, y, d), F.P(u + 0.26, y + h, d + 0.32), F.P(u - 0.26, y + h, d + 0.32)],
    [E, G] = [F.P(u + 0.26, y + h, d), F.P(u - 0.26, y + h, d)];
  quad4(out, 'trim', A, B, C, D, SHADE);
  quad4(out, 'trim', D, C, E, G, TRIM);
  face(out, 'trim', [B, E, C], [F.along[0], 0, F.along[1]], SHADE);
  face(out, 'trim', [A, G, D], [-F.along[0], 0, -F.along[1]], SHADE);
};
/** A colossal Corinthian pilaster on its pedestal. */
function order(out, F, u, d, detail) {
  if (!detail) return;
  if (detail < 2) return stud(out, 'trim', F, u - 0.48, u + 0.48, SLAB, FRIEZE, d, d + 0.25, TRIM, { top: false, ends: false });
  if (detail < 3) return stud(out, 'trim', F, u - 0.5, u + 0.5, SLAB, FRIEZE, d, d + 0.26, TRIM);
  stud(out, 'trim', F, u - 0.62, u + 0.62, SLAB, 8.05, d, d + 0.42, TRIM);
  stud(out, 'trim', F, u - 0.7, u + 0.7, 7.85, 8.08, d, d + 0.5, TRIM, { bottom: true });
  pilaster(out, { ...F, P: (v, y, e) => F.P(v, y, e + d) }, u, 0.48, 8.05, FRIEZE, 0.24, detail, { color: TRIM, tip: mix(TRIM, SHADE, 0.25), leaf: SHADE, cap: 1.05, base: 0.35 });
}
/**
 * Three storeys of one front: arched ground floor, tall round-headed windows, low bowed ones. `rich`: with pilasters at `ps`,
 * carved hoods and gilded balconies; else the plainer return walls.
 */
function front(out, F, a, b, us, detail, { d = 0, rich = true, ps = [], doors = [], color = STONE, skipTop = [], base = -2 } = {}) {
  if (detail > 2) flat(out, 'stone', F, a, b, base, 0.12, d, color);
  else flat(out, 'stone', F, a, b, base, CORNICE - 0.3, d, seen(detail, color));
  if (!detail || !us.length || (detail < 2 && !rich && us.length < 4)) return;
  const near = us.filter((u) => !skipTop.includes(u));
  if (rich || detail > 1) storey(out, F, a, b, 0.12, SLAB - 0.2, us, detail, { w: 2.02, low: 0.12, top: 5.45, d, doors, color, deep: 0.4 });
  storey(out, F, a, b, SLAB - 0.2, 12.5, us, detail, { w: 1.98, low: SLAB + 0.05, top: 11.65, d, color, rows: 4 });
  if (detail > 2) {
    const plain = us.filter((u) => skipTop.includes(u));
    if (plain.length) for (const u of plain) flat(out, 'stone', F, u - 2.02, u + 2.02, 12.5, FRIEZE + 0.1, d, color);
    if (!rich) {
      flat(out, 'stone', F, a, b, 12.5, FRIEZE + 0.1, d, color);
      for (const u of us) plain1(out, F, u, 13.05, 1.52, 2.35, detail, { head: 'bow', d });
    } else if (!plain.length) storey(out, F, a, b, 12.5, FRIEZE + 0.1, us, detail, { w: 1.52, low: 13.05, top: 15.4, head: 'bow', d, color, deep: 0.25, rows: 2 });
    else {
      const [L, R] = [us.filter((u) => u < plain[0]), us.filter((u) => u > plain[0])];
      storey(out, F, a, plain[0] - 2.02, 12.5, FRIEZE + 0.1, L, detail, { w: 1.52, low: 13.05, top: 15.4, head: 'bow', d, color, deep: 0.25, rows: 2 });
      storey(out, F, plain[0] + 2.02, b, 12.5, FRIEZE + 0.1, R, detail, { w: 1.52, low: 13.05, top: 15.4, head: 'bow', d, color, deep: 0.25, rows: 2 });
    }
  } else {
    storey(out, F, a, b, 0, 0, near, detail, { w: 1.52, low: 13.05, top: 15.4, head: 'bow', d, deep: 0 });
  }
  channels(out, F, a, b, us, detail, { d: d + 0.03 });
  for (const u of us) {
    if (rich || detail > 2) mask(out, F, u, 5.4, d, detail);
    if (rich) hood(out, F, u, d, detail);
    if (rich && near.includes(u)) mask(out, F, u, 15.3, d, detail);
    if (rich) {
      railing(out, F, u, 1.25, SLAB, 0.95, d, d + 0.42, detail);
      if (near.includes(u)) railing(out, F, u, 0.78, 13.05, 0.75, d, d + 0.14, detail);
    }
  }
  for (const u of ps) order(out, F, u, d, detail);
}

/** A tall pavilion in its own frame: front to +Z on Z = 0, `half` wide each side, `deep` meters back. `ends`: bays on its sides. */
function pavilion(out, detail, { half = 14.6, deep = 15.6, ends = 4, color = STONE, back = true } = {}) {
  const F = facade([0, 0], [1, 0]);
  const p0 = -half + 0.87,
    step = (2 * half - 1.74) / 7;
  const ps = range(8).map((i) => p0 + i * step),
    us = range(7).map((i) => p0 + (i + 0.5) * step);
  front(out, F, -half, half, us, detail, { ps, doors: [us[3]], color });
  const [E, W] = [facade([half, 0], [0, -1]), facade([-half, 0], [0, 1])];
  const gap = (deep - 0.8) / ends,
    side = range(ends).map((i) => 0.4 + (i + 0.5) * gap);
  front(out, E, 0, deep, side, detail, { rich: false, color });
  front(out, W, -deep, 0, side.map((u) => -u).reverse(), detail, { rich: false, color });
  if (back) flat(out, 'stone', facade([0, -deep], [-1, 0]), -half, half, -2, CORNICE - 0.3, 0, seen(detail, color));
  const path = [[half, -deep], [half, 0], [-half, 0], [-half, -deep]].reverse();
  entablature(out, back ? rect(-half, -deep, half, 0) : path, detail, { closed: back });
  slab(out, detail > 1 ? path : [[-half, 0], [half, 0]], detail);
  if (!detail) return;
  if (detail > 2) order(out, E, 0.75, 0, detail), order(out, W, -0.75, 0, detail);
  parapet(out, F, [-half + 0.4, ...ps.slice(1, 7), half - 0.4], CORNICE, RAIL - CORNICE, detail, { kinds: ['trophy', 'urn', 'child', 'urn', 'urn', 'child', 'urn', 'trophy'] });
  const at = [0.42, ...range(ends).map((i) => 0.4 + (i + 1) * gap)].map((u) => Math.min(u, deep - 0.42));
  // The corner pedestals belong to the front.
  sideRail(out, E, at, detail);
  sideRail(out, W, at.map((u) => -u).reverse(), detail);
}
function sideRail(out, F, us, detail) {
  const corner = us.reduce((q, u) => (Math.abs(u) < Math.abs(q) ? u : q));
  parapet(out, F, us, CORNICE, RAIL - CORNICE, detail, { tops: false });
  for (const u of us) if (u !== corner && detail > 1) finial(out, F, u, RAIL, -0.2, detail, 'urn');
}
/** A roof over a rectangle with its own ridge [xa, za, xb, zb]. */
function hip(out, [x0, z0, x1, z1], y, [xa, za, xb, zb], Y, color = ZINC) {
  const [p, q, r, s] = [[x0, y, z0], [x0, y, z1], [x1, y, z1], [x1, y, z0]],
    [a, b] = [[xa, Y, za], [xb, Y, zb]];
  if (Math.abs(za - zb) < 0.01) {
    face(out, 'roof', [p, s, b, a], [0, 1, -1], color);
    face(out, 'roof', [q, r, b, a], [0, 1, 1], color);
    face(out, 'roof', [p, q, a], [-1, 1, 0], color);
    face(out, 'roof', [s, r, b], [1, 1, 0], color);
  } else {
    face(out, 'roof', [p, q, b, a], [-1, 1, 0], color);
    face(out, 'roof', [s, r, b, a], [1, 1, 0], color);
    face(out, 'roof', [p, s, a], [0, 1, -1], color);
    face(out, 'roof', [q, r, b], [0, 1, 1], color);
  }
}
/** Steep slopes between two rectangles. */
function slopes(out, a, b, y, Y, color) {
  const [A, B] = [rect(...a), rect(...b)];
  for (const i of range(4)) {
    const j = (i + 1) % 4;
    quad4(out, 'roof', [A[i][0], y, A[i][1]], [A[j][0], y, A[j][1]], [B[j][0], Y, B[j][1]], [B[i][0], Y, B[i][1]], color);
  }
}
const lid = (out, x0, z0, x1, z1, y, color) => quad4(out, 'roof', [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], color);
/** A plain block with a roof-colored top. */
const mass = (out, x0, z0, x1, z1, y, Y, wall, roof) => block(out, 'stone', x0, z0, x1, z1, y, Y, wall, { topSlot: 'roof', topColor: roof });
function chimney(out, x, z, w, l, y, Y, detail) {
  if (detail > 1) block(out, 'stone', x - w / 2, z - l / 2, x + w / 2, z + l / 2, y, Y, SHADE);
}
/** A window drawn flat on its wall: a stone frame, the glass, its bars. */
function plain1(out, F, u, low, w, h, detail, { head = 'flat', frame = 0.2, color = TRIM, bar = FRAME, bars = [1, 2], d = 0 } = {}) {
  const half = w / 2,
    rise = head === 'round' ? half : head === 'bow' ? half * 0.35 : 0;
  if (detail < 2) return flat(out, 'glass', F, u - half, u + half, low, low + h - rise * 0.4, d + 0.14, mix(GLASS, FRAME, 0.15));
  const line = (e) => (rise ? arch(u, half + e, low, low + h - rise, rise + e, head === 'bow' ? 1 : detail > 2 ? 4 : 2) : [[u - half - e, low], [u - half - e, low + h + e], [u + half + e, low + h + e], [u + half + e, low]]);
  if (detail > 2) pane(out, 'trim', F, line(frame), d + 0.05, color);
  pane(out, 'glass', F, line(0), d + (detail > 2 ? 0.1 : 0.06), detail > 2 ? GLASS : mix(GLASS, FRAME, 0.2));
  if (detail < 3) return;
  for (const i of range(bars[0])) {
    const v = u - half + (w * (i + 1)) / (bars[0] + 1);
    flat(out, 'glass', F, v - 0.05, v + 0.05, low, low + h - rise * 0.5, d + 0.15, bar);
  }
  for (const i of range(bars[1])) {
    const v = low + ((h - rise) * (i + 1)) / (rise ? bars[1] : bars[1] + 1);
    flat(out, 'glass', F, u - half, u + half, v - 0.05, v + 0.05, d + 0.15, bar);
  }
}
/** A round or oval window drawn flat. */
function porthole(out, F, u, y, r, h, detail, { rim = 0.26, color = TRIM, slot = 'trim', d = 0.06 } = {}) {
  const n = detail > 2 ? 10 : 6;
  pane(out, slot, F, ring(u, y, r + rim, h + rim, n), d, color);
  pane(out, 'glass', F, ring(u, y, r, h, n), d + 0.06, GLASS);
}
/** Rows of plain windows on a wall. */
function rowsOf(out, F, us, rows, w, detail) {
  if (detail) for (const [low, top] of rows) for (const u of us) plain1(out, F, u, low, w, top - low, detail);
}

/** The fine arts museum: the pavilion, its wing behind the houses, and the long modern gallery along the garden. */
function museum(out, detail) {
  pavilion(out, detail, { ends: 4, deep: 15.7 });
  hip(out, [-14.57, -15.68, 14.57, -0.03], CORNICE - 0.2, [-6.5, -8, 6.5, -8], 19.9, SLATE);
  // Local x = z + 22.5 turned round: +x runs north to the garden.
  const wall = seen(detail, PLAIN);
  mass(out, -3.5, -56, 10.6, -15.5, -2, 15.8, wall, ZINC);
  mass(out, 10.4, -53.6, 69.4, -33.6, -2, 12.3, wall, ZINC);
  mass(out, 10.4, -58.4, 69.4, -53.6, -2, 9.8, wall, ZINC);
  mass(out, 55.6, -34, 69.4, -28.6, -2, 4, wall, ZINC);
  mass(out, 56.6, -28.8, 69.3, -15.2, -2, 12.5, wall, ZINC);
  if (!detail) return;
  block(out, 'glass', 10.8, -42, 44.8, -39, 12, 14.3, mix(GLASS, FRAME, 0.55));
  block(out, 'glass', 1.2, -50.5, 5.2, -23, 15.6, 16.3, mix(GLASS, FRAME, 0.55));
  const G = facade([0, -33.6], [1, 0]);
  for (const k of range(9)) flat(out, 'glass', G, 11.4 + k * 4.9, 15.6 + k * 4.9, 0.3, 4.4, detail > 1 ? 0.06 : 0.14, GLASS);
  if (detail > 1) for (const k of range(4)) mass(out, 11 + k * 10.8 + 2.6, -34, 11 + k * 10.8 + 5.2, -30.1, -2, 12.6, PLAIN, ZINC);
}
/** Pavillon Jacquet. */
function jacquet(out, detail) {
  pavilion(out, detail, { half: 14.4, ends: 4, deep: 15 });
  hip(out, [-14.37, -14.98, 14.37, -0.03], CORNICE - 0.2, [-7.4, -7.6, 7.4, -7.6], 20.2);
  for (const x of [-9, -2.5, 4.5, 10]) chimney(out, x, -9.6, 2.2, 0.8, 18.5, 21.4, detail);
}
/** The Grand Hotel with its rear block round a small court. */
function hotel(out, detail) {
  pavilion(out, detail, { half: 14.55, ends: 4, deep: 15.6 });
  hip(out, [-14.52, -15.8, 14.52, -0.03], CORNICE - 0.2, [-6, -8.4, 6, -8.4], 21.6, SLATE);
  const wall = seen(detail),
    court = [[-5.5, -24], [-5.5, -17.8], [6.5, -17.8], [6.5, -24]];
  extrude(out, 'stone', [[-14.4, -32.2], [-14.4, -15.4], [14.4, -15.4], [14.4, -32.2]], -2, 19.4, wall, { topSlot: 'roof', topColor: ZINC, holes: detail ? [court] : [] });
  if (!detail) return;
  lid(out, -5.6, -24.1, 6.6, -17.7, 4.2, ZINC);
  sweep(out, 'trim', [[-14.4, -15.6], [-14.4, -32.2], [14.4, -32.2], [14.4, -15.6]], [[0, 16.2], [0.35, 16.6], [0.35, 17], [0, 17.05]], TRIM, { closed: false });
  const rows = [[1, 4.6], [7.6, 10.4], [12.6, 15], [17.4, 18.8]];
  for (const [F, u] of [[facade([14.4, 0], [0, -1]), 17.2], [facade([-14.4, 0], [0, 1]), -31.2]]) rowsOf(out, F, range(4).map((i) => u + 1.2 + i * 3.8), rows, 1.3, detail);
}
/** The opera: the old front with the theatre of 1919 behind it. */
function opera(out, detail) {
  pavilion(out, detail, { half: 14.65, ends: 4, deep: 15.6, back: false });
  const wall = seen(detail),
    EAVE = 17.4;
  // Auditorium.
  mass(out, -14.65, -66, 14.65, -15.4, -2, EAVE, wall, ZINC);
  hip(out, [-14.62, -15.58, 14.62, -0.03], CORNICE - 0.2, [-5, -7.4, 5, -7.4], 21, SLATE);
  if (detail) flat(out, 'stone', facade([0, -15.56], [-1, 0]), -14.6, 14.6, 17.3, CORNICE - 0.1, 0, wall);
  slopes(out, [-13.4, -60, 13.4, -14.4], [-11.6, -58, 11.6, -13.6], EAVE, 19.9, SLATE);
  hip(out, [-11.6, -58, 11.6, -13.6], 19.9, [0, -58, 0, -8.8], 23.4);
  mass(out, -5.4, -44, 5.4, -25, 19, 23.7, mix(ZINC, STONE, 0.3), ZINC);
  // Stage house.
  block(out, 'stone', -11.9, -59.6, 11.9, -43, 0, 22.1, wall, { top: false });
  slopes(out, [-12.3, -60, 12.3, -42.6], [-10.2, -58, 10.2, -44.6], 22.1, 25.2, SLATE);
  hip(out, [-10.2, -58, 10.2, -44.6], 25.2, [-3.6, -51.3, 3.6, -51.3], 26.2);
  if (detail) sweep(out, 'trim', rect(-11.9, -59.6, 11.9, -43), [[0, 21.3], [0.4, 21.8], [0.4, 22.1], [-0.4, 22.15]], TRIM);
  // Behind the stage: foyer wing, stair towers, the low offices.
  mass(out, -11.9, -65.8, 11.9, -58, 10, 21.7, wall, ZINC);
  mass(out, -13.2, -74.6, 13.2, -65.6, -2, 18, wall, ZINC);
  extrude(out, 'stone', [[-14.6, -74.4], [-14.7, -81.2], [-5.8, -98.2], [-4, -97.2], [5.5, -97.2], [5.5, -89.8], [-3, -89.8], [-3, -74.4]], -2.5, 16.3, wall, { topSlot: 'roof', topColor: ZINC });
  mass(out, 3.2, -90.2, 14.6, -74.4, -2.5, 14.7, wall, ZINC);
  mass(out, 5.3, -94.8, 11.6, -90, -2.5, 10.9, wall, ZINC);
  if (!detail) return;
  if (detail > 1) for (const s of [-1, 1]) {
    lathe(out, 'stone', [s * 12.4, -69.6], [[-2, 2.6, 2.6], [19.9, 2.6, 2.6]], 8, STONE, { rotation: Math.PI / 8, capTop: false });
    lathe(out, 'trim', [s * 12.4, -69.6], [[19.1, 2.6, 2.6], [19.6, 3, 3], [19.9, 3, 3]], 8, TRIM, { rotation: Math.PI / 8, capTop: false });
    lathe(out, 'roof', [s * 12.4, -69.6], [[19.9, 3, 3], [21, 0.1, 0.1]], 8, SLATE, { rotation: Math.PI / 8, capTop: false });
  }
  // Long sides: tall bowed windows under ovals, a balustrade before slate dormers.
  for (const s of [1, -1]) {
    const F = s > 0 ? facade([14.65, 0], [0, -1]) : facade([-14.65, 0], [0, 1]);
    const us = [18.6, 23, 27.4, 31.8, 38.2, 42.6, 47, 51.4, 57.8, 62.6].map((u) => u * s).sort((p, q) => p - q),
      piers = [16.4, 35, 54.6, 65.4].map((u) => u * s).sort((p, q) => p - q);
    const line = s > 0 ? [[14.65, -66], [14.65, -15.4]] : [[-14.65, -15.4], [-14.65, -66]];
    if (detail > 1) flat(out, 'stone', F, us[0] - 2.4, us.at(-1) + 2.4, 7.1, 15.5, 0.05, WARM);
    entablature(out, line, detail, { y: 15.6, Y: EAVE, dentils: false });
    slab(out, line, detail, 0.35);
    for (const u of piers) stud(out, 'trim', F, u - 0.7, u + 0.7, detail > 1 ? 0 : 7, 15.7, 0, detail > 1 ? 0.2 : 0.16, STONE, { top: false, ends: detail > 1 });
    for (const u of us) {
      if (detail > 1) {
        pane(out, 'glass', F, arch(u, 1.05, 0.2, 4.4, 1.05, detail > 2 ? 4 : 2), 0.06, mix(GLASS, STONE, 0.25));
        plain1(out, F, u, 7.5, 1.5, 4.5, detail, { head: 'bow', bars: [1, 3], frame: 0.26, d: 0.05 });
        if (detail > 2) stud(out, 'trim', F, u - 1.15, u + 1.15, 12.35, 12.6, 0, 0.4, TRIM, { bottom: true });
        porthole(out, F, u, 14.2, 0.78, 0.62, detail, { rim: 0.3, d: 0.11 });
        railing(out, F, u, 0.95, 7.2, 0.95, 0.05, 0.42, detail);
      } else {
        flat(out, 'glass', F, u - 0.75, u + 0.75, 7.5, 11.8, 0.14, mix(GLASS, FRAME, 0.15));
        flat(out, 'glass', F, u - 1, u + 1, 0.2, 5.2, 0.14, mix(GLASS, STONE, 0.3));
      }
    }
    parapet(out, F, piers, EAVE, 1.3, detail, { kinds: ['urn', 'urn', 'urn', 'urn'] });
    if (detail > 1) for (const u of us.filter((v) => Math.abs(v) < 56)) dormer(out, { ...F, P: (v, y, e) => F.P(v, y, e - 1.75) }, u, EAVE + 0.2, detail);
    if (detail > 1) for (const z of [45.8, 49.5, 53.2, 56.9]) porthole(out, s > 0 ? facade([11.9, 0], [0, -1]) : facade([-11.9, 0], [0, 1]), z * s, 23.5, 0.55, 0.8, detail, { color: ZINC, slot: 'roof' });
  }
  if (detail < 2) return;
  const back = facade([0, -97.2], [-1, 0]);
  rowsOf(out, back, [-3.6, 0.2, 3], [[1, 3.6], [5.6, 8.2], [10, 12.4]], 1.2, detail);
  rowsOf(out, wallFace([-5.8, -98.2], [-14.7, -81.2]).normal[0] < 0 ? wallFace([-5.8, -98.2], [-14.7, -81.2]) : wallFace([-14.7, -81.2], [-5.8, -98.2]), range(5).map((i) => 2 + i * 3.8), [[1, 3.6], [5.6, 8.2], [10, 12.4]], 1.2, detail);
}
/** A dormer with a bowed zinc hood. */
function dormer(out, F, u, y, detail, { half = 0.8, up = 1.35, slot = 'roof' } = {}) {
  const P = F.P;
  if (detail < 2) return;
  const h = up + 0.4;
  quad4(out, 'trim', P(u - half, y, 0), P(u + half, y, 0), P(u + half, y + up, 0), P(u - half, y + up, 0), TRIM);
  face(out, 'trim', [P(u - half, y + up, 0), P(u + half, y + up, 0), P(u, y + h, 0)], out3(F), TRIM);
  for (const s of [-1, 1]) {
    if (detail > 2) face(out, 'trim', [P(u + s * half, y, 0), P(u + s * half, y + up, 0), P(u + s * half, y + up, -1.6)], [F.along[0] * s, 0, F.along[1] * s], TRIM);
    face(out, slot, [P(u + s * (half + 0.1), y + up, 0.1), P(u, y + h + 0.05, 0.1), P(u, y + h + 0.05, -2), P(u + s * (half + 0.1), y + up, -2)], UP, ZINC);
  }
  flat(out, 'glass', F, u - half * 0.62, u + half * 0.62, y + 0.15, y + up - 0.05, 0.05, GLASS);
  if (detail > 2) flat(out, 'glass', F, u - 0.05, u + 0.05, y + 0.15, y + up - 0.05, 0.1, FRAME);
}

/** The town hall in its own frame: the front looks to -Z along Z = 0; X = 0 is the middle. */
function townHall(out, detail) {
  const F = facade([0, 0], [-1, 0]),
    wall = seen(detail),
    H = 45.7;
  // Front to the square: a middle of three bays, seven on each side, end pavilions of one.
  const mid = [-4.05, 0, 4.05];
  front(out, F, -8.07, 8.07, mid, detail, { d: 0.55, ps: [-7.45, -6.1, -2.03, 2.03, 6.1, 7.45], doors: [0], skipTop: [0], base: -4 });
  for (const s of [-1, 1]) {
    const us = [10.72, 14.7, 18.68, 22.66, 26.64, 30.62, 34.6].map((u) => u * s).sort((p, q) => p - q),
      ps = [8.75, 12.71, 16.69, 20.67, 24.65, 28.63, 32.61, 36.55].map((u) => u * s).sort((p, q) => p - q);
    front(out, F, ...(s > 0 ? [8.07, 37.3] : [-37.3, -8.07]), us, detail, { ps, base: -4 });
    front(out, F, ...(s > 0 ? [37.3, H] : [-H, -37.3]), [41.4 * s], detail, { d: 0.5, ps: [38, 39.3, 43.5, 44.9].map((u) => u * s), doors: [41.4 * s], base: -4 });
    // Returns of the projections and the side walls of the front wing.
    if (detail) for (const x of [8.07, 37.3]) flat(out, 'stone', facade([x * s, 0], [0, s * (x < 9 ? -1 : 1)]), ...(s * (x < 9 ? 1 : -1) > 0 ? [0, 0.55] : [-0.55, 0]), -4, CORNICE - 0.2, 0, STONE);
    const side = s > 0 ? facade([H, 0], [0, -1]) : facade([-H, 0], [0, 1]);
    const ends = [2.6, 7.4, 12.2];
    front(out, side, ...(s > 0 ? [-15.6, 0.5] : [-0.5, 15.6]), ends.map((z) => (s > 0 ? -z : z)).sort((p, q) => p - q), detail, { rich: false, base: -4 });
    if (detail) sideRail(out, side, [-0.08, 5, 9.8, 15.2].map((z) => (s > 0 ? -z : z)).sort((p, q) => p - q), detail);
  }
  flat(out, 'stone', facade([0, 15.6], [1, 0]), -H, H, -4, CORNICE - 0.1, 0, wall);
  const line = detail
    ? [[H, 15.6], [H, -0.5], [37.3, -0.5], [37.3, 0], [8.07, 0], [8.07, -0.55], [-8.07, -0.55], [-8.07, 0], [-37.3, 0], [-37.3, -0.5], [-H, -0.5], [-H, 15.6]]
    : [[H, 15.6], [H, -0.5], [-H, -0.5], [-H, 15.6]];
  entablature(out, line, detail);
  slab(out, line, detail);
  for (const s of [-1, 1]) hip(out, s > 0 ? [0, -0.5, H + 0.2, 15.8] : [-H - 0.2, -0.5, 0, 15.8], CORNICE - 0.2, s > 0 ? [0, 8.6, 41, 8.6] : [-41, 8.6, 0, 8.6], 19.75);
  // Pediment with the arms, its roof running back over the hall.
  pediment(out, { ...F, P: (u, y, d) => F.P(u, y, d + 0.55) }, 0, 8.45, CORNICE, 4.15, 0.9, 21.5, detail, { stone: STONE, color: TRIM, roof: ZINC, roofSlot: 'roof', set: 0.6, t: 0.75 });
  if (detail) {
    parapet(out, F, [8.9, 12.71, 16.69, 20.67, 24.65, 28.63, 32.61, 36.6], CORNICE, RAIL - CORNICE, detail, { kinds: ['trophy', 'child', 'urn', 'child', 'urn', 'child', 'urn', 'child'] });
    parapet(out, F, [8.9, 12.71, 16.69, 20.67, 24.65, 28.63, 32.61, 36.6].map((u) => -u).reverse(), CORNICE, RAIL - CORNICE, detail, { kinds: ['child', 'urn', 'child', 'urn', 'child', 'urn', 'child', 'trophy'] });
    for (const s of [-1, 1]) parapet(out, F, [38.6 * s, 44.9 * s].sort((p, q) => p - q), CORNICE, RAIL - CORNICE, detail, { d: 0.5, kinds: ['trophy', 'trophy'] });
    clock(out, detail);
  } else {
    fbox(out, 'trim', F, -1.6, 1.6, 21, 25.6, -0.6, 0.6, TRIM);
  }
  if (detail > 1) {
    // Carved panel in place of the middle window, consoles and the long balcony.
    const M = { ...F, P: (u, y, d) => F.P(u, y, d + 0.55) };
    fbox(out, 'trim', M, -1.5, 1.5, 12.75, 13.2, 0, 0.45, TRIM, { bottom: true });
    flat(out, 'trim', M, -1.5, 1.5, 13.2, 16.15, 0.1, SHADE);
    if (detail > 2) {
      pane(out, 'trim', M, ring(-0.6, 15.3, 0.75, 0.7, 9), 0.22, TRIM);
      for (const [x, h] of [[0.75, 2.4], [-0.75, 1.5], [0.05, 1.3]]) figure(out, [F.P(x, 0, 0.85)[0], 13.2, F.P(x, 0, 0.85)[2]], h, 3, { color: TRIM });
    }
    stud(out, 'trim', M, -8.7, 8.7, 6.6, SLAB, 0, 1.15, TRIM, { bottom: true });
    stud(out, 'glass', M, -8.6, 8.6, SLAB, 7.85, 0.45, 1.1, GRILLE, { top: false });
    for (const u of [-7.5, -6.1, -2.03, 2.03, 6.1, 7.5]) stud(out, 'trim', M, u - 0.28, u + 0.28, 5, 6.6, 0, 0.85, SHADE, { top: false, bottom: true });
    if (detail > 2) {
      flat(out, 'glass', M, -8.6, 8.6, 7.76, 7.86, 1.16, IRON);
      for (const u of [-7.2, -4.9, -2.45, 0, 2.45, 4.9, 7.2]) pane(out, 'glass', M, ring(u, 7.33, u % 4.9 ? 0.55 : 0.85, 0.42, 8), 1.16, GOLD);
    }
  }
  // Courts, wings and the block of the 1930s behind.
  const half = [[45.9, 15], [50.3, 46.3], [48.4, 47.7], [47, 49], [45.8, 51.2], [43.6, 52.3]],
    ringed = [...half, ...half.map(([x, z]) => [-x, z]).reverse()],
    courts = [-1, 1].map((s) => [[13.2 * s, 15.7 + s * 0.05], [13.2 * s, 31.5 + s * 0.04], [32.2 * s, 31.52 + s * 0.07], [32.2 * s, 15.72 + s * 0.03]]);
  extrude(out, 'stone', ringed, -4, 13.1, seen(detail, PLAIN), { topSlot: 'roof', topColor: COPPER, holes: detail ? courts : [] });
  if (detail) for (const s of [-1, 1]) lid(out, Math.min(13 * s, 32.4 * s), 15.4, Math.max(13 * s, 32.4 * s), 31.7, -3.3, LINE);
  for (const s of [-1, 1]) {
    mass(out, Math.min(0, 38.2 * s), 31.4, Math.max(0, 38.2 * s), 41, 12, 21.2, seen(detail, PLAIN), COPPER);
    mass(out, Math.min(0, 38.4 * s), 40.8, Math.max(0, 38.4 * s), 47.4, 12, 17.6, seen(detail, PLAIN), COPPER);
    if (detail) hip(out, s > 0 ? [32.4, 16, 47.4, 46] : [-47.4, 16, -32.4, 46], 13.05, [39.6 * s, 22, 39.6 * s, 40], 13.8, COPPER);
  }
  mass(out, -13.2, 15.5, 13.2, 31.6, -4, 17, wall, ZINC);
  mass(out, -16.5, 27.2, 16.5, 31.6, 12, 21, seen(detail, PLAIN), COPPER);
  if (!detail) return;
  const R = facade([0, 52.3], [1, 0]);
  sweep(out, 'trim', [[-43.6, 52.3], [43.6, 52.3]], [[0, 12.9], [0.12, 14.4], [0.35, 14.5], [0.35, 14.8], [-0.35, 14.8], [-0.35, 13]], TRIM, { closed: false });
  sweep(out, 'trim', [[-43.6, 52.3], [43.6, 52.3]], [[0.18, -4], [0.18, 0.1], [0, 0.2]], TRIM, { closed: false });
  for (const k of range(14)) {
    const u = (k - 6.5) * 5.6;
    plain1(out, R, u, 0.5, 2.7, 9.8, detail, { head: 'round', color: SHADE, bar: IRON, bars: [0, 5], frame: 0.3 });
    if (detail > 2) pane(out, 'glass', R, ring(u, -0.75, 0.42, 0.42, 6), 0.24, IRON);
  }
  if (detail > 1) {
    fbox(out, 'glass', R, -7.6, 7.6, 1.7, 2, 0, 2, IRON, { bottom: true });
    stud(out, 'trim', R, -7, 7, -4, 1.7, 0, 0.35, TRIM, { top: false });
    for (const u of [-3.7, 0, 3.7]) flat(out, 'glass', R, u - 0.95, u + 0.95, -1.6, 1.2, 0.4, IRON);
  }
  for (const s of [-1, 1]) {
    const W = s > 0 ? wallFace([50.3, 46.3], [45.9, 15]) : wallFace([-45.9, 15], [-50.3, 46.3]);
    const us = range(6).map((i) => (s > 0 ? W.length - 3 - i * 5 : 3 + i * 5));
    const path = s > 0 ? [[50.3, 46.3], [45.9, 15]] : [[-45.9, 15], [-50.3, 46.3]];
    sweep(out, 'trim', path, [[0, 12.2], [0.4, 12.7], [0.4, 13.1], [-0.3, 13.15]], TRIM, { closed: false });
    if (detail > 1) sweep(out, 'trim', path, [[0, 6.4], [0.2, 6.5], [0.2, 6.8], [0, 6.85]], TRIM, { closed: false });
    for (const u of us) {
      plain1(out, W, u, 7.4, 1.5, 3.5, detail, { head: 'bow' });
      plain1(out, W, u, 0.4, 2, 4.6, detail, { head: 'round' });
      if (detail > 2) railing(out, W, u, 0.9, 7.1, 0.9, 0, 0.35, 2);
    }
    // The hollow corner with its door.
    const C = s > 0 ? wallFace([47, 49], [48.4, 47.7]) : wallFace([-48.4, 47.7], [-47, 49]);
    flat(out, 'glass', C, C.length / 2 - 0.8, C.length / 2 + 0.8, -0.8, 4, 0.1, IRON);
    if (detail > 1) pane(out, 'glass', C, ring(C.length / 2, 6.6, 0.75, 0.75, 10), 0.08, IRON);
  }
}
/** The clock on the pediment between seated figures, under three flags. */
function clock(out, detail) {
  const F = facade([0, -0.9], [-1, 0]);
  const side = [[3.9, 20.6], [2.7, 21.6], [1.9, 23], [1.75, 24.2], [1.15, 25.2], [0.35, 25.45], [0.3, 26.1]];
  const line = detail > 1 ? side : [side[0], side[2], side[4], side[6]];
  const all = [...line.map(([u, y]) => [-u, y]), ...line.slice().reverse()];
  for (const [d, dir] of [[0.5, 1], [-0.5, -1]]) {
    // Drawn in slices: the outline is hollow at its sides.
    for (let i = 0; i + 1 < line.length; i++) {
      const [[u, y], [v, Y]] = [line[i], line[i + 1]];
      face(out, 'trim', [F.P(-u, y, d), F.P(u, y, d), F.P(v, Y, d), F.P(-v, Y, d)], out3(F, dir), TRIM);
    }
  }
  for (let i = 0; i + 1 < all.length; i++) quad4(out, 'trim', F.P(...all[i], -0.5), F.P(...all[i], 0.5), F.P(...all[i + 1], 0.5), F.P(...all[i + 1], -0.5), TRIM);
  pane(out, 'glass', F, ring(0, 23.4, 0.78, 0.78, detail > 2 ? 16 : 8), detail > 1 ? 0.58 : 0.66, FRAME);
  if (detail < 2) return;
  hoop(out, 'trim', F, 0, 23.4, 0.78, 0.78, 0.24, 0.7, detail > 2 ? 14 : 8, SHADE, 0.5);
  if (detail > 2) {
    face(out, 'glass', [F.P(-0.05, 23.35, 0.64), F.P(0.05, 23.35, 0.64), F.P(0.05, 24, 0.64), F.P(-0.05, 24, 0.64)], out3(F), IRON);
    face(out, 'glass', [F.P(-0.05, 23.4, 0.64), F.P(0.02, 23.32, 0.64), F.P(0.42, 23.7, 0.64), F.P(0.36, 23.77, 0.64)], out3(F), IRON);
    for (const s of [-1, 1]) pane(out, 'trim', F, ring(s * 1.6, 23.7, 0.42, 0.5, 8), 0.62, SHADE);
  }
  for (const s of [-1, 1]) {
    for (const [u, y, h] of [[4.8, 19.9, 2.5], [5.5, 19.6, 1.5]]) figure(out, F.P(u * s, y, 0.1), h, detail, { color: TRIM });
    // Arms in the tympanum.
    if (detail > 2) face(out, 'trim', [[s * 0.9, 18.5, -0.95], [s * 5.4, 18.45, -0.95], [s * 3, 19.95, -0.95], [s * 1.3, 20.6, -0.95]], [0, 0, -1], TRIM);
  }
  pane(out, 'trim', facade([0, -0.95], [-1, 0]), ring(0, 19.9, 0.95, 1.2, detail > 2 ? 10 : 6), 0.05, SHADE);
  if (detail > 2) pane(out, 'trim', facade([0, -0.95], [-1, 0]), ring(0, 19.9, 0.7, 0.92, 10), 0.12, TRIM);
  // Flags: Europe, France, Lorraine.
  const flags = [[-1.05, 27.6, [BLUE, BLUE, BLUE]], [0, 28.6, [rgb('2c4a9a'), rgb('f0efea'), rgb('c8323a')]], [1.05, 27.6, [rgb('e2b93b'), rgb('c8323a'), rgb('e2b93b')]]];
  for (const [u, top, c] of flags) {
    const [x, , z] = F.P(u, 0, -0.35);
    lathe(out, 'glass', [x, z], [[24, 0.07, 0.07], [top, 0.05, 0.05]], 4, FRAME);
    for (const i of range(3)) face(out, 'glass', [[x + 0.06 + i * 0.42, top - 0.15 - i * 0.05, z], [x + 0.48 + i * 0.42, top - 0.2 - i * 0.05, z], [x + 0.48 + i * 0.42, top - 1.05 - i * 0.05, z], [x + 0.06 + i * 0.42, top - 1 - i * 0.05, z]], [0, 0, -1], c[i]);
  }
}

/** The low pavilions' front: big rusticated arches with a shop below and a window above, balustrade over the cornice. */
const LOW = 7.05,
  LOWRAIL = 8.45;
function arcade(out, F, a, b, us, detail, { tops = true, kinds = [], base = -3 } = {}) {
  if (detail < 3) flat(out, 'stone', F, a, b, base, LOW - 0.2, 0, seen(detail));
  else flat(out, 'stone', F, a, b, base, 0.1, 0, STONE);
  if (!detail) return;
  storey(out, F, a, b, 0.1, LOW - 0.4, us, detail, { w: 2.36, low: 0.1, top: 5.5, deep: 0.45, rows: 2 });
  channels(out, F, a, b, us, detail, { w: 2.36, top: 5.5, y1: 6 });
  for (const [i, u] of us.entries()) {
    mask(out, F, u, 5.5, 0, detail, 0.7);
    // Shop sign and glazed front.
    if (detail > 1) flat(out, 'glass', F, u - 1.16, u + 1.16, 3.1, 3.65, detail > 2 ? -0.33 : 0.12, i % 3 ? rgb('2c4a3c') : SHADE);
  }
  const at = [a + 0.45, ...us.slice(1).map((u, i) => (u + us[i]) / 2), b - 0.45];
  parapet(out, F, at, LOW, LOWRAIL - LOW, detail, { tops, kinds: ['trophy', ...at.slice(2).map((_, i) => (i % 3 === 2 ? 'child' : 'urn')), 'trophy'].map((k, i) => kinds[i] ?? k) });
}
/** One of the two blocks between the square and the arch, drawn with its street front to +X and the square front to +Z. */
function block2(out, detail, { x0, x1, z0, z1, west }) {
  const top = LOW - 0.2,
    wall = seen(detail);
  const S = facade([0, z1], [1, 0]),
    street = west ? facade([x1, 0], [0, -1]) : facade([x0, 0], [0, 1]),
    outer = west ? facade([x0, 0], [0, 1]) : facade([x1, 0], [0, -1]);
  const mx = (x0 + x1) / 2;
  const nine = range(9).map((i) => mx + (i - 4) * 4),
    eleven = range(11).map((i) => (west ? -z1 : z0) + 3.35 + (i * (z1 - z0 - 6.7)) / 10);
  if (detail) arcade(out, S, x0, x1, nine, detail);
  if (detail) arcade(out, street, west ? -z1 : z0, west ? -z0 : z1, eleven, detail, { kinds: west ? ['none'] : Array(11).fill(undefined).concat(['none']) });
  const path = [[x0, west ? z0 + 11.4 : z0], [x0, z1], [x1, z1], [x1, z0]];
  // Outer side: plain, two rows of windows.
  const oz = west ? z0 + 11.4 : z0;
  if (detail) flat(out, 'stone', outer, west ? oz : -z1, west ? z1 : -oz, -3, top, 0, wall);
  if (detail) {
    sweep(out, 'trim', path, detail > 1 ? [[0, 6.35], [0.15, 6.45], [0.5, 6.7], [0.55, 7], [-1, LOW]] : [[0, 6.3], [0.5, 6.7], [0.5, 7], [-1, LOW]], TRIM, { closed: false });
    fbox(out, 'trim', outer, west ? oz : -z1, west ? z1 : -oz, LOW, LOWRAIL - 0.1, -0.4, 0, TRIM);
    if (detail > 1) rowsOf(out, outer, range(8).map((i) => (west ? z1 : -oz) - 3 - i * 4), [[0.9, 3], [4, 5.9]], 1.2, Math.min(detail, 2));
    for (const u of nine) dormer(out, { ...S, P: (v, y, e) => S.P(v, y, e - 1.5) }, u, 7.5, detail, { up: 1.25 });
    for (const u of eleven) dormer(out, { ...street, P: (v, y, e) => street.P(v, y, e - 1.5) }, u, 7.5, detail, { up: 1.25 });
  }
  const eave = LOW - 0.05,
    brk = 9.3;
  const wing = (a, c, b, e, Y, color = ZINC) => {
    const long = b - a >= e - c,
      m = Math.min(b - a, e - c) / 2;
    slopes(out, [a + 0.5, c + 0.5, b - 0.5, e - 0.5], [a + 2.2, c + 2.2, b - 2.2, e - 2.2], eave, brk, SLATE);
    hip(out, [a + 2.2, c + 2.2, b - 2.2, e - 2.2], brk, long ? [a + m, (c + e) / 2, b - m, (c + e) / 2] : [(a + b) / 2, c + m, (a + b) / 2, e - m], Y, color);
  };
  if (!detail) {
    wing(x0, west ? z0 + 11 : z0, x1, z1, 10.6);
    mass(out, x0, west ? z0 + 11 : z0, x1, z1, -3, eave, wall, ZINC);
    return west ? mass(out, x1 - 18.6, z0, x1, z0 + 12, -3, 9.6, wall, ZINC) : undefined;
  }
  if (west) {
    wing(x0, z1 - 17.6, x1, z1, 10.3);
    wing(x1 - 11, z0, x1, z1 - 2, 9.9);
    wing(x0, z0 + 11.4, x0 + 8.2, z1 - 2, 10.4);
    wing(x1 - 19, z0, x1 - 2, z0 + 10, 11);
    mass(out, x0 + 0.02, z0 + 11.42, x0 + 8, z1 - 10, -3, eave + 0.1, wall, ZINC);
    mass(out, x1 - 18.6, z0 + 0.02, x1 - 0.5, z0 + 9.8, -3, eave + 0.1, wall, ZINC);
    mass(out, x1 - 21, z0 + 9.6, x1 - 0.5, z1 - 12, -3, 7.2, wall, ZINC);
    mass(out, x1 - 20, z0 + 14, x1 - 9.6, z0 + 21.6, 5, 10.7, wall, ZINC);
    mass(out, x0 + 8, z1 - 25.4, x1 - 20, z1 - 12, -3, 7.2, wall, ZINC);
    if (detail) mass(out, x1 - 25, z0 + 3, x1 - 18.5, z0 + 11.6, -3, 6.3, wall, rgb('a8603f'));
  } else {
    wing(x0, z1 - 17.6, x1, z1, 10.3);
    wing(x0, z0, x0 + 11, z1 - 2, 9.9);
    wing(x1 - 11.5, z0, x1, z1 - 2, 11);
    wing(x0 + 2, z0, x1, z0 + 11.4, 11.9);
    flat(out, 'stone', facade([0, z0], [-1, 0]), -x1, -x0, -3, top, 0, wall);
    mass(out, x0 + 0.5, z0 + 0.5, x0 + 21, z1 - 12, -3, eave + 0.1, wall, ZINC);
    mass(out, x0 + 13, z0 + 14, x0 + 24, z0 + 30, -3, 11.1, wall, ZINC);
    mass(out, x0 + 12, z0 + 27, x0 + 25, z0 + 36, 5, 9.2, wall, ZINC);
    mass(out, x0 + 20.8, z0 + 0.5, x1 - 0.5, z0 + 11, -3, eave + 0.1, wall, ZINC);
    mass(out, x1 - 8, z0 + 10.8, x1 - 0.5, z1 - 12, -3, eave + 0.1, wall, ZINC);
    mass(out, x0 + 20.8, z0 + 20.6, x1 - 7.8, z1 - 12, -3, eave + 0.1, wall, ZINC);
  }
  if (west) flat(out, 'stone', facade([0, z0], [-1, 0]), -x1, -x1 + 18.6, -3, top, 0, wall);
  for (const [x, z, h] of [[-13.6, -8.6, 2.6], [-5.4, -9.4, 2.4], [7.2, -8.8, 2.6], [12.6, -30, 2.4], [west ? 6 : -4, -27, 2.6]]) chimney(out, mx + x, z1 + z, 2.4, 0.8, 9, 10 + h * 0.75, detail);
}

/** Wrought iron between a and b: rails, bars and gilded scrolls. */
function lattice(out, F, a, b, y, Y, detail, d = 0) {
  if (detail < 2 || b - a < 0.3) return;
  for (const v of [y, Y - 0.16]) fbox(out, 'glass', F, a, b, v, v + 0.16, d - 0.07, d + 0.07, IRON, { bottom: true });
  const n = Math.max(1, Math.round((b - a) / (detail > 2 ? 0.6 : 1.6))),
    w = detail > 2 ? 0.035 : 0.06;
  for (const i of range(n + 1)) {
    const u = a + ((b - a) * i) / n;
    flat(out, 'glass', F, u - w, u + w, y + 0.16, Y - 0.16, d, IRON);
  }
  const m = (a + b) / 2,
    h = Y - y,
    r = Math.min(0.42, (b - a) * 0.34);
  const spots = detail > 2 ? [[m, y + h * 0.78, r, h * 0.11], [m, y + h * 0.5, r * 0.8, h * 0.09], [m, y + h * 0.2, r * 1.15, h * 0.12]] : [[m, y + h * 0.7, r, h * 0.13], [m, y + h * 0.25, r, h * 0.13]];
  for (const [u, v, p, q] of spots) pane(out, 'glass', F, detail > 2 ? ring(u, v, p, q, 6) : ring(u, v, p, q, 4), d + 0.05, GOLD);
  if (detail > 2 && b - a > 1.5) for (const s of [-1, 1]) for (const v of [0.35, 0.64]) pane(out, 'glass', F, [[m + s * (b - a) * 0.34 - 0.14, y + h * v], [m + s * (b - a) * 0.34, y + h * (v + 0.09)], [m + s * (b - a) * 0.34 + 0.14, y + h * v], [m + s * (b - a) * 0.34, y + h * (v - 0.07)]], d + 0.05, GOLD);
}
/** A pier of iron with gilded panels. */
function pier(out, F, u, half, y, Y, detail, d = 0.28) {
  fbox(out, 'glass', F, u - half, u + half, y, Y, -d, d, detail > 1 ? IRON : mix(IRON, GOLD, 0.3));
  if (detail > 2) for (const [q, e] of [[1, d + 0.05], [-1, -d - 0.05]]) for (const [p, r] of [[0.1, 0.42], [0.48, 0.9]])
    face(out, 'glass', [F.P(u - half * 0.55, y + (Y - y) * p, e), F.P(u + half * 0.55, y + (Y - y) * p, e), F.P(u + half * 0.55, y + (Y - y) * r, e), F.P(u - half * 0.55, y + (Y - y) * r, e)], out3(F, q), GOLD);
}
/** A gilded crown or urn on a stem. */
const crown = (out, F, u, y, h, r, detail) =>
  lathe(out, 'glass', [F.P(u, 0, 0)[0], F.P(u, 0, 0)[2]], detail > 1 ? (detail > 2 ? [[y, r * 0.3, r * 0.3], [y + h * 0.35, r * 0.4, r * 0.4], [y + h * 0.45, r, r], [y + h * 0.75, r * 0.9, r * 0.9], [y + h, 0, 0]] : [[y, r * 0.3, r * 0.3], [y + h * 0.5, r, r], [y + h, 0, 0]]) : [[y, r * 0.8, r * 0.8], [y + h, 0, 0]], detail > 2 ? 6 : detail > 1 ? 4 : 3, GOLD, { capTop: false });
/** Gilded scrolls climbing to a crown over an arch, seen from both sides. */
function crest(out, F, u, half, y, Y, detail) {
  if (detail < 1) return;
  const h = Y - y;
  if (detail < 2) return face(out, 'glass', [F.P(u - half, y, 0), F.P(u + half, y, 0), F.P(u, Y, 0)], out3(F), GOLD);
  if (detail < 3 && half < 1.5) {
    pane(out, 'glass', F, [[u - half, y], [u - half * 0.75, y + h * 0.34], [u - half * 0.3, y + h * 0.6], [u + half * 0.3, y + h * 0.6], [u + half * 0.75, y + h * 0.34], [u + half, y]], 0, GOLD);
    return crown(out, F, u, y + h * 0.5, h * 0.5, half * 0.24, detail);
  }
  for (const s of [-1, 1]) {
    pane(out, 'glass', F, (s > 0 ? (q) => q : (q) => q.slice().reverse())([[u + s * half * 0.34, y], [u + s * half * 0.4, y + h * 0.5], [u + s * half * 0.72, y + h * 0.42], [u + s * half * 0.8, y + h * 0.16], [u + s * half, y + h * 0.12], [u + s * half, y]].map(([p, q]) => [p, q]).reverse()), 0, GOLD);
    if (detail > 2) pane(out, 'glass', F, ring(u + s * half * 0.3, y + h * 0.58, half * 0.13, h * 0.15, 6), 0.02, GOLD);
  }
  hoop(out, 'glass', F, u, y + h * 0.36, half * 0.16, h * 0.2, half * 0.09, 0.06, detail > 2 ? 10 : 6, GOLD, -0.06);
  crown(out, F, u, y + h * 0.62, h * 0.38, half * 0.18, detail);
}
/** A small arch of ironwork, two piers and a bent rail. */
function archway(out, F, u, half, y, spring, detail) {
  if (detail < 2) return fbox(out, 'glass', F, u - half - 0.3, u + half + 0.3, spring + 0.6, spring + 1.5, -0.12, 0.12, mix(IRON, GOLD, 0.35), { bottom: true });
  for (const s of [-1, 1]) pier(out, F, u + s * (half + 0.18), 0.18, y, spring, detail, 0.2);
  const n = detail > 2 ? 4 : detail > 1 ? 2 : 1;
  const a = arch(u, half, spring, spring, half, n),
    b = arch(u, half + 0.34, spring, spring, half + 0.34, n);
  reveal(out, 'glass', F, b, a, 0.18, 0.18, IRON);
  reveal(out, 'glass', F, a, b, -0.18, -0.18, IRON);
  if (detail > 2) {
    reveal(out, 'glass', F, b, b, -0.18, 0.18, IRON);
    reveal(out, 'glass', F, a, a, 0.18, -0.18, IRON);
  }
  crest(out, F, u, half * 1.1, spring + half + 0.3, spring + half + 2, detail);
}
/** A stone basin with water. */
function basin(out, [x, z], r, h, detail) {
  if (detail < 2) return detail ? lathe(out, 'glass', [x, z], [[-0.4, r, r], [h, r, r]], 5, STONE) : undefined;
  const n = detail > 2 ? 14 : 9;
  lathe(out, 'trim', [x, z], detail > 2 ? [[-0.4, r, r], [h * 0.3, r * 0.94, r * 0.94], [h * 0.8, r * 0.94, r * 0.94], [h, r * 1.02, r * 1.02], [h, r * 0.86, r * 0.86], [h * 0.7, r * 0.84, r * 0.84]] : detail > 1 ? [[-0.4, r, r], [h, r, r], [h, r * 0.86, r * 0.86], [h * 0.7, r * 0.84, r * 0.84]] : [], n, STONE, { capTop: false });
  lathe(out, 'glass', [x, z], [[h * 0.75, r * 0.87, r * 0.87], [h * 0.75 + 0.01, 0.02, 0.02]], n, WATER, { capTop: false });
}
/** The curved screen across a northern corner: a triumphal arch of iron over a great fountain, smaller arches beside it. */
function screen(out, a, b, detail) {
  const C = wallFace(a, b),
    L = C.length,
    back = -2.4,
    P = (u, d) => [C.P(u, 0, d)[0], C.P(u, 0, d)[2]];
  const [m0, m1] = [L / 2 - 3.1, L / 2 + 3.1];
  const M = wallFace(P(m0, back), P(m1, back));
  // Middle: two broad piers, a deep entablature, the crest with the king's shield.
  for (const u of [0.55, 5.65]) {
    pier(out, M, u, 0.55, 0, 5.9, detail, 0.45);
    if (detail) crown(out, M, u, 7.05, 1.9, 0.62, detail);
  }
  if (detail > 1) {
    const hole = arch(3.1, 2, 3.7, 3.75, 2, detail > 2 ? 6 : 3);
    pierced(out, 'glass', M, 1.1, 5.1, 3.7, 5.95, hole, 0.3, IRON);
    pierced(out, 'glass', M, 1.1, 5.1, 3.7, 5.95, hole, -0.3, IRON, true);
    reveal(out, 'glass', M, hole, hole, 0.3, -0.3, IRON);
    if (detail > 2) for (const [e, q] of [[0.36, 1], [-0.36, -1]]) for (const s of [-1, 1]) face(out, 'glass', [M.P(3.1 + s * 1.9, 5.8, e), M.P(3.1 + s * 0.9, 5.8, e), M.P(3.1 + s * 1.9, 4.6, e)], out3(M, q), GOLD);
  }
  fbox(out, 'glass', M, -0.15, 6.35, 5.9, 7.05, -0.6, 0.6, detail > 1 ? IRON : mix(IRON, GOLD, 0.35), { bottom: true });
  if (detail > 2) for (const [e, q] of [[0.65, 1], [-0.65, -1]]) for (const [u, v] of [[0.3, 1.9], [2.2, 4], [4.3, 5.9]]) face(out, 'glass', [M.P(u, 6.2, e), M.P(v, 6.2, e), M.P(v - 0.2, 6.75, e), M.P(u + 0.2, 6.75, e)], out3(M, q), GOLD);
  crest(out, M, 3.1, 2.3, 7.05, 9.9, detail);
  if (detail > 1) for (const q of [1, -1]) pane(out, 'glass', q > 0 ? M : facade(P(m1, back), [-M.along[0], -M.along[1]]), ring(3.1, 8.08, 0.36, 0.55, 7), 0.03, BLUE);
  // Wings, set forward to the corners of the buildings.
  for (const s of [0, 1]) {
    const F = s ? wallFace(P(m1, back), b) : wallFace(a, P(m0, back)),
      u = s ? 3.05 : F.length - 3.05;
    if (detail < 1) {
      fbox(out, 'glass', F, 0, F.length, 4, 4.5, -0.1, 0.1, GRILLE);
      continue;
    }
    archway(out, F, u, 1.15, 0, 3.75, detail);
    fbox(out, 'glass', F, 0, u - 1.4, 4.35, 4.6, -0.16, 0.16, IRON, { bottom: true });
    fbox(out, 'glass', F, u + 1.4, F.length, 4.35, 4.6, -0.16, 0.16, IRON, { bottom: true });
    for (const [p, q] of [[0, u - 1.55], [u + 1.55, F.length]]) {
      if (detail > 1) stud(out, 'trim', F, p, q, -0.6, 0.6, -0.35, 0.35, STONE);
      if (detail > 1) flat(out, 'trim', facade([F.P(q, 0, -0.35)[0], F.P(q, 0, -0.35)[2]], [-F.along[0], -F.along[1]]), 0, q - p, -0.6, 0.6, 0, STONE);
      lattice(out, F, p + 0.05, q - 0.05, 0.6, 4.4, detail);
      if (detail > 1) pane(out, 'glass', F, [[p + 0.1, 4.6], [p + (q - p) * 0.25, 5.15], [p + (q - p) * 0.75, 5.15], [q - 0.1, 4.6]], 0, GOLD);
    }
    const [x, , z] = F.P(u, 0, 0.7);
    basin(out, [x, z], 1.65, 0.75, detail);
    if (detail > 1) {
      const n = detail > 2 ? 9 : 5;
      lathe(out, 'trim', [x, z], [[0.4, 0.95, 0.95], [1, 0.6, 0.6], [1.6, 0.75, 0.75]], n, ROCK, { capTop: false });
      lathe(out, 'glass', [x, z], [[1.55, 0.6, 0.6], [2.05, 1.12, 1.12], [2.05, 0.9, 0.9], [1.85, 0.05, 0.05]], n, LEAD, { capTop: false });
      for (const [e, h] of [[-0.3, 1.25], [0.35, 0.95]]) figure(out, F.P(u + e, 1.9, 0.6), h, 2, { slot: 'glass', color: LEAD });
    }
  }
  // The great fountain.
  if (!detail) return;
  const [x, , z] = M.P(3.1, 0, 0.9);
  basin(out, [x, z], 2.45, 0.95, detail);
  const n = detail > 2 ? 11 : detail > 1 ? 7 : 4;
  lathe(out, 'trim', [x, z], detail > 1 ? [[0.5, 1.15, 1.15], [1.1, 0.95, 0.95], [1.7, 1.25, 1.25], [2, 1.1, 1.1]] : [[0.5, 1, 1], [3.4, 0.5, 0.5]], n, ROCK, { capTop: false });
  if (detail < 2) return detail ? figure(out, [x, 3.2, z], 1.9, 2, { slot: 'glass', color: LEAD }) : undefined;
  lathe(out, 'glass', [x, z], [[1.75, 1.05, 1.05], [2.3, 1.65, 1.65], [2.4, 1.45, 1.45], [2.1, 0.9, 0.9], [2.9, 0.62, 0.62], [3.05, 0.1, 0.1]], n, LEAD, { capTop: false });
  figure(out, [x, 2.95, z], 2, detail, { slot: 'glass', color: LEAD });
  for (const [e, h, d] of [[-1.15, 1.35, 1.1], [1.2, 1.3, 1.1], [-0.65, 1.6, 0.7]]) figure(out, M.P(3.1 + e, 2.2, d), h, detail, { slot: 'glass', color: LEAD });
}
/** An open gate's wing: from a building's corner to a pier with an urn and a lantern on a gilded arm. */
function wingGate(out, a, b, detail) {
  const F = wallFace(a, b),
    L = F.length;
  if (!detail) return;
  pier(out, F, L - 0.45, 0.42, detail > 1 ? 0.7 : 0, 5.1, detail, 0.42);
  crown(out, F, L - 0.45, 5.3, 1.5, 0.5, detail);
  if (detail < 2) return fbox(out, 'glass', F, 0, L - 0.8, 4.1, 4.5, -0.1, 0.1, mix(IRON, GOLD, 0.4), { bottom: true });
  fbox(out, 'glass', F, L - 1, L + 0.1, 4.95, 5.3, -0.55, 0.55, IRON, { bottom: true });
  fbox(out, 'trim', F, L - 1.15, L + 0.25, -0.6, 0.7, -0.7, 0.7, STONE);
  archway(out, F, 1.75, 0.95, 0, 3.35, detail);
  lattice(out, F, 0.05, 0.55, 0.2, 4.2, detail);
  lattice(out, F, 2.95, L - 0.9, 0.7, 4.2, detail);
  stud(out, 'trim', F, 2.95, L - 1.1, -0.6, 0.62, -0.3, 0.3, STONE);
  for (const [p, q] of [[0, 0.55], [2.95, L - 0.9]]) fbox(out, 'glass', F, p, q, 4.2, 4.4, -0.14, 0.14, IRON, { bottom: true });
  pane(out, 'glass', F, [[3, 4.4], [3.3, 4.95], [L - 1.2, 5.05], [L - 1, 4.4]], 0, GOLD);
  // Arm and lantern.
  pane(out, 'glass', F, [[L, 4.4], [L + 0.1, 5], [L + 1, 5.15], [L + 1.45, 4.85], [L + 1.3, 4.7], [L + 0.5, 4.75]], 0, GOLD);
  const [x, , z] = F.P(L + 1.35, 0, 0);
  lathe(out, 'glass', [x, z], [[3.5, 0.08, 0.08], [3.65, 0.2, 0.2], [4.3, 0.28, 0.28], [4.65, 0.05, 0.05], [4.8, 0.05, 0.05]], detail > 2 ? 6 : 4, mix(GOLD, FRAME, 0.35), { capTop: false });
}
/** A crowned lamp post on its tall foot. */
function lamp(out, x, z, y, detail) {
  const c = [x, z];
  if (detail < 2) return lathe(out, 'glass', c, [[y - 0.3, 0.35, 0.35], [y + 7, 0.2, 0.2]], 3, mix(IRON, GOLD, 0.3));
  const n = detail > 2 ? 6 : 4;
  lathe(out, 'glass', c, detail > 2 ? [[y - 0.4, 0.42, 0.42], [y + 0.7, 0.4, 0.4], [y + 1.8, 0.24, 0.24], [y + 1.95, 0.12, 0.12], [y + 5.3, 0.1, 0.1]] : [[y - 0.4, 0.42, 0.42], [y + 1.9, 0.2, 0.2], [y + 5.3, 0.12, 0.12]], n, IRON, { capTop: false });
  if (detail > 2) for (const [v, r] of [[y + 1.75, 0.32], [y + 5.1, 0.24]]) lathe(out, 'glass', c, [[v, 0.1, 0.1], [v + 0.14, r, r], [v + 0.28, 0.1, 0.1]], n, GOLD, { capTop: false });
  lathe(out, 'glass', c, [[y + 5.3, 0.1, 0.1], [y + 6.2, 0.38, 0.38]], n, FRAME, { capTop: false });
  lathe(out, 'glass', c, detail > 2 ? [[y + 6.2, 0.38, 0.38], [y + 6.45, 0.14, 0.14], [y + 6.85, 0.24, 0.24], [y + 7.1, 0, 0]] : [[y + 6.2, 0.38, 0.38], [y + 7.1, 0, 0]], n, GOLD, { capTop: false });
}

const LAMPS = [-34, -15.4, 3.4, 22].flatMap((x) => [[x, 30], [x, -37]]).concat([[34, -23], [34, 21], [-46, -23], [-46, 21]]);
/** The paved square, rising gently to the statue, with the dark lines from its corners. */
function square(out, detail) {
  const T = 0.8;
  const inner = [[-10, 7], [-2, 7], [2, 3], [2, -5], [-2, -9], [-10, -9], [-14, -5], [-14, 3]],
    outerRing = [[-52, 46.8], [40, 45.9], [53.6, 35.8], [53.6, -37.4], [41.6, -50.6], [-52.3, -50.6], [-64, -37.2], [-64.8, 35.8]];
  const lift = (p, y) => [p[0], y, p[1]];
  for (const i of range(8)) {
    const j = (i + 1) % 8;
    const [a, b, c, e] = [lift(outerRing[i], 0), lift(outerRing[j], 0), lift(inner[j], T), lift(inner[i], T)];
    face(out, 'trim', [a, b, c], UP, PAVE);
    face(out, 'trim', [a, c, e], UP, PAVE);
    // The dark lines run along the middle of the corner sectors.
    if (i % 2 && detail) {
      const m = [0, 1, 2].map((k) => (a[k] + b[k]) / 2),
        t = [0, 1, 2].map((k) => (c[k] + e[k]) / 2);
      const l = Math.hypot(t[0] - m[0], t[2] - m[2]),
        n = [(-(t[2] - m[2]) / l) * 0.45, (t[0] - m[0]) / l * 0.45],
        g = detail > 1 ? 0.06 : 0.14;
      face(out, 'trim', [[m[0] - n[0], g, m[2] - n[1]], [m[0] + n[0], g, m[2] + n[1]], [t[0] + n[0], T + g, t[2] + n[1]], [t[0] - n[0], T + g, t[2] - n[1]]], UP, LINE);
    }
  }
  face(out, 'trim', inner.map((p) => lift(p, T)), UP, PAVE);
  // Behind the fountains the paving reaches back under the screens.
  for (const [p, q, r, s] of [[[-52.3, -50.6], [-64, -37.2], [-65.5, -44], [-59.5, -51.5]], [[41.6, -50.6], [53.6, -37.4], [55.5, -43.5], [49.5, -51]]]) face(out, 'trim', [lift(p, 0), lift(q, 0), lift(r, 0), lift(s, 0)], UP, PAVE);
  sweep(out, 'trim', [[-65.5, -44], [-59.5, -51.5]].reverse().reverse(), [[0, -0.8], [0, 0]], PAVE, { closed: false });
  // Street mouths dip to the map's ground.
  for (const [a, b, s] of [[[-64.6, 7], [-64.2, -8], -1], [[53.6, 7], [53.6, -8], 1]]) face(out, 'trim', [lift(a, 0), lift(b, 0), [b[0] + s * 2.5, -0.5, b[1]], [a[0] + s * 2.5, -0.5, a[1]]], UP, PAVE);
  face(out, 'trim', [[-15, 0, -50.6], [4, 0, -50.6], [4, -0.6, -53.4], [-15, -0.6, -53.4]], UP, PAVE);
  if (detail > 1) {
    const ringOut = outwardRing(inner);
    sweep(out, 'trim', ringOut, [[0.1, T + 0.05], [-0.5, T + 0.06]], LINE);
  }
  // Stanislas on his white pedestal.
  const c = [-6, -1],
    k = Math.PI / 8;
  if (detail < 1) {
    block(out, 'trim', -7.3, -2.3, -4.7, 0.3, 0.6, 7, TRIM);
    return lathe(out, 'glass', c, [[7, 0.85, 0.85], [11.4, 0.4, 0.4]], 4, BRONZE);
  }
  lathe(out, 'trim', c, detail > 1 ? [[0.5, 4, 4], [1.05, 4, 4], [1.05, 3.4, 3.4], [1.3, 3.4, 3.4]] : [[0.5, 3.8, 3.8], [1.2, 3.8, 3.8]], 8, STONE, { rotation: k });
  const box = (r, y, Y, o = {}) => block(out, 'trim', c[0] - r, c[1] - r, c[0] + r, c[1] + r, y, Y, FRAME, o);
  box(1.65, 1.2, 1.9);
  box(1.4, 1.9, 2.4);
  box(1.15, 2.4, 6.3, { top: false });
  box(1.45, 6.3, 6.75, { bottom: true });
  if (detail > 1) {
    for (const a of [0, 1, 2, 3]) {
      const t = (a * Math.PI) / 2,
        F = facade([c[0] + 1.15 * Math.sin(t), c[1] + 1.15 * Math.cos(t)], [Math.cos(t), -Math.sin(t)]);
      flat(out, 'trim', F, -0.72, 0.72, 2.9, 5.7, 0.06, STONE);
      const [x, , z] = F.P(1.28, 0, 0.13);
      lathe(out, 'glass', [x, z], [[1.9, 0.34, 0.34], [2.7, 0.24, 0.24], [3.2, 0.05, 0.05]], detail > 2 ? 6 : 4, BRONZE, { capTop: false });
    }
  }
  if (detail < 2) return lathe(out, 'glass', c, [[6.75, 0.8, 0.8], [10.2, 0.75, 0.75], [11.3, 0.25, 0.25]], 5, BRONZE);
  // Facing the arch, his right arm held out, the cloak falling behind.
  const n = detail > 2 ? 10 : 6;
  lathe(out, 'glass', c, [[6.75, 0.78, 0.7], [7.6, 0.72, 0.62], [8.8, 0.76, 0.58], [9.9, 0.82, 0.5], [10.35, 0.62, 0.42], [10.5, 0.24, 0.24], [10.7, 0.3, 0.32], [11.05, 0.36, 0.38], [11.35, 0.22, 0.24], [11.45, 0.02, 0.02]], n, BRONZE, { capTop: false });
  lathe(out, 'glass', [c[0] - 0.35, c[1] + 0.45], [[6.75, 0.75, 0.42], [8.6, 0.6, 0.4], [10.1, 0.35, 0.2]], n > 6 ? 7 : 4, BRONZE);
  beam(out, 'glass', [c[0] + 0.7, 9.95, c[1]], [c[0] + 1.15, 9.3, c[1] - 0.7], 0.34, 0.34, BRONZE);
  beam(out, 'glass', [c[0] + 1.15, 9.3, c[1] - 0.7], [c[0] + 1.2, 9.6, c[1] - 1.45], 0.26, 0.26, BRONZE);
  if (detail > 2) beam(out, 'glass', [c[0] - 0.95, 8.7, c[1] - 0.4], [c[0] - 0.9, 6.8, c[1] - 0.55], 0.12, 0.12, BRONZE);
}

function build(out, detail) {
  square(out, detail);
  townHall(placed(out, { x: -5.9, z: 46.5, turn: 1.1 }), detail);
  museum(placed(out, { x: -63.9, z: -22.5, turn: 90 }), detail);
  jacquet(placed(out, { x: -64.9, z: 21.3, turn: 90 }), detail);
  opera(placed(out, { x: 54, z: -22.9, turn: -90 }), detail);
  hotel(placed(out, { x: 53.1, z: 21, turn: -90 }), detail);
  block2(out, detail, { x0: -52.4, x1: -14.9, z0: -98, z1: -50.7, west: true });
  block2(out, detail, { x0: 4, x1: 41.5, z0: -98, z1: -50.9, west: false });
  screen(out, [-63.9, -37.2], [-52.4, -50.7], detail);
  screen(out, [41.5, -50.9], [54, -37.5], detail);
  // Open gates: at the two streets and the southern corners.
  const toward = (a, b, l = 4.7) => {
    const k = l / Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  };
  for (const [a, b] of [[[-64.1, -7.9], [-64.7, 6.9]], [[53.7, -8.2], [53.3, 6.5]], [[-65, 35.7], [-51.8, 47]], [[53.2, 35.6], [39.8, 45.2]]]) {
    wingGate(out, a, toward(a, b), detail);
    wingGate(out, b, toward(b, a), detail);
  }
  if (detail > 1) for (const [x, z] of LAMPS) lamp(out, x, z, 0.35, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['stone', 'roof', 'trim', 'glass'] });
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
