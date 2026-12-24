/**
 * St Andrew's Church in Kyiv, Rastrelli's baroque church of 1747-1754 on its two-storey podium above
 * Andriivskyi Descent: a turquoise and white cross-shaped body with diagonal column groups at the four
 * corners, each carrying a slender turret, the domed drum with its eight windows and gilded lucarnes in
 * the middle, the round apse, the terrace with urns and iron railings, and the long stairs to the street.
 *
 * Frame (footprint.json): the dome is the origin, +Z is the front (southwest), the apse faces -Z. Y = 0 is
 * the street at the foot of the stairs; the terrace lies 9 m above it. Plan is the mapped one; heights are
 * scaled from the photographs in reference-observations.json by the published 46 m to the top of the cross.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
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
/** A stone vase or ball finial. */
const vase = (out, [x, z], y, h, detail, color, slot = 'trim') =>
  detail < 3
    ? lathe(out, slot, [x, z], [[y, h * 0.12, h * 0.12], [y + h * 0.5, h * 0.2, h * 0.2], [y + h, 0, 0]], 4, color)
    : lathe(out, slot, [x, z], [[y, h * 0.17, h * 0.17], [y + h * 0.18, h * 0.08, h * 0.08], [y + h * 0.5, h * 0.2, h * 0.2], [y + h * 0.66, h * 0.09, h * 0.09], [y + h * 0.82, h * 0.13, h * 0.13], [y + h, 0, 0]], 6, color);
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
/** The four walls of a block round [x, z], each with u = 0 at its middle: south (+Z), east, north, west. */
const sides = (x, z, hx, hz = hx) => [facade([x, z + hz], [1, 0]), facade([x + hx, z], [0, -1]), facade([x, z - hz], [-1, 0]), facade([x - hx, z], [0, 1])];
/** A solid of revolution from [y, radius] pairs. */
const turned = (out, slot, at, layers, n, color, o = {}) =>
  lathe(out, slot, at, layers.map(([y, r]) => [y, r, r]), n, color, { capTop: false, ...o });
/** An Orthodox cross standing on a ball, its arms along x. */
function orthodox(out, slot, [x, z], y, h, detail, color, { slant = false } = {}) {
  const t = Math.max(0.07, h * 0.028);
  if (detail < 2) {
    lathe(out, slot, [x, z], [[y - 0.3, t * 1.4, t * 1.4], [y + h, t, t]], 3, color);
    if (detail) abox(out, slot, [x - h * 0.24, y + h * 0.56, z - t], [x + h * 0.24, y + h * 0.56 + t * 2.4, z + t], color);
    return;
  }
  turned(out, slot, [x, z], [[y - 0.2, t], [y + h * 0.05, h * 0.07], [y + h * 0.12, h * 0.07], [y + h * 0.17, t]], detail === 3 ? 8 : 5, color, { capTop: true });
  abox(out, slot, [x - t, y + h * 0.12, z - t], [x + t, y + h, z + t], color);
  abox(out, slot, [x - h * 0.25, y + h * 0.58, z - t * 0.8], [x + h * 0.25, y + h * 0.58 + t * 2, z + t * 0.8], color);
  if (detail < 3) return;
  abox(out, slot, [x - h * 0.1, y + h * 0.78, z - t * 0.8], [x + h * 0.1, y + h * 0.78 + t * 2, z + t * 0.8], color);
  if (slant) beam(out, slot, [x - h * 0.13, y + h * 0.4, z], [x + h * 0.13, y + h * 0.31, z], t * 2, t * 1.6, color);
}

export const surfaces = {
  plaster: { slot: 'wall', graph: 'stucco', roughness: 0.92 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.62, metallic: 0.1 },
  gold: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.3, metallic: 0.65 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.45 },
};

const TURQ = rgb('86d2cb'),
  WHITE = rgb('f3f2ee'),
  SHADE = rgb('d7dbdc'),
  JOINT = rgb('c9cfd0'),
  PAVE = rgb('a9a59d'),
  STEP = rgb('5f544d');
const DOMEGREEN = rgb('1d6459'),
  GREEN = rgb('3f9675'),
  IRON = rgb('33373a');
const GOLD = rgb('dda62f'),
  GOLD2 = rgb('c8902a');
const GLASS = rgb('46525a'),
  SHUT = rgb('dfe6e6');
/** The terrace over the street, the eaves over the terrace. */
const T = 9,
  EAVE = 14.1;

/** A segmental pediment: white arch, recessed turquoise field, green roof running back to d0. */
function bow(out, F, u, half, y, rise, d0, d1, detail, { band = 0.55, front = true } = {}) {
  const P = F.P,
    n = pick(detail, 2, 3, 6, 12);
  const line = (h, r) => bowed(h, r, n).map(([a, b]) => [u + a, y + b]);
  const top = line(half, rise);
  for (let i = 0; i + 1 < top.length; i++) {
    const [a, b] = [top[i], top[i + 1]];
    face(out, 'roof', [P(a[0], a[1], d0), P(b[0], b[1], d0), P(b[0], b[1], d1), P(a[0], a[1], d1)], UP, GREEN);
  }
  if (!front) return;
  if (detail < 2) return pane(out, 'plaster', F, top, d1, WHITE);
  const inner = line(half - band * 1.6, rise - band);
  pane(out, 'plaster', F, inner, d1 - 0.4, TURQ);
  for (let i = 0; i + 1 < top.length; i++) {
    const [a, b, c, e] = [top[i], top[i + 1], inner[i + 1], inner[i]];
    face(out, 'plaster', [P(...e, d1), P(...c, d1), P(...b, d1), P(...a, d1)], out3(F), WHITE);
    face(out, 'plaster', [P(...e, d1), P(...c, d1), P(...c, d1 - 0.4), P(...e, d1 - 0.4)], DOWN, SHADE);
  }
}

