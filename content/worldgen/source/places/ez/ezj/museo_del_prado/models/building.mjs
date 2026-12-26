/**
 * Museo del Prado: Juan de Villanueva's long granite and brick front of 1785 on the Paseo del Prado, with the
 * giant Tuscan portico in the middle, the Ionic gallery over arches and statues on either side, the two square end
 * pavilions (Goya's door with its stairs to the north, the Corinthian loggia of Murillo's door to the south), the
 * apse and picture rooms behind, Rafael Moneo's box garden over the new halls and his brick cube round the
 * cloister of the Jerónimos.
 *
 * Frame (footprint.json): +Z looks south down the length of the museum, the main front faces -X (the Paseo).
 * Y = 0 is the ground at the main portico; it lies 2 m higher at the north door and drops a little to the south.
 * Plan from the mapped parts and the PNOA orthophoto, heights from the PNOA LiDAR building model, storeys and
 * orders read from photographs (reference-observations.json). One recipe draws all levels (0 skyline to 3 closeup).
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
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
/** A round column with base and leafy capital under a square abacus. */
function column(out, [x, z], r, y, Y, detail, { sides, cap: c = r * 2.2, base = r * 0.9, color, tip = color, slot = 'trim', capTop = false } = {}) {
  const n = sides ?? pick(detail, 4, 5, 8, 14);
  if (detail < 2) return lathe(out, slot, [x, z], [[y, r, r], [Y, r, r]], n, color, { capTop });
  if (detail < 3) {
    lathe(out, slot, [x, z], [[y, r * 1.1, r * 1.1], [Y - c, r * 0.88, r * 0.88]], n, color, { capTop: false });
    return lathe(out, slot, [x, z], [[Y - c, r * 0.9, r * 0.9], [Y, r * 1.4, r * 1.4]], n, tip, { capTop });
  }
  lathe(out, slot, [x, z], [[y, r * 1.38, r * 1.38], [y + base * 0.45, r * 1.38, r * 1.38], [y + base * 0.6, r * 1.15, r * 1.15], [y + base * 0.85, r * 1.2, r * 1.2], [y + base, r, r], [y + (Y - y) * 0.4, r, r], [Y - c, r * 0.86, r * 0.86]], n, color, { capTop: false });
  lathe(out, slot, [x, z], [[Y - c, r * 0.98, r * 0.98], [Y - c * 0.92, r * 0.9, r * 0.9], [Y - c * 0.55, r * 1.15, r * 1.15], [Y - c * 0.5, r * 0.98, r * 0.98], [Y - c * 0.14, r * 1.36, r * 1.36]], n, tip, { capTop: false });
  const h = r * 1.3;
  block(out, slot, x - h, z - h, x + h, z + h, Y - c * 0.14, Y, tip, { bottom: true, top: capTop });
}
/** A standing figure, h meters tall. */
function figure(out, [x, y, z], h, detail, { slot = 'trim', color } = {}) {
  const r = h * 0.15;
  if (detail < 3) lathe(out, slot, [x, z], [[y, r * 1.1, r * 1.1], [y + h, r * 0.5, r * 0.5]], 3, color);
  else lathe(out, slot, [x, z], [[y, r * 1.15, r * 1.15], [y + h * 0.76, r, r], [y + h * 0.84, r * 0.45, r * 0.45], [y + h * 0.92, r * 0.55, r * 0.55], [y + h, r * 0.15, r * 0.15]], 5, color);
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
/** The four walls of a block round [x, z], each with u = 0 at its middle: south (+Z), east, north, west. */
const sides = (x, z, hx, hz = hx) => [facade([x, z + hz], [1, 0]), facade([x + hx, z], [0, -1]), facade([x, z - hz], [-1, 0]), facade([x - hx, z], [0, 1])];
/** A string course: a molding with its underside up close, a strip of its color from the street. */
const course = (out, F, a, b, y, Y, d, detail, color, slot = 'trim') =>
  detail > 2 ? stud(out, slot, F, a, b, y, Y, 0, d, color, { bottom: true }) : detail > 1 ? flat(out, slot, F, a, b, y, Y, 0.14, color) : null;
// ----------------------------------------------------------------------------------- materials and colors

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.93 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_granite', roughness: 0.92 },
  zinc: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.6 },
  sky: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
  joinery: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.85 },
  paving: { slot: 'foundation', graph: 'stone_granite', roughness: 0.96 },
  green: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.98 },
};
const GRANITE = rgb('cbc5b8'),
  PALE = rgb('d8d2c6'),
  SHADE = rgb('aaa497'),
  WARM = rgb('d6c8b2'),
  BRICK = rgb('b27a62'),
  RED = rgb('a8583f'),
  FIN = rgb('b0634a'),
  WHITE = rgb('e6e3dc');
const ZINC = rgb('8e9aa4'),
  DEEP = rgb('77838d'),
  LIGHTS = rgb('a9bfb6'),
  GLASS = rgb('46525a'),
  DARK = rgb('34363a'),
  SHUTTER = rgb('b4b2a7'),
  IRON = rgb('3f4143'),
  BRONZE = rgb('4f4a42'),
  FRAME = rgb('565c5c');
const SETT = rgb('b5b0a6'),
  HEDGE = rgb('5e7443'),
  YEW = rgb('4b5f3c');

// --------------------------------------------------------------------------------------------- levels and walls

const [FOOT, FLOOR, HEAD, CORNICE, ATTIC] = [-3.5, 8.4, 18.1, 20.6, 22.7];
const NORTH = [[-30.2, -90.2], [-30.2, -45.2], [14.5, -45.2], [14.5, -90.2], [1.2, -90.2], [1.2, -86], [-17.1, -86], [-17.1, -90.2]],
  PLAIN = rect(-30.2, -90.2, 14.5, -45.2),
  SOUTH = rect(-30.2, 67.2, 15, 111.9),
  COURT = rect(-16.6, 84, 3, 96.4);
const EAST_N = [[-2, -45.2], [-2, 2], [20.3, 2], [20.3, -6], [31, -6], [31, -47.3], [14, -47.3], [14, -45.2]],
  EAST_S = [[-2, 20.6], [-2, 68], [15, 68.4], [31.2, 68.4], [31.2, 28.3], [20.3, 28.3], [20.3, 20.6]];
const HALF = (n) => range(n + 1).map((k) => [18 + 9.6 * Math.sin((Math.PI * k) / n), 11.2 + 9.6 * Math.cos((Math.PI * k) / n)]);

// ------------------------------------------------------------------------------------------- windows and panels

/** A brick field let into the granite. */
function field(out, F, a, b, y, Y, detail, color = BRICK) {
  flat(out, 'brick', F, a, b, y, Y, detail > 1 ? 0.06 : 0.12, color);
}

/** The tall window of the main floor: a granite frame up to a hood on brackets, shutters, an iron balcony. */
function mainWindow(out, F, u, detail, { y = FLOOR + 0.65, h = 5.6, w = 2 } = {}) {
  const half = w / 2;
  if (detail < 2) return flat(out, 'glass', F, u - half, u + half, y, y + h, 0.24, SHUTTER);
  flat(out, 'trim', F, u - half - 0.8, u + half + 0.8, FLOOR + 0.1, y + h + 1.1, 0.12, PALE);
  win(out, F, u, y, w, h, detail, { color: GRANITE, glass: SHUTTER, bar: SHADE, bars: [1, 2], frame: 0.3, depth: 0.26, d: 0.1, sill: false, hood: 'slab', shadow: SHADE });
  if (detail < 3) return flat(out, 'joinery', F, u - half - 0.4, u + half + 0.4, y - 0.1, y + 1, 0.42, IRON);
  for (const k of [-1, 1]) stud(out, 'trim', F, u + k * (half + 0.55) - 0.16, u + k * (half + 0.55) + 0.16, y + h - 0.6, y + h + 0.45, 0.12, 0.42, GRANITE, { bottom: true, top: false });
  balcony(out, F, u, half + 0.55, y - 0.15, 0.1, 0.62);
}

/** An iron railing on a ledge. */
function balcony(out, F, u, half, y, d0, d1, h = 1.05) {
  stud(out, 'trim', F, u - half - 0.1, u + half + 0.1, y - 0.2, y, d0, d1 + 0.1, GRANITE, { bottom: true });
  const n = Math.round(half / 0.18);
  for (const Y of [y + 0.08, y + h - 0.06]) stud(out, 'joinery', F, u - half, u + half, Y, Y + 0.06, d1 - 0.06, d1, IRON);
  for (const k of range(n + 1)) {
    const v = u - half + (2 * half * k) / n;
    flat(out, 'joinery', F, v - 0.028, v + 0.028, y, y + h, d1 + 0.01, IRON);
  }
}

/** A front of an end pavilion: brick fields between granite piers, windows on their axes, the brick attic. */
function pavilionWall(out, F, axes, detail, { low = 2.4, pier = 1.9, blind = [], base = true, L = F.length } = {}) {
  const [a, b] = [pier, L - pier];
  if (detail < 1) {
    field(out, F, a, b, FLOOR + 0.6, 17.9, detail);
    if (base) field(out, F, a, b, low + 0.6, 7.2, detail);
    return;
  }
  if (base) field(out, F, a, b, low + 0.9, 7.1, detail);
  const cuts = [a, ...axes.flatMap((u) => [u - 1.75, u + 1.75]), b];
  for (const k of range(axes.length + 1)) if (cuts[2 * k + 1] - cuts[2 * k] > 0.5) field(out, F, cuts[2 * k], cuts[2 * k + 1], FLOOR + 0.5, 15.7, detail);
  field(out, F, a, b, 16.5, 17.95, detail);
  for (const u of axes) {
    if (!blind.includes(u)) mainWindow(out, F, u, detail);
    if (base) win(out, F, u, low + 1.6, 1.7, 2.5, detail, { color: PALE, glass: DARK, bar: IRON, bars: [3, 1], frame: 0.35, depth: 0.24, d: 0.05 });
    if (detail > 1) flat(out, 'trim', F, u - 1.4, u + 1.4, 16.75, 17.7, 0.14, detail > 2 ? WARM : PALE);
  }
  if (detail < 2) return;
  course(out, F, 0, L, 7.75, 8.45, 0.22, detail, PALE);
  course(out, F, 0, L, 15.85, 16.35, 0.14, detail, PALE);
  if (detail > 2) stud(out, 'trim', F, 0, L, FOOT, low + 0.5, 0, 0.18, GRANITE);
}

