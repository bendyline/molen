/**
 * The Renwick Gallery in Washington (James Renwick Jr., 1859-1874), built as the Corcoran Gallery of Art: a French Second Empire
 * block of red brick and brownstone, 32 by 37 m, with paired columns, a tall convex mansard over the middle of the front, two corner
 * pavilions with curved pediments and iron cresting, a third pavilion at the back on 17th Street, and grey slate slopes.
 *
 * Frame (footprint.json): +X east, +Z south, toward Pennsylvania Avenue. The front is symmetrical about x = CX. Plan and roof heights
 * are read off the 2014 airborne laser survey, the orders, windows and storey lines off photographs. One recipe draws four levels:
 * 0 skyline, 1 district, 2 street, 3 closeup.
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
export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.9 },
  stone: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.9 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.75 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};

const BRICK = rgb('a04d39');
const STONE = rgb('97806f'),
  PALE = rgb('a89280'),
  DEEP = rgb('735f52');
const SLATE = rgb('727d84'),
  DECK = rgb('8f979a'),
  LEAD = rgb('9aa8a6'),
  GREEN = rgb('6f9083'),
  BLACK = rgb('34383a'),
  WHITE = rgb('e6e1d6');
const GLASS = rgb('55636a'),
  FRAME = rgb('c8c2b4'),
  DOOR = rgb('2c2a28');

const CX = -4.3;
const [L0, L1, EAVES, BLOCK] = [1.15, 8.8, 16.5, 17.25];

/** The walls, from the middle of the front (x = 3) round by the east, the back and 17th Street to x = -3. */
const EAST = [[3, 20.2], [4.8, 20.2], [4.8, 19.3], [9.1, 19.3], [9.1, 20], [15.9, 20], [15.9, 14.8], [15.3, 14.8], [15.3, -17.2]];
const WEST = [[-15.9, -17.2], [-15.9, -11.9], [-15, -11.9], [-15, 14.8], [-15.9, 14.8], [-15.9, 20], [-9.1, 20], [-9.1, 19.3], [-4.8, 19.3], [-4.8, 20.2], [-3, 20.2]];
const ROUND = [...EAST, ...WEST];
const FAR = [[-15.7, -17.2], [-15.7, 19.9], [15.7, 19.9], [15.7, -17.2]];

/** A window under a stone arch with a carved keystone. `head`: bow on the ground floor, round upstairs. */
function light(out, F, u, low, w, h, detail, { head = 'round', gable = false, niche = false } = {}) {
  if (detail < 2) {
    if (detail) flat(out, 'stone', F, u - w / 2 - 0.35, u + w / 2 + 0.35, low - 0.2, low + h + 0.4, 0.13, STONE);
    return flat(out, 'glass', F, u - w / 2, u + w / 2, low, low + h, 0.22, GLASS);
  }
  win(out, F, u, low, w, h, detail, { head, frame: 0.4, color: STONE, glass: niche ? DEEP : GLASS, glassSlot: niche ? 'stone' : 'glass', bar: FRAME, bars: niche ? [0, 0] : [1, 2], slot: 'stone', depth: 0.24, shadow: DEEP, sill: true });
  const top = low + h;
  stud(out, 'stone', F, u - 0.2, u + 0.2, top - 0.12, top + 0.75, 0, 0.42, PALE, { bottom: detail > 2 });
  if (detail > 2) for (const s of [-1, 1]) stud(out, 'stone', F, u + s * (w / 2 + 0.3) - 0.24, u + s * (w / 2 + 0.3) + 0.24, head === 'round' ? top - w / 2 - 0.16 : top - 0.55, head === 'round' ? top - w / 2 + 0.06 : top - 0.35, 0, 0.32, PALE, { bottom: true });
  if (gable) {
    const e = w / 2 + 0.85,
      y = top + 0.75;
    stud(out, 'stone', F, u - e, u + e, y, y + 0.28, 0, 0.5, PALE, { bottom: true, top: false });
    face(out, 'stone', [F.P(u - e, y + 0.28, 0.5), F.P(u + e, y + 0.28, 0.5), F.P(u, y + 0.95, 0.5)], out3(F), STONE);
    for (const s of [-1, 1]) face(out, 'stone', [F.P(u + s * e, y + 0.28, 0), F.P(u + s * e, y + 0.28, 0.5), F.P(u, y + 0.95, 0.5), F.P(u, y + 0.95, 0)], UP, PALE);
    for (const s of [-1, 1]) stud(out, 'stone', F, u + s * (e - 0.32) - 0.22, u + s * (e - 0.32) + 0.22, low - 0.2, y, 0, 0.18, STONE, { top: false });
  }
}