/** A gilded cartouche: a faceted boss under a crown. */
function cartouche(out, F, u, y, r, d, detail) {
  if (detail < 2) return flat(out, 'gold', F, u - r * 0.8, u + r * 0.8, y - r, y + r, d + 0.1, GOLD);
  const P = F.P,
    n = detail > 2 ? 10 : 6;
  const rim = ring(u, y, r, r * 1.1, n);
  for (const i of range(n)) tri(out, 'gold', P(...rim[(i + 1) % n], d + 0.03), P(...rim[i], d + 0.03), P(u, y, d + 0.38), i % 2 ? GOLD : GOLD2);
  if (detail < 3) return;
  pane(out, 'gold', F, [[u - r * 0.62, y + r * 0.9], [u - r * 0.5, y + r * 1.6], [u, y + r * 1.85], [u + r * 0.5, y + r * 1.6], [u + r * 0.62, y + r * 0.9]], d + 0.2, GOLD);
  for (const s of [-1, 1]) pane(out, 'gold', F, [[u + s * r * 1.25 - 0.12, y - r * 0.5], [u + s * r * 1.25 - 0.18, y + r * 0.3], [u + s * r * 1.05, y + r * 0.95], [u + s * r * 1.25 + 0.18, y + r * 0.3], [u + s * r * 1.25 + 0.12, y - r * 0.5]], d + 0.12, GOLD2);
}

/** White pilaster with a gilded capital, standing on the plinth. */
function pier(out, F, u, half, d, detail) {
  if (detail < 2) {
    flat(out, 'plaster', F, u - half, u + half, 0, 10, d, WHITE);
    return flat(out, 'gold', F, u - half, u + half, 10, 11.2, d, GOLD);
  }
  stud(out, 'plaster', F, u - half, u + half, 2.4, 10.05, 0, d, WHITE, { top: false });
  capital(out, F, u, half, d, detail);
  stud(out, 'plaster', F, u - half - 0.12, u + half + 0.12, 0, 2.4, 0, d + 0.14, WHITE);
  stud(out, 'plaster', F, u - half - 0.02, u + half + 0.02, 11.2, 13.05, 0, d + 0.02, WHITE, { top: false });
}
function capital(out, F, u, half, d, detail) {
  const P = F.P,
    e = 0.16;
  quad4(out, 'gold', P(u - half, 10, d + 0.02), P(u + half, 10, d + 0.02), P(u + half + e, 11.2, d + e), P(u - half - e, 11.2, d + e), GOLD);
  for (const s of [-1, 1]) face(out, 'gold', [P(u + s * half, 10, 0), P(u + s * half, 10, d + 0.02), P(u + s * (half + e), 11.2, d + e), P(u + s * (half + e), 11.2, 0)], [F.along[0] * s, 0, F.along[1] * s], GOLD2);
  if (detail > 2) for (const k of [-0.5, 0.5]) pane(out, 'gold', F, [[u + (k - 0.3) * half, 10.1], [u + (k - 0.42) * half, 10.7], [u + k * half, 10.95], [u + (k + 0.42) * half, 10.7], [u + (k + 0.3) * half, 10.1]], d + 0.2, GOLD2);
}

/** Free column of the corner groups with plinth and gilded capital. */
function shaft(out, [x, z], detail) {
  const r = 0.42;
  if (detail < 2) {
    turned(out, 'plaster', [x, z], [[2.4, r * 1.1], [10, r]], 4, WHITE);
    return turned(out, 'gold', [x, z], [[10, r], [11.2, r * 1.4]], 4, GOLD);
  }
  const n = detail > 2 ? 12 : 5;
  turned(out, 'plaster', [x, z], detail > 2 ? [[2.4, r * 1.35], [2.65, r * 1.35], [2.85, r * 1.05], [10, r * 0.9]] : [[2.4, r * 1.15], [10, r * 0.9]], n, WHITE);
  turned(out, 'gold', [x, z], detail > 2 ? [[10, r * 0.95], [10.55, r * 1.12], [10.6, r * 1], [11.2, r * 1.45]] : [[10, r * 0.95], [11.2, r * 1.45]], n, GOLD);
}

/** One bay of the body: arched window under a hood, round window in a gilded frame over it. */
function bay(out, F, u, detail, k = 1) {
  if (detail < 2) {
    flat(out, 'glass', F, u - 0.95 * k, u + 0.95 * k, 0.5, 4.3, 0.12, GLASS);
    pane(out, 'gold', F, ring(u, 8.6, 1.3 * k, 1.5, 6), 0.12, GOLD);
    return pane(out, 'glass', F, ring(u, 8.6, 0.85 * k, 0.9, 6), 0.26, GLASS);
  }
  win(out, F, u, 0.45, 1.75 * k, 3.9, detail, { head: 'round', color: WHITE, glass: GLASS, bar: IRON, frame: 0.3, slot: 'plaster', bars: [3, 5], sill: false });
  // Hood: scrolls and a bowed gable with a gilded boss.
  for (const s of [-1, 1]) {
    stud(out, 'plaster', F, u + s * 1.42 * k - 0.16, u + s * 1.42 * k + 0.16, 3.1, 5.05, 0, 0.26, WHITE, { bottom: detail > 2 });
  }
  const hood = [[u - 1.75 * k, 5], ...bowed(1.75 * k, 0.75, detail > 2 ? 8 : 4).map(([a, y]) => [u + a, 5.25 + y]), [u + 1.75 * k, 5]];
  pane(out, 'plaster', F, hood, 0.4, WHITE);
  reveal(out, 'plaster', F, hood, hood, 0, 0.4, WHITE);
  quad4(out, 'plaster', F.P(u - 1.75 * k, 5, 0), F.P(u + 1.75 * k, 5, 0), F.P(u + 1.75 * k, 5, 0.4), F.P(u - 1.75 * k, 5, 0.4), SHADE);
  cartouche(out, F, u, 5.15, 0.36, 0.4, detail > 2 ? 2 : 1);
  // Round window.
  const n = detail > 2 ? 16 : 8;
  pane(out, 'glass', F, ring(u, 8.6, 0.85 * k, 0.9, n), 0.06, GLASS);
  hoop(out, 'plaster', F, u, 8.6, 0.85 * k, 0.9, 0.16, 0.24, n, WHITE);
  hoop(out, 'gold', F, u, 8.6, 1.01 * k, 1.06, 0.34, 0.2, n, GOLD);
  if (detail < 3) return;
  for (const s of [-1, 1]) pane(out, 'gold', F, [[u + s * 0.5 - 0.3, 9.85], [u + s * 0.5 - 0.2, 10.3], [u + s * 0.35, 10.6], [u + s * 0.5 + 0.25, 10.2], [u + s * 0.5 + 0.3, 9.85]], 0.26, GOLD2);
  pane(out, 'gold', F, [[u - 0.32, 9.9], [u - 0.4, 10.5], [u, 10.95], [u + 0.4, 10.5], [u + 0.32, 9.9]], 0.32, GOLD);
  pane(out, 'gold', F, [[u, 6.75], [u - 0.42, 7.25], [u - 0.3, 7.5], [u + 0.3, 7.5], [u + 0.42, 7.25]], 0.28, GOLD);
  for (const s of [-1, 1]) pane(out, 'gold', F, [[u + s * 1.3 * k, 8.1], [u + s * 1.3 * k - 0.16, 8.6], [u + s * 1.3 * k, 9.1], [u + s * 1.3 * k + 0.16, 8.6]], 0.3, GOLD2);
}