/** The attic storey over the cornice: small shuttered windows between brick. */
function atticWall(out, F, axes, detail, { y = CORNICE + 0.15, Y = ATTIC - 0.35, w = 1.7, pier = 1.6 } = {}) {
  if (detail < 1) return field(out, F, pier, F.length - pier, y, Y, detail);
  const cuts = [pier, ...axes.flatMap((u) => [u - w / 2 - 0.45, u + w / 2 + 0.45]), F.length - pier];
  for (const k of range(axes.length + 1)) if (cuts[2 * k + 1] - cuts[2 * k] > 0.4) field(out, F, cuts[2 * k], cuts[2 * k + 1], y + 0.1, Y - 0.05, detail);
  for (const u of axes) {
    flat(out, 'glass', F, u - w / 2, u + w / 2, y + 0.2, Y - 0.1, detail > 1 ? 0.07 : 0.24, SHUTTER);
    if (detail > 2) for (const k of [1, 2, 3]) flat(out, 'glass', F, u - w / 2 + (w * k) / 4 - 0.04, u - w / 2 + (w * k) / 4 + 0.04, y + 0.2, Y - 0.1, 0.1, SHADE);
  }
}

/** The bracketed main cornice along a run of walls. */
function cornice(out, path, y, detail, { closed = true, out: reach = 1.4, h = 2.4 } = {}) {
  const prof = detail > 2
    ? [[0, y], [0.2, y + 0.08], [0.2, y + 0.75], [0.34, y + 0.85], [0.34, y + h * 0.62], [reach - 0.15, y + h * 0.66], [reach - 0.15, y + h * 0.8], [reach, y + h * 0.9], [reach, y + h], [-0.6, y + h + 0.1]]
    : detail > 0
      ? [[0, y + 0.3], [0.3, y + 0.3], [0.3, y + h * 0.62], [reach, y + h * 0.7], [reach, y + h], [-0.6, y + h + 0.1]].slice(detail > 1 ? 0 : 2)
      : [[0, y + h * 0.4], [reach, y + h], [-0.6, y + h]];
  sweep(out, 'trim', path, prof, PALE, { closed });
  if (detail < 2) return;
  const n = closed ? path.length : path.length - 1;
  for (const i of range(n)) {
    const F = wallFace(path[i], path[(i + 1) % path.length]);
    if (F.length < 1.2) continue;
    const m = Math.max(1, Math.round(F.length / 1.2));
    for (const k of range(m)) {
      const u = ((k + 0.5) * F.length) / m;
      if (detail > 2) stud(out, 'trim', F, u - 0.27, u + 0.27, y + 0.7, y + h * 0.64, 0.34, reach - 0.35, GRANITE, { bottom: true, top: false });
      else if (k % 2) flat(out, 'trim', F, u - 0.4, u + 0.4, y + 0.7, y + h * 0.62, 0.42, SHADE);
    }
  }
}

// ------------------------------------------------------------------------------------------------------ roofs

/** A hipped roof cut off by a glazed lantern along its ridge. */
function lit(out, x0, z0, x1, z1, y, Y, detail, { set = 3.9, rise = 0.9, glass = true } = {}) {
  const lo = rect(x0, z0, x1, z1),
    hi = rect(x0 + set, z0 + set, x1 - set, z1 - set);
  range(4).forEach((i) => {
    const j = (i + 1) % 4;
    face(out, 'zinc', [[lo[i][0], y, lo[i][1]], [lo[j][0], y, lo[j][1]], [hi[j][0], Y, hi[j][1]], [hi[i][0], Y, hi[i][1]]], [...((a, b) => [b[1] - a[1], 1, a[0] - b[0]])(lo[i], lo[j])].map((v, k) => (k === 1 ? 0.5 : -v)), i % 2 ? DEEP : ZINC);
  });
  if (!detail) return quad4(out, 'sky', [x0 + set, Y, z0 + set], [x0 + set, Y, z1 - set], [x1 - set, Y, z1 - set], [x1 - set, Y, z0 + set], LIGHTS);
  if (!glass) return hipRoof(out, glass ? 'sky' : 'zinc', x0 + set, z0 + set, x1 - set, z1 - set, Y, Y + rise, glass ? LIGHTS : ZINC, { over: 0, thick: 0 });
  sweep(out, 'zinc', hi, [[0, Y], [0, Y + 0.35]], DEEP);
  hipRoof(out, 'sky', x0 + set, z0 + set, x1 - set, z1 - set, Y + 0.35, Y + 0.35 + rise, LIGHTS, { over: 0, thick: 0 });
  if (detail < 3) return;
  const long = x1 - x0 > z1 - z0,
    [a, b] = long ? [x0 + set, x1 - set] : [z0 + set, z1 - set],
    n = Math.round((b - a) / 1.3),
    half = (long ? z1 - z0 : x1 - x0) / 2 - set,
    mid = long ? (z0 + z1) / 2 : (x0 + x1) / 2;
  for (const k of range(n - 1)) {
    const t = a + ((k + 1) * (b - a)) / n;
    const d = Math.min(t - a, b - t, half);
    for (const s of [-1, 1]) {
      const p = (e, h, w) => (long ? [t + w, h, mid + s * e] : [mid + s * e, h, t + w]);
      const top = Y + 0.35 + (rise * d) / half + 0.05;
      face(out, 'sky', [p(half, Y + 0.4, -0.05), p(half, Y + 0.4, 0.05), p(half - d, top, 0.05), p(half - d, top, -0.05)], long ? [0, 1, s] : [s, 1, 0], ZINC);
    }
  }
}

/** Flat roof lights in rows. */
function lights(out, list, y, detail) {
  if (detail) for (const [x0, z0, x1, z1] of list) block(out, 'zinc', x0, z0, x1, z1, y - 0.05, y + 0.35, DEEP, { topSlot: 'sky', topColor: LIGHTS });
}

// -------------------------------------------------------------------------------------------- the north pavilion

function northPavilion(out, detail) {
  if (detail) {
    const N = [...NORTH.slice(0, 6), [-1.2, -86], [-1.2, -80.8], [-12.2, -80.8], [-12.2, -86], ...NORTH.slice(6)];
    extrude(out, 'stone', N, FOOT, CORNICE, GRANITE);
    block(out, 'stone', -12.2, -86, -1.2, -80.8, FOOT, FLOOR, GRANITE, { topSlot: 'paving', topColor: SETT });
    block(out, 'stone', -12.2, -86, -1.2, -80.8, 16.5, CORNICE, GRANITE, { bottom: true });
  } else extrude(out, 'stone', PLAIN, FOOT, CORNICE, GRANITE);
  const ringN = detail ? NORTH : PLAIN;
  cornice(out, ringN, HEAD, detail);
  const wingW = wallFace([-17.1, -90.2], [-30.2, -90.2]),
    wingE = wallFace([14.5, -90.2], [1.2, -90.2]),
    west = wallFace([-30.2, -90.2], [-30.2, -45.2]),
    east = wallFace([14.5, -45.2], [14.5, -90.2]),
    back = wallFace([1.2, -86], [-17.1, -86]),
    side = wallFace([-30.2, -45.2], [-18.8, -45.2]);
  const five = [4.5, 13.5, 22.5, 31.5, 40.5];
  pavilionWall(out, wingW, [6.55], detail);
  pavilionWall(out, wingE, [6.65], detail);
  pavilionWall(out, west, five, detail, { low: 1.4 });
  pavilionWall(out, east, five.slice(1), detail, { low: 1.8 });
  pavilionWall(out, side, [], detail, { low: 1, pier: 1.6 });
  // Goya's door: two Ionic columns between piers, a deep porch, arched windows at the sides.
  if (detail) {
    for (const x of [-8.6, -4.8]) column(out, [x, -85.5], 0.52, FLOOR, 16.5, detail, { color: GRANITE, tip: WARM, sides: pick(detail, 4, 5, 8, 14), cap: 0.75 });
    if (detail > 2) for (const x of [-8.6, -4.8]) block(out, 'trim', x - 0.78, -86.05, x + 0.78, -84.95, 15.95, 16.3, WARM, { bottom: true });
    const B = wallFace([-1.2, -80.8], [-12.2, -80.8]);
    pane(out, 'joinery', B, arch(5.5, 1.35, FLOOR + 0.05, 12.4, 1.35, detail > 2 ? 8 : 3), 0.12, BRONZE);
    if (detail > 1) for (const u of [1.7, 9.3]) pane(out, 'glass', B, arch(u, 0.75, 10, 12, 0.75, 5), 0.1, SHADE);
    for (const u of [2.65, back.length - 2.6]) {
      win(out, back, u, FLOOR + 0.8, 1.7, 4.6, detail, { head: 'round', color: PALE, glass: GLASS, bar: FRAME, frame: 0.3, bars: [1, 3] });
      win(out, back, u, 14.9, 1.7, 1.4, detail, { color: PALE, glass: GLASS, bar: FRAME, frame: 0.25, bars: [1, 1], sill: false });
    }
    if (detail > 1) stud(out, 'trim', back, 5.9, 15.9, 16.5, 16.75, 0, 0.16, PALE, { bottom: true });
    if (detail > 2) lettering(out, back, 10.9, 17.35, 0.55, 7, 0.24);
  } else flat(out, 'glass', wallFace([1.2, -90.2], [-17.1, -90.2]), 4.9, 15.9, FLOOR, 16.3, 0.12, DARK);
  porchStairs(out, detail);
  // The attic, the hipped wings with their glazed ridges, the shallow dome of the rotunda.
  const up = offset(ringN, -0.5);
  extrude(out, 'stone', up, CORNICE - 0.1, ATTIC, GRANITE, { topSlot: 'zinc', topColor: ZINC });
  if (detail) sweep(out, 'trim', up, detail > 1 ? [[0, ATTIC - 0.4], [0.35, ATTIC - 0.2], [0.35, ATTIC + 0.05], [-0.2, ATTIC + 0.12]] : [[0.3, ATTIC - 0.3], [0.3, ATTIC + 0.05], [-0.2, ATTIC + 0.12]], PALE);
  const shift = (F, list) => list.map((u) => u - 0.5);
  const atW = wallFace([-29.7, -89.7], [-29.7, -45.7]),
    atE = wallFace([14, -45.7], [14, -89.7]);
  atticWall(out, atW, shift(atW, five), detail);
  atticWall(out, atE, shift(atE, five), detail);
  atticWall(out, wallFace([-17.6, -89.7], [-29.7, -89.7]), [6.05], detail);
  atticWall(out, wallFace([14, -89.7], [1.7, -89.7]), [6.15], detail);
  if (detail) atticWall(out, wallFace([1.7, -85.5], [-17.6, -85.5]), [2.6, 16.7], detail);
  lit(out, -29.9, -89.9, -16.9, -45.4, ATTIC + 0.05, 24.6, detail);
  lit(out, 1, -89.9, 14.2, -45.4, ATTIC + 0.05, 24.6, detail);
  const n = pick(detail, 5, 8, 16, 28);
  if (!detail) lathe(out, 'zinc', [-7.9, -68], [[ATTIC - 0.1, 8.8, 9.8], [25.6, 0, 0]], n, ZINC, { capTop: false });
  else {
  lathe(out, 'zinc', [-7.9, -68], [[ATTIC - 0.1, 8.8, 9.8], [23.6, 5, 5], [24.3, 2.7, 2.7]], n, ZINC, { capTop: false });
  lathe(out, 'sky', [-7.9, -68], [[24.3, 2.7, 2.7], [26, 0, 0]], n, LIGHTS, { capTop: false });
  }
  if (detail) lit(out, -15, -57.8, -1, -45.8, ATTIC + 0.05, 24.1, detail, { set: 3.6, rise: 0.6 });
  if (detail > 1) for (const k of range(8)) {
    const a = (k * Math.PI) / 4 + 0.39;
    lathe(out, 'sky', [-7.9 + 7.4 * Math.sin(a), -68 + 8 * Math.cos(a)], [[22.9, 0.65, 0.65], [23.5, 0.55, 0.55], [23.9, 0, 0]], 6, LIGHTS, { capTop: false });
  }
}