/** A swag of fruit: a drooping dark band. */
function swag(out, F, u, y, half, detail) {
  if (detail < 3) return;
  const n = 6;
  for (const s of [-1, 1]) {
    const at = (i, e) => [u + (s * half * i) / n, y + 0.55 - Math.sin((i / n) * Math.PI) * 0.42 - (i / n) * 0.25 + e];
    for (const i of range(n)) face(out, 'stone', [F.P(...at(i, 0), 0.14), F.P(...at(i + 1, 0), 0.14), F.P(...at(i + 1, 0.2), 0.14), F.P(...at(i, 0.2), 0.14)], out3(F), DEEP);
    flat(out, 'stone', F, u + s * half - 0.13, u + s * half + 0.13, y - 0.55, y + 0.45, 0.14, DEEP);
  }
}

/** A pair of columns or pilasters over a rusticated pier, with the block of entablature and attic they carry. */
function pair(out, F, u, detail, { round = false, attic = true, w = 0.98 } = {}) {
  if (detail === 0) return stud(out, 'stone', F, u - w, u + w, L0, BLOCK, 0, 0.35, STONE);
  stud(out, 'stone', F, u - w, u + w, L0, L1 - 1, 0, detail > 1 ? 0.22 : 0.3, STONE, { top: false });
  if (detail > 1) stud(out, 'stone', F, u - w - 0.15, u + w + 0.15, -1.5, 2.3, 0, 0.42, STONE);
  if (detail > 2) for (const i of range(7)) flat(out, 'stone', F, u - w, u + w, 2.95 + i * 0.7, 3.03 + i * 0.7, 0.24, DEEP);
  stud(out, 'stone', F, u - w - 0.1, u + w + 0.1, L1 - 1, L1, 0, 0.62, PALE, { bottom: detail > 1 });
  stud(out, 'stone', F, u - w, u + w, L1, 9.6, 0, 0.55, STONE);
  for (const s of [-0.5, 0.5]) {
    if (round) {
      const [x, , z] = F.P(u + s, 0, 0.3);
      if (detail > 1 || s > 0) column(out, detail > 1 ? [x, z] : [F.P(u, 0, 0.2)[0], F.P(u, 0, 0.2)[2]], detail > 1 ? 0.33 : 0.6, 9.6, 14.95, detail, { sides: pick(detail, 4, 4, 7, 12), cap: 0.85, base: 0.35, color: PALE, tip: PALE, slot: 'stone' });
    } else if (detail > 1) pilaster(out, F, u + s, 0.31, 9.6, 14.95, 0.3, detail, { color: PALE, tip: PALE, leaf: STONE, slot: 'stone', cap: 0.8, base: 0.35 });
    else if (s > 0) stud(out, 'stone', F, u - 0.75, u + 0.75, 9.6, 14.95, 0, 0.3, PALE, { top: false });
  }
  stud(out, 'stone', F, u - w, u + w, 14.95, 15.85, 0, 0.62, STONE, { bottom: detail > 1, top: false });
  stud(out, 'stone', F, u - w - 0.35, u + w + 0.35, 15.85, EAVES + 0.06, 0, 1.45, PALE, { bottom: true });
  if (detail > 2) for (const k of range(4)) stud(out, 'stone', F, u - w + 0.1 + k * 0.5, u - w + 0.36 + k * 0.5, 15.6, 15.86, 0.62, 1.05, PALE, { top: false, bottom: true });
  if (attic) stud(out, 'stone', F, u - w, u + w, EAVES, BLOCK, -0.4, 0.5, STONE);
  if (attic && detail > 1) stud(out, 'stone', F, u - w - 0.12, u + w + 0.12, BLOCK - 0.16, BLOCK, -0.4, 0.64, PALE, { bottom: detail > 2 });
}