const ENT = [[0, 11.2], [0.16, 11.25], [0.18, 11.75], [0.02, 11.8], [0.02, 12.95, TURQ], [0.18, 13], [0.3, 13.35], [0.72, 13.7], [0.78, 14.02]];
const ENT2 = [[0.02, 11.2], [0.16, 11.75], [0.02, 11.8], [0.02, 12.95, TURQ], [0.75, 13.85], [0.78, 14.02]];
const entablature = (out, path, detail, closed = false) => {
  if (detail < 2) return sweep(out, 'plaster', path, detail ? [[0.05, 11.2], [0.05, 13], [0.75, 14.05]] : [[0, 12.4], [0.7, 14.05]], WHITE, { closed });
  sweep(out, 'plaster', path, detail > 2 ? ENT : ENT2, WHITE, { closed });
  sweep(out, 'roof', path, [[0.78, 14.02], [0.78, 14.12], [-0.3, 14.3]], GREEN, { closed });
};

const NW = 6.9; // half width of nave and transept
/** The end wall of an arm: pilasters, the middle bay, pediment. */
function endWall(out, F, detail, { door = false } = {}) {
  const m = NW;
  flat(out, 'plaster', F, 0, 2 * m, 0, EAVE, 0, TURQ);
  if (!detail) return;
  if (detail > 1) stud(out, 'plaster', F, 0, 2 * m, 0, 0.9, 0, 0.12, WHITE);
  for (const s of [-1, 1]) {
    pier(out, F, m + s * 6.05, 0.65, 0.3, detail);
    pier(out, F, m + s * 3.35, 0.75, 0.36, detail);
    if (detail > 1 && door) pier(out, F, m + s * 4.75, 0.35, 0.18, detail);
  }
  bay(out, F, m, detail);
  cartouche(out, F, m, 15.5, 1.15, 0.72, detail);
}

/** Diagonal corner block with six columns, entablature, pediment and the turret over it; +Z runs outward. */
function corner(out, detail) {
  const side = 2.75,
    [d0, d1, d2] = [6.5, 14.7, 15.6];
  const F = facade([-side, d1], [1, 0]);
  const top = [[-side, d0], [-side, d1 + 0.55], [-1.45, d1 + 0.55], [-1.45, d2 + 1.05], [1.45, d2 + 1.05], [1.45, d1 + 0.57], [side, d1 + 0.57], [side, d0]];
  if (detail < 2) {
    block(out, 'plaster', -side, d0, side, d1 + 0.4, 0, EAVE, TURQ, { topSlot: 'roof', topColor: GREEN });
    if (!detail) {
      block(out, 'plaster', -1.35, d1, 1.35, d2 + 0.9, 0, EAVE + 1, WHITE, { topSlot: 'roof', topColor: GREEN });
      return turret(out, 11.9, detail);
    }
    block(out, 'plaster', -1.4, d1, 1.4, d2, 0, 11.2, TURQ);
    block(out, 'plaster', -1.45, d1, 1.45, d2 + 1.05, 11.2, EAVE, WHITE, { bottom: true, topSlot: 'roof', topColor: GREEN });
    block(out, 'plaster', -side - 0.2, d1 - 1.8, side + 0.2, d2 - 0.1, 0, 2.4, WHITE);
    block(out, 'plaster', -1.5, d2 - 0.1, 1.5, d2 + 1.05, 0, 2.4, WHITE);
    for (const s of [-1, 1]) {
      shaft(out, [s * 0.85, d2 + 0.55], detail);
      shaft(out, [s * 2.3, d1 + 0.75], detail);
    }
    bow(out, facade([-1.45, d2 + 1.05], [1, 0]), 1.45, 1.7, EAVE, 1.05, -4, 0.3, detail);
    return turret(out, 11.9, detail);
  }
  block(out, 'plaster', -side + 0.15, d0, side - 0.15, d1, 0, 11.3, TURQ, { top: false });
  block(out, 'plaster', -1.2, d1, 1.2, d2, 0, 11.3, TURQ, { top: false });
  // Plinth follows the columns.
  sweep(out, 'plaster', top, detail > 2 ? [[0.35, 0], [0.35, 0.5], [0.2, 0.6], [0.2, 2.1], [0.32, 2.15], [0.32, 2.4]] : [[0.32, 0], [0.24, 2.4]], WHITE, { closed: false });
  cap(out, 'plaster', offset(top, detail > 2 ? 0.32 : 0.24, false), 2.4, WHITE);
  for (const s of [-1, 1]) {
    for (const [x, z] of [[0.95, d2 + 0.52], [2.28, d1 + 0.02 + 0.05], [2.45, d1 - 1.6]]) shaft(out, [s * x, z + (x > 2 && x < 2.4 ? 0.4 : 0)], detail);
    if (detail > 1) stud(out, 'plaster', F, side + s * 1.95 - 0.32, side + s * 1.95 + 0.32, 2.4, 11.2, 0, 0.16, WHITE, { top: false });
  }
  cap(out, 'plaster', offset(top, 0.1, false), 11.25, SHADE, { down: true });
  entablature(out, top, detail);
  cap(out, 'roof', offset(top, -0.2, false), 14.28, GREEN);
  const G = facade([0, d2 + 1.05], [1, 0]);
  bow(out, G, 0, 1.95, EAVE + 0.1, 1.15, -3.4, 0.6, detail, { band: 0.3 });
  for (const s of [-1, 1]) {
    const S = s > 0 ? facade([side, 0], [0, -1]) : facade([-side, 0], [0, 1]);
    bow(out, S, -s * 13.4, 1.5, EAVE + 0.1, 0.95, -1.4, 0.6, detail, { band: 0.28 });
  }
  turret(out, 11.9, detail);
}