/** The museum's name in bronze letters, each a few straight strokes in a unit box. */
const LETTERS = {
  M: [[0, 0, 0, 1], [0, 1, 0.5, 0.25], [0.5, 0.25, 1, 1], [1, 1, 1, 0]],
  U: [[0, 1, 0, 0.2], [0, 0.2, 0.5, 0], [0.5, 0, 1, 0.2], [1, 0.2, 1, 1]],
  S: [[0, 0.1, 0.8, 0], [0.8, 0, 0.9, 0.42], [0.9, 0.42, 0.1, 0.6], [0.1, 0.6, 0.2, 1], [0.2, 1, 0.95, 0.9]],
  E: [[0, 0, 0, 1], [0, 1, 0.8, 1], [0, 0.52, 0.65, 0.52], [0, 0, 0.8, 0]],
  O: [[0, 0.5, 0.5, 1], [0.5, 1, 1, 0.5], [1, 0.5, 0.5, 0], [0.5, 0, 0, 0.5]],
  D: [[0, 0, 0, 1], [0, 1, 0.6, 1], [0.6, 1, 1, 0.5], [1, 0.5, 0.6, 0], [0.6, 0, 0, 0]],
  L: [[0, 1, 0, 0], [0, 0, 0.75, 0]],
  P: [[0, 0, 0, 1], [0, 1, 0.75, 0.95], [0.75, 0.95, 0.75, 0.5], [0.75, 0.5, 0, 0.45]],
  R: [[0, 0, 0, 1], [0, 1, 0.75, 0.95], [0.75, 0.95, 0.75, 0.5], [0.75, 0.5, 0, 0.45], [0.35, 0.45, 0.9, 0]],
  A: [[0, 0, 0.5, 1], [0.5, 1, 1, 0], [0.2, 0.36, 0.8, 0.36]],
};
function lettering(out, F, u, y, h, half, d) {
  const text = 'MUSEO DEL PRADO',
    pitch = half / text.length,
    w = pitch * 0.72,
    t = h * 0.075;
  [...text].forEach((c, k) => {
    const x = u - half / 2 + (k + 0.14) * pitch;
    for (const [a, b, p, q] of LETTERS[c] ?? []) {
      const [x0, y0, x1, y1] = [x + a * w, y + b * h, x + p * w, y + q * h];
      const L = Math.hypot(x1 - x0, y1 - y0),
        [e, f] = [(-(y1 - y0) / L) * t, ((x1 - x0) / L) * t];
      face(out, 'joinery', [F.P(x0 - e, y0 - f, d), F.P(x1 - e, y1 - f, d), F.P(x1 + e, y1 + f, d), F.P(x0 + e, y0 + f, d)], out3(F), DARK);
    }
  });
}

/** The terrace before Goya's door over three ticket doors, and its two flights of stairs. */
function porchStairs(out, detail) {
  const G = 1.2;
  const F = wallFace([1.3, -95.5], [-17.2, -95.5]);
  if (detail < 2) block(out, 'stone', -17.2, -95.5, 1.3, -85.6, FOOT, FLOOR - 0.02, GRANITE, { topSlot: 'paving', topColor: SETT });
  else {
    // The stairs close its sides.
    flat(out, 'stone', F, 0, F.length, FOOT, FLOOR - 0.02, 0, GRANITE);
    cap(out, 'paving', rect(-17.2, -95.5, 1.3, -85.6), FLOOR - 0.02, SETT);
  }
  if (detail) for (const u of [4.7, 9.25, 13.8]) {
    flat(out, 'joinery', F, u - 1.35, u + 1.35, FOOT + 4.5, 5.9, 0.12, DARK);
    if (detail > 1) flat(out, 'glass', F, u - 1.15, u + 1.15, 2.1, 5.2, 0.16, GLASS);
    if (detail > 1) stud(out, 'joinery', F, u - 1.7, u + 1.7, 6.3, 7.1, 0, 0.12, DARK);
  }
  if (detail > 1) stud(out, 'trim', F, -0.2, F.length + 0.2, FLOOR - 0.45, FLOOR + 0.05, 0, 0.3, PALE, { bottom: true });
  if (!detail) {
    for (const [x0, x1] of [[-27, -17.2], [1.3, 11.2]]) block(out, 'brick', x0, -95.5, x1, -90, FOOT, 6, RED, { topSlot: 'paving', topColor: SETT });
    return;
  }
  for (const s of [-1, 1]) {
    // x runs outward from the terrace; the flight falls to a landing at the corner, then turns to the street.
    const X = (t) => (s < 0 ? -17.2 - t : 1.3 + t);
    const wall = (t0, t1, z0, z1) => [Math.min(X(t0), X(t1)), z0, Math.max(X(t0), X(t1)), z1];
    const reach = s < 0 ? 9.8 : 9.9;
    if (detail < 2) {
      face(out, 'paving', [[X(0), FLOOR, -95.5], [X(0), FLOOR, -90.2], [X(6), 5, -90.2], [X(6), 5, -95.5]], UP, SETT);
      face(out, 'brick', [[X(0), FOOT, -95.5], [X(6), FOOT, -95.5], [X(6), 5, -95.5], [X(0), FLOOR, -95.5]], [0, 0, -1], RED);
      const [a, b, c, e] = wall(6, reach, -96.3, -90.2);
      block(out, 'stone', a, b, c, e, FOOT, 5, GRANITE, { topSlot: 'paving', topColor: SETT });
      face(out, 'paving', [[a, 5, -96.3], [c, 5, -96.3], [c, G, -99.3], [a, G, -99.3]], [0, 1, -1], SETT);
      continue;
    }
    const n = detail > 2 ? 17 : 6,
      rise = (FLOOR - 5) / n,
      run = 6 / n;
    for (const k of range(n)) {
      const [a, b, c, e] = wall(k * run, (k + 1) * run, -95.2, -90.2);
      const y = FLOOR - (k + 1) * rise;
      face(out, 'paving', [[a, y, b], [a, y, e], [c, y, e], [c, y, b]], UP, SETT);
      const x = X(k * run);
      face(out, 'paving', [[x, y, b], [x, y, e], [x, y + rise, e], [x, y + rise, b]], [s, 0, 0], SHADE);
    }
    face(out, 'brick', [[X(0), FOOT, -95.5], [X(6), FOOT, -95.5], [X(6), 5.2, -95.5], [X(0), FLOOR + 0.3, -95.5]], [0, 0, -1], RED);
    face(out, 'trim', [[X(0), FLOOR + 0.3, -95.5], [X(6), 5.2, -95.5], [X(6), 5.2, -95.1], [X(0), FLOOR + 0.3, -95.1]], [0, 1, 0], PALE);
    face(out, 'trim', [[X(0), FOOT, -95.1], [X(6), FOOT, -95.1], [X(6), 5.2, -95.1], [X(0), FLOOR + 0.3, -95.1]], [0, 0, 1], PALE);
    const E = wallFace([Math.max(X(0), X(6)), -95.5], [Math.min(X(0), X(6)), -95.5]);
    if (detail > 2) pane(out, 'joinery', E, ring(s < 0 ? 2.6 : 3.4, 3.7, 0.6, 0.6, 14), 0.06, DARK);
    const [a, , c] = wall(6, reach, 0, 0);
    block(out, 'stone', a, -96.3, c, -90.2, FOOT, 5, GRANITE, { topSlot: 'paving', topColor: SETT });
    stairs(out, 'paving', wallFace([c, -96.3], [a, -96.3]), 0.5, c - a - 0.5, G, 5, 0, 3, detail > 2 ? 14 : 5, SETT);
    for (const [p, q] of [[a, a + 0.5], [c - 0.5, c]]) {
      const S = [[-96.3, 5.6], [-99.5, 2.6], [-99.5, FOOT], [-96.3, FOOT]];
      for (const [x, d] of [[p, -1], [q, 1]]) face(out, 'stone', S.map(([z, y]) => [x, y, z]), [d, 0, 0], GRANITE);
      face(out, 'trim', [[p, 5.6, -96.3], [q, 5.6, -96.3], [q, 2.6, -99.5], [p, 2.6, -99.5]], [0, 1, -0.5], PALE);
      face(out, 'stone', [[p, FOOT, -99.5], [q, FOOT, -99.5], [q, 2.6, -99.5], [p, 2.6, -99.5]], [0, 0, -1], GRANITE);
    }
  }
  if (detail > 1) {
    const path = [[1.3, -90.4], [1.3, -95.5], [-17.2, -95.5], [-17.2, -90.4]];
    for (const [p, q] of [[path[1], path[2]]]) {
      const R = wallFace(p, q);
      const y = FLOOR;
      flat(out, 'joinery', R, 0, R.length, y + 0.95, y + 1.05, -0.2, IRON);
      flat(out, 'joinery', wallFace(q, p), 0, R.length, y + 0.95, y + 1.05, 0.21, IRON);
      if (detail > 2) for (const k of range(62)) flat(out, 'joinery', R, 0.15 + k * 0.295, 0.21 + k * 0.295, y, y + 0.98, -0.2, IRON);
    }
  }
}

// -------------------------------------------------------------------------------------------- the south pavilion