/** The curved pediment of a pavilion: brick field, stone bow, a short vault behind it. */
function bow(out, F, u, half, detail, { back = 1.6 } = {}) {
  const y = BLOCK - 0.05,
    n = pick(detail, 2, 3, 5, 10),
    rise = 1.45;
  const line = (e, r) => bowed(half + e, rise + r, n).map(([p, q]) => [u + p, y + q]);
  const base = [[u - half, EAVES], ...line(0, 0), [u + half, EAVES]];
  pane(out, detail < 2 ? 'stone' : 'brick', F, base, 0.1, detail < 2 ? STONE : BRICK);
  const top = line(0.15, 0.2);
  for (let i = 0; i + 1 < top.length; i++) face(out, 'stone', [F.P(...top[i], 0.75), F.P(...top[i + 1], 0.75), F.P(...top[i + 1], -back), F.P(...top[i], -back)], UP, PALE);
  if (detail < 2) return pane(out, 'stone', F, [[u - half, y - 0.05], ...top, [u + half, y - 0.05]], 0.75, PALE);
  const low = line(-0.35, -0.3);
  reveal(out, 'stone', F, top, low, 0.75, 0.75, PALE);
  reveal(out, 'stone', F, low, low, 0.75, 0.1, DEEP);
  // The carved lens under the curve, on a straight sill.
  flat(out, 'stone', F, u - half + 0.2, u + half - 0.2, y - 0.1, y + 0.12, 0.3, PALE);
  pane(out, 'stone', F, bowed(half - 0.7, rise - 0.45, n).map(([p, q]) => [u + p, y + 0.12 + q * 0.95]), 0.18, STONE);
  if (detail > 2) {
    pane(out, 'stone', F, ring(u, y + 0.68, 0.36, 0.32, 10), 0.3, PALE);
    for (const s of [-1, 1]) for (const k of range(4)) pane(out, 'stone', F, ring(u + s * (0.65 + k * 0.42), y + 0.6 - k * 0.09, 0.2, 0.2 - k * 0.025, 6), 0.24, k % 2 ? PALE : DEEP);
  }
}

/** Iron cresting round a small flat roof: corner finials and a pierced rail. */
function cresting(out, r, y, h, tall, detail) {
  if (detail < 1) return;
  const [x0, z0, x1, z1] = r;
  const at = rect(...r);
  if (detail > 1)
    for (const i of range(4)) {
      const F = wallFace(at[i], at[(i + 1) % 4]);
      const n = Math.max(3, Math.round(F.length / (detail > 2 ? 0.34 : 0.8)));
      for (const Y of detail > 2 ? [y + 0.12, y + h * 0.62] : [y + h * 0.5]) for (const s of [1, -1]) face(out, 'iron', [F.P(0, Y, 0), F.P(F.length, Y, 0), F.P(F.length, Y + 0.09, 0), F.P(0, Y + 0.09, 0)], out3(F, s), LEAD);
      for (const k of range(n)) {
        const u = ((k + 0.5) * F.length) / n,
          w = detail > 2 ? 0.06 : 0.12;
        for (const s of [1, -1]) face(out, 'iron', [F.P(u - w, y, 0), F.P(u + w, y, 0), F.P(u + w * 0.3, y + h, 0), F.P(u - w * 0.3, y + h, 0)], out3(F, s), LEAD);
      }
    }
  for (const p of [[x0, z0], [x0, z1], [x1, z1], [x1, z0]]) {
    if (detail === 1) lathe(out, 'iron', p, [[y, 0.2, 0.2], [y + tall, 0.08, 0.08]], 3, LEAD);
    else lathe(out, 'iron', p, detail > 2 ? [[y, 0.24, 0.24], [y + 0.45, 0.22, 0.22], [y + 0.5, 0.1, 0.1], [y + tall * 0.5, 0.12, 0.12], [y + tall * 0.58, 0.2, 0.2], [y + tall * 0.68, 0.07, 0.07], [y + tall * 0.8, 0.13, 0.13], [y + tall, 0.02, 0.02]] : [[y, 0.22, 0.22], [y + tall * 0.6, 0.12, 0.12], [y + tall, 0.03, 0.03]], detail > 2 ? 6 : 4, LEAD);
  }
}