const BULB = [[0, 1.05], [0.35, 1.0], [0.75, 1.55], [1.2, 1.86], [1.7, 1.82], [2.2, 1.45], [2.7, 0.98], [3.3, 0.62], [4, 0.42], [4.6, 0.36]];
/** The turret at distance `z` along the diagonal: pedestal, four columns, flared roof, beaded bulb. */
function turret(out, z, detail) {
  const at = [0, z],
    o = { rotation: Math.PI / 4 },
    q = Math.SQRT2;
  if (!detail) {
    turned(out, 'plaster', at, [[EAVE, 1.7 * q], [24.4, 1.45 * q]], 4, WHITE, o);
    turned(out, 'roof', at, [[24.4, 1.9 * q], [27.2, 0.9], [28.6, 1.9], [32.3, 0.2]], 4, DOMEGREEN, o);
    return orthodox(out, 'gold', at, 32.3, 3.4, 0, GOLD);
  }
  turned(out, 'plaster', at, detail > 1 ? [[14, 1.95 * q], [14.9, 1.95 * q], [15.1, 1.8 * q], [16.6, 1.58 * q], [17.3, 1.5 * q], [17.35, 1.68 * q], [17.75, 1.68 * q]] : [[14, 1.95 * q], [17.7, 1.55 * q]], 4, WHITE, { ...o, capTop: true });
  turned(out, 'plaster', at, [[17.7, 1.05 * q], [22.8, 1.05 * q]], 4, detail > 1 ? WHITE : SHADE, o);
  for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
    const p = [a * 1.22, z + b * 1.22];
    if (detail < 2) {
      turned(out, 'plaster', p, [[17.7, 0.34], [22.4, 0.32]], 3, WHITE);
      continue;
    }
    const n = detail > 2 ? 10 : 4;
    turned(out, 'plaster', p, detail > 2 ? [[17.75, 0.42], [17.95, 0.42], [18.1, 0.32], [21.75, 0.27]] : [[17.75, 0.36], [21.75, 0.28]], n, WHITE);
    turned(out, 'gold', p, [[21.75, 0.3], [22.55, 0.46]], n, GOLD);
  }
  turned(out, 'plaster', at, detail > 1 ? [[22.55, 1.62 * q], [23.5, 1.62 * q], [23.6, 1.75 * q], [24.2, 2.05 * q], [24.45, 2.05 * q]] : [[22.4, 1.6 * q], [24.45, 2 * q]], 4, WHITE, { ...o, capBottom: true });
  turned(out, 'roof', at, detail > 1 ? [[24.45, 2.1 * q], [24.75, 1.55 * q], [25.4, 1.12 * q], [26.4, 0.86 * q], [27, 0.98 * q]] : [[24.45, 2.05 * q], [25.4, 1.1 * q], [27, 0.9 * q]], 4, DOMEGREEN, { ...o, capTop: true });
  const layers = (detail > 2 ? BULB : detail > 1 ? [0, 2, 3, 5, 6, 7, 9].map((i) => BULB[i]) : [0, 3, 6, 9].map((i) => BULB[i])).map(([y, r]) => [27 + y, r]);
  bulb(out, at, layers, 28.05, 1.9, pick(detail, 4, 6, 10, 20), detail);
  turned(out, 'gold', at, [[31.55, 0.5], [32.05, 0.42], [32.1, 0.2], [32.4, 0.46], [32.8, 0.46], [33.15, 0.14]], pick(detail, 4, 4, 6, 10), GOLD, { capTop: true, capBottom: true });
  orthodox(out, 'gold', at, 33.1, 2.8, detail, GOLD2);
  if (detail < 2) return;
  for (const F of sides(0, z, 1.05)) {
    flat(out, 'plaster', F, -0.42, 0.42, 18.3, 21.6, 0.05, SHADE);
    if (detail > 2) {
      for (const s of [-1, 1]) stud(out, 'plaster', F, s * 0.4 - 0.09, s * 0.4 + 0.09, 18.3, 21.4, 0, 0.12, WHITE);
      cartouche(out, F, 0, 22.1, 0.26, 0.05, 2);
      flat(out, 'plaster', { P: (u, y, d) => F.P(u, y, d + 0.57) }, -0.75, 0.75, 22.75, 23.4, 0.05, TURQ);
      pane(out, 'plaster', { P: (u, y, d) => F.P(u, y, d + 0.7) }, [[-1, 16.6], [-0.5, 16.15], [0, 16], [0.5, 16.15], [1, 16.6], [0.5, 16.45], [0, 16.35], [-0.5, 16.45]].slice(0, 5), 0.02, SHADE);
    }
  }
}

/** A green bulb with a gilded band of gadroons at its widest and gilded ribs. */
function bulb(out, at, layers, y, r, n, detail) {
  turned(out, 'roof', at, layers, n, DOMEGREEN, { capTop: true });
  const k = r / 1.9;
  if (detail > 1) turned(out, 'gold', at, [[y - 0.55 * k, r * 0.8], [y - 0.4 * k, r * 0.93], [y, r * 1.06], [y + 0.2 * k, r * 1.04], [y + 0.24 * k, r * 0.97]], detail > 2 ? n : 8, GOLD);
  else turned(out, 'gold', at, [[y - 0.4 * k, r * 0.9], [y + 0.3 * k, r * 1.04]], 6, GOLD);
  if (detail > 1) ribs(out, at, layers.filter(([h]) => h > y), detail > 2 ? 8 : 6, 0.1 * k + 0.03, 0.09, GOLD);
}
/** Gilded strips up a round roof. */
function ribs(out, [x, z], layers, k, w, d, color, turn = 0) {
  for (const j of range(k)) {
    const a = turn + (j / k) * 2 * Math.PI,
      [c, s] = [Math.cos(a), Math.sin(a)];
    const p = ([y, r], e) => [x + (r + d) * c - e * s, y + 0.04, z + (r + d) * s + e * c];
    for (let i = 0; i + 1 < layers.length; i++) {
      const [A, B] = [layers[i], layers[i + 1]];
      face(out, 'gold', [p(A, -w), p(A, w), p(B, w), p(B, -w)], [c, 0.4, s], color);
    }
  }
}