function southPavilion(out, detail) {
  const hole = detail ? [COURT] : [];
  if (detail) {
    const S = [[-30.2, 67.2], [-30.2, 111.9], [-17.6, 111.9], [-17.6, 110.1], [3.2, 110.1], [3.2, 111.9], [15, 111.9], [15, 67.2]];
    extrude(out, 'stone', S, FOOT, CORNICE, GRANITE, { holes: hole });
    block(out, 'stone', -15.4, 110.1, 0.9, 111.9, FOOT, FLOOR + 0.3, GRANITE, { topSlot: 'paving', topColor: PALE });
    block(out, 'stone', -15.4, 110.1, 0.9, 111.9, 16.4, CORNICE, GRANITE, { bottom: true });
    cap(out, 'paving', COURT, 3, SETT);
  } else extrude(out, 'stone', SOUTH, FOOT, CORNICE, GRANITE);
  cornice(out, SOUTH, HEAD, detail);
  const west = wallFace([-30.2, 67.2], [-30.2, 111.9]),
    east = wallFace([15, 111.9], [15, 67.2]),
    sw = wallFace([-30.2, 111.9], [-17.6, 111.9]),
    se = wallFace([3.2, 111.9], [15, 111.9]),
    mid = wallFace([-15.4, 111.9], [0.9, 111.9]),
    back = wallFace([-15.4, 110.1], [0.9, 110.1]),
    side = wallFace([-18.8, 67.2], [-30.2, 67.2]);
  const five = [4.4, 13.4, 22.4, 31.4, 40.4];
  pavilionWall(out, west, five, detail, { low: -0.4 });
  pavilionWall(out, east, five, detail, { low: 0 });
  pavilionWall(out, sw, [6.3], detail, { low: -0.6 });
  pavilionWall(out, se, [5.9], detail, { low: -0.6 });
  pavilionWall(out, side, [], detail, { low: 0, pier: 1.6 });
  // Murillo's door: six Corinthian columns before a recessed gallery, a balcony on great consoles.
  if (detail) {
    for (const k of range(6)) corinthian(out, [-14.25 + k * 2.8, 111.15], detail);
    for (const u of [2.55, 5.35, 10.95, 13.75]) win(out, back, u, FLOOR + 0.9, 1.3, 3.4, detail, { color: PALE, glass: GLASS, bar: FRAME, bars: [1, 2], frame: 0.24 });
    win(out, back, 8.15, FLOOR + 0.35, 1.5, 5.6, detail, { head: 'round', color: PALE, glass: GLASS, bar: FRAME, bars: [1, 3], frame: 0.26, sill: false });
    if (detail > 1) {
      for (const u of [2.55, 5.35, 10.95, 13.75]) flat(out, 'brick', back, u - 0.7, u + 0.7, 14.1, 15.4, 0.06, BRICK);
      stud(out, 'trim', mid, 5.7, 10.6, FLOOR - 0.1, FLOOR + 0.35, 0, 1.25, PALE, { bottom: true });
      flat(out, 'joinery', mid, 7.1, 9.2, -1.5, 3.2, 0.1, DARK);
      flat(out, 'glass', mid, 7.2, 9.1, 5.4, 6.6, 0.1, DARK);
      for (const u of [2.7, 13.6]) win(out, mid, u, 1.2, 1.4, 2.4, detail, { color: PALE, glass: DARK, bar: IRON, bars: [3, 1], frame: 0.3 });
      for (const u of [6.4, 9.9]) stud(out, 'trim', mid, u - 0.32, u + 0.32, 5, FLOOR - 0.1, 0, 0.55, WARM, { bottom: true });
      course(out, mid, 0, mid.length, 7.75, 8.45, 0.22, detail, PALE);
      if (detail > 2) {
        balcony(out, mid, 8.15, 2.35, FLOOR + 0.36, 1.05, 1.2);
        lettering(out, mid, 8.15, 17.15, 0.5, 7, 0.22);
        stud(out, 'trim', mid, 6.6, 9.7, 3.4, 4, 0, 0.35, PALE, { bottom: true });
        for (const u of [6.4, 9.9]) hoop(out, 'trim', mid, u, 7, 0.34, 0.34, 0.12, 0.62, 10, PALE, 0.55);
      }
    } else flat(out, 'joinery', mid, 7.1, 9.2, -1.5, 3.2, 0.12, DARK);
    for (const [a, b] of [[-17.6, -15.4], [0.9, 3.2]]) {
      const N = wallFace([a, 110.1], [b, 110.1]);
      field(out, N, 0.2, b - a - 0.2, 1, 17.8, detail);
      if (detail > 1) for (const y of [2.6, 9.4, 12.4, 15.2]) win(out, N, (b - a) / 2, y, 0.8, 1.6, detail, { color: PALE, glass: DARK, bars: [0, 0], frame: 0.16, sill: false });
    }
  } else flat(out, 'glass', wallFace([-30.2, 111.9], [15, 111.9]), 14.8, 31.1, FLOOR + 0.4, 16.4, 0.12, DARK);
  const up = offset(SOUTH, -0.5);
  extrude(out, 'stone', up, CORNICE - 0.1, ATTIC, GRANITE, { topSlot: 'zinc', topColor: ZINC, holes: hole });
  if (detail) sweep(out, 'trim', up, detail > 1 ? [[0, ATTIC - 0.4], [0.35, ATTIC - 0.2], [0.35, ATTIC + 0.05], [-0.2, ATTIC + 0.12]] : [[0.3, ATTIC - 0.3], [0.3, ATTIC + 0.05], [-0.2, ATTIC + 0.12]], PALE);
  atticWall(out, wallFace(up[0], up[1]), five.map((u) => u - 0.5), detail);
  atticWall(out, wallFace(up[2], up[3]), five.map((u) => u - 0.5), detail);
  atticWall(out, wallFace(up[1], up[2]), [5.8, 11.9, 16.2, 22.1, 28, 32.3, 38.6], detail);
  if (detail > 1) for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 0]]) {
    const F = wallFace(COURT[j], COURT[i]);
    const n = Math.round(F.length / 4);
    for (const k of range(n)) for (const y of [5, 10.6, 17.6]) flat(out, 'glass', F, ((k + 0.5) * F.length) / n - 0.7, ((k + 0.5) * F.length) / n + 0.7, y, y + 2.4, 0.08, GLASS);
  }
  lit(out, -29.9, 67.5, -16.9, 111.6, ATTIC + 0.05, 24.6, detail);
  lit(out, 1.7, 67.5, 14.7, 111.6, ATTIC + 0.05, 24.6, detail);
  lit(out, -20, 69, 4.8, 83.4, ATTIC + 0.05, 25.2, detail, { set: 5.3, rise: 0.8 });
  lit(out, -20, 97, 4.8, 111.4, ATTIC + 0.05, 25.2, detail, { set: 5.3, rise: 0.8 });
}

function corinthian(out, at, detail) {
  column(out, at, 0.5, FLOOR + 0.3, 16.4, detail, { color: PALE, tip: WARM, sides: pick(detail, 4, 5, 8, 16), cap: 1.25 });
  if (detail < 3) return;
  for (const [r, y0, y1] of [[0.52, 15.15, 15.65], [0.6, 15.55, 16.05]])
    for (const k of range(8)) {
      const a = ((k + (r > 0.55 ? 0.5 : 0)) * Math.PI) / 4,
        T = tangent(at, r, (a * 180) / Math.PI);
      face(out, 'trim', [T.P(-0.15, y0, 0), T.P(0.15, y0, 0), T.P(0.1, y1, 0.2), T.P(-0.1, y1, 0.2)], out3(T), WARM);
    }
}

// ----------------------------------------------------------------------------- the long gallery and the main portico

/** One arm of the long front: arches and statues below, the Ionic gallery above, the brick attic behind. */
function arm(out, z0, z1, detail) {
  const F = wallFace([-18.8, z0], [-18.8, z1]),
    L = z1 - z0,
    bay = L / 15;
  const at = (k) => (k + 0.5) * bay;
  block(out, 'stone', -18.8, z0, -15.4, z1, FOOT, FLOOR, GRANITE);
  if (!detail) {
    flat(out, 'glass', F, 0.6, L - 0.6, FLOOR + 0.4, 13, 0.12, GLASS);
    for (const k of range(7)) flat(out, 'glass', F, at(2 * k + 1) - 1.3, at(2 * k + 1) + 1.3, 0.4, 6.6, 0.12, DARK);
    block(out, 'stone', -18.8, z0, -15.4, z1, FLOOR, 14.6, GRANITE);
    return quad4(out, 'zinc', [-19.4, 14.6, z0], [-19.4, 14.6, z1], [-15.5, 15.7, z1], [-15.5, 15.7, z0], ZINC);
  }
  // Below: an arch under every second gallery bay, a statue in a square niche and a medallion between them.
  for (const k of range(7)) {
    const u = at(2 * k + 1),
      n = detail > 2 ? 10 : detail > 1 ? 5 : 2;
    pane(out, 'glass', F, arch(u, 1.35, 0.35, 5.35, 1.35, n), detail > 1 ? 0.05 : 0.12, DARK);
    if (detail < 2) continue;
    reveal(out, 'trim', F, arch(u, 1.62, 0.35, 5.35, 1.62, n), arch(u, 1.35, 0.35, 5.35, 1.35, n), 0.12, 0.12, PALE);
    if (detail < 3) continue;
    for (const v of [-0.9, -0.45, 0, 0.45, 0.9]) flat(out, 'joinery', F, u + v - 0.035, u + v + 0.035, 0.4, 5.35, 0.09, FRAME);
    for (const y of [2.6, 5.3]) flat(out, 'joinery', F, u - 1.33, u + 1.33, y, y + 0.09, 0.1, FRAME);
  }
  if (detail > 1) for (const k of range(8)) {
    const u = at(2 * k);
    flat(out, 'joinery', F, u - 0.72, u + 0.72, 1.5, 4.7, 0.05, SHADE);
    figure(out, F.P(u, 1.55, 0.35), 2.7, detail, { color: WHITE });
    if (detail > 2) stud(out, 'trim', F, u - 0.8, u + 0.8, 1.25, 1.5, 0, 0.7, PALE, { bottom: true });
    else stud(out, 'trim', F, u - 0.6, u + 0.6, 1.25, 1.5, 0, 0.6, PALE);
    flat(out, 'brick', F, u - 0.85, u + 0.85, 5.35, 7.05, 0.05, BRICK);
    lathe2(out, F, u, 6.2, 0.68, detail);
  }
  if (detail > 2) stud(out, 'trim', F, 0, L, FOOT, 0.35, 0, 0.2, GRANITE);
  course(out, F, 0, L, 7.75, FLOOR, 0.22, detail, PALE);
  // Above: glass behind fourteen Ionic columns.
  const B = wallFace([-17.7, z0], [-17.7, z1]);
  flat(out, 'glass', B, 0, L, FLOOR, 13.1, 0, GLASS);
  if (detail > 1) for (const k of range(15)) {
    const a = k * bay + 0.42,
      b = (k + 1) * bay - 0.42;
    for (const v of [a, b - 0.16]) flat(out, 'joinery', B, v, v + 0.16, FLOOR, 13.1, 0.08, FRAME);
    flat(out, 'joinery', B, a, b, 11.5, 11.75, 0.09, FRAME);
    if (detail < 3) continue;
    for (const t of [1, 2, 3]) flat(out, 'joinery', B, a + ((b - a) * t) / 4 - 0.03, a + ((b - a) * t) / 4 + 0.03, FLOOR, 13.1, 0.06, FRAME);
    flat(out, 'joinery', B, a, b, 9.9, 9.97, 0.07, FRAME);
    tri(out, 'joinery', B.P(a + 0.4, 11.75, 0.1), B.P(b - 0.4, 11.75, 0.1), B.P((a + b) / 2, 12.2, 0.1), FRAME);
    flat(out, 'joinery', B, a, b, FLOOR + 0.05, FLOOR + 1.05, 0.62, IRON);
  }
  for (const k of range(14)) {
    const [x, , z] = F.P((k + 1) * bay, 0, -0.5);
    column(out, [x, z], 0.36, FLOOR, 13.1, detail, { color: GRANITE, tip: WARM, sides: pick(detail, 4, 4, 6, 10), cap: 0.6, base: 0.4 });
    if (detail > 2) block(out, 'trim', x - 0.42, z - 0.58, x + 0.42, z + 0.58, 12.62, 12.92, WARM, { bottom: true });
  }
  for (const u of [0.25, L - 0.25]) stud(out, 'stone', F, u - 0.35, u + 0.35, FLOOR, 13.1, -1.1, -0.1, GRANITE, { top: false });
  block(out, 'stone', -18.8, z0, -15.4, z1, 13.1, 14.55, GRANITE, { bottom: true, top: false });
  if (detail > 1) sweep(out, 'trim', [[-18.8, z0], [-18.8, z1]], detail > 2 ? [[0, 13.6], [0.1, 13.65], [0.12, 14.05], [0.6, 14.2], [0.65, 14.6], [-0.1, 14.68]] : [[0, 13.9], [0.6, 14.2], [0.6, 14.62], [-0.1, 14.68]], PALE, { closed: false });
  else stud(out, 'trim', F, 0, L, 14.1, 14.6, 0, 0.6, PALE);
  quad4(out, 'zinc', [-19, 14.66, z0], [-19, 14.66, z1], [-15.5, 15.7, z1], [-15.5, 15.7, z0], ZINC);
  const A = wallFace([-15.5, z0], [-15.5, z1]);
  for (const k of range(8)) {
    const u = at(2 * k);
    field(out, A, u - 1.45, u + 1.45, 16, 17.7, detail);
    if (k < 7) flat(out, 'glass', A, u + bay - 1.2, u + bay + 1.2, 16, 17.7, detail > 1 ? 0.06 : 0.12, SHADE);
    if (detail > 2 && k < 7) for (const v of [-0.6, 0, 0.6]) flat(out, 'joinery', A, u + bay + v - 0.04, u + bay + v + 0.04, 16, 17.7, 0.09, FRAME);
  }
}

