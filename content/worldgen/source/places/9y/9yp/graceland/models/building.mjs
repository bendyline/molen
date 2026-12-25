/**
 * Graceland, Memphis (Furbringer and Ehrman, 1939): a two-storey Colonial Revival house of tan limestone with a white portico of four
 * columns, its low white wings, the rear additions and the trophy building, the kidney-shaped pool, the Meditation Garden with its
 * fountain and curved pergola, and, down the lawn, the fieldstone wall and the music gates on the boulevard.
 *
 * Frame (footprint.json): the house faces +Z (west, to the boulevard), +X is south. Y = 0 is the ground at the house, 88.0 m; the lawn
 * falls about ten metres to the wall. Plan and heights from the 2017 airborne laser survey, the map and aerial photographs, fronts from
 * photographs. The graves are plain slabs without names, and the gates show only their staves and notes.
 */
import { beam, sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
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
  stone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.75 },
  roof: { slot: 'roof', graph: 'slate', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};

const TAN = rgb('bfae93'),
  TAN2 = rgb('a8967a'),
  WALLSTONE = rgb('b3a08d'),
  BRICK = rgb('7e4a3d'),
  BUFF = rgb('b8976f');
const WHITE = rgb('ebe9e2'),
  CREAM = rgb('dcd9d0'),
  SHADE = rgb('b9b8b2');
const SHINGLE = rgb('655850'),
  FLAT = rgb('c9c7c1');
const GREEN = rgb('24382f'),
  TEAL = rgb('1f6a63'),
  BLACK = rgb('24272a'),
  PANE = rgb('48545a'),
  BARS = rgb('d9dad6');
const WATER = rgb('3f9aa0'),
  FOUNT = rgb('58a9bd'),
  FLAG = rgb('b9a084'),
  LAWN = rgb('66794a'),
  BRONZE = rgb('4a3d33'),
  GRANITE = rgb('9a9790');

/** Roof with two slopes over a rectangle. `axis` is the ridge's direction, `y` the wall top, `over` the overhang. */
function gable(out, x0, z0, x1, z1, y, Y, axis, detail, { over = 0.4, ends = [1, 1], wall = 'trim', tint = WHITE, color = SHINGLE, at = null, t = 0.2 } = {}) {
  const P = axis === 'x' ? (a, h, b) => [a, h, b] : (a, h, b) => [b, h, a];
  const [a0, a1, b0, b1] = axis === 'x' ? [x0, x1, z0, z1] : [z0, z1, x0, x1];
  const m = at ?? (b0 + b1) / 2;
  const [A0, A1] = [a0 - (ends[0] ? over : 0), a1 + (ends[1] ? over : 0)];
  for (const [b, s] of [[b0, -1], [b1, 1]]) {
    const k = (Y - y) / Math.abs(m - b),
      e = b + s * over,
      ye = y - over * k;
    face(out, 'roof', [P(A0, ye, e), P(A1, ye, e), P(A1, Y, m), P(A0, Y, m)], UP, color);
    face(out, 'trim', [P(A0, ye - t, e), P(A1, ye - t, e), P(A1, ye, e), P(A0, ye, e)], P(0, 0, s), tint);
    face(out, 'trim', [P(A0, ye - t, e), P(A1, ye - t, e), P(A1, ye - t, b), P(A0, ye - t, b)], DOWN, SHADE);
    for (const [i, a, dir] of [[0, A0, -1], [1, A1, 1]]) {
      if (!ends[i]) continue;
      face(out, 'trim', [P(a, ye - t, e), P(a, ye, e), P(a, Y, m), P(a, Y - t * 1.2, m)], P(dir, 0, 0), tint);
      if (detail > 1) face(out, 'trim', [P(a, ye - t, e), P(a, Y - t * 1.2, m), P(a - dir * over, Y - t * 1.2, m), P(a - dir * over, ye - t, e)], DOWN, SHADE);
    }
  }
  for (const [i, a, dir] of [[0, a0, -1], [1, a1, 1]]) if (ends[i]) face(out, wall, [P(a, y - t * 2, b0), P(a, y, b0), P(a, Y - 0.06, m), P(a, y, b1), P(a, y - t * 2, b1)], P(dir, 0, 0), tint);
}

/** Window with dark green shutters and the ornamental grille. */
function shuttered(out, F, u, low, w, h, detail, { arch: crown = false, d = 0 } = {}) {
  if (detail < 1) return;
  win(out, F, u, low, w, h, detail, { color: WHITE, frame: 0.1, glass: PANE, bar: BARS, bars: [2, 3], d, depth: 0.1 });
  if (detail < 2) return flat(out, 'trim', F, u - w / 2 - 0.6, u + w / 2 + 0.6, low, low + h, d + 0.1, GREEN);
  for (const s of [-1, 1]) {
    const [a, b] = [u + s * (w / 2 + 0.08), u + s * (w / 2 + 0.62)].sort((p, q) => p - q);
    stud(out, 'trim', F, a, b, low - 0.05, low + h + 0.05, d, d + 0.1, GREEN);
    if (detail > 2) for (const i of range(2)) flat(out, 'trim', F, a + 0.08, b - 0.08, low + 0.08 + (i * h) / 2, low - 0.08 + ((i + 1) * h) / 2, d + 0.13, BLACK);
  }
  if (crown) {
    const n = detail > 2 ? 8 : 4,
      r = w / 2 + 0.1,
      y = low + h + 0.1;
    const half = (R) => range(n + 1).map((i) => [u - R * Math.cos((Math.PI * i) / n), y + R * Math.sin((Math.PI * i) / n)]);
    if (detail > 2) pane(out, 'stone', F, half(r + 0.36), d + 0.05, TAN2);
    pane(out, 'trim', F, half(r), d + 0.1, WHITE);
  }
}