const DOME = [[24.75, 6.75], [25.5, 6.62], [26.6, 6.2], [27.8, 5.4], [28.9, 4.4], [29.8, 3.4], [30.6, 2.6], [31.3, 2.1]];
const TOP = [[0, 1.75], [0.5, 1.6], [1, 1.9], [1.6, 2.5], [2.3, 2.88], [3, 2.86], [3.8, 2.35], [4.6, 1.6], [5.4, 1.02], [6.4, 0.68], [7.6, 0.5]];
/** The drum with its eight windows, the dome with lucarnes, the great bulb. */
function drum(out, detail) {
  const at = [0, 0],
    n = pick(detail, 8, 16, 32, 48),
    turn = 0;
  turned(out, 'plaster', at, detail > 1 ? [[14, 7.3], [16.4, 7.3], [16.6, 7.05], [17, 7.05], [17.1, 6.4]] : [[14, 7.2], [17.1, 6.5]], n, WHITE);
  turned(out, 'plaster', at, [[17.1, 6.4], [22.6, 6.4]], n, TURQ);
  turned(out, 'plaster', at, detail > 1 ? [[22.4, 6.4], [22.5, 6.6], [23, 6.62], [23.05, 6.45], [23.9, 6.45, TURQ], [24, 6.7], [24.6, 7.1], [24.75, 7.1]] : [[22.4, 6.4], [24.75, 7.05]], n, WHITE);
  const dome = detail > 2 ? DOME : (detail > 1 ? [0, 2, 3, 5, 7] : [0, 3, 7]).map((i) => DOME[i]);
  turned(out, 'roof', at, [[24.75, 7.1], ...dome], n, DOMEGREEN);
  if (detail > 1) turned(out, 'plaster', at, [[23.05, 6.46], [23.05, 6.5], [23.95, 6.5], [23.95, 6.46]], n, TURQ);
  const layers = (detail > 2 ? TOP : detail > 1 ? [0, 2, 3, 4, 6, 7, 8, 10].map((i) => TOP[i]) : [0, 2, 4, 6, 8, 10].filter((_, i) => detail || i % 2 === 0 || i > 3).map((i) => TOP[i])).map(([y, r]) => [31.2 + y, r]);
  bulb(out, at, [[31.15, 2.15], ...layers], 33.3, 2.95, pick(detail, 5, 8, 14, 28), Math.max(detail, 1));
  turned(out, 'gold', at, [[38.6, 0.75], [39.3, 0.6], [39.4, 0.3], [39.9, 0.68], [40.5, 0.7], [41, 0.2]], pick(detail, 4, 5, 8, 14), GOLD, { capTop: true, capBottom: true });
  orthodox(out, 'gold', at, 41, 4.4, detail, GOLD2);
  if (!detail) return;
  for (const j of range(8)) {
    const a = 45 * j,
      F = tangent(at, 6.4, a);
    if (detail < 2) {
      flat(out, 'glass', F, -0.95, 0.95, 18, 21.3, 0.2, GLASS);
      const L = tangent(at, 6.35, a);
      pane(out, 'gold', L, ring(0, 26.5, 1.25, 1.35, 6), 0.1, GOLD);
      continue;
    }
    const W = { ...F, P: (u, y, d) => F.P(u, y, d + 0.12) };
    stud(out, 'plaster', F, -1.5, 1.5, 17.1, 17.75, -0.3, 0.3, WHITE);
    win(out, W, 0, 17.8, 1.7, 3.7, detail, { head: 'round', color: WHITE, glass: GLASS, bar: IRON, frame: 0.3, slot: 'plaster', bars: [3, 5], sill: false });
    cartouche(out, W, 0, 22.05, 0.38, 0.2, detail);
    cartouche(out, F, 0, 24.2, 0.42, 0.45, 2);
    // Lucarne: round window in a white and gilded frame, roofed back into the dome.
    const L = tangent(at, 6.35, a),
      m = detail > 2 ? 14 : 8;
    const hood = arch(0, 1.45, 24.75, 26.5, 1.45, detail > 2 ? 5 : 2);
    pane(out, 'plaster', L, hood, 0.1, WHITE);
    reveal(out, 'roof', L, hood, hood, -3.2, 0.1, DOMEGREEN);
    pane(out, 'glass', L, ring(0, 26.35, 0.85, 0.95, m), 0.16, GLASS);
    hoop(out, 'gold', L, 0, 26.35, 0.85, 0.95, 0.36, 0.34, m, GOLD);
    if (detail > 2) {
      pane(out, 'gold', L, [[-0.45, 27.55], [-0.55, 28.1], [0, 28.7], [0.55, 28.1], [0.45, 27.55]], 0.36, GOLD);
      for (const s of [-1, 1]) pane(out, 'gold', L, [[s * 1.15 - 0.2, 25], [s * 1.3 - 0.2, 25.7], [s * 1.2, 26.2], [s * 1.3 + 0.2, 25.7], [s * 1.15 + 0.2, 25]], 0.3, GOLD2);
    }
    // Between the windows: paired pilasters, a gilded garland on the dome.
    for (const s of [-1, 1]) {
      const Q = tangent(at, 6.4, a + 22.5 + s * 4.6);
      stud(out, 'plaster', Q, -0.3, 0.3, 17.1, 21.5, -0.2, 0.26, WHITE, { top: false });
      const [g, G] = [0.32, 0.44];
      face(out, 'gold', [Q.P(-g, 21.5, 0.28), Q.P(g, 21.5, 0.28), Q.P(G, 22.4, 0.42), Q.P(-G, 22.4, 0.42)], out3(Q), GOLD);
      if (detail > 2) for (const e of [-1, 1]) face(out, 'gold', [Q.P(e * g, 21.5, 0), Q.P(e * g, 21.5, 0.28), Q.P(e * G, 22.4, 0.42), Q.P(e * G, 22.4, 0)], [Q.along[0] * e, 0, Q.along[1] * e], GOLD2);
    }
  }
  if (detail > 1) ribs(out, at, detail > 2 ? DOME.slice(1, 7) : [1, 3, 6].map((i) => DOME[i]), 8, 0.24, 0.12, GOLD, Math.PI / 8);
}