/** A round medallion on a wall. */
function lathe2(out, F, u, y, r, detail) {
  const n = detail > 2 ? 14 : 8;
  pane(out, 'trim', F, ring(u, y, r, r, n), 0.16, WHITE);
  if (detail < 3) return;
  hoop(out, 'trim', F, u, y, r, r, 0.09, 0.2, n, PALE, 0.05);
  figure(out, F.P(u, y - 0.42, 0.2), 0.8, 1, { color: PALE });
}

function gallery(out, detail) {
  block(out, 'stone', -15.5, -46, -1.8, 68, FOOT, 20.3, GRANITE);
  for (const [z0, z1] of [[-45.2, 1.2], [21.5, 67.2]]) {
    arm(out, z0, z1, detail);
    cornice(out, [[-15.5, z0], [-15.5, z1]], HEAD, detail, { closed: false, h: 2.2, out: 1.15 });
  }
  if (detail > 1) for (const [z0, z1] of [[-44.7, 1.5], [21, 66.7]]) {
    const E = wallFace([-1.8, z1], [-1.8, z0]);
    course(out, E, 0, E.length, 19.9, 20.4, 0.4, detail, PALE);
  }
  // The long roof with its two runs of skylights, and the glazed hip over the middle room.
  const ridge0 = -8.6;
  for (const [z0, z1, h0, h1] of [[-46.2, 4.6, 0, 0], [18, 68, 0, 0]]) {
    quad4(out, 'zinc', [-16.4, 20.35, z0], [-16.4, 20.35, z1], [ridge0 - 1.7, 22.3, z1 + h1], [ridge0 - 1.7, 22.3, z0 - h0], ZINC);
    quad4(out, 'zinc', [-1.4, 20.35, z1], [-1.4, 20.35, z0], [ridge0 + 1.7, 22.3, z0], [ridge0 + 1.7, 22.3, z1], DEEP);
    const m = (z0 + z1) / 2;
    const runs = detail ? [[z0, z0 + 5, 0], [z0 + 5, m - 3.5, 1], [m - 3.5, m + 3.5, 0], [m + 3.5, z1 - 5, 1], [z1 - 5, z1, 0]] : [[z0, z1, 1]];
    for (const [a, b, g] of runs) {
      const [slot, color] = g ? ['sky', LIGHTS] : ['zinc', ZINC];
      quad4(out, slot, [ridge0 - 1.7, 22.3, a], [ridge0 - 1.7, 22.3, b], [ridge0, 22.9, b], [ridge0, 22.9, a], color);
      quad4(out, slot, [ridge0 + 1.7, 22.3, b], [ridge0 + 1.7, 22.3, a], [ridge0, 22.9, a], [ridge0, 22.9, b], color);
      if (detail > 2 && g) for (const k of range(Math.round((b - a) / 1.4))) {
        const z = a + 0.7 + k * 1.4;
        for (const s of [-1, 1]) face(out, 'sky', [[ridge0 + s * 1.7, 22.36, z - 0.05], [ridge0 + s * 1.7, 22.36, z + 0.05], [ridge0, 22.96, z + 0.05], [ridge0, 22.96, z - 0.05]], [s, 2, 0], ZINC);
      }
    }
  }
}

function mainPortico(out, detail) {
  const body = [[-22.4, 1.2], [-22.4, 21.5], [-1.8, 21.5], [-1.8, 1.2]];
  extrude(out, 'stone', body, FOOT, 20.3, GRANITE);
  cornice(out, [[-14.5, 1.2], [-22.4, 1.2], [-22.4, 21.5], [-14.5, 21.5]], 18.9, detail, { closed: false, h: 1.6, out: 0.9 });
  hipRoof(out, 'zinc', -22.6, 0.8, -14, 21.9, 20.45, 21.5, ZINC, { over: 0, thick: 0 });
  lit(out, -16.4, 0.6, -0.8, 22.1, 20.4, 24.4, detail, { set: 5.8, rise: 0.8 });
  const W = wallFace([-22.4, 1.2], [-22.4, 21.5]);
  // Six giant Tuscan columns and their returns, the plain frieze, the relief on the attic.
  const [z0, z1] = [1.4, 21.3];
  block(out, 'trim', -27.9, z0, -22.4, z1, 11.9, 14, GRANITE, { bottom: true, top: false });
  const ring4 = [[-22.4, z0], [-27.9, z0], [-27.9, z1], [-22.4, z1]];
  const P = [[-22.4, z0], [-27.9, z0], [-27.9, z1], [-22.4, z1]];
  sweep(out, 'trim', P, detail > 2 ? [[0, 13.2], [0.14, 13.3], [0.2, 13.75], [1, 13.95], [1, 14.35], [1.15, 14.5], [1.15, 14.75]] : detail ? [[0, 13.7], [1.1, 14], [1.1, 14.75]] : [[0, 14], [1, 14], [1, 14.75]], PALE, { closed: false });
  cap(out, 'zinc', rect(-29.05, z0 - 1.15, -22.4, z1 + 1.15), 14.75, ZINC);
  if (!detail) face(out, 'trim', [[-28.9, 14, z0 - 1], [-28.9, 14, z1 + 1], [-22.4, 14, z1 + 1], [-22.4, 14, z0 - 1]], DOWN, SHADE);
  if (detail > 2) for (const [i, j] of [[0, 1], [1, 2], [2, 3]]) {
    const F = wallFace(ring4[i], ring4[j]);
    const n = Math.round(F.length / 0.5);
    for (const k of range(n)) stud(out, 'trim', F, (k * F.length) / n + 0.1, (k * F.length) / n + 0.38, 13.42, 13.72, 0.14, 0.42, GRANITE, { bottom: true, top: false });
  }
  const zs = range(6).map((k) => 2.6 + k * 3.5);
  for (const z of zs) tuscan(out, [-26.95, z], detail);
  for (const s of [0, 1]) {
    const z = s ? z1 - 1.2 : z0 + 1.2;
    if (detail) block(out, 'trim', -23.7, z - 0.95, -22.4, z + 0.95, FOOT, 11.9, GRANITE, { top: false });
    if (detail > 1) block(out, 'trim', -23.95, z - 1.15, -22.4, z + 1.15, 11.3, 11.9, WARM, { bottom: true, top: false });
  }
  block(out, 'paving', -28.2, 1.4, -22.4, 21.3, FOOT, 0.35, SETT);
  if (detail > 1) block(out, 'paving', -28.6, 1, -22.4, 21.7, FOOT, 0.18, SETT);
  flat(out, 'glass', W, 8.35, 11.95, 0.35, detail ? 8.6 : 9, 0.12, DARK);
  if (detail) for (const u of [4.6, 15.7]) {
    flat(out, 'glass', W, u - 1, u + 1, 0.8, 4.2, 0.12, DARK);
    flat(out, 'glass', W, u - 1, u + 1, 6.6, 9.8, 0.12, GLASS);
    if (detail > 1) for (const [y, Y] of [[0.8, 4.2], [6.6, 9.8]]) reveal(out, 'trim', W, [[u - 1.3, y], [u - 1.3, Y + 0.3], [u + 1.3, Y + 0.3], [u + 1.3, y]], [[u - 1, y], [u - 1, Y], [u + 1, Y], [u + 1, y]], 0.2, 0.2, PALE);
  }
  if (detail > 2) lettering(out, wallFace([-27.9, z0], [-27.9, z1]), 9.95, 12.35, 0.62, 9.5, 0.05);
  // The attic block with the long relief.
  const [a0, a1] = [4.6, 18.1];
  block(out, 'stone', -27, a0, -22, a1, 14.7, detail ? 20.1 : 20.45, GRANITE, { top: false });
  if (detail) sweep(out, 'trim', [[-22, a0], [-27, a0], [-27, a1], [-22, a1]], detail > 1 ? [[0, 19], [0.2, 19.1], [0.25, 19.6], [0.8, 19.8], [0.8, 20.35], [0, 20.45]] : [[0, 19.6], [0.7, 19.8], [0.7, 20.4], [0, 20.45]], PALE, { closed: false });
  hipRoof(out, 'zinc', -27.2, a0 - 0.2, -14, a1 + 0.2, 20.44, 21.6, ZINC, { over: 0, thick: 0 });
  const R = wallFace([-27, a0], [-27, a1]);
  const [u0, u1, y0, y1] = [1.1, a1 - a0 - 1.1, 15.4, 18.7];
  flat(out, 'trim', R, u0, u1, y0, y1, detail > 1 ? 0.05 : 0.12, detail > 1 ? SHADE : WARM);
  if (detail > 1) {
    for (const [a, b, y, Y] of [[u0 - 0.35, u1 + 0.35, y1, y1 + 0.3], [u0 - 0.35, u1 + 0.35, y0 - 0.3, y0], [u0 - 0.35, u0, y0, y1], [u1, u1 + 0.35, y0, y1]]) stud(out, 'trim', R, a, b, y, Y, 0, 0.25, PALE, { bottom: detail > 2 });
    const n = detail > 2 ? 23 : 12;
    for (const k of range(n)) {
      const u = u0 + ((k + 0.5) * (u1 - u0)) / n,
        h = 2 + 0.9 * Math.abs(Math.sin(k * 2.3 + 0.6));
      figure(out, R.P(u, y0 + 0.03, 0.18), h, detail, { color: PALE });
    }
  }
  // Side walls of the block: red marble frames round small windows.
  for (const [F, m] of [[wallFace([-15.5, 1.2], [-22.4, 1.2]), 0], [wallFace([-22.4, 21.5], [-15.5, 21.5]), 1]]) {
    if (!detail) continue;
    const u = m ? 3.6 : 3.3;
    for (const y of [1.6, 9.6, 15.6]) {
      flat(out, 'brick', F, u - 0.75, u + 0.75, y - 0.3, y + 2.1, detail > 1 ? 0.06 : 0.12, FIN);
      if (detail > 1) flat(out, 'glass', F, u - 0.42, u + 0.42, y, y + 1.8, 0.12, DARK);
    }
    course(out, F, 0, F.length, 7.75, FLOOR, 0.22, detail, PALE);
  }
  if (detail > 1) {
    lathe(out, 'joinery', [-24.5, 11.4], [[20.6, 0.09, 0.09], [26.4, 0.05, 0.05]], 5, SHADE);
    for (const [y, Y, c] of [[24.6, 25, rgb('b33a2e')], [25, 25.8, rgb('dcab3c')], [25.8, 26.2, rgb('b33a2e')]]) for (const s of [-1, 1]) face(out, 'joinery', [[-24.45, y, 11.4 + s * 0.02], [-22.5, y, 11.4 + s * 0.02], [-22.5, Y, 11.4 + s * 0.02], [-24.45, Y, 11.4 + s * 0.02]], [0, 0, s], c);
  }
}