/** A mansard that curves from one rectangle to another; `line` lists [share of the inset, height]. */
function mansard(out, a, b, line, detail, { crest = 0.9, tall = 1.6 } = {}) {
  const at = (t) => rect(...a.map((v, i) => v + (b[i] - v) * t));
  for (let i = 0; i + 1 < line.length; i++) {
    const [p, q] = [at(line[i][0]), at(line[i + 1][0])];
    for (const k of range(4)) {
      const j = (k + 1) % 4;
      quad4(out, 'slate', [p[k][0], line[i][1], p[k][1]], [p[j][0], line[i][1], p[j][1]], [q[j][0], line[i + 1][1], q[j][1]], [q[k][0], line[i + 1][1], q[k][1]], SLATE);
      if (detail > 2) strut(out, 'iron', [p[k][0], line[i][1], p[k][1]], [q[k][0], line[i + 1][1], q[k][1]], 0.16, LEAD);
    }
  }
  const y = line.at(-1)[1];
  if (detail > 1) sweep(out, 'iron', rect(...b), [[0, y - 0.05], [0.22, y + 0.02], [0.22, y + 0.24], [-0.1, y + 0.25]], LEAD);
  cap(out, 'iron', rect(b[0] - 0.02, b[1] - 0.02, b[2] + 0.02, b[3] + 0.02), y + (detail > 1 ? 0.24 : 0), DECK);
  cresting(out, [b[0] + 0.05, b[1] + 0.05, b[2] - 0.05, b[3] - 0.05], y + 0.2, crest, tall, detail);
}

/** Walls with their base, bands and cornice. */
function walls(out, detail) {
  if (detail === 0) return sweep(out, 'brick', FAR, [[0, -1.5], [0, L1 - 0.9], [0.15, L1 - 0.8, STONE, 'stone'], [0.15, L1 + 0.6, STONE, 'stone'], [0, L1 + 0.7], [0, 14.9], [0.1, 15, STONE, 'stone'], [0.1, 15.8, STONE, 'stone'], [0.9, 16.1, DEEP, 'stone'], [0.9, EAVES, PALE, 'stone'], [-1.2, EAVES + 0.03, PALE, 'stone']], BRICK);
  const S = (d, y, c = STONE) => [d, y, c, 'stone'];
  const foot = [S(0.32, -1.5), S(0.32, L0 - 0.15), S(0.18, L0), [0, L0 + 0.02, STONE, 'stone'], [0, 2.5], S(0.16, 2.55, DEEP), S(0.16, 3.05), [0, 3.1, PALE, 'stone'], [0, 7.8], S(0.12, 7.85), S(0.12, 8.35), S(0.48, 8.5, DEEP), S(0.48, L1, PALE), S(0.14, L1 + 0.04, PALE), S(0.14, 9.45), [0, 9.5, PALE, 'stone']];
  const head = [[0, 14.95], S(0.1, 15), S(0.1, 15.45), S(0.18, 15.5, DEEP), S(0.18, 15.85), S(0.95, 16.05, DEEP), S(0.95, EAVES, PALE), S(-1.3, EAVES + 0.03, PALE)];
  const thin = detail > 1 ? [...foot, ...head] : [[0, -1.5], [0, 7.8], S(0.3, 7.9, DEEP), S(0.3, L1, PALE), S(0.1, 9.5), [0, 9.55, PALE, 'stone'], [0, 14.95], S(0.1, 15), S(0.1, 15.85), S(0.95, 16.05, DEEP), S(0.95, EAVES, PALE), S(-1.3, EAVES + 0.03, PALE)];
  sweep(out, 'brick', ROUND, thin, BRICK, { closed: false });
  sweep(out, 'brick', [[-3, 20.2], [3, 20.2]], detail > 1 ? foot : [[0, -1.5], [0, 7.8], S(0.3, 7.9, DEEP), S(0.3, 9.5, PALE)], BRICK, { closed: false });
  if (detail < 3) return;
  for (let i = 0; i + 1 < ROUND.length; i++) {
    const F = wallFace(ROUND[i], ROUND[i + 1]);
    if (F.length > 2 && i !== EAST.length - 1) brackets(out, F, 16.04, 0.24, 0.18, 0.7, 0.62, 0.24, STONE, 'stone');
  }
}