/** The round east end with paired pilasters and a pediment bent round it. */
function apse(out, detail) {
  const n = pick(detail, 4, 6, 16, 24),
    [R, D, z0] = [5.3, 4.1, -12.9];
  const at = (i, e = 0) => {
    const a = Math.PI + (Math.PI * i) / n;
    return [(R + e) * Math.cos(a), z0 + (D + e) * Math.sin(a)];
  };
  // Path from +x round the east to -x so the outside is on the left of `sweep`.
  const path = range(n + 1).map((i) => at(n - i));
  wallRun(out, 'plaster', path, 0, detail > 1 ? 11.2 : 12.4, TURQ);
  if (detail > 1) sweep(out, 'plaster', path, [[0.16, 0], [0.16, 0.9], [0, 1]], WHITE, { closed: false });
  entablature(out, path, detail);
  if (!detail) {
    cap(out, 'roof', offset(path, 0.7, false), 14.05, GREEN);
    return;
  }
  const e = detail > 1 ? 0.6 : 0.7,
    y = EAVE + 0.05,
    rise = 2.7,
    H = (x) => y + rise * Math.sqrt(Math.max(0, 1 - (x / (R + e)) ** 2)) ** 1;
  const rim = path.map((_, i) => at(n - i, e));
  for (const i of range(n)) {
    const [a, b] = [rim[i], rim[i + 1]];
    face(out, 'plaster', [[a[0], y, a[1]], [b[0], y, b[1]], [b[0], H(b[0]), b[1]], [a[0], H(a[0]), a[1]]].filter((p, k, l) => l.findIndex((o) => Math.hypot(...p.map((v, q) => v - o[q])) < 1e-6) === k), [a[0] + b[0], 0, a[1] + b[1] - 2 * z0], WHITE);
    if (detail > 1 && Math.min(H(a[0]), H(b[0])) > y + 0.9) {
      const c = at(n - i, e + 0.06),
        d = at(n - i - 1, e + 0.06);
      face(out, 'plaster', [[c[0], y + 0.12, c[1]], [d[0], y + 0.12, d[1]], [d[0], H(b[0]) - 0.6, d[1]], [c[0], H(a[0]) - 0.6, c[1]]], [a[0] + b[0], 0, a[1] + b[1] - 2 * z0], TURQ);
    }
    face(out, 'roof', [[a[0], H(a[0]), a[1]], [b[0], H(b[0]), b[1]], [b[0], H(b[0]), -5], [a[0], H(a[0]), -5]], UP, GREEN);
  }
  const wall = (deg) => {
    const a = (deg * Math.PI) / 180,
      p = [R * Math.sin(a), z0 - D * Math.cos(a)],
      t = [-R * Math.cos(a), -D * Math.sin(a)],
      l = Math.hypot(...t);
    return facade(p, [t[0] / l, t[1] / l]);
  };
  for (const s of [-1, 1]) for (const g of [12, 21.5, 54, 63]) pier(out, wall(s * g), 0, 0.42, 0.24, detail);
  for (const g of [-38, 0, 38]) bay(out, wall(g), 0, detail, 0.62);
  const C = wall(0);
  cartouche(out, C, 0, 15.2, 1.15, 0.72, detail);
}

function church(out, detail) {
  const [zF, zB, xT] = [16.9, -12.9, 11.3];
  endWall(out, facade([-NW, zF], [1, 0]), detail, { door: true });
  both(out, (o) => {
    endWall(o, facade([xT, NW], [0, -1]), detail);
    // Nave side between front and corner block, its return at the east, transept returns.
    const N = facade([NW, zF], [0, -1]);
    flat(o, 'plaster', N, 0, zF - NW, 0, EAVE, 0, TURQ);
    if (detail) {
      pier(o, N, 0.8, 0.55, 0.3, detail);
      pier(o, N, 2, 0.4, 0.3, detail);
      if (detail > 1) stud(o, 'plaster', N, 0, 7, 0, 0.9, 0, 0.12, WHITE);
      bay(o, N, 4.25, detail, 0.85);
    }
    flat(o, 'plaster', facade([NW, -NW], [0, -1]), 0, -NW - zB, 0, EAVE, 0, TURQ);
    if (detail) pier(o, facade([NW, -NW], [0, -1]), 5.4, 0.5, 0.3, detail);
    quad4(o, 'plaster', [NW, 0, zB], [0, 0, zB], [0, EAVE, zB], [NW, EAVE, zB], TURQ);
    if (detail) pier(o, facade([NW, zB], [-1, 0]), 0.8, 0.6, 0.3, detail);
    flat(o, 'plaster', facade([NW, NW], [1, 0]), 0, xT - NW, 0, EAVE, 0, TURQ);
    flat(o, 'plaster', facade([xT, -NW], [-1, 0]), 0, xT - NW, 0, EAVE, 0, TURQ);
  });
  const [a, b, c] = [NW, xT, detail ? NW : NW];
  const cross = [[-a, zB], [-a, -c], [-b, -c], [-b, c], [-a, c], [-a, zF], [a, zF], [a, c], [b, c], [b, -c], [a, -c], [a, zB]];
  entablature(out, cross, detail, true);
  cap(out, 'roof', offset(cross, detail > 1 ? -0.3 : 0.7), detail > 1 ? 14.28 : 14.05, GREEN);
  const y = detail > 1 ? 14.12 : 14.05;
  bow(out, facade([0, zF], [1, 0]), 0, 5, y, 2.6, -10.6, 0.7, detail);
  for (const s of [-1, 1]) bow(out, s > 0 ? facade([xT, 0], [0, -1]) : facade([-xT, 0], [0, 1]), 0, 5, y, 2.6, -5.4, 0.7, detail);
  apse(out, detail);
  for (const turn of [45, 135, 225, 315]) corner(placed(out, { turn }), detail);
  drum(out, detail);
}