function tuscan(out, [x, z], detail) {
  const [y, Y, r] = [0.35, 11.9, 0.82];
  if (detail < 2) return lathe(out, 'trim', [x, z], [[y, r, r], [Y, r * 0.86, r * 0.86]], pick(detail, 4, 7), GRANITE, { capTop: false });
  const n = detail > 2 ? 22 : 10;
  lathe(out, 'trim', [x, z], detail > 2 ? [[y + 0.35, 1.1, 1.1], [y + 0.6, 1.12, 1.12], [y + 0.68, 0.9, 0.9], [y + 0.8, r, r], [4.6, r, r], [8.2, 0.77, 0.77], [10.7, 0.69, 0.69], [10.72, 0.78, 0.78], [10.86, 0.78, 0.78], [10.9, 0.69, 0.69], [11.2, 0.69, 0.69], [11.55, 1, 1]] : [[y, 1, 1], [y + 0.6, r, r], [5, r, r], [11.1, 0.7, 0.7], [11.55, 1, 1]], n, GRANITE, { capTop: false });
  block(out, 'trim', x - 1.06, z - 1.06, x + 1.06, z + 1.06, 11.55, Y, WARM, { bottom: true, top: false });
  if (detail > 2) block(out, 'trim', x - 1.16, z - 1.16, x + 1.16, z + 1.16, y, y + 0.35, PALE);
}

// ------------------------------------------------------------------------------- the rooms behind and the basilica room

function eastRooms(out, detail) {
  const top = 17.3;
  for (const [R, zs] of [[EAST_N, range(5).map((k) => -45 + k * 7.5)], [EAST_S, range(5).map((k) => 29.6 + k * 7.5)]]) {
    extrude(out, 'stone', R, FOOT, detail ? top : 19.2, GRANITE, { top: !detail, topSlot: 'zinc', topColor: DEEP });
    const path = R === EAST_N ? [[20.3, 2], [20.3, -6], [31, -6], [31, -47.3], [14, -47.3]] : [[15, 68.4], [31.2, 68.4], [31.2, 28.3], [20.3, 28.3], [20.3, 20.6]];
    if (detail) sweep(out, 'trim', path, detail > 2 ? [[0, 16.2], [0.12, 16.25], [0.14, 16.7], [0.55, 16.9], [0.6, 17.3], [-0.4, 17.4]] : [[0, 16.7], [0.55, 16.9], [0.55, 17.3], [-0.4, 17.4]], PALE, { closed: false });
    const U = offset(R, -0.35);
    if (detail) extrude(out, 'stone', U, top - 0.1, 19.2, GRANITE, { topSlot: 'zinc', topColor: DEEP });
    const E = R === EAST_N ? wallFace([31, -6], [31, -47.3]) : wallFace([31.2, 68.4], [31.2, 28.3]),
      A = R === EAST_N ? wallFace([30.65, -6.35], [30.65, -46.95]) : wallFace([30.85, 68.05], [30.85, 28.65]);
    const L = E.length;
    // A window bay at either end, a long blind field of brick between them.
    for (const [a, b, u] of [[1.2, 6.8, 4], [L - 6.8, L - 1.2, L - 4]]) bay(out, E, a, b, u, detail);
    field(out, E, 8, L - 8, 9.1, 15.9, detail);
    if (detail) field(out, E, 8, L - 8, 2.4, 7.2, detail);
    if (detail) for (const [a, b] of [[1.2, 6.8], [8, L - 8], [L - 6.8, L - 1.2]]) field(out, A, a, b - 0.7, 17.6, 18.8, detail);
    if (R === EAST_N) {
      const N = wallFace([31, -47.3], [14, -47.3]);
      bay(out, N, 1.2, 14.8, 8, detail);
      if (detail) field(out, wallFace([30.65, -46.95], [14.35, -46.95]), 1, 14.6, 17.6, 18.8, detail);
    } else {
      const S = wallFace([15, 68.4], [31.2, 68.4]);
      bay(out, S, 2.2, 15, 9.5, detail);
      if (detail) field(out, wallFace([15.35, 68.05], [30.85, 68.05]), 1.6, 14.4, 17.6, 18.8, detail);
    }
    if (detail > 1) for (const F of [E, ...(R === EAST_N ? [wallFace([31, -47.3], [14, -47.3]), wallFace([20.3, -6], [31, -6])] : [wallFace([15, 68.4], [31.2, 68.4]), wallFace([31.2, 28.3], [20.3, 28.3])])]) course(out, F, 0, F.length, 7.75, FLOOR, 0.22, detail, PALE);
    // The saw-tooth monitors.
    if (!detail) {
      block(out, 'zinc', 9.5, zs[0], 29.6, zs[4] + 6.7, 19.1, 20.7, ZINC);
      continue;
    }
    for (const z of zs) {
      const [x0, x1, a, b] = [9.5, 29.6, z, z + 6.7];
      const [lo, hi] = [19.6, 21.6];
      quad4(out, 'zinc', [x0, 19.1, a], [x0, hi, a], [x1, hi, a], [x1, 19.1, a], DEEP);
      face(out, 'zinc', [[x0, hi, a], [x1, hi, a], [x1, lo, b], [x0, lo, b]], UP, ZINC);
      for (const [x, d] of [[x0, -1], [x1, 1]]) face(out, 'zinc', [[x, 19.1, a], [x, hi, a], [x, lo, b], [x, 19.1, b]], [d, 0, 0], DEEP);
      quad4(out, 'zinc', [x0, 19.1, b], [x1, 19.1, b], [x1, lo, b], [x0, lo, b], DEEP);
      flat(out, 'sky', wallFace([x1, a], [x0, a]), 0.5, x1 - x0 - 0.5, 19.9, 21.3, detail > 1 ? 0.08 : 0.12, LIGHTS);
    }
    if (detail) lights(out, range(4).map((k) => (R === EAST_N ? [1.5, -38 + k * 9, 5, -33 + k * 9] : [1.5, 27 + k * 9.6, 5, 32 + k * 9.6])), 19.2, detail);
  }
}

/** A window bay of the rooms behind: brick each side of a tall framed window, brick below. */
function bay(out, F, a, b, u, detail) {
  if (!detail) return field(out, F, a, b, 9.1, 15.9, detail);
  field(out, F, a, u - 1.75, 9.1, 15.9, detail);
  field(out, F, u + 1.75, b, 9.1, 15.9, detail);
  field(out, F, a, b, 2.4, 7.2, detail);
  mainWindow(out, F, u, detail, { h: 5 });
  if (detail > 1) win(out, F, u, 2.2, 1.6, 4, detail, { color: PALE, glass: DARK, bar: IRON, bars: [3, 1], frame: 0.34, depth: 0.24, d: 0.05 });
}