function house(out, detail) {
  const [x0, x1, z0, z1] = [-5.9, 13.4, -6.3, 4.6],
    [T, R, M] = [6.35, 9.55, -0.85];
  const F = facade([0, z1], [1, 0]),
    B = facade([0, z0], [-1, 0]),
    N = facade([x0, 0], [0, 1]),
    S = facade([x1, 0], [0, -1]);
  const low = -3;
  // Front and sides in stone, the back in white plaster.
  flat(out, 'stone', F, x0, 0.5, low, 5.75, 0, TAN);
  flat(out, 'stone', F, 6.7, x1, low, 5.75, 0, TAN);
  flat(out, 'trim', F, 0.5, 6.7, low, T, 0, WHITE);
  flat(out, 'stone', N, z0, z1, low, T, 0, TAN);
  flat(out, 'stone', S, -z1, -z0, low, T, 0, TAN);
  flat(out, 'trim', B, -x1, -x0, low, T, 0, WHITE);
  for (const [a, b] of [[x0, 0.5], [6.7, x1]]) stud(out, 'trim', F, a, b, 5.75, T, 0, 0.14, WHITE, { bottom: true, top: false });
  gable(out, x0, z0, x1, z1, T, R, 'x', detail, { over: 0.45, wall: 'stone', tint: WHITE, at: M });
  if (detail > 0) for (const [G, u] of [[N, M], [S, -M]]) face(out, 'stone', [G.P(u - 5.3, T, 0.03), G.P(u + 5.3, T, 0.03), G.P(u, R - 0.32, 0.03)], out3(G), TAN);
  // Chimneys.
  block(out, 'stone', x0 - 1, M - 1.1, x0 + 0.02, M + 1.1, low, 8.3, TAN2, { top: true });
  block(out, 'stone', x0 - 0.95, M - 0.85, x0 + 0.1, M + 0.85, 8.2, 10.9, TAN2);
  if (detail > 0) block(out, 'stone', 7, -4.4, 8.3, -2.8, 7, 10.2, TAN2);
  // Windows.
  for (const u of [-3.95, -0.75, 7.95, 11.4]) {
    shuttered(out, F, u, 4, 1.1, 1.5, detail);
    shuttered(out, F, u, u === -0.75 || u === 7.95 ? 0.6 : 1, 1.1, u === -0.75 || u === 7.95 ? 2.3 : 1.9, detail, { arch: true });
  }
  if (detail > 0) {
    shuttered(out, S, -1.9, 4, 1, 1.5, detail);
    shuttered(out, S, 3.6, 4, 1, 1.5, detail);
    if (detail > 1) for (const [G, u] of [[S, -M], [N, -99]]) if (u > -9) pane(out, 'glass', G, ring(u, 7.7, 0.42, 0.42, 10), 0.12, PANE);
    for (const u of [-10.9, -9.2]) win(out, B, u, 3.9, 0.95, 1.5, detail, { color: WHITE, frame: 0.1, glass: PANE, bar: BARS, bars: [1, 2] });
    win(out, B, 1.6, 3.9, 0.95, 1.5, detail, { color: WHITE, frame: 0.1, glass: PANE, bar: BARS, bars: [1, 2] });
  }
  // Dormer on the back slope.
  if (detail > 1) {
    block(out, 'trim', -1.4, -4.7, -0.1, -2.4, 7, 8.6, WHITE, { top: false });
    gable(out, -1.4, -4.7, -0.1, -2, 8.5, 8.95, 'z', detail, { over: 0.15, ends: [1, 0], t: 0.1 });
    win(out, facade([0, -4.7], [-1, 0]), 0.75, 7.55, 0.7, 0.8, detail, { color: WHITE, frame: 0.08, glass: PANE, bar: BARS, bars: [1, 2], sill: false });
  }
  // Rear gable and the stair tower beside it.
  block(out, 'trim', 0.5, -8.7, 8.2, z0 + 0.3, low, 6.4, WHITE, { top: false });
  gable(out, 0.5, -8.7, 8.2, -2.4, 6.4, 8.3, 'z', detail, { over: 0.35, ends: [1, 0] });
  const G = facade([0, -8.7], [-1, 0]);
  if (detail > 1) {
    pane(out, 'glass', G, arch(-4.35, 0.8, 6.6, 6.62, 0.72, detail > 2 ? 8 : 4), 0.08, SHADE);
    win(out, G, -6.6, 4, 0.8, 1.5, detail, { color: WHITE, frame: 0.1, glass: PANE, bar: BARS, bars: [1, 2] });
  }
  block(out, 'trim', 0, -11.4, 1.9, -8.4, low, 5.7, WHITE, { topSlot: 'roof', topColor: FLAT });
}