/** The middle of the front: door and steps, balcony, Palladian window, carved arch, inscription and pediment. */
function middle(out, detail) {
  const F = facade([0, 20.2], [1, 0]);
  for (const s of [-1, 1]) pair(out, F, s * 3.8, detail, { round: true, w: 0.95 });
  // Wall behind, up to the pediment.
  flat(out, 'brick', F, -3, 3, 9.45, 14.3, 0, BRICK);
  flat(out, 'stone', F, -4.6, 4.6, 14.3, 18.35, 0.02, STONE);
  for (const s of [-1, 1]) flat(out, 'stone', facade([s * 4.6, 18], [0, -s]), s > 0 ? -2.2 : -3, s > 0 ? 3 : 2.2, EAVES, 18.4, 0, STONE);
  if (detail > 1) stud(out, 'stone', F, -4.75, 4.75, 18.1, 18.4, 0, 0.3, PALE, { bottom: true });
  pediment(out, F, 0, 5, 18.4, 1.95, 0.75, 3, detail, { stone: STONE, color: PALE, roof: LEAD, roofSlot: 'iron', slot: 'stone', wallSlot: 'stone', t: 0.45, set: 0.4 });
  face(out, 'stone', [F.P(-5, 18.4, 0), F.P(-5, 18.4, 0.75), F.P(5, 18.4, 0.75), F.P(5, 18.4, 0)], DOWN, PALE);
  // Steps and cheeks.
  stairs(out, 'stone', F, -2.3, 2.3, 0, 1.2, 0.3, 3, pick(detail, 1, 2, 4, 7), PALE);
  for (const s of [-1, 1]) {
    const [a, b] = [s * 2.25, s * 3.4].sort((p, q) => p - q);
    stud(out, 'stone', F, a, b, -1.5, 1.3, 0, 2.6, STONE);
    if (detail > 1) {
      const [x, , z] = F.P(s * 2.85, 0, 2);
      lathe(out, 'iron', [x, z], [[1.3, 0.2, 0.2], [1.7, 0.08, 0.08], [3.7, 0.06, 0.06]], detail > 2 ? 6 : 4, BLACK);
      lathe(out, 'iron', [x, z], [[3.65, 0.08, 0.08], [3.9, 0.24, 0.24], [4.1, 0.2, 0.2], [4.2, 0.02, 0.02]], detail > 2 ? 8 : 4, WHITE);
    }
  }
  if (detail < 2) {
    flat(out, 'glass', F, -1.2, 1.2, 1.2, 5.6, 0.12, DOOR);
    flat(out, 'glass', F, -0.8, 0.8, 9.3, 13, 0.14, GLASS);
    return flat(out, 'stone', F, -2.1, 2.1, 14.6, 16.6, 0.3, DEEP);
  }
  // Doorway.
  const hole = arch(0, 1.25, 1.2, 5.75, 0.3, 3),
    frame = arch(0, 1.95, 1.2, 6.1, 0.7, 3);
  pane(out, 'glass', F, hole, 0.06, DOOR);
  reveal(out, 'stone', F, frame, hole, 0.35, 0.35, STONE);
  reveal(out, 'stone', F, hole, hole, 0.35, 0.05, DEEP);
  reveal(out, 'stone', F, frame, frame, 0, 0.35, STONE);
  flat(out, 'iron', F, -1.2, 1.2, 5, 5.12, 0.1, FRAME);
  if (detail > 2) {
    for (const s of [-1, 1]) flat(out, 'iron', F, s * 0.6 - 0.45, s * 0.6 + 0.45, 1.5, 4.7, 0.1, rgb('3d3a36'));
    stud(out, 'stone', F, -0.45, 0.45, 5.7, 7.35, 0.3, 0.75, PALE, { bottom: true });
    for (const s of [-1, 1]) stud(out, 'stone', F, s * 1.6 - 0.3, s * 1.6 + 0.3, 1.2, 1.9, 0.3, 0.5, PALE);
  }
  // Balcony.
  stud(out, 'stone', F, -2.85, 2.85, 8.45, L1 + 0.05, 0.4, 1.25, PALE, { bottom: true });
  for (const s of [1, -1]) {
    const G = facade([0, 20.2 + 1.18], [1, 0]);
    face(out, 'iron', [G.P(-2.8, 9.75, 0), G.P(2.8, 9.75, 0), G.P(2.8, 9.85, 0), G.P(-2.8, 9.85, 0)], out3(G, s), BLACK);
    face(out, 'iron', [G.P(-2.8, 8.95, 0), G.P(2.8, 8.95, 0), G.P(2.8, 9.05, 0), G.P(-2.8, 9.05, 0)], out3(G, s), BLACK);
    const n = detail > 2 ? 22 : 8;
    for (const i of range(n)) {
      const u = -2.7 + (5.4 * (i + 0.5)) / n;
      face(out, 'iron', [G.P(u - 0.04, L1 + 0.05, 0), G.P(u + 0.04, L1 + 0.05, 0), G.P(u + 0.04, 9.8, 0), G.P(u - 0.04, 9.8, 0)], out3(G, s), BLACK);
    }
  }
  // Palladian window.
  for (const s of [-1, 1]) {
    flat(out, 'stone', F, s * 1.65 - 0.65, s * 1.65 + 0.65, 9.45, 12, 0.08, STONE);
    flat(out, 'stone', F, s * 1.65 - 0.36, s * 1.65 + 0.36, 9.6, 11.7, 0.1, DEEP);
    stud(out, 'stone', F, s * 1.62 - 0.85, s * 1.62 + 0.85, 12, 12.45, 0, 0.3, PALE, { bottom: true });
    for (const u of [1.05, 2.25]) stud(out, 'stone', F, s * u - 0.15, s * u + 0.15, 9.45, 12, 0, 0.24, PALE, { top: false });
    if (detail > 2) {
      pane(out, 'stone', F, ring(s * 2.25, 13.35, 0.42, 0.52, 12), 0.1, DEEP);
      hoop(out, 'stone', F, s * 2.25, 13.35, 0.42, 0.52, 0.16, 0.2, 12, PALE);
    }
  }
  const g = arch(0, 0.85, 9.3, 12.4, 0.85, detail > 2 ? 5 : 2),
    h = arch(0, 1.4, 9.3, 12.4, 1.4, detail > 2 ? 5 : 2);
  pane(out, 'glass', F, g, 0.08, GLASS);
  reveal(out, 'stone', F, h, g, 0.32, 0.32, STONE);
  reveal(out, 'stone', F, g, g, 0.32, 0.07, DEEP);
  reveal(out, 'stone', F, h, h, 0, 0.32, PALE);
  stud(out, 'stone', F, -0.25, 0.25, 13.1, 14.25, 0, 0.5, PALE, { bottom: true });
  for (const u of [-0.28, 0.28]) flat(out, 'glass', F, u - 0.05, u + 0.05, 9.3, 13.1, 0.13, FRAME);
  for (const y of [10.35, 11.4, 12.4]) flat(out, 'glass', F, -0.85, 0.85, y - 0.05, y + 0.05, 0.14, FRAME);
  // The great arch and its carving.
  stud(out, 'stone', F, -2.9, 2.9, 14.2, 14.55, 0, 0.4, PALE, { bottom: true });
  const n = detail > 2 ? 9 : 4,
    A = arch(0, 2.62, 14.55, 14.6, 2.62, n),
    B = arch(0, 2, 14.55, 14.6, 2, n),
    C = arch(0, 1.15, 14.55, 14.6, 1.15, n);
  reveal(out, 'stone', F, A, B, 0.7, 0.7, PALE);
  reveal(out, 'stone', F, A, A, 0.02, 0.7, PALE);
  reveal(out, 'stone', F, B, B, 0.7, 0.05, DEEP);
  reveal(out, 'stone', F, B, C, 0.1, 0.1, DEEP);
  reveal(out, 'stone', F, C, arch(0, 0.95, 14.55, 14.6, 0.95, n), 0.3, 0.3, PALE);
  reveal(out, 'stone', F, C, C, 0.1, 0.3, PALE);
  stud(out, 'stone', F, -0.3, 0.3, 16.3, 17.5, 0.05, 0.95, PALE, { bottom: true });
  if (detail < 3) return;
  for (const i of range(9)) {
    const a = (Math.PI * (i + 0.5)) / 9;
    pane(out, 'stone', F, ring(-1.57 * Math.cos(a), 14.6 + 1.57 * Math.sin(a), 0.24, 0.24, 6), 0.2, i % 2 ? PALE : STONE);
  }
  pane(out, 'stone', F, ring(0, 15.05, 0.34, 0.34, 10), 0.24, PALE);
  // "DEDICATED TO ART", as a line of small raised strokes; the bronze wreath and medallion in the pediment.
  for (const i of range(16)) if (i !== 9 && i !== 12) flat(out, 'stone', F, -2.55 + i * 0.32, -2.37 + i * 0.32, 17.62, 17.92, 0.1, PALE);
  const Q = facade([0, 20.55], [1, 0]);
  pane(out, 'iron', Q, ring(0, 19.2, 0.46, 0.46, 14), 0.2, GREEN);
  hoop(out, 'iron', Q, 0, 19.2, 0.46, 0.46, 0.12, 0.28, 14, BLACK);
  for (const s of [-1, 1]) for (const k of range(6)) pane(out, 'iron', Q, ring(s * (0.85 + k * 0.36), 18.95 - k * 0.04, 0.2, 0.26 - k * 0.025, 6), 0.1, k % 2 ? GREEN : BLACK);
  for (const s of [-1, 1]) for (const [dx, h2] of [[-0.35, 0.75], [0, 1.05], [0.35, 0.75]]) figure(out, F.P(s * 3.8 + dx, BLOCK, 0.1), h2, 3, { slot: 'iron', color: GREEN });
}