const TERR = [[-19.4, 23.9], [16, 24.9], [18.1, -12.1], [0.2, -23.6], [-18.3, -14.2]];
/** Iron railing between posts: rails and bars seen from both sides. */
function iron(out, F, a, b, y, d, detail) {
  if (b - a < 0.3) return;
  const two = (p, q, lo, hi) => {
    flat(out, 'roof', F, p, q, lo, hi, d, IRON);
    quad4(out, 'roof', F.P(q, lo, d - 0.05), F.P(p, lo, d - 0.05), F.P(p, hi, d - 0.05), F.P(q, hi, d - 0.05), IRON);
  };
  if (detail < 2) return two(a, b, y + 0.75, y + 1.05);
  two(a, b, y + 1.02, y + 1.14);
  two(a, b, y + 0.12, y + 0.22);
  const n = Math.max(1, Math.round((b - a) / (detail > 2 ? 0.45 : 1.4)));
  const w = detail > 2 ? 0.035 : 0.06;
  for (const i of range(n)) two(a + ((b - a) * (i + 0.5)) / n - w, a + ((b - a) * (i + 0.5)) / n + w, y + 0.22, y + 1.02);
}
/** A white pier with a turquoise panel and a dark urn. */
function post(out, [x, z], y, detail, { w = 0.62, h = 1.35, turn = 0 } = {}) {
  const o = placed(out, { x, z, turn });
  if (detail < 2) return block(o, 'plaster', -w, -w, w, w, y - 0.2, y + h, WHITE);
  block(o, 'plaster', -w, -w, w, w, y - 0.3, y + h, WHITE, { top: false });
  sweep(o, 'plaster', rect(-w, -w, w, w), [[0, y + h - 0.12], [0.16, y + h], [0.16, y + h + 0.14], [-w * 0.6, y + h + 0.3]], WHITE);
  cap(o, 'plaster', rect(-w * 0.41, -w * 0.41, w * 0.41, w * 0.41), y + h + 0.3, WHITE);
  if (detail > 2) for (const F of sides(0, 0, w)) flat(o, 'plaster', F, -w * 0.62, w * 0.62, y + 0.25, y + h - 0.35, 0.05, TURQ);
  vase(o, [0, 0], y + h + 0.28, 0.72, detail, IRON, 'roof');
}

/** The podium: two storeys toward the street, a grass hill behind, the terrace on top. */
function podium(out, detail) {
  const base = -6.5;
  const n = TERR.length;
  wallRun(out, 'plaster', [...TERR, TERR[0]], base, detail ? T - 0.7 : T, TURQ);
  if (detail) {
    sweep(out, 'plaster', TERR, detail > 1 ? [[0, T - 1.1], [0.1, T - 1.05], [0.14, T - 0.4], [0.5, T - 0.12]] : [[0, T - 0.9], [0.45, T - 0.1]], WHITE);
    sweep(out, 'roof', TERR, detail > 1 ? [[0.5, T - 0.12], [0.55, T - 0.08], [0.55, T + 0.03]] : [[0.45, T - 0.1], [0.45, T]], IRON);
    cap(out, 'plaster', offset(TERR, detail > 1 ? 0.55 : 0.45), detail > 1 ? T + 0.03 : T, PAVE);
  } else cap(out, 'plaster', TERR, T, PAVE);
  if (!detail) return;
  const W = TERR.map((p, i) => wallFace(p, TERR[(i + 1) % n]));
  const [front, right, , , left] = W;
  // Quoins and bays of the street front.
  const quoin = (F, u, w) => {
    stud(out, 'plaster', F, u - w, u + w, -3, T - 1.1, 0, 0.18, WHITE);
    if (detail > 2) for (const k of range(20)) flat(out, 'plaster', F, u - w, u + w, -2.6 + k * 0.52, -2.53 + k * 0.52, 0.23, JOINT);
  };
  const wins = (F, list, rows) => {
    for (const u of list)
      for (const [y, h] of rows) {
        if (detail < 2) {
          flat(out, 'plaster', F, u - 0.75, u + 0.75, y - 0.2, y + h + 0.3, 0.12, WHITE);
          continue;
        }
        flat(out, 'plaster', F, u - 0.55, u + 0.55, y, y + h, 0.04, SHUT);
        reveal(out, 'plaster', F, [[u - 0.8, y - 0.22], [u - 0.8, y + h + 0.24], [u + 0.8, y + h + 0.24], [u + 0.8, y - 0.22]], [[u - 0.55, y], [u - 0.55, y + h], [u + 0.55, y + h], [u + 0.55, y]], 0.14, 0.14, WHITE);
        stud(out, 'plaster', F, u - 0.9, u + 0.9, y - 0.36, y - 0.14, 0, 0.24, WHITE, { bottom: true });
        if (detail > 2) {
          pane(out, 'plaster', F, [[u - 0.7, y + h + 0.22], [u - 0.55, y + h + 0.5], [u, y + h + 0.72], [u + 0.55, y + h + 0.5], [u + 0.7, y + h + 0.22]], 0.18, WHITE);
          flat(out, 'plaster', F, u - 0.03, u + 0.03, y, y + h, 0.09, JOINT);
          flat(out, 'plaster', F, u - 0.55, u + 0.55, y + h * 0.62, y + h * 0.62 + 0.06, 0.09, JOINT);
        }
      }
  };
  const L = front.length;
  for (const u of [1.1, L * 0.36, L * 0.64, L - 1.1]) quoin(front, u, u < 2 || u > L - 2 ? 1.1 : 0.7);
  const rows = [[0.7, 2.1], [4.8, 2.2]];
  wins(front, [4, 6.7, 9.4, 15, 17.7, 20.4, 26, 28.7, 31.4], rows);
  quoin(right, 1.1, 1.1);
  wins(right, [3.9, 7], [[4.8, 2.2]]);
  quoin(left, left.length - 1.1, 1.1);
  wins(left, [left.length - 4.4, left.length - 7.4, left.length - 10.4], [[4.8, 2.2]]);
  // Railings with posts; a gap where the stairs arrive.
  const y = T + 0.03;
  for (const [i, F] of W.entries()) {
    const k = Math.round(F.length / 5.6),
      gap = i === 1 ? [10, 16.6] : null;
    const stops = [...range(k + 1).map((j) => (F.length * j) / k).filter((u) => !gap || u < gap[0] - 1.5 || u > gap[1] + 1.5), ...(gap ?? [])].sort((p, q) => p - q);
    const turn = (Math.atan2(F.normal[0], F.normal[1]) * 180) / Math.PI;
    for (const [j, u] of stops.entries()) {
      const [px, , pz] = F.P(u, 0, -0.35);
      if (j < stops.length - 1 || u < F.length - 0.1) post(out, [px, pz], y, detail, { turn });
      if (j + 1 < stops.length && !(gap && u === gap[0])) iron(out, F, u + 0.6, stops[j + 1] - 0.6, y, -0.3, detail);
    }
  }
}