function portico(out, detail) {
  const F = facade([0, 4.6], [1, 0]);
  const [a, b, cx, y] = [0.55, 6.65, 3.6, 0.38];
  // Brick terrace, steps, planters.
  block(out, 'stone', -1.3, 4.5, 8.5, 10.4, -3, 0.12, FLAG);
  block(out, 'stone', 0.2, 4.4, 7, 8.4, -1, y, FLAG);
  if (detail > 0) {
    stairs(out, 'stone', facade([0, 10.4], [1, 0]), 1.5, 5.7, -0.75, 0.12, 0, 1.3, 3, TAN);
    for (const x of [0.75, 6.45]) block(out, 'stone', x - 0.6, 10.2, x + 0.6, 11.6, -2, 0.3, TAN2, { topColor: WHITE });
  }
  // Entablature and ceiling.
  const [u, v, z] = [5.5, 6.5, 8];
  block(out, 'trim', a, 4.5, b, z, u, v, WHITE, { bottom: true, top: false });
  if (detail > 1) stud(out, 'trim', facade([0, z], [1, 0]), a - 0.2, b + 0.2, 6.28, v, -3, 0.22, WHITE, { bottom: true });
  pediment(out, facade([0, z], [1, 0]), cx, (b - a) / 2 + 0.45, v, 1.95, 0.35, 9.2, detail, { stone: WHITE, color: WHITE, roof: SHINGLE, wallSlot: 'trim', t: 0.34, set: 0.4 });
  if (detail > 0) for (const s of [-1, 1]) {
    // Closed eaves of the pediment's roof.
    const x = cx + s * ((b - a) / 2 + 0.45);
    face(out, 'trim', [[x, v, 4.2], [x, v, z + 0.35], [cx + s * 3, v, z + 0.35], [cx + s * 3, v, 4.2]], DOWN, SHADE);
  }
  if (detail > 1) pane(out, 'glass', facade([0, z], [1, 0]), ring(cx, 7.25, 0.34, 0.26, 10), 0.06, BLACK);
  // Two pairs of columns, and pilasters on the wall behind them.
  for (const x of [a + 0.42, a + 1.6, b - 1.6, b - 0.42]) column(out, [x, z - 0.42], 0.31, y, u, detail, { color: WHITE, tip: CREAM, cap: 0.62, base: 0.3 });
  if (detail > 0) for (const x of [a + 0.4, b - 0.4]) pilaster(out, F, x, 0.28, y, u, 0.16, detail, { color: WHITE, tip: CREAM, cap: 0.6, base: 0.3 });
  if (detail < 1) return;
  // Door with its broken pediment, and the balcony over it.
  flat(out, 'glass', F, cx - 0.55, cx + 0.55, y, 2.7, 0.1, BLACK);
  if (detail < 2) return;
  for (const s of [-1, 1]) {
    stud(out, 'trim', F, cx + s * 1.25 - 0.2, cx + s * 1.25 + 0.2, y, 3.05, 0, 0.3, WHITE);
    flat(out, 'glass', F, cx + s * 0.82 - 0.2, cx + s * 0.82 + 0.2, y + 0.5, 2.7, 0.1, PANE);
  }
  stud(out, 'trim', F, cx - 1.65, cx + 1.65, 3.05, 3.3, 0, 0.42, WHITE, { bottom: true });
  pane(out, 'trim', F, [[cx - 1.5, 3.3], ...range(7).map((i) => [cx - 1.2 + i * 0.4, 3.35 + 0.42 * Math.sin((Math.PI * (i + 0.5)) / 7)]), [cx + 1.5, 3.3]], 0.3, WHITE);
  win(out, F, cx, 3.95, 0.9, 1.4, detail, { color: WHITE, frame: 0.12, glass: PANE, bar: BARS, bars: [1, 3], sill: false });
  if (detail > 2) {
    for (const h of [3.92, 4.6]) stud(out, 'trim', F, cx - 0.95, cx + 0.95, h - 0.03, h + 0.03, 0.42, 0.5, BLACK, { bottom: true });
    for (const i of range(13)) flat(out, 'trim', F, cx - 0.93 + i * 0.155 - 0.015, cx - 0.93 + i * 0.155 + 0.015, 3.95, 4.58, 0.46, BLACK);
    // Lantern on its chain.
    lathe(out, 'trim', [cx, 6.3], [[3.1, 0.12, 0.12], [3.3, 0.26, 0.26], [3.6, 0.26, 0.26], [3.85, 0.06, 0.06]], 8, BLACK);
    strut(out, 'trim', [cx, 3.8, 6.3], [cx, 5.5, 6.3], 0.05, BLACK);
    for (const s of [-1, 1]) lion(out, cx + s * 2.85, 0.3, 10.9, detail);
  }
}

/** A seated lion in white, on its pier. */
function lion(out, x, y, z) {
  block(out, 'trim', x - 0.3, z - 0.55, x + 0.3, z + 0.5, y, y + 0.08, WHITE);
  extrude(out, 'trim', [[x - 0.2, z - 0.45], [x - 0.2, z + 0.15], [x + 0.2, z + 0.15], [x + 0.2, z - 0.45]], y + 0.08, y + 0.4, WHITE);
  beam(out, 'trim', [x, y + 0.25, z - 0.25], [x, y + 0.85, z + 0.15], 0.34, 0.34, WHITE);
  sphere(out, 'trim', [x, y + 0.98, z + 0.2], [0.24, 0.26, 0.24], WHITE, 8, 5);
  for (const s of [-1, 1]) block(out, 'trim', x + s * 0.13 - 0.06, z + 0.2, x + s * 0.13 + 0.06, z + 0.36, y + 0.08, y + 0.7, WHITE);
}