function apse(out, detail) {
  const n = pick(detail, 4, 8, 12, 24),
    arc = HALF(n);
  const R = [[-2, 1.7], [-2, 20.7], ...arc.map(([x, z]) => [x, z])];
  extrude(out, 'stone', R, FOOT, 18.6, GRANITE, { top: false });
  const open = [[0, 20.8], ...arc, [0, 1.6]];
  if (detail) {
    sweep(out, 'brick', arc, [[0.07, 9.2], [0.07, 13.4]], BRICK, { closed: false });
    sweep(out, 'brick', arc, [[0.07, 14.9], [0.07, 17.2]], BRICK, { closed: false });
    sweep(out, 'trim', arc, [[0, 13.5], [0.45, 13.7], [0.45, 14.3], [0, 14.5]], PALE, { closed: false });
    const m = 7;
    for (const k of range(m)) {
      const a = ((k + 0.5) * 180) / m,
        T = tangent([18, 11.2], 9.6, a);
      const e = detail > 2 ? 7 : 3;
      pane(out, 'glass', T, arch(0, 1.15, FLOOR + 0.6, 11.8, 1.15, e), 0.14, DARK);
      if (detail > 1) reveal(out, 'trim', T, arch(0, 1.45, FLOOR + 0.6, 11.8, 1.45, e), arch(0, 1.15, FLOOR + 0.6, 11.8, 1.15, e), 0.2, 0.2, BRICK);
      if (detail > 2) flat(out, 'trim', T, -0.9, 0.9, 15.6, 16.7, 0.16, PALE);
    }
  }
  if (detail) cornice(out, open, 17.2, detail, { closed: false, h: 2, out: 1 });
  else sweep(out, 'zinc', open, [[0, 18.6], [0.5, 19.25]], DEEP, { closed: false });
  // The leaded cone and the long lantern.
  const eave = !detail ? [[-2, 1.2], [-2, 21.2], ...HALF(n).map(([x, z]) => [18 + (x - 18) * 1.05, 11.2 + (z - 11.2) * 1.05])] : [[-2, 1], [-2, 21.4], ...HALF(n).map(([x, z]) => [18 + (x - 18) * 1.09, 11.2 + (z - 11.2) * 1.06])];
  const base = [[3.6, 7.6], [3.6, 14.8], [18, 14.8], [21.2, 13], [21.2, 9.4], [18, 7.6]];
  const near = (p) => {
    // The nearest point of the lantern's foot, going straight in from the eaves.
    if (p[0] < 3.6) return [3.6, p[1] < 11.2 ? 7.6 : 14.8];
    if (p[0] <= 18.05) return [Math.min(18, Math.max(3.6, p[0])), p[1] < 11.2 ? 7.6 : 14.8];
    const a = Math.atan2(p[1] - 11.2, p[0] - 18);
    const t = Math.abs(a) / (Math.PI / 2);
    const s = Math.sign(a) || 1;
    return t > 0.5 ? [18 + 3.2 * (1 - t) * 2, 11.2 + s * (1.8 + 1.8 * (t - 0.5) * 2)] : [21.2, 11.2 + s * 1.8 * t * 2];
  };
  for (const i of range(eave.length)) {
    const j = (i + 1) % eave.length,
      [a, b] = [eave[i], eave[j]],
      [c, e] = [near(b), near(a)];
    const dir = [b[1] - a[1], 0, a[0] - b[0]].map((v) => -v);
    dir[1] = 8;
    const A = [a[0], 19.25, a[1]],
      B = [b[0], 19.25, b[1]],
      C = [c[0], 22.4, c[1]],
      E = [e[0], 22.4, e[1]];
    face(out, 'zinc', [A, B, C], dir, i % 2 ? ZINC : DEEP);
    if (Math.hypot(c[0] - e[0], c[1] - e[1]) > 0.02) face(out, 'zinc', [A, C, E], dir, i % 2 ? ZINC : DEEP);
  }
  extrude(out, 'zinc', base, 22.2, 24.5, ZINC, { top: false });
  const mid = [[6.6, 11.2], [18.4, 11.2]];
  const Y = 26;
  const top = base.map(([x, z]) => [x, 24.5, z]);
  const [p, q] = mid.map(([x, z]) => [x, Y, z]);
  face(out, 'sky', [top[0], top[1], p], [-1, 1, 0], LIGHTS);
  face(out, 'sky', [top[1], top[2], q, p], [0, 1, 1], LIGHTS);
  face(out, 'sky', [top[0], p, q, top[5]], [0, 1, -1], LIGHTS);
  face(out, 'sky', [top[2], top[3], q], [0.5, 1, 1], LIGHTS);
  face(out, 'sky', [top[3], top[4], q], [1, 1, 0], LIGHTS);
  face(out, 'sky', [top[4], top[5], q], [0.5, 1, -1], LIGHTS);
  if (detail > 1) for (const F of [wallFace([3.6, 14.8], [18, 14.8]), wallFace([18, 7.6], [3.6, 7.6])]) for (const k of range(5)) flat(out, 'glass', F, 1.6 + k * 2.6, 2.5 + k * 2.6, 23, 24, 0.07, GLASS);
}

// ------------------------------------------------------------------------------------ side houses and Moneo's halls

/** The low houses in the gardens behind: two rows of windows under a hipped roof with a skylight. */
function house(out, x0, z0, x1, z1, y, Y, detail) {
  block(out, 'stone', x0, z0, x1, z1, FOOT, Y, GRANITE, { top: false });
  const R = rect(x0, z0, x1, z1);
  sweep(out, 'trim', R, detail > 1 ? [[0, Y - 0.6], [0.2, Y - 0.5], [0.5, Y - 0.25], [0.5, Y + 0.05], [0, Y + 0.1]] : [[0, Y - 0.3], [0.5, Y - 0.2], [0.5, Y + 0.05]], PALE);
  lit(out, x0 - 0.45, z0 - 0.45, x1 + 0.45, z1 + 0.45, Y + 0.05, Y + 1.5, detail, { set: 3.1, rise: 0.4, glass: detail > 0 });
  for (const i of range(4)) {
    const F = wallFace(R[i], R[(i + 1) % 4]);
    const n = Math.round(F.length / 2.9);
    const half = (Y - y) / 2;
    for (const y0 of [y + 0.6, y + half + 0.4]) {
      if (!detail) continue;
      field(out, F, 0.8, F.length - 0.8, y0, y0 + half - 1.1, detail);
      for (const k of range(n)) {
        const u = 0.8 + ((k + 0.5) * (F.length - 1.6)) / n;
        if (detail < 2) flat(out, 'glass', F, u - 0.55, u + 0.55, y0 + 0.1, y0 + half - 1.2, 0.24, GLASS);
        else win(out, F, u, y0 + 0.15, 1.05, half - 1.45, detail, { color: PALE, glass: y0 > y + half ? SHADE : GLASS, bar: IRON, bars: [1, 2], frame: 0.24, depth: 0.2, d: 0.06, sill: false });
      }
    }
    if (detail > 1) course(out, F, 0, F.length, y + half - 0.35, y + half + 0.1, 0.18, detail, PALE);
  }
}

const SLAB = 7.9;
function boxGarden(out, detail) {
  // The halls under the garden: granite walls, the entrance to the north, the box beds on top.
  const G = [[31, -6], [31, 62], [36.4, 62], [36.4, 73.4], [46.6, 73.4], [58.2, -40.8], [36.4, -40.8], [36.4, -6]];
  extrude(out, 'paving', G, FOOT, SLAB, SETT);
  const N = wallFace([58.2, -40.8], [36.4, -40.8]);
  flat(out, 'joinery', N, 9.6, 20.4, -0.5, 4.6, 0.12, DARK);
  if (detail > 1) {
    course(out, N, 9.2, N.length, 4.6, 4.9, 0.1, detail, PALE);
    if (detail > 2) lettering(out, N, 14.6, 5.9, 0.6, 8, 0.05);
    for (const y of [2.4, 5.6]) flat(out, 'paving', N, 0, 9.2, y, y + 0.06, 0.05, SHADE);
  }
  const e = (z) => 57.2 - ((z + 40) * 11) / 113;
  const beds = [
    [[37, -40], [57, -40], [e(-34), -34], [55.2, -21], [37, -6.6]],
    [[37, -3.6], [55.6, -18.4], [53.4, 1], [37, 4.2]],
    [[37, 7.4], [53, 4.6], [50.2, 24.6], [37, 16]],
    [[37, 19.6], [49.8, 26.6], [48, 42.6], [37, 32.4]],
    [[37, 36], [47.6, 46], [45.2, 72.6], [37, 72.6]],
  ];
  if (!detail) return cap(out, 'green', [[37, -40], [57, -40], [46, 72.6], [37, 72.6]], SLAB + 0.3, HEDGE);
  for (const [k, b] of beds.entries()) {
    extrude(out, 'green', b, SLAB - 0.1, SLAB + (detail > 1 ? 0.55 : 0.85), detail > 1 ? YEW : HEDGE);
    if (detail < 2) continue;
    // Clipped rows across each bed.
    const zs = b.map((p) => p[1]),
      [lo, hi] = [Math.min(...zs), Math.max(...zs)];
    const step = detail > 2 ? 1.25 : 2.6;
    const dir = k % 2 ? 0.25 : -0.3;
    for (let z = lo + 0.9; z < hi - 0.5; z += step) {
      const hit = cross(b, z, dir);
      if (hit.length < 2 || hit[1] - hit[0] < 1.4) continue;
      const [x0, x1] = [hit[0] + 0.25, hit[1] - 0.25];
      const at = (x, s) => [x, z + dir * (x - 37) + s];
      const t = 0.36;
      extrude(out, 'green', [at(x0, -t), at(x0, t), at(x1, t), at(x1, -t)], SLAB + 0.5, SLAB + 0.98 + 0.05 * (Math.round(z) % 3), HEDGE);
    }
  }
  if (detail > 1) {
    const E = [[46.9, 73.2], [58, -40.6]];
    const F = wallFace(...E);
    flat(out, 'joinery', F, 0, F.length, SLAB + 0.9, SLAB + 1, -0.3, IRON);
    flat(out, 'joinery', wallFace(E[1], E[0]), 0, F.length, SLAB + 0.9, SLAB + 1, 0.31, IRON);
    if (detail > 2) for (const k of range(52)) stud(out, 'joinery', F, 0.3 + k * 2.2, 0.38 + k * 2.2, SLAB, SLAB + 0.95, -0.36, -0.3, IRON);
  }
}

/** Where a slanted row line enters and leaves a convex bed. */
function cross(b, z, dir) {
  const hits = [];
  for (const i of range(b.length)) {
    const [p, q] = [b[i], b[(i + 1) % b.length]];
    const f = ([x, w]) => w - z - dir * (x - 37);
    const [u, v] = [f(p), f(q)];
    if (u * v < 0) hits.push(p[0] + ((q[0] - p[0]) * u) / (u - v));
  }
  return hits.sort((m, n) => m - n);
}