/** The stairs to the street: two flights and landings between sloped side walls. */
function steps(out, detail) {
  const n = [0.919, 0.394],
    F = facade([16.35, 11.6], [n[1], -n[0]]),
    P = F.P,
    w = 3;
  const run = [[-0.6, T + 0.03], [0.5, T + 0.03], [10.5, 4.3], [13, 4.3], [20, 1.05], [24, 1.05]];
  const at = (d) => {
    const i = Math.max(1, run.findIndex(([q]) => q >= d));
    const [[a, ya], [b, yb]] = [run[i - 1], run[i]];
    return ya + ((yb - ya) * (d - a)) / (b - a);
  };
  for (let i = 0; i + 1 < run.length; i++) {
    const [[a, ya], [b, yb]] = [run[i], run[i + 1]];
    const k = ya === yb ? 1 : pick(detail, 1, 1, 10, Math.round((ya - yb) / 0.16));
    if (k === 1) {
      face(out, 'plaster', [P(-w, ya, a), P(w, ya, a), P(w, yb, b), P(-w, yb, b)], UP, STEP);
      continue;
    }
    for (const j of range(k)) {
      const [d, e] = [a + ((b - a) * j) / k, a + ((b - a) * (j + 1)) / k],
        [h, g] = [ya + ((yb - ya) * j) / k, ya + ((yb - ya) * (j + 1)) / k];
      face(out, 'plaster', [P(-w, g, d), P(w, g, d), P(w, g, e), P(-w, g, e)], UP, STEP);
      flat(out, 'plaster', F, -w, w, g, h, d, SHADE.map((v, q) => (v + STEP[q] * 2) / 3));
    }
  }
  // Foot: broad steps on to the pavement.
  const m = pick(detail, 1, 1, 3, 5);
  for (const j of range(m)) stud(out, 'plaster', F, -4.6 - j * 0.35, 4.6 + j * 0.35, -1.2, 1.05 - ((j + (m > 1 ? 0 : 0.5)) * 0.85) / m, 20.5, 24 + ((j + 1) * 2.4) / m, STEP);
  // Side walls, green on top.
  for (const s of [-1, 1]) {
    const [a, b] = s > 0 ? [w, w + 1] : [-w - 1, -w];
    const line = [[-0.4, T + 0.35], ...run.slice(1).map(([d, y]) => [d, y + 0.35])];
    for (let i = 0; i + 1 < line.length; i++) {
      const [[d, y], [e, h]] = [line[i], line[i + 1]];
      face(out, 'roof', [P(a, y, d), P(b, y, d), P(b, h, e), P(a, h, e)], UP, GREEN);
      for (const q of [a, b]) {
        const outer = q === (s > 0 ? b : a),
          k = q === b ? 1 : -1;
        face(out, 'plaster', outer ? [P(q, -3, d), P(q, -3, e), P(q, h, e), P(q, y, d)] : [P(q, y - 0.7, d), P(q, h - 0.7, e), P(q, h, e), P(q, y, d)], [F.along[0] * k, 0, F.along[1] * k], outer ? TURQ : WHITE);
      }
    }
    flat(out, 'plaster', F, a, b, -3, line.at(-1)[1], line.at(-1)[0], WHITE);
    if (!detail) continue;
    const u = (a + b) / 2;
    const turn = (Math.atan2(n[0], n[1]) * 180) / Math.PI;
    for (const d of [0.6, 5.2, 11, 12.9, 17, 20.4, 23.8]) {
      const [x, , z] = P(u, 0, d);
      post(out, [x, z], at(d) + 0.35, detail, { turn, w: 0.56, h: 1.05 });
    }
    if (detail < 2) continue;
    // Handrail along the wall.
    const S = { P: (q, y, k) => P(u + k, y, q) };
    for (const [d, e] of [[1.2, 4.6], [5.8, 10.4], [13.5, 16.4], [17.6, 19.8]]) {
      const [y, h] = [at(d) + 0.35, at(e) + 0.35];
      for (const [lo, hi] of [[0.1, 0.2], [0.92, 1.04]])
        for (const k of [0.03, -0.03]) face(out, 'roof', [S.P(d, y + lo, k), S.P(e, h + lo, k), S.P(e, h + hi, k), S.P(d, y + hi, k)], [F.along[0] * k, 0, F.along[1] * k], IRON);
      const c = Math.round((e - d) / (detail > 2 ? 0.45 : 1.3));
      for (const j of range(c)) {
        const q = d + ((e - d) * (j + 0.5)) / c,
          v = at(q) + 0.35;
        for (const k of [0.03, -0.03]) face(out, 'roof', [S.P(q - 0.035, v + 0.15, k), S.P(q + 0.035, v + 0.15, k), S.P(q + 0.035, v + 0.95, k), S.P(q - 0.035, v + 0.95, k)], [F.along[0] * k, 0, F.along[1] * k], IRON);
      }
    }
  }
  // The low house under the stairs, against the podium.
  block(out, 'plaster', 16.2, 16.6, 22.4, 24.3, -2, 3.5, TURQ);
  hipRoof(out, 'roof', 16.2, 16.6, 22.4, 24.3, 3.5, 5.2, GREEN, { over: 0.35, thick: detail > 1 ? 0.2 : 0 });
  if (detail < 2) return;
  sweep(out, 'plaster', rect(16.2, 16.6, 22.4, 24.3), [[0.06, 3], [0.2, 3.3]], WHITE);
  for (const [G, us] of [[facade([16.2, 24.3], [1, 0]), [1.7, 4.4]], [facade([22.4, 24.3], [0, -1]), [1.8, 4.2]]]) {
    for (const u of us) win(out, G, u, 0.9, 0.95, 1.6, detail, { color: WHITE, glass: GLASS, slot: 'plaster', frame: 0.2, bars: [1, 1] });
    stud(out, 'plaster', G, -0.02, 0.5, -2, 3.1, 0, 0.1, WHITE);
  }
}

function build(out, detail) {
  podium(out, detail);
  steps(out, detail);
  church(placed(out, { y: T }), detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['roof', 'plaster', 'glass', 'gold'] });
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