function wings(out, detail) {
  const low = -3.5;
  const W = { color: WHITE, frame: 0.12, glass: PANE, bar: WHITE, bars: [2, 1] };
  // South wing with its triple window.
  block(out, 'trim', 13.3, -0.7, 18.4, 4.3, low, 3.6, WHITE, { top: false });
  gable(out, 13.4, -0.7, 18.4, 4.3, 3.55, 4.95, 'x', detail, { over: 0.35, ends: [0, 1], at: 1.4 });
  const F = facade([0, 4.3], [1, 0]);
  if (detail > 0) for (const i of range(3)) win(out, F, 14.9 + i * 1.02, 0.75, 0.9, 1.7, detail, W);
  // North: the lower link, then the long wing with a small gable to the front.
  block(out, 'trim', -12.4, -6.2, -5.8, 0.9, low, 3.3, WHITE, { top: false });
  gable(out, -12.4, -6.2, -5.9, 0.9, 3.25, 5.2, 'x', detail, { over: 0.35, ends: [1, 0] });
  block(out, 'trim', -24.4, -10.8, -12.3, 0.8, low, 2.75, WHITE, { top: false });
  gable(out, -24.4, -8.6, -12.4, 0.8, 2.7, 4.45, 'x', detail, { over: 0.4, ends: [1, 1] });
  gable(out, -23, -10.8, -13.2, -4, 2.72, 4.7, 'z', detail, { over: 0.35, ends: [1, 0] });
  gable(out, -23.6, -2, -19.4, 1.1, 2.7, 3.85, 'z', detail, { over: 0.3, ends: [0, 1] });
  block(out, 'trim', -23.6, -0.5, -19.4, 1.1, low, 2.7, WHITE, { top: false });
  if (detail > 0) {
    const L = facade([0, 1.1], [1, 0]),
      K = facade([0, 0.8], [1, 0]),
      J = facade([0, 0.9], [1, 0]);
    win(out, L, -21.5, 0.5, 1.6, 1.4, detail, W);
    for (const u of [-17.6, -14.6]) win(out, K, u, 0.6, 1.1, 1.4, detail, W);
    for (const u of [-10.4, -7.8]) shuttered(out, J, u, 0.8, 1, 1.5, detail);
  }
  // Rear additions with flat roofs: the den, the porch beside it, the offices.
  const lip = detail > 1 ? 0.25 : 0;
  const slab = (x0, z0, x1, z1, Y, o = {}) => {
    block(out, 'trim', x0, z0, x1, z1, low, Y - lip, WHITE, { topSlot: 'roof', topColor: FLAT });
    if (lip) block(out, 'trim', x0 - 0.25, z0 - 0.25, x1 + 0.25, z1 + (o.back ?? 0), Y - lip, Y, WHITE, { bottom: true, topSlot: 'roof', topColor: FLAT });
  };
  slab(-11.8, -12.5, 0.2, -6, 3.65);
  slab(1.7, -12.4, 6.9, -8.5, 3);
  slab(-31, -11, -24.2, -6, 2.5);
  slab(-28, -24.6, -17.8, -10.6, 2.62);
  slab(-18, -31.5, -10.6, -10.6, 2.75);
  const B = facade([0, -12.5], [-1, 0]);
  if (detail > 0) {
    // Teal awning and the big barred windows under it.
    face(out, 'trim', [[-11.8, 2.75, -12.55], [7, 2.75, -12.55], [7, 2.2, -13.95], [-11.8, 2.2, -13.95]], [0, 1, -0.4], TEAL);
    face(out, 'trim', [[-11.8, 2.7, -12.55], [7, 2.7, -12.55], [7, 2.15, -13.95], [-11.8, 2.15, -13.95]], [0, -1, 0.4], TEAL);
    if (detail > 1) flat(out, 'trim', facade([0, -13.95], [-1, 0]), -7, 11.8, 1.95, 2.22, 0.01, TEAL);
    for (const [u, w] of [[2.6, 2.6], [6.1, 2.2], [9.9, 2.8]]) win(out, B, u, 0.7, w, 1.3, detail, { color: WHITE, frame: 0.08, glass: BLACK, bar: SHADE, bars: [5, 1] });
    for (const u of [-14.2, -17.4]) win(out, facade([0, -24.6], [-1, 0]), -u + 5, 0.4, 1.1, 1.5, detail, W);
    for (const u of [14, 18.5, 23, 27.5]) win(out, facade([-10.6, 0], [0, -1]), u, 0.6, 1.4, 1.3, detail, W);
  }
  if (detail > 2) rail(out, [[0.1, -12.6], [-11.9, -12.6], [-11.9, -7]], 3.65, 0.95);
}