/** One face of a corner pavilion: two pairs, a window on each floor, a medallion. `half` is the face's half width. */
function pavilion(out, F, u, half, detail) {
  const e = half - 1.05;
  for (const s of [-1, 1]) pair(out, F, u + s * e, detail);
  light(out, F, u, 3.1, 1.75, 3.45, detail, { head: 'bow' });
  light(out, F, u, 9.15, 1.15, 3.1, detail, { gable: true });
  if (detail > 2) {
    pane(out, 'stone', F, ring(u, 15.2, 0.55, 0.55, 14), 0.24, DEEP);
    hoop(out, 'stone', F, u, 15.2, 0.55, 0.55, 0.2, 0.36, 14, PALE);
  }
  bow(out, F, u, half - 0.1, detail);
}

function build(out0, detail) {
  const out = placed(out0, { x: CX });
  walls(out, detail);
  const south = facade([0, 20], [1, 0]),
    wing = facade([0, 19.3], [1, 0]);
  // Roof: slopes to a flat deck, the higher gallery at the back.
  sweep(out, 'slate', rect(-15, -17.2, 15.3, 19.3), [[0.35, EAVES], [-0.1, 17.1], [-1.4, 19.5]], SLATE);
  if (detail > 1) sweep(out, 'iron', rect(-13.6, -15.8, 13.9, 17.9), [[0.12, 19.4], [0.12, 19.62], [-0.2, 19.62]], LEAD);
  cap(out, 'iron', rect(-13.65, -15.85, 13.95, 17.95), 19.5, DECK);
  sweep(out, 'iron', rect(-13, -15.4, 13.3, -4.8), [[0, 19.4], [0, 20.2], [-3, 21.5]], DECK);
  cap(out, 'iron', rect(-10, -12.4, 10.3, -7.8), 21.5, DECK);
  if (detail > 1) {
    block(out, 'iron', -9.5, -3, -5.6, 0, 19.5, 20.8, LEAD);
    block(out, 'iron', 4.2, -3, 7.8, -0.8, 19.5, 20.7, LEAD);
  }
  // Mansards of the pavilions and of the middle.
  const corner = [[0, BLOCK - 0.8], [0.45, 18.6], [0.8, 20.6], [1, 22.2]];
  const run = detail > 1 ? corner : [corner[0], corner[1], corner[3]];
  mansard(out, [-15.6, 13.4, -9.3, 19.6], [-14.2, 14.7, -10.6, 18], run, detail);
  mansard(out, [9.3, 13.4, 15.6, 19.6], [10.6, 14.7, 14.2, 18], run, detail);
  mansard(out, [-15.6, -16.8, -10.2, -11.6], [-14.2, -15.6, -11.7, -13], run, detail);
  const dome = [[0, 17.4], [0.03, 19], [0.12, 20.9], [0.26, 22.6], [0.48, 24.2], [0.74, 25.25], [1, 25.8]];
  mansard(out, [-4.5, 9.8, 4.5, 18.7], [-1.95, 12.6, 1.95, 16.4], detail > 1 ? dome : detail ? [dome[0], dome[3], dome[4], dome[6]] : [dome[0], dome[3], dome[6]], detail, { crest: 1.1, tall: 2.1 });
  if (detail === 0) {
    const F = facade([0, 19.9], [1, 0]);
    for (const [a, b] of [[-15.9, -9.2], [9.2, 15.9]]) block(out, 'stone', a, 13.6, b, 20.3, 15.9, 18.1, STONE);
    block(out, 'stone', -4.8, 17, 4.8, 20.6, L0, 18.4, STONE);
    pediment(out, facade([0, 20.6], [1, 0]), 0, 5, 18.4, 1.9, 0, 2.5, 0, { stone: STONE, color: PALE, roof: LEAD, roofSlot: 'iron' });
    for (const u of [-12.5, -6.95, 6.95, 12.5]) for (const [y, h] of [[3.2, 3], [9.8, 2.8]]) flat(out, 'glass', F, u - 0.8, u + 0.8, y, y + h, 0.12, GLASS);
    const G = facade([-15.7, 0], [0, 1]);
    for (const [y, h] of [[3.2, 3], [9.8, 2.8]]) for (const z of [-8, 0, 8]) flat(out, 'glass', G, z - 2.6, z + 2.6, y, y + h, 0.12, DEEP);
    flat(out, 'glass', facade([0, 20.6], [1, 0]), -1.2, 1.2, 1.2, 5.6, 0.12, DOOR);
    return;
  }
  middle(out, detail);
  // Front: corner pavilions and the single bays between.
  for (const s of [-1, 1]) {
    pavilion(out, south, s * 12.5, 3.4, detail);
    light(out, wing, s * 6.95, 3.1, 1.75, 3.45, detail, { head: 'bow' });
    light(out, wing, s * 6.95, 9.15, 1.15, 3.2, detail);
    swag(out, wing, s * 6.95, 13.75, 1.05, detail);
  }
  // 17th Street: corner pavilion, seven bays with a statue niche at each end, the back pavilion.
  const west = facade([-15, 0], [0, 1]),
    face2 = facade([-15.9, 0], [0, 1]);
  pavilion(out, face2, 17.4, 2.6, detail);
  pavilion(out, face2, -14.55, 2.6, detail);
  for (const i of range(7)) {
    const z = 12.7 - i * 3.75,
      end = i === 0 || i === 6;
    light(out, west, z, 3.1, 1.75, 3.45, detail, { head: 'bow', niche: end });
    light(out, west, z, 9.4, 1.25, 3, detail, { niche: end });
    swag(out, west, z, 13.75, 1.05, detail);
    if (end && detail > 1) figure(out, west.P(z, 9.75, 0.28), 1.75, detail, { slot: 'stone', color: WHITE });
  }
  const rear = facade([0, -17.2], [-1, 0]);
  for (const s of [-1, 1]) stud(out, 'stone', rear, 12.7 + s * 1.9 - 0.95, 12.7 + s * 1.9 + 0.95, EAVES, BLOCK, -0.6, 0.6, STONE);
  bow(out, rear, 12.7, 2.6, detail);
  // The short east face beside the neighbouring house.
  const east = facade([15.9, 0], [0, -1]);
  bow(out, east, -17.4, 2.5, detail);
  for (const s of [-1, 1]) pair(out, east, -17.4 + s * 1.5, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'brick', 'slate', 'iron', 'glass'] });
export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