/** Moneo's brick cube round the cloister: x east from the front, z south, the origin at its southwest corner. */
function cube(root, detail) {
  const out = placed(root, { x: 82.9, z: 0.5, turn: -8.8 });
  const [G, B, T] = [2, 11.8, 27];
  const plan = [[0, -28], [0, 0], [36.8, 0], [36.8, -38], [2.2, -38], [2.2, -28]];
  extrude(out, 'stone', plan, G, B, GRANITE, { top: false });
  extrude(out, 'brick', plan, B, T, RED, { topSlot: 'paving', topColor: WHITE });
  const W = wallFace([0, -28], [0, 0]),
    S = wallFace([0, 0], [36.8, 0]);
  // The upper loggia: eleven fins before tall windows under a white slab.
  const [y0, y1] = [17.4, 24];
  flat(out, 'glass', W, 0.6, 27.4, y0, y1, detail > 1 ? 0.06 : 0.12, DARK);
  if (detail) {
    stud(out, 'brick', W, 0, 28, 12.6, y0, 0, 1.5, RED, { bottom: true, topSlot: 'brick' });
    for (const k of range(12)) stud(out, 'brick', W, 0.05 + k * 2.44, 0.75 + k * 2.44, y0, y1, 0, 1.5, FIN, { top: false });
    stud(out, 'trim', W, -0.2, 28.2, y1, y1 + 0.35, 0, 1.9, WHITE, { bottom: true });
    flat(out, 'glass', S, 0.4, 1.8, y0, y1, 0.1, GLASS);
  }
  if (detail > 1) for (const k of range(11)) for (const t of detail > 2 ? [0.25, 0.5, 0.75] : [0.5]) {
    const a = 0.75 + k * 2.44;
    flat(out, 'joinery', W, a, a + 1.74, y0 + (y1 - y0) * t, y0 + (y1 - y0) * t + 0.12, 0.12, FRAME);
    if (detail > 2) flat(out, 'joinery', W, a + 1.74 * t - 0.04, a + 1.74 * t + 0.04, y0, y1, 0.11, FRAME);
  }
  // The bronze gates and the few openings.
  const gate = [14.6, 20.4, 3.6, 12.2];
  flat(out, 'joinery', W, ...gate, 0.12, DARK);
  if (detail > 1) {
    for (const k of range(detail > 2 ? 12 : 4)) {
      const n = detail > 2 ? 12 : 4,
        a = gate[0] + ((gate[1] - gate[0]) * k) / n;
      flat(out, 'joinery', W, a + 0.06, a + 0.3, 3.6, 12.15, 0.18, k % 2 ? BRONZE : IRON);
    }
    flat(out, 'glass', wallFace([-1.5, -28], [-1.5, 0]), 16.2, 18.4, 13.2, 15.9, 0.06, GLASS);
    flat(out, 'joinery', W, 8.6, 9.8, 6.8, 9.8, 0.08, DARK);
    for (const [u, y, w, h] of [[5.4, 8.2, 1.6, 3.8], [12.4, 6.6, 1.5, 5.2], [16, 14.8, 1, 2.6], [15.2, 19.8, 0.9, 2.4], [33, 9.4, 2.6, 4.2]]) flat(out, 'glass', S, u - w / 2, u + w / 2, y, y + h, 0.08, DARK);
  }
  if (detail) {
    // The stair tower rising through the south wall, the small lift house, the roof light.
    const Tt = [[21.5, 0], [30, 0], [30, -7], [21.5, -7]];
    range(4).forEach((i) => {
      const [a, b] = [Tt[i], Tt[(i + 1) % 4]];
      const h = (p) => (p[0] < 25 ? 27.6 : 31.4);
      face(out, 'brick', [[a[0], T - 0.1, a[1]], [b[0], T - 0.1, b[1]], [b[0], h(b), b[1]], [a[0], h(a), a[1]]], [b[1] === a[1] ? 0 : a[0] - 25.75, 0, b[1] === a[1] ? a[1] + 3.5 : 0], RED);
    });
    face(out, 'paving', [[21.5, 27.6, 0], [30, 31.4, 0], [30, 31.4, -7], [21.5, 27.6, -7]], UP, SHADE);
    face(out, 'glass', [[26.2, 21.6, 0.1], [29.7, 21.6, 0.1], [29.7, 30.9, 0.1], [26.2, 29.4, 0.1]], [0, 0, 1], GLASS);
    if (detail > 2) for (const k of range(8)) flat(out, 'joinery', S, 26.2, 29.7, 22.4 + k, 22.5 + k, 0.16, FRAME);
    block(out, 'brick', 3.2, -28, 8, -24, T - 0.1, 29.6, RED);
    lit(out, 5, -24, 12, -16, T + 0.02, T + 1.4, detail, { set: 1.4, rise: 0.4 });
  }
  // The glazed roof over the cloister.
  const c = [13.6, -37.4, 36.2, -13.4];
  const lo = rect(...c),
    hi = rect(c[0] + 3, c[1] + 3, c[2] - 3, c[3] - 3);
  if (detail) sweep(out, 'zinc', lo, [[0, T - 0.1], [0, 28.6]], DEEP);
  range(4).forEach((i) => {
    const j = (i + 1) % 4,
      F = wallFace(lo[i], lo[j]);
    face(out, 'zinc', [[lo[i][0], detail ? 28.6 : T, lo[i][1]], [lo[j][0], detail ? 28.6 : T, lo[j][1]], [hi[j][0], 30.4, hi[j][1]], [hi[i][0], 30.4, hi[i][1]]], [F.normal[0], 1, F.normal[1]], DEEP);
  });
  if (!detail) return hipRoof(out, 'sky', hi[0][0], hi[0][1], hi[2][0], hi[2][1], 30.4, 32.8, LIGHTS, { over: 0, thick: 0 });
  sweep(out, 'zinc', hi, [[0, 30.4], [0, 32]], DEEP);
  if (detail < 2) return hipRoof(out, 'sky', hi[0][0], hi[0][1], hi[2][0], hi[2][1], 32, 33.2, LIGHTS, { over: 0.2, thick: 0.1 });
  const n = 6,
    w = (hi[2][0] - hi[0][0]) / n;
  for (const k of range(n)) {
    const x = hi[0][0] + k * w;
    for (const [a, b, d] of [[x, x + w / 2, -1], [x + w, x + w / 2, 1]]) face(out, 'sky', [[a, 32, hi[0][1]], [a, 32, hi[1][1]], [b, 33, hi[1][1]], [b, 33, hi[0][1]]], [d, 2, 0], d < 0 ? LIGHTS : rgb('96aaa4'));
    for (const [z, d] of [[hi[0][1], -1], [hi[1][1], 1]]) face(out, 'sky', [[x, 32, z], [x + w, 32, z], [x + w / 2, 33, z]], [0, 0, d], ZINC);
    if (detail > 2) for (const m of range(5)) for (const [a, b, d] of [[x, x + w / 2, -1], [x + w, x + w / 2, 1]]) {
      const z = hi[0][1] + ((m + 1) * (hi[1][1] - hi[0][1])) / 6;
      face(out, 'sky', [[a, 32.05, z - 0.06], [a, 32.05, z + 0.06], [b, 33.05, z + 0.06], [b, 33.05, z - 0.06]], [d, 2, 0], DEEP);
    }
  }
}

/** The low wall and the stairs from the square up to the church, beside the cube. */
function churchSteps(root, detail) {
  if (!detail) return;
  const out = placed(root, { x: 82.9, z: 0.5, turn: -8.8 });
  block(out, 'brick', -10.2, -37.8, -0.2, -28.6, 2, 11.2, RED, { topSlot: 'paving', topColor: SETT });
  const F = wallFace([-8.4, -28.6], [-0.4, -28.6]);
  block(out, 'paving', -8.4, -30, -0.4, -28.5, 2, 9.8, SETT);
  if (detail > 1) stairs(out, 'paving', F, 0, 8, 4, 9.8, 0, 9.6, detail > 2 ? 30 : 9, SETT);
  else face(out, 'paving', [[-8.4, 4, -19], [-0.4, 4, -19], [-0.4, 9.8, -28.6], [-8.4, 9.8, -28.6]], UP, SETT);
  for (const [x, X] of [[-9, -8.4]]) {
    const S = [[-28.6, 10.8], [-19, 5], [-19, 2], [-28.6, 2]];
    for (const [v, d] of [[x, -1], [X, 1]]) face(out, 'stone', S.map(([z, y]) => [v, y, z]), [d, 0, 0], GRANITE);
    face(out, 'trim', [[x, 10.8, -28.6], [X, 10.8, -28.6], [X, 5, -19], [x, 5, -19]], [0, 1, 0.5], PALE);
    face(out, 'stone', [[x, 2, -19], [X, 2, -19], [X, 5, -19], [x, 5, -19]], [0, 0, 1], GRANITE);
  }
}

// --------------------------------------------------------------------------------------------- before the front

function forecourt(out, detail) {
  if (detail < 2) return;
  // Clipped laurels along both arms, Velázquez on his pedestal before the portico.
  for (const [z0, z1] of [[-45.2, 1.2], [21.5, 67.2]])
    for (const k of range(5)) lathe(out, 'green', [-25.6, z0 + 5 + ((z1 - z0 - 10) * k) / 4], [[-1.4, 0.4, 0.4], [0.5, 0.95, 0.95], [1.4, 1.05, 1.05], [2.6, 0.6, 0.6], [3.3, 0, 0]], detail > 2 ? 9 : 5, k % 2 ? YEW : rgb('54693f'), { capTop: false });
  const [x, z] = [-43.4, 11.2];
  block(out, 'trim', x - 2.4, z - 2.4, x + 2.4, z + 2.4, -1.4, 0.4, PALE);
  block(out, 'trim', x - 1.35, z - 1.35, x + 1.35, z + 1.35, 0.4, 3.1, PALE);
  if (detail > 2) block(out, 'trim', x - 1.6, z - 1.6, x + 1.6, z + 1.6, 3.1, 3.4, WARM, { bottom: true });
  const y = 3.4;
  block(out, 'joinery', x - 0.55, z - 0.7, x + 0.85, z + 0.7, y - 0.3, y + 0.95, BRONZE);
  block(out, 'joinery', x + 0.55, z - 0.7, x + 0.85, z + 0.7, y + 0.95, y + 2, BRONZE);
  lathe(out, 'joinery', [x + 0.2, z], [[y + 0.9, 0.42, 0.55], [y + 1.7, 0.4, 0.6], [y + 2.1, 0.2, 0.25], [y + 2.2, 0.22, 0.22], [y + 2.45, 0.26, 0.26], [y + 2.75, 0, 0]], detail > 2 ? 10 : 6, BRONZE, { capTop: false });
  for (const s of [-1, 1]) block(out, 'joinery', x - 1, z + s * 0.36 - 0.18, x - 0.55, z + s * 0.36 + 0.18, y - 0.3, y + 0.95, BRONZE);
}

// ------------------------------------------------------------------------------------------------------ the levels

function build(out, detail) {
  gallery(out, detail);
  mainPortico(out, detail);
  northPavilion(out, detail);
  southPavilion(out, detail);
  eastRooms(out, detail);
  apse(out, detail);
  if (detail) house(out, 21.5, -89.9, 30.8, -65.6, 1, 8.8, detail);
  if (detail) house(out, 22.2, 87.1, 31.3, 111.7, -1.2, 6.8, detail);
  boxGarden(out, detail);
  cube(out, detail);
  if (!detail) for (const [a, b, c, e, Y] of [[21.5, -89.9, 30.8, -65.6, 9.8], [22.2, 87.1, 31.3, 111.7, 7.8]]) block(out, 'brick', a, b, c, e, FOOT, Y, BRICK, { topSlot: 'zinc', topColor: ZINC });
  churchSteps(out, detail);
  forecourt(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['paving', 'green', 'stone', 'brick', 'zinc', 'trim', 'sky', 'glass', 'joinery'] });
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