/** An iron railing along a path. */
function rail(out, path, y, h) {
  for (const i of range(path.length - 1)) {
    const [a, b] = [path[i], path[i + 1]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = Math.max(1, Math.round(l / 1.6)),
      at = (t, Y) => [a[0] + (b[0] - a[0]) * t, Y, a[1] + (b[1] - a[1]) * t];
    for (const k of [0.12, 1]) strut(out, 'trim', at(0, y + h * k), at(1, y + h * k), 0.06, BLACK);
    for (const j of range(n + 1)) strut(out, 'trim', at(j / n, y), at(j / n, y + h), 0.06, BLACK);
    for (const j of range(n * 5)) if (j % 5) strut(out, 'trim', at(j / (n * 5), y + h * 0.12), at(j / (n * 5), y + h), 0.03, BLACK);
  }
}

/** The trophy building south of the house, its gable to the pool. */
function trophy(out, detail) {
  const low = -4.5;
  block(out, 'trim', 18.3, 0.1, 25, 4.6, low, 1.7, WHITE, { top: false });
  gable(out, 18.4, -0.2, 25.2, 4.6, 1.65, 2.6, 'x', detail, { over: 0.35, ends: [0, 0] });
  block(out, 'trim', 24.9, -8.7, 50.7, 4.6, low, 1.65, WHITE, { top: false });
  gable(out, 24.9, -8.7, 50.7, 4.6, 1.65, 3.55, 'x', detail, { over: 0.45, ends: [1, 1], at: -3.2 });
  block(out, 'trim', 24.9, -13.5, 31.1, -8, low, 2.1, WHITE, { top: false });
  gable(out, 24.9, -13.5, 31.1, -3.4, 2.05, 3.5, 'z', detail, { over: 0.4, ends: [1, 0] });
  block(out, 'trim', 43.6, -14.2, 50.6, -8, low, 1.95, WHITE, { top: false });
  gable(out, 43.6, -14.2, 50.6, -3.4, 1.9, 3.3, 'z', detail, { over: 0.4, ends: [1, 0] });
  if (detail < 1) return;
  const S = facade([50.7, 0], [0, -1]),
    F = facade([0, 4.6], [1, 0]);
  // Red brick foot, the dark bow window, doors, the awning.
  if (detail > 1) stud(out, 'stone', S, -4.6, 8.7, -3, -1.05, 0, 0.1, BRICK);
  extrude(out, 'glass', [[50.6, -2.4], [51.3, -1.9], [51.3, 1.6], [50.6, 2.1]].reverse(), -0.55, 1.15, BLACK, { top: true, bottom: true });
  if (detail > 1) {
    const E = facade([51.3, 0], [0, -1]);
    for (const i of range(8)) flat(out, 'trim', E, -1.6 + i * 0.5 - 0.03, -1.6 + i * 0.5 + 0.03, -0.55, 1.15, 0.05, SHADE);
  }
  flat(out, 'glass', S, -4.2, -3, -1.0, 1.0, 0.12, BLACK);
  face(out, 'trim', [[50.7, 1.35, -7.8], [50.7, 1.35, -4.8], [53.2, 0.9, -4.8], [53.2, 0.9, -7.8]], [0.3, 1, 0], TEAL);
  face(out, 'trim', [[50.7, 1.3, -7.8], [50.7, 1.3, -4.8], [53.2, 0.85, -4.8], [53.2, 0.85, -7.8]], [0, -1, 0], TEAL);
  if (detail > 1) {
    for (const z of [-7.7, -4.9]) strut(out, 'trim', [53.1, -2, z], [53.1, 0.9, z], 0.08, BLACK);
    for (const u of [21, 27.5, 31, 34.5, 38, 41.5, 45, 48.5]) flat(out, 'glass', F, u - 0.5, u + 0.5, -1.2, 0.8, 0.1, u % 2 ? WHITE : PANE);
    // Upright boards of the long front.
    if (detail > 2) for (const i of range(64)) flat(out, 'trim', F, 18.6 + i * 0.5, 18.66 + i * 0.5, -2.6, 1.4, 0.05, SHADE);
  }
}

const POOL = [[56.7, -2.5], [58.2, -2.6], [59, -3], [59.6, -3.6], [60.2, -4.3], [60.8, -4.8], [61.8, -5], [62.6, -4.7], [63.4, -3.8], [63.7, -2.6], [63.2, -1.3], [62.5, 0], [61.6, 1.3], [60.6, 2.2], [59.3, 2.9], [58.1, 3.1], [56.5, 2.8], [55, 2.6], [53.7, 3], [52.7, 2.6], [52, 1.4], [52.2, 0.3], [53, -1.2], [54.2, -2.3]];

function pool(out, detail) {
  const y = -1.7,
    path = [[50.6, -9.6], [64.6, -9.8], [66.4, -5.6], [70.1, -5.6], [70.1, 5.8], [66, 6.9], [52.6, 6.9], [50.6, 5]];
  const line = detail > 1 ? POOL : POOL.filter((_, i) => i % 3 === 0);
  sweep(out, 'stone', path, [[0, -4.5], [0, y]], BRICK, { closed: true });
  cap(out, 'stone', path, y, FLAG, { holes: [line] });
  cap(out, 'glass', line, y - 0.18, WATER);
  if (detail < 1) return;
  sweep(out, 'trim', line, [[0, y - 0.3], [0, y + 0.06], [0.4, y + 0.06], [0.4, y - 0.02]], CREAM, { closed: true });
  // Diving board and planters.
  if (detail < 2) return;
  beam(out, 'trim', [63.1, y + 0.5, -4.9], [65.6, y + 0.46, -7.2], 0.5, 0.07, WHITE);
  block(out, 'trim', 64.5, -6.9, 65.3, -6.1, y, y + 0.44, SHADE, { top: false });
  if (detail > 2) {
    rail(out, [[66.4, -5.5], [70, -5.5], [70, -2.4]], y, 0.9);
    rail(out, [[70, 0.2], [70, 5.7], [66, 6.8], [52.7, 6.8]], y, 0.9);
    rail(out, [[53.5, -9.6], [64.5, -9.7], [66.4, -5.5]], y, 0.9);
    for (const [x, z] of [[69.4, -2.7], [69.4, 0.5], [54.6, -4.6], [64.9, 3.2], [58, 5.9]]) {
      lathe(out, 'trim', [x, z], [[y, 0.18, 0.18], [y + 0.55, 0.3, 0.3], [y + 0.6, 0.34, 0.34]], 8, BLACK);
      sphere(out, 'trim', [x, y + 0.75, z], [0.36, 0.26, 0.36], rgb('a85a74'), 7, 4);
    }
  }
}

/** The Meditation Garden: a round fountain, plain memorial slabs in the grass, a curved pergola and its brick wall. */
function garden(out, detail) {
  const [cx, cz, y] = [76.6, -1.4, -2.35];
  const at = (r, deg, h) => [cx + r * Math.cos((deg * Math.PI) / 180), h, cz + r * Math.sin((deg * Math.PI) / 180)];
  const n = pick(detail, 6, 8, 16, 28),
    A = 66;
  const arc = (r, a = -A, b = A, k = n) => range(k + 1).map((i) => at(r, a + ((b - a) * i) / k, 0)).map((p) => [p[0], p[2]]);
  const plan = [[70.4, 4.4], [70.4, -7.6], ...arc(8.9)];
  sweep(out, 'stone', plan, [[0, -5.5], [0, y]], BRICK, { closed: true });
  cap(out, 'stone', plan, y, FLAG);
  // Grass between the fountain and the pergola.
  const lawnR = [2.75, 5.9];
  skin(out, 'stone', arc(lawnR[0], -58, 58).map(([x, z]) => [x, y + 0.06, z]), arc(lawnR[1], -58, 58).map(([x, z]) => [x, y + 0.06, z]), UP, LAWN);
  // Fountain.
  const fs = pick(detail, 8, 10, 18, 28);
  lathe(out, 'trim', [cx, cz], [[y - 0.2, 2.45, 2.45], [y + 0.35, 2.45, 2.45], [y + 0.35, 2.1, 2.1], [y + 0.2, 2.1, 2.1]], fs, CREAM, { capTop: false });
  cap(out, 'glass', range(fs).map((i) => { const p = at(2.15, (360 * i) / fs, 0); return [p[0], p[2]]; }), y + 0.24, FOUNT);
  if (detail > 1) lathe(out, 'trim', [cx, cz], [[y + 0.2, 0.25, 0.25], [y + 0.7, 0.12, 0.12], [y + 0.85, 0.5, 0.5], [y + 0.9, 0.5, 0.5]], 10, SHADE);
  // Memorial slabs, without names.
  if (detail > 0) for (const a of [-44, -22, 0, 22, 44]) {
    const o = placed(out, { x: at(4.35, a, 0)[0], y, z: at(4.35, a, 0)[2], turn: 90 - a });
    block(o, 'trim', -0.62, -1.2, 0.62, 1.2, 0, 0.2, GRANITE);
    block(o, 'trim', -0.5, -1.08, 0.5, 1.08, 0.2, 0.26, BRONZE);
  }
  // Pergola on white columns with dark capitals.
  const T = 0.25;
  const beams = pick(detail, 0, 0, 24, 46);
  if (detail < 2) {
    const [I, O] = [arc(6.6), arc(8.9)];
    for (const [h, d] of [[T + 0.15, UP], [T - 0.05, DOWN]]) skin(out, 'trim', I.map(([x, z]) => [x, h, z]), O.map(([x, z]) => [x, h, z]), d, WHITE);
    skin(out, 'trim', I.map(([x, z]) => [x, T - 0.05, z]), I.map(([x, z]) => [x, T + 0.15, z]), (i) => [cx - I[i][0], 0, cz - I[i][1]], WHITE);
  } else {
    for (const r of [7, 7.35]) {
      const I = arc(r - 0.09),
        O = arc(r + 0.09);
      skin(out, 'trim', I.map(([x, z]) => [x, T - 0.28, z]), I.map(([x, z]) => [x, T, z]), (i) => [cx - I[i][0], 0, cz - I[i][1]], WHITE);
      skin(out, 'trim', O.map(([x, z]) => [x, T - 0.28, z]), O.map(([x, z]) => [x, T, z]), (i) => [O[i][0] - cx, 0, O[i][1] - cz], WHITE);
      skin(out, 'trim', I.map(([x, z]) => [x, T - 0.28, z]), O.map(([x, z]) => [x, T - 0.28, z]), DOWN, SHADE);
      skin(out, 'trim', I.map(([x, z]) => [x, T, z]), O.map(([x, z]) => [x, T, z]), UP, WHITE);
    }
    for (const i of range(beams)) {
      const a = -A + (2 * A * (i + 0.5)) / beams;
      beam(out, 'trim', at(6.5, a, T + 0.09), at(9, a, T + 0.09), detail > 2 ? 0.12 : 0.2, 0.2, WHITE);
    }
  }
  if (detail > 0) for (const i of range(8)) {
    const p = at(7.17, -A + 3 + ((2 * A - 6) * i) / 7, 0);
    column(out, [p[0], p[2]], 0.19, y, T - 0.28, detail, { color: WHITE, tip: BLACK, cap: 0.34, base: 0.2 });
  }
  // Brick wall with arched coloured windows.
  const [I, O] = [arc(8.45), arc(8.8)],
    top = -0.02;
  skin(out, 'stone', I.map(([x, z]) => [x, y, z]), I.map(([x, z]) => [x, top, z]), (i) => [cx - I[i][0], 0, cz - I[i][1]], BUFF);
  skin(out, 'stone', O.map(([x, z]) => [x, -5, z]), O.map(([x, z]) => [x, top, z]), (i) => [O[i][0] - cx, 0, O[i][1] - cz], BUFF);
  skin(out, 'stone', I.map(([x, z]) => [x, top, z]), O.map(([x, z]) => [x, top, z]), UP, BUFF);
  for (const k of [0, n]) face(out, 'stone', [[I[k][0], y, I[k][1]], [O[k][0], y, O[k][1]], [O[k][0], top, O[k][1]], [I[k][0], top, I[k][1]]], k ? [0, 0, 1] : [0, 0, -1], BUFF);
  if (detail > 1) for (const a of [-45, -15, 15, 45]) {
    const c = at(8.4, a, 0),
      t = [-Math.sin((a * Math.PI) / 180), Math.cos((a * Math.PI) / 180)],
      W = facade([c[0], c[2]], t);
    const s = W.normal[0] * (cx - c[0]) + W.normal[1] * (cz - c[2]) > 0 ? W : facade([c[0], c[2]], [-t[0], -t[1]]);
    pane(out, 'glass', s, arch(0, 0.5, y + 0.8, y + 1.5, 0.45, detail > 2 ? 8 : 4), 0.06, rgb('3f6f95'));
  }
  if (detail > 2) rail(out, arc(6.05, -58, 58, 14), y, 0.8);
}

/** The slatted walk from the back porch to the trophy building. */
function walk(out, detail) {
  if (detail < 1) return;
  const P = [[7.1, -10.2], [18.2, -10.2], [21.9, -13.2], [25.2, -14.4], [31.4, -14.4]],
    y = 2.05;
  for (const i of range(P.length - 1)) {
    const [a, b] = [P[i], P[i + 1]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
    const e = (p, s, h) => [p[0] + n[0] * s, h, p[1] + n[1] * s];
    for (const [h, d] of [[y + 0.14, UP], [y, DOWN]]) face(out, 'trim', [e(a, -0.75, h), e(b, -0.75, h), e(b, 0.75, h), e(a, 0.75, h)], d, SHINGLE);
    for (const s of [-0.75, 0.75]) face(out, 'trim', [e(a, s, y), e(b, s, y), e(b, s, y + 0.14), e(a, s, y + 0.14)], [n[0] * s, 0, n[1] * s], SHINGLE);
    if (detail > 1) for (const j of range(Math.max(2, Math.round(l / 2.6)))) for (const s of [-0.65, 0.65]) {
      const t = j / Math.max(1, Math.round(l / 2.6));
      strut(out, 'trim', e([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], s, -3), e([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], s, y), 0.12, SHINGLE);
    }
  }
}

/** Fieldstone wall along the boulevard and the music gates. */
function boulevard(out, detail) {
  const LOW = -13;
  const S = [[-64.9, 170.5, -7.1], [-63.6, 170.55, -7.85], [-61.5, 170.7, -8.15], [-45, 172.4, -8.3], [-30, 174.2, -8.45], [0, 177.45, -8.45], [30, 180.7, -8.45], [44.1, 183.2, -8.35], [70.4, 185.9, -8.05]],
    N = [[-77, 169.8, -8], [-75, 170, -7.8], [-73.2, 170.2, -7.05]];
  const w = 0.24;
  for (const L of [S, N]) {
    const Q = detail > 1 ? L : L.filter((_, i) => i === 0 || i === L.length - 1 || L.length === 3 || i === 2 || i === 5);
    const side = (s, h) => Q.map(([x, z, t]) => [x - 0.1 * s * w, h ?? t, z + s * w]);
    skin(out, 'stone', side(1, LOW), side(1), [-0.1, 0, 1], WALLSTONE);
    skin(out, 'stone', side(-1, LOW), side(-1), [0.1, 0, -1], WALLSTONE);
    skin(out, 'stone', side(-1), side(1), UP, TAN);
    for (const [k, d] of [[0, -1], [Q.length - 1, 1]]) face(out, 'stone', [side(1, LOW)[k], side(-1, LOW)[k], side(-1)[k], side(1)[k]], [d, 0, 0], WALLSTONE);
    // Pointed stones set along the top.
    if (detail > 1) for (let i = 0; i + 1 < L.length; i++) {
      const [a, b] = [L[i], L[i + 1]],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        m = Math.floor(l / (detail > 2 ? 1.05 : 3));
      for (const j of range(m)) {
        const t = (j + 0.5) / m,
          p = a.map((v, k) => v + (b[k] - v) * t),
          r = 0.24 + 0.08 * ((j * 7) % 3),
          h = 0.22 + 0.1 * ((j * 5) % 4);
        const e = [[p[0] - r, p[1] - w], [p[0] + r, p[1] - w], [p[0] + r, p[1] + w], [p[0] - r, p[1] + w]].map(([x, z]) => [x, p[2] - 0.05, z]);
        for (const k of range(4)) tri(out, 'stone', e[(k + 1) % 4], e[k], [p[0] + 0.05, p[2] + h, p[1]], j % 3 ? WALLSTONE : TAN2);
      }
    }
  }
  // Brick posts with stone caps and balls, and the two leaves between them.
  const [Y0, Yp] = [-9.35, -6.45],
    posts = [[-65.4, 170.55], [-72.6, 170.15]];
  for (const [x, z] of posts) {
    block(out, 'stone', x - 0.6, z - 0.5, x + 0.6, z + 0.5, LOW, Yp, BRICK);
    if (detail > 0) block(out, 'stone', x - 0.7, z - 0.6, x + 0.7, z + 0.6, Yp, Yp + 0.2, GRANITE, { bottom: true });
    if (detail > 1) sphere(out, 'stone', [x, Yp + 0.42, z], [0.25, 0.25, 0.25], GRANITE, detail > 2 ? 12 : 6, detail > 2 ? 8 : 4);
  }
  if (detail < 1) return;
  const mid = [(posts[0][0] + posts[1][0]) / 2, (posts[0][1] + posts[1][1]) / 2];
  for (const s of [1, -1]) {
    const hinge = s > 0 ? [posts[0][0] - 0.65, posts[0][1]] : [posts[1][0] + 0.65, posts[1][1]];
    const g = (u, v) => [mid[0] + (hinge[0] - mid[0]) * u, Y0 + v, mid[1] + (hinge[1] - mid[1]) * u]; // u: 0 at the middle, 1 at the post
    const top = (u) => 2.12 + 0.62 * Math.sin((Math.PI * Math.min(u, 0.85)) / 1.7) + (u > 0.85 ? (u - 0.85) * 0.9 : 0);
    if (detail < 2) {
      for (const d of [1, -1]) face(out, 'trim', [g(0, 0), g(1, 0), g(1, top(1)), g(0, top(0))], [0, 0, d], rgb('8b9a90'));
      continue;
    }
    const n = detail > 2 ? 10 : 4,
      bar = (a, b, w2, c) => strut(out, 'trim', a, b, w2, c);
    for (const i of range(n)) {
      const [a, b] = [0.01 + (0.98 * i) / n, 0.01 + (0.98 * (i + 1)) / n];
      bar(g(a, top(a)), g(b, top(b)), 0.09, GREEN);
      // Staves, bending with the top.
      for (const k of range(detail > 2 ? 11 : 5)) {
        const q = (k + 0.7) / (detail > 2 ? 11.7 : 5.7);
        bar(g(a, 0.05 + (top(a) - 0.05) * q), g(b, 0.05 + (top(b) - 0.05) * q), 0.035, WHITE);
      }
    }
    bar(g(0.01, 0.04), g(0.99, 0.04), 0.09, GREEN);
    for (const u of [0.01, 0.99]) bar(g(u, 0), g(u, top(u)), 0.1, GREEN);
    if (detail > 2) {
      for (const k of range(7)) bar(g((k + 1) / 8, 0.05), g((k + 1) / 8, top((k + 1) / 8)), 0.03, WHITE);
      // Notes.
      for (const [u, v, two] of [[0.36, 1.75, 1], [0.1, 1.5, 0], [0.2, 1.28, 0], [0.12, 0.45, 1], [0.32, 0.42, 0], [0.42, 0.6, 0]]) {
        const step = 0.055;
        for (const d of [1, -1]) {
          const lift = (p) => [p[0], p[1], p[2] + d * 0.05];
          for (const m of two ? [0, 1] : [0]) {
            const c = u + m * step;
            face(out, 'trim', range(8).map((i) => lift(g(c + 0.026 * Math.cos((i * Math.PI) / 4), v + 0.065 * Math.sin((i * Math.PI) / 4)))), [0, 0, d], GREEN);
            face(out, 'trim', [lift(g(c + 0.018, v)), lift(g(c + 0.028, v)), lift(g(c + 0.028, v + 0.38)), lift(g(c + 0.018, v + 0.38))], [0, 0, d], GREEN);
          }
          if (two) face(out, 'trim', [lift(g(u + 0.018, v + 0.32)), lift(g(u + step + 0.028, v + 0.32)), lift(g(u + step + 0.028, v + 0.4)), lift(g(u + 0.018, v + 0.4))], [0, 0, d], GREEN);
        }
      }
    }
  }
}

function build(out, detail) {
  house(out, detail);
  portico(out, detail);
  wings(out, detail);
  trophy(out, detail);
  pool(out, detail);
  garden(out, detail);
  walk(out, detail);
  boulevard(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['glass'] });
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
