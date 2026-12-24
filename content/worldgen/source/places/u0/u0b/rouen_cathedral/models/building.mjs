/**
 * Rouen Cathedral: the screen west front Monet painted, four belfry turrets over its rows of saints and the rose
 * between them; the pale Tour Saint-Romain with its steep slate roof and two crosses on the north, the Flamboyant
 * Tour de Beurre with its octagonal crown on the south; the long nave between flying buttresses; both transept
 * fronts, each between two open-windowed towers; the stone lantern tower carrying four green copper turrets and
 * the open iron spire, 151 m high; the round choir with its chapels and the tall Lady chapel behind it.
 *
 * Frame (footprint.json): the crossing lies at the origin, +X runs to the chevet and +Z to the south portal, so
 * the west front faces -X. Y = 0 is the parvis. Plan: the mapped parts; roofs, towers and buttresses: IGN LiDAR HD
 * surface; storey heights: photographs scaled between them (reference-observations.json).
 * One recipe draws three levels (1 district, 2 street, 3 closeup); the skyline has a short one of its own.
 */
import { beam, loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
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
/** The four walls of a block round [x, z], each with u = 0 at its middle: south (+Z), east, north, west. */
const sides = (x, z, hx, hz = hx) => [facade([x, z + hz], [1, 0]), facade([x + hx, z], [0, -1]), facade([x, z - hz], [-1, 0]), facade([x - hx, z], [0, 1])];
/** Draws the +Z half and its mirror image across z = `z`. */
function twice(out, draw, z = 0) {
  draw(placed(out, { z }), 1);
  draw(placed(out, { z, turn: 180, flip: true }), -1);
}
/** A stepped buttress on a wall: stages of [top, depth], each closed by a sloped weathering. */
function butt(out, slot, F, u, half, all, color, { base = -1.2, fall = 1.3, cap: capColor = color, detail = 3 } = {}) {
  const P = F.P,
    a = u - half,
    b = u + half;
  if (detail < 2) return stud(out, slot, F, a, b, base, all.at(-1)[0], 0, all[Math.floor(all.length / 2)][1], color);
  const stages = detail > 2 ? all : [[all.at(-1)[0], all[Math.floor(all.length / 2)][1]]];
  let y = base;
  stages.forEach(([Y, d], i) => {
    const e = stages[i + 1]?.[1] ?? 0,
      t = Y + (d - e) * fall;
    quad4(out, slot, P(a, y, d), P(b, y, d), P(b, Y, d), P(a, Y, d), color);
    quad4(out, slot, P(a, Y, d), P(b, Y, d), P(b, t, e), P(a, t, e), capColor);
    const side = [[0, y], [d, y], [d, Y], ...(e > 0.01 ? [[e, t]] : []), [0, t]];
    fan(out, slot, side.map(([q, h]) => P(a, h, q)), color);
    fan(out, slot, side.reverse().map(([q, h]) => P(b, h, q)), color);
    y = t;
  });
}
/** A flying buttress from the wall (d0, y0) down to its pier (d1, y1), arched below; tops given. */
function flyer(out, slot, F, u, half, [d0, y0], [d1, y1], detail, color, { thin = 1, deep = 5 } = {}) {
  const n = pick(detail, 1, 1, 1, 5),
    P = F.P;
  const at = (i) => {
    const t = i / n,
      top = y0 + (y1 - y0) * t;
    return [d0 + (d1 - d0) * t, top, top - thin - (deep - thin) * t * t];
  };
  for (const i of range(n)) {
    const [d, y, l] = at(i),
      [D, Y, L] = at(i + 1);
    quad4(out, slot, P(u - half, l, d), P(u - half, L, D), P(u - half, Y, D), P(u - half, y, d), color);
    quad4(out, slot, P(u + half, L, D), P(u + half, l, d), P(u + half, y, d), P(u + half, Y, D), color);
    quad4(out, slot, P(u - half, Y, D), P(u + half, Y, D), P(u + half, y, d), P(u - half, y, d), color);
    if (detail > 1) quad4(out, slot, P(u - half, l, d), P(u + half, l, d), P(u + half, L, D), P(u - half, L, D), color);
  }
}
/** A square pinnacle: shaft, gablet collar, tapering needle. */
function pinn(out, at, r, y0, y1, top, detail, color, { slot = 'trim', sides: n = 4 } = {}) {
  const q = r * 1.41;
  const L = detail < 2 ? (r < 0.6 ? [[y0, q, q], [top, 0, 0]] : [[y0, q, q], [y1, q, q], [top, 0, 0]]) : detail < 3 ? [[y0, q, q], [y1, q * 1.1, q * 1.1], [top, 0, 0]] : [[y0, q, q], [y1, q, q], [y1 + r * 0.5, q * 1.3, q * 1.3], [y1 + r * 1.1, q * 0.85, q * 0.85], [top, 0, 0]];
  lathe(out, slot, at, L, n, color, { rotation: Math.PI / n });
}
/** A pointed window: glass, a moulded frame, mullions, an eye in the head. `top` is its apex. */
function lancet(out, F, u, low, half, top, detail, o = {}) {
  const { d = 0, depth = 0.2, frame = 0.28, rise = half * 1.35, lights = 2, color, shadow = color, glass, eye = true, sill = true, slot = 'trim', glassSlot = 'glass', bars = 0 } = o;
  const spring = top - rise;
  if (detail < 2) return pane(out, glassSlot, F, arch(u, half, low, spring, rise, 1), d + 0.12, glass);
  const small = half < 0.9,
    steps = detail > 2 ? (small ? 2 : 3) : small ? 1 : 2;
  const inner = arch(u, half, low, spring, rise, steps),
    outer = arch(u, half + frame, low, spring, rise + frame * 1.2, steps);
  pane(out, glassSlot, F, inner, d + 0.05, glass);
  if (small && detail < 3) return;
  reveal(out, slot, F, outer, inner, d + depth, d + depth, color);
  if (detail > 2 && !small) {
    reveal(out, slot, F, outer, outer, d, d + depth, color);
    reveal(out, slot, F, inner, inner, d + depth, d + 0.05, shadow);
  }
  const w = detail > 2 ? 0.07 : 0.1;
  const parts = detail > 2 ? lights : Math.min(2, lights);
  for (let i = 1; i < parts; i++) {
    const x = u - half + (2 * half * i) / parts;
    flat(out, slot, F, x - w, x + w, low, spring + (lights === 2 && !eye ? rise * 0.9 : rise * 0.15), d + 0.12, color);
  }
  if (detail > 2) for (const i of range(bars)) flat(out, slot, F, u - half, u + half, low + ((spring - low) * (i + 1)) / (bars + 1) - w, low + ((spring - low) * (i + 1)) / (bars + 1) + w, d + 0.13, color);
  if (detail < 3) return;
  if (eye) {
    const r = half * 0.4,
      y = spring + rise * 0.36,
      a = ring(u, y, r, r, 8),
      b = ring(u, y, r + 0.12, r + 0.12, 8);
    a.push(a[0]);
    b.push(b[0]);
    reveal(out, slot, F, b, a, d + 0.13, d + 0.13, color);
    const g = half / lights;
    for (const i of range(lights)) {
      const c = u - half + g * (2 * i + 1);
      reveal(out, slot, F, arch(c, g, spring - g * 0.5, spring - g * 0.5, g * 1.3, 2).slice(1, -1), arch(c, g * 0.72, spring - g * 0.5, spring - g * 0.5, g * 1.02, 2).slice(1, -1), d + 0.12, d + 0.12, color);
    }
  }
  if (sill && !small) stud(out, slot, F, u - half - frame, u + half + frame, low - 0.25, low, d, d + depth + 0.1, color, { bottom: true });
}
/** A pierced parapet standing on a wall head, its face `d` out: dark piercings in the front from the street level up. */
function rail(out, F, a, b, y, Y, d, detail, color, dark, { thick = 0.3, slot = 'trim', step = 1.1 } = {}) {
  if (detail < 3) {
    flat(out, slot, F, a, b, y, Y, d, color);
    quad4(out, slot, F.P(b, y, d - thick), F.P(a, y, d - thick), F.P(a, Y, d - thick), F.P(b, Y, d - thick), color);
    quad4(out, slot, F.P(a, Y, d), F.P(b, Y, d), F.P(b, Y, d - thick), F.P(a, Y, d - thick), color);
    if (detail < 2) return;
  } else fbox(out, slot, F, a, b, y, Y, d - thick, d, color);
  const n = Math.max(1, Math.round((b - a) / (detail > 2 ? step : step * 4))),
    s = (b - a) / n,
    h = Y - y;
  for (const i of range(n)) {
    const u = a + s * (i + 0.5);
    if (detail < 3) flat(out, slot, F, u - s * 0.38, u + s * 0.38, y + h * 0.25, Y - h * 0.22, d + 0.05, dark);
    else pane(out, slot, F, [[u - s * 0.36, y + h * 0.5], [u, Y - h * 0.14], [u + s * 0.36, y + h * 0.5], [u, y + h * 0.16]], d + 0.05, dark);
  }
}
/** A steep gable on a wall face: a field with raking bars, both sides closed, `t` thick. */
function gablet(out, F, u, half, y, Y, d, detail, { color, field = color, slot = 'trim', t = 0.25, w = 0.22 }) {
  const P = F.P,
    q = [[u - half, y], [u + half, y], [u, Y]];
  tri(out, slot, ...q.map(([a, h]) => P(a, h, d)), field);
  tri(out, slot, ...[q[1], q[0], q[2]].map(([a, h]) => P(a, h, d - t)), color);
  quad4(out, slot, P(u - half, y, d - t), P(u - half, y, d), P(u, Y, d), P(u, Y, d - t), color);
  quad4(out, slot, P(u + half, y, d), P(u + half, y, d - t), P(u, Y, d - t), P(u, Y, d), color);
  if (detail < 2) return;
  const k = (w * Math.hypot(half, Y - y)) / (Y - y),
    k2 = (w * Math.hypot(half, Y - y)) / half;
  for (const s of [-1, 1]) face(out, slot, [P(u + s * half, y, d + 0.1), P(u, Y, d + 0.1), P(u, Y - k2, d + 0.1), P(u + s * (half - k), y, d + 0.1)], out3(F), color);
}
/** A row of small arches on dark ground between two heights. */
function arcadeBand(out, F, a, b, y, Y, n, d, detail, { color, dark, slot = 'trim', post = 0.16, deep = 0.22, round = false } = {}) {
  const s = (b - a) / n;
  flat(out, slot, F, a, b, y, Y, d + 0.05, dark);
  if (detail < 2) return;
  for (const i of range(n + 1)) {
    const u = a + s * i;
    if (detail > 2) stud(out, slot, F, u - post / 2, u + post / 2, y, Y, d, d + deep, color, { top: false });
    else flat(out, slot, F, u - post * 0.7, u + post * 0.7, y, Y, d + 0.14, color);
    if (i === n || detail < 3) continue;
    const g = s / 2,
      r = round ? g : g * 1.25;
    pierced(out, slot, F, u, u + s, Y - r - 0.1, Y, arch(u + g, g * 0.98, Y - r - 0.1, Y - r - 0.1, r, 2), d + deep - 0.04, color);
  }
}
/** A splayed portal cut into a wall panel: orders stepping back to the doors under a carved tympanum. */
function portal(out, F, u0, u1, y0, y1, o, detail) {
  const { u = 0, half, low = 0.3, spring, rise = half * 1.2, door, doorTop, depth, orders = 5, d = 0, stone, color, shade, wood, wall = 'stone', figures = 2.2 } = o;
  const steps = pick(detail, 1, 1, 3, 5),
    n = pick(detail, 1, 1, Math.min(3, orders), orders);
  const line = (k) => {
    const h = half + (door - half) * k;
    return arch(u, h, low, spring + (Math.max(doorTop, spring - half * 0.3) - spring) * k, (rise * h) / half, steps);
  };
  pierced(out, wall, F, u0, u1, y0, y1, line(0), d, stone);
  for (const i of range(n)) {
    const dA = d - (depth * i) / n,
      dB = d - (depth * (i + 1)) / n;
    if (detail < 2) {
      reveal(out, 'trim', F, line(i / n), line((i + 1) / n), dA, dB, shade);
      continue;
    }
    const m = line((i + 0.55) / n);
    reveal(out, 'trim', F, line(i / n), m, dA, dA - 0.1, i % 2 ? stone : color);
    reveal(out, 'trim', F, m, line((i + 1) / n), dA - 0.1, dB, shade);
    if (detail > 2 && figures) {
      const h = half + (door - half) * ((i + 0.6) / n);
      for (const s of [-1, 1]) figure(out, F.P(u + s * h, low + 1.7, dA - depth / n / 2), figures, detail, { color });
    }
  }
  const back = line(1),
    e = d - depth;
  pane(out, 'trim', F, [[u - door, doorTop], ...back.slice(back[1][1] > doorTop + 0.01 ? 1 : 2, back[1][1] > doorTop + 0.01 ? -1 : -2), [u + door, doorTop]], e, stone);
  flat(out, 'door', F, u - door, u + door, low, doorTop, e, wood);
  face(out, 'trim', [F.P(u - half, low, d), F.P(u + half, low, d), F.P(u + door, low, e), F.P(u - door, low, e)], UP, shade);
  if (detail < 2) return;
  stud(out, 'trim', F, u - 0.25, u + 0.25, low, doorTop, e, e + 0.35, color, { top: false });
  stud(out, 'trim', F, u - door, u + door, doorTop - 0.15, doorTop + 0.2, e, e + 0.25, color, { bottom: true });
  if (detail < 3) return;
  const top = back[steps + 1][1] - 0.2;
  for (const [k, w] of [[0.05, 0.9], [0.42, 0.62]]) {
    const y = doorTop + 0.2 + (top - doorTop) * k,
      hh = (top - doorTop) * 0.32,
      m = Math.max(3, Math.round((door * w * 2) / (hh * 0.55)));
    for (const i of range(m)) figure(out, F.P(u - door * w + (2 * door * w * (i + 0.5)) / m, y, e + 0.16), hh, 2, { color });
    stud(out, 'trim', F, u - door * w, u + door * w, y + hh, y + hh + 0.12, e, e + 0.25, color, { bottom: true });
  }
}
/** A rose window: glass, a rim, spokes and an eye. */
function roseWin(out, F, u, y, r, d, detail, { color, glass, petals = 12, tint = glass } = {}) {
  const n = pick(detail, 8, 10, 20, petals * 3);
  pane(out, 'glass', F, ring(u, y, r, r, n), d + 0.06, glass);
  if (detail < 2) return;
  const loop = (r0, r1, k, m) => {
    const a = ring(u, y, r0, r0, m),
      b = ring(u, y, r1, r1, m);
    a.push(a[0]);
    b.push(b[0]);
    reveal(out, 'trim', F, b, a, d + k, d + k, color);
  };
  loop(r * 0.93, r * 1.07, 0.2, n);
  loop(r * 0.15, r * 0.24, 0.17, 12);
  const m = detail > 2 ? petals : petals / 2,
    w = Math.max(0.07, r * 0.022);
  for (const i of range(m)) {
    const a = (i / m) * 2 * Math.PI,
      [c, s] = [Math.cos(a), Math.sin(a)];
    const at = (rad, k) => F.P(u + rad * c - k * s, y + rad * s + k * c, d + 0.15);
    quad4(out, 'trim', at(r * 0.2, -w), at(r * 0.96, -w), at(r * 0.96, w), at(r * 0.2, w), color);
    if (detail < 3) continue;
    const b = a + Math.PI / m,
      p = r * 0.8;
    const q = ring(u + p * Math.cos(b), y + p * Math.sin(b), r * 0.13, r * 0.13, 8),
      Q = ring(u + p * Math.cos(b), y + p * Math.sin(b), r * 0.13 + w * 1.6, r * 0.13 + w * 1.6, 8);
    q.push(q[0]);
    Q.push(Q[0]);
    reveal(out, 'trim', F, Q, q, d + 0.16, d + 0.16, color);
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
/** A string course: a molding with its underside up close, a strip of its color from the street. */
const course = (out, F, a, b, y, Y, d, detail, color, slot = 'trim') =>
  detail > 2 ? stud(out, slot, F, a, b, y, Y, 0, d, color, { bottom: true }) : detail > 1 ? flat(out, slot, F, a, b, y, Y, 0.14, color) : null;
// ----------------------------------------------------------------------------------- materials and colors

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.75, metallic: 0.1 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.85 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.8 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.45 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.85 },
};

const STONE = rgb('c7c0b0'),
  WHITE = rgb('d6d2c6'),
  PALE = rgb('ddd6c6'),
  WARM = rgb('cbb693'),
  WARM_PALE = rgb('d6c6a8'),
  GREY = rgb('a79f8e'),
  SHADE = rgb('857b69'),
  DARK = rgb('57503f');
const LEAD = rgb('a2a7a8'),
  LEAD_DARK = rgb('8b9193'),
  SLATE = rgb('4d5256'),
  IRON = rgb('4a3730'),
  RUST = rgb('6a4636'),
  COPPER = rgb('6fa08a'),
  COPPER_DARK = rgb('4a7a68'),
  GOLD = rgb('d3a53a');
const GLASS = rgb('3d444a'),
  LOUVRE = rgb('37352f'),
  DOOR = rgb('7a4a2c');

const AXIS = 0.5; // the nave's axis lies half a metre south of the mapped crossing point

// ---------------------------------------------------------------------------------------- the west front

/** An open belfry turret: a square stage with a tall opening in every side under a crocketed spirelet. */
function belfry(out, x, z, y, detail) {
  if (detail > 1) for (const F of sides(x, z, 2.05)) rail(out, F, -2.05, 2.05, y, y + 1.2, 0, detail, PALE, SHADE);
  block(out, 'trim', x - 1.35, z - 1.35, x + 1.35, z + 1.35, y, y + 7, STONE);
  for (const F of sides(x, z, 1.35)) {
    lancet(out, F, 0, y + 1.6, 0.72, y + 6.4, detail, { color: PALE, glass: LOUVRE, eye: false, sill: false, frame: 0.2 });
    if (detail > 2) gablet(out, F, 0, 1.2, y + 5.4, y + 8.6, 0.32, detail, { color: PALE, field: STONE });
  }
  pinn(out, [x, z], 1.05, y + 7, y + 7.3, y + 16.6, detail, STONE, { sides: detail > 2 ? 8 : 4 });
  if (detail > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) pinn(out, [x + a * 1.65, z + b * 1.65], 0.27, y, y + 6, y + 9.4, detail, PALE);
}

/** A turret of the screen: saints in two rows, blind tracery under a gable, a panelled top. */
function turret(out, x0, x1, z0, z1, detail, rows, { back = true } = {}) {
  const y = 14.5,
    Y = 34.4,
    m = (z0 + z1) / 2,
    h = (z1 - z0) / 2;
  block(out, 'stone', x0, z0, x1, z1, y, Y, STONE);
  block(out, 'trim', x0 - 0.35, z0 - 0.35, x1 + 0.35, z1 + 0.35, Y - 0.6, Y + 0.05, PALE, { bottom: detail > 1 });
  const [, , , F] = sides((x0 + x1) / 2, m, (x1 - x0) / 2, h);
  const Q = sides((x0 + x1) / 2, m, (x1 - x0) / 2, h);
  for (const [k, G] of Q.entries()) {
    if ((k === 1 && !back) || (detail < 2 && k !== 3)) continue;
    const w = k % 2 ? h : (x1 - x0) / 2;
    arcadeBand(out, G, -w + 0.3, w - 0.3, 30.7, 33.6, 2, 0, detail, { color: PALE, dark: SHADE });
    if (k === 3) continue;
    lancet(out, G, 0, 21.5, w * 0.6, 29, detail, { color: PALE, glass: SHADE, lights: 2, sill: false });
  }
  lancet(out, F, 0, 24, h * 0.74, 29.3, detail, { color: PALE, glass: SHADE, lights: 3, sill: false });
  if (detail > 1) gablet(out, F, 0, h * 0.86, 27.6, 32.4, 0.42, detail, { color: PALE, field: GREY });
  saints(out, F, -h + 0.25, h - 0.25, rows, detail);
}

/** Two or three rows of statues under canopies on a wall. */
function saints(out, F, a, b, n, detail, ys = [15.7, 20], tall = 2.9) {
  for (const y of ys) {
    flat(out, 'trim', F, a, b, y, y + tall + 0.6, detail < 2 ? 0.12 : 0.05, detail < 2 ? GREY : SHADE);
    if (detail < 2) continue;
    course(out, F, a, b, y - 0.45, y, 0.55, detail, PALE);
    course(out, F, a, b, y + tall + 0.35, y + tall + 0.8, 0.5, detail, PALE);
    for (const i of range(n)) figure(out, F.P(a + ((b - a) * (i + 0.5)) / n, y, 0.3), tall, detail, { color: WHITE });
  }
}

function westFront(out, detail) {
  const X = -68.2,
    F = facade([X, 0], [0, 1]),
    U = facade([-66.2, 0], [0, 1]);
  // The storey of the portals: a wall across, pierced three times.
  portal(out, F, -4.6, 4.6, -1.2, 14.5, { half: 4.15, spring: 7.1, rise: 7, door: 2.1, doorTop: 5.9, depth: 3.4, orders: 6, stone: WARM, color: WARM_PALE, shade: GREY, wood: DOOR }, detail);
  for (const s of [-1, 1]) {
    const [a, b] = s > 0 ? [4.6, 15.8] : [-16.4, -4.6];
    portal(out, F, a, b, -1.2, 12.1, { u: s * 10.6, half: 2.95, spring: 7.4, rise: 3.6, door: 1.35, doorTop: 4.4, depth: 2.4, orders: 4, stone: WHITE, color: WARM_PALE, shade: GREY, wood: DOOR, figures: 0 }, detail);
    flat(out, 'stone', F, a, b, 12.1, 14.5, 0, WHITE);
    arcadeBand(out, F, a + 0.4, b - 0.4, 12.3, 13.7, 14, 0, detail, { color: PALE, dark: SHADE, round: true, post: 0.12 });
    // Ends of the portal storey, where the towers stand back from it.
    face(out, 'stone', [[X, -1.2, s > 0 ? b : a], [X, 14.5, s > 0 ? b : a], [-64, 14.5, s > 0 ? b : a], [-64, -1.2, s > 0 ? b : a]], [0, 0, s], STONE);
  }
  fbox(out, 'trim', F, -16.7, 16.1, 14.1, 14.6, -2.4, 0.4, PALE, { bottom: true });
  flat(out, 'trim', F, -4.6, 4.6, 14.4, 14.5, 0, WARM);
  if (detail > 1) {
    // The openwork gable over the great door.
    for (const s of [-1, 1]) beam(out, 'trim', F.P(s * 4.4, 9.4, 0.35), F.P(0, 17.4, 0.35), 0.4, 0.4, WARM_PALE);
    rail(out, F, -4.2, 4.2, 14.6, 15.9, 0.2, detail, WARM_PALE, SHADE);
  }
  twice(out, (o, s) => {
    const W = facade([-66.2, 0], [0, 1]);
    // The great pier between the doors, dying into a pinnacle against the rose.
    const [x0, x1] = [-71.1, -68.1];
    block(o, 'stone', x0, 4.35, x1, 7.3, -1.2, 6.5, GREY, { top: false });
    block(o, 'trim', x0, 4.35, x1, 7.3, 6.5, 14, STONE, { top: false });
    block(o, 'trim', x0 - 0.15, 4.2, x1, 7.45, 6.2, 6.7, PALE, { bottom: detail > 1 });
    lathe(o, 'trim', [-69.6, 5.83], [[14, 2.05, 2.05], [14.4, 2.05, 2.05], [14.4, 1.6, 1.6], [18, 1.35, 1.35], [22.4, 0.1, 0.1]], 4, STONE, { rotation: Math.PI / 4, capTop: false });
    if (detail > 1) {
      for (const G of [facade([x0, 5.83], [0, 1]), facade([-69.6, 4.35], [-1, 0]), facade([-69.6, 7.3], [1, 0])]) {
        for (const e of [-0.7, 0.7]) {
          lancet(o, G, e, 7.2, 0.5, 12.6, detail, { color: PALE, glass: SHADE, eye: false, lights: 1, sill: false, frame: 0.16 });
          if (detail > 2) figure(o, G.P(e, 7.4, 0.3), 2.6, 3, { color: WHITE });
        }
        gablet(o, G, 0, 1.45, 12.2, 16, 0.25, detail, { color: PALE, field: STONE });
      }
      if (detail > 2) for (const [x, z] of [[-70.9, 4.55], [-70.9, 7.1], [-68.6, 4.55], [-68.6, 7.1]]) pinn(o, [x, z], 0.28, 14, 16.2, 19.4, detail, PALE);
    }
    turret(o, -66.7, -62.9, 4.1, 7.9, detail, 2, { back: true });
    turret(o, -66.7, -62.4, 11.1, 15.3, detail, 4);
    belfry(o, -64.8, 6, 34.4, detail);
    belfry(o, -64.6, 13.2, 34.4, detail);
    // The free-standing panel between the turrets: saints below, an open traceried window and gable above.
    const T = facade([-66.2, 9.5], [0, 1]);
    fbox(o, 'stone', T, -1.7, 1.7, 14.5, 23.2, -0.9, 0, STONE);
    saints(o, T, -1.5, 1.5, 2, detail);
    if (detail < 2) gablet(o, T, 0, 1.6, 23.2, 31.4, -0.2, detail, { color: GREY, t: 0.5 });
    else {
      const a = arch(0, 1.7, 23.2, 25.4, 2.6, 4),
        b = arch(0, 1.35, 23.2, 25.4, 2.2, 4);
      reveal(o, 'trim', T, a, b, -0.1, -0.1, PALE);
      reveal(o, 'trim', T, b, a, -0.6, -0.6, PALE);
      reveal(o, 'trim', T, b, b, -0.1, -0.6, SHADE);
      reveal(o, 'trim', T, a, a, -0.6, -0.1, PALE);
      for (const u of [-0.45, 0.45]) fbox(o, 'trim', T, u - 0.09, u + 0.09, 23.2, 25.9, -0.45, -0.25, PALE);
      for (const e of [-1, 1]) {
        beam(o, 'trim', T.P(e * 1.65, 26, -0.35), T.P(0, 31.5, -0.35), 0.34, 0.4, PALE);
        beam(o, 'trim', T.P(e * 1.35, 25.6, -0.35), T.P(-e * 0.6, 28.6, -0.35), 0.2, 0.2, PALE);
        beam(o, 'trim', T.P(e * 0.95, 28.2, -0.35), T.P(-e * 0.4, 30, -0.35), 0.2, 0.2, PALE);
      }
      pinn(o, [-65.85, 9.5], 0.2, 31.2, 31.6, 33.6, detail, PALE);
    }
  });
  // The rose under its deep arch, a glazed gallery at its foot.
  const hole = (h, r, low) => arch(0, h, low, 23, r, pick(detail, 1, 2, 4, 7));
  pierced(out, 'stone', U, -4.2, 4.2, 14.5, 30, hole(3.95, 5.9, 15.2), 0, STONE);
  const mid = hole(3.65, 5.4, 15.2),
    deep = hole(3.45, 5.1, 15.2);
  reveal(out, 'trim', U, hole(3.95, 5.9, 15.2), mid, 0, -0.8, GREY);
  reveal(out, 'trim', U, mid, deep, -0.8, -1.7, SHADE);
  pane(out, 'stone', U, deep, -1.7, GREY);
  roseWin(out, U, 0, 23.2, 3.3, -1.66, detail, { color: PALE, glass: GLASS, petals: 16 });
  if (detail) arcadeBand(out, U, -3.3, 3.3, 15.9, 19, 7, -1.66, detail, { color: PALE, dark: GLASS });
  fbox(out, 'trim', U, -4.2, 4.2, 29.8, 30.3, -1.9, 0.5, PALE, { bottom: detail > 1 });
  fbox(out, 'stone', U, -4.2, 4.2, 30.3, 33.9, -1.6, 0, GREY);
  arcadeBand(out, U, -4, 4, 30.4, 33.6, 7, 0, detail, { color: PALE, dark: SHADE });
  if (detail > 1) for (const i of range(7)) figure(out, U.P(-3.43 + i * 1.143, 30.5, 0.12), 2, detail, { color: WHITE });
  if (detail < 2) gablet(out, U, 0, 4.1, 33.9, 38.4, -0.4, detail, { color: STONE, t: 0.5 });
  else
    for (const i of range(9)) {
      const u = -4 + i,
        top = 38.8 - Math.abs(u) * 0.9;
      pinn(out, [-65.7, u], 0.2, 33.9, top - 2.6, top, detail, PALE);
      if (i < 8) fbox(out, 'trim', U, u + 0.2, u + 0.8, 33.9, 36.6 - Math.abs(u + 0.5) * 0.6, -0.65, -0.4, i % 2 ? STONE : GREY);
    }
  // The nave's end wall behind the screen.
  const N = facade([-64.4, 0], [0, 1]);
  flat(out, 'stone', N, -7.2, 8.2, 14.5, 28, 0, STONE);
  tri(out, 'stone', N.P(-7.2, 28), N.P(8.2, 28), N.P(0.5, 36), STONE);
  // The low wall to the north tower.
  block(out, 'stone', -65.6, -19, -55, -15.9, -1.2, 16.6, STONE);
}

// ------------------------------------------------------------------------------------------- the west towers

function saintRomain(out, detail) {
  const [x, z] = [-61.1, -25.1],
    h = 6.1,
    top = 46.5;
  block(out, 'stone', x - h, z - h, x + h, z + h, -1.2, top, WHITE, { top: false });
  const strings = [12, 18.4, 25.6, 33.2, 45.8];
  for (const F of sides(x, z, h)) {
    for (const [u, w] of detail < 2 ? [] : [[-5.45, 1.15], [0, 0.65], [5.45, 1.15]]) butt(out, 'stone', F, u, w, w > 1 ? [[12, 0.85], [25.6, 0.65], [44.6, 0.5]] : [[12, 0.6], [44.6, 0.45]], WHITE, { detail });
    for (const y of strings) {
      course(out, F, -4.3, 4.3, y, y + 0.35, 0.3, detail, PALE);
    }
    for (const u of [-2.5, 2.5]) {
      for (const [low, high, half, open] of [[13.1, 17, 0.62, 0], [19.6, 24.2, 0.62, 0], [26.8, 32.2, 0.7, 1], [34.6, 41.4, 0.78, 1]]) {
        if (detail < 2) flat(out, 'glass', F, u - 1.5, u + 1.5, low, high, 0.12, open ? LOUVRE : GREY);
        else for (const e of [-0.86, 0.86]) lancet(out, F, u + e, low, half, high, detail, { rise: half, color: PALE, glass: open ? LOUVRE : GREY, lights: 1, eye: false, frame: 0.2, sill: detail > 2 && open });
        if (high > 40 && detail > 1) {
          const a = arch(u, 1.95, 34.6, 40.9, 2.35, detail > 2 ? 5 : 3),
            b = arch(u, 1.62, 34.6, 40.9, 1.98, detail > 2 ? 5 : 3);
          reveal(out, 'trim', F, a, b, 0.32, 0.32, PALE);
          if (detail > 2) reveal(out, 'trim', F, a, a, 0, 0.32, PALE);
        }
      }
      if (detail > 2) for (const i of range(5)) flat(out, 'trim', F, u - 1.5 + i * 0.7, u - 1.15 + i * 0.7, 44.1, 44.9, 0.06, SHADE);
    }
  }
  // The Flamboyant belfry on the Romanesque tower.
  block(out, 'trim', x - h - 0.6, z - h - 0.6, x + h + 0.6, z + h + 0.6, top - 0.6, top, PALE, { bottom: true });
  const k = 5.35;
  if (detail > 1) for (const F of sides(x, z, h + 0.5)) rail(out, F, -h - 0.5, h + 0.5, top, top + 1.4, 0, detail, PALE, SHADE);
  block(out, 'stone', x - k, z - k, x + k, z + k, top, 59, GREY, { top: false });
  for (const F of sides(x, z, k)) {
    for (const u of [-3.5, -1.25, 1.25, 3.5]) lancet(out, F, u, 47.9, 0.85, 56.8, detail, { color: PALE, glass: LOUVRE, bars: 1, lights: 2 });
    for (const [u, w] of detail < 2 ? [] : [[-5, 0.4], [0, 0.3], [5, 0.4]]) butt(out, 'trim', F, u, w, [[52, 0.9], [58.4, 0.55]], STONE, { base: top, detail });
    if (detail > 1) stud(out, 'trim', F, -k - 0.3, k + 0.3, 58.4, 59, -0.2, 0.5, PALE, { bottom: detail > 1 });
    if (detail > 1) rail(out, F, -k - 0.2, k + 0.2, 59, 60.4, 0.4, detail, PALE, SHADE);
    if (detail > 1) for (const u of [-2.6, 2.6]) gablet(out, F, u, 1, 59, 62, 0.5, detail, { color: PALE, field: STONE });
  }
  for (const a of [-1, 1]) for (const b of [-1, 1]) pinn(out, [x + a * 5.4, z + b * 5.4], 0.6, 58.4, 61.6, 66, detail, STONE);
  // The steep slate roof, its crest and the two crosses along a ridge running north to south.
  loft(out, 'slate', [[59.2, 5.4, 5.4], [61.2, 4.5, 4.7], [75.6, 0.45, 1.5]].map(([y, a, b]) => [[x - a, y, z - b], [x - a, y, z + b], [x + a, y, z + b], [x + a, y, z - b]]), SLATE);
  if (!detail) return;
  block(out, 'lead', x - 0.5, z - 1.6, x + 0.5, z + 1.6, 75.5, 76.1, LEAD_DARK, { bottom: true });
  for (const F of [facade([x + 0.4, z], [0, -1]), facade([x - 0.4, z], [0, 1])]) if (detail > 1) flat(out, 'iron', F, -1.5, 1.5, 76.1, 77.4, 0, LEAD_DARK);
  for (const s of [-1.35, 1.35]) {
    lathe(out, 'iron', [x, z + s], [[76, 0.3, 0.3], [78.6, 0.14, 0.14], [83.4, 0.09, 0.09]], 4, SLATE);
    if (detail > 1) block(out, 'iron', x - 0.08, z + s - 0.85, x + 0.08, z + s + 0.85, 81.6, 81.8, SLATE, { bottom: true });
  }
  if (detail < 2) return;
  for (const [q, s] of [[1, -1], [-1, 1]]) {
    const y = 66.5,
      t = 4.5 - ((y - 61.2) / 14.4) * 4.05;
    const at = (a, r) => [x + q * (t - (Math.sin(a) * r * 4.05) / 14.4 + 0.12), y + Math.sin(a) * r, z - s * Math.cos(a) * r];
    for (const i of range(8)) face(out, 'iron', [at((i * Math.PI) / 4 - 0.3, 0.5), at((i * Math.PI) / 4, 1.15), at((i * Math.PI) / 4 + 0.3, 0.5), at((i * Math.PI) / 4, 0)], [q, 0.2, 0], GOLD);
  }
}

function butterTower(out, detail) {
  const [x, z] = [-59.4, 23],
    h = 5.7,
    top = 46.5;
  block(out, 'stone', x - h, z - h, x + h, z + h, -1.2, top, WARM, { top: false });
  for (const F of sides(x, z, h)) {
    for (const u of [-5.15, 0, 5.15]) {
      const w = u ? 0.8 : 0.7;
      butt(out, 'stone', F, u, w, [[2, 2], [12.5, 1.75], [22.6, 1.45], [33.5, 1.15], [45, 0.8]], WARM, { cap: WARM_PALE, detail });
      if (detail < 2) continue;
      for (const [y, d] of [[26.6, 1.15], [39, 0.8]]) {
        figure(out, F.P(u, y, d + 0.3), 2.6, detail, { color: WHITE });
        if (detail > 2) stud(out, 'trim', F, u - 0.6, u + 0.6, y - 0.5, y, d - 0.05, d + 0.75, WARM_PALE, { bottom: true });
        if (detail > 2) pinn(out, F.P(u, 0, d + 0.3).filter((_, i) => i !== 1), 0.4, y + 3, y + 3.5, y + 5.6, detail, WARM_PALE);
        if (detail > 2) gablet(out, F, u, 0.7, y - 7.4, y - 5.2, d + (y > 30 ? 0.35 : 0.3) + 0.12, detail, { color: WARM_PALE, t: 0.4 });
      }
    }
    for (const y of [14.6, 24.4, 35, 45.4]) course(out, F, -4.4, 4.4, y, y + 0.35, 0.4, detail, WARM_PALE);
    for (const u of [-2.55, 2.55]) {
      lancet(out, F, u, 3.6, 1.2, 13.6, detail, { color: WARM_PALE, glass: GLASS, lights: 3, bars: 1, depth: 0.3 });
      for (const [low, high] of [[26, 32.8], [36.8, 44.6]]) {
        if (detail > 1) lancet(out, F, u, low, 1.35, high, detail, { color: WARM_PALE, glass: WARM, lights: 2, depth: 0.3, sill: false });
        flat(out, 'glass', F, u - 0.3, u + 0.3, low + 0.8, high - 2.6, detail < 2 ? 0.25 : 0.16, LOUVRE);
      }
      flat(out, 'glass', F, u - 0.3, u + 0.3, 17.4, 21, 0.12, LOUVRE);
      if (detail > 2) for (const e of [-0.85, 0.85]) flat(out, 'trim', F, u + e - 0.09, u + e + 0.09, 15, 23.8, 0.12, WARM_PALE);
    }
  }
  const k = 5.3;
  block(out, 'trim', x - h - 0.7, z - h - 0.7, x + h + 0.7, z + h + 0.7, top - 0.5, top, WARM_PALE, { bottom: true });
  if (detail > 1) for (const F of sides(x, z, h + 0.6)) rail(out, F, -h - 0.6, h + 0.6, top, top + 1.4, 0, detail, WARM_PALE, SHADE);
  block(out, 'stone', x - k, z - k, x + k, z + k, top, 60.8, WARM);
  for (const F of sides(x, z, k)) {
    for (const [u, w] of detail < 2 ? [] : [[-4.95, 0.5], [0, 0.42], [4.95, 0.5]]) butt(out, 'trim', F, u, w, [[53, 1.15], [60, 0.75]], WARM_PALE, { base: top, detail });
    for (const u of [-3.45, -1.45, 1.45, 3.45]) lancet(out, F, u, 48.2, 0.72, 59, detail, { color: WARM_PALE, glass: LOUVRE, bars: 1, lights: 2 });
    if (detail > 1) rail(out, F, -k - 0.4, k + 0.4, 60.8, 62.2, 0.5, detail, WARM_PALE, SHADE);
  }
  // The octagonal crown between its corner turrets.
  const r = 4.35,
    g = Math.PI / 8;
  const plan = (q) => range(8).map((i) => [x + q * Math.cos(g - (i * Math.PI) / 4), z + q * Math.sin(g - (i * Math.PI) / 4)]);
  sweep(out, 'stone', plan(r), [[0, 60.8], [0, 74.6], [0.25, 74.6], [0.25, 75.4]], WARM);
  cap(out, 'stone', plan(r + 0.27), 75.4, GREY);
  const c = plan(r);
  for (const i of range(8)) {
    const F = wallFace(c[i], c[(i + 1) % 8]),
      m = F.length / 2;
    lancet(out, F, m, 62.4, 1.1, 73.4, detail, { color: WARM_PALE, glass: LOUVRE, bars: 2, lights: 2, depth: 0.25 });
    const [cx, , cz] = F.P(0, 0, 0),
      q = [x + (cx - x) * 1.08, z + (cz - z) * 1.08];
    pinn(out, q, 0.36, 60.8, 75.4, 78.2, detail, WARM_PALE);
    if (detail > 1) {
      rail(out, F, 0, F.length, 75.4, 76.5, 0.25, detail, WARM_PALE, SHADE);
      if (detail > 2) pinn(out, F.P(m, 0, 0.1).filter((_, j) => j !== 1), 0.22, 75.4, 76.4, 77.9, detail, WARM_PALE);
    }
  }
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      const at = [x + a * 4.9, z + b * 4.9];
      pinn(out, at, 0.72, 60, 66.4, 72.4, detail, WARM);
      if (detail > 1) beam(out, 'trim', [at[0], 66.2, at[1]], [x + a * 3, 70.4, z + b * 3], 0.4, 0.6, WARM_PALE);
    }
}

// ------------------------------------------------------------------------------------------ nave and transept

const BAYS = [-53.7, -48.4, -43, -37.7, -32.3, -27, -21.6, -16.3];

/** Aisle, chapels, flyers and clerestory of a straight run, on the +Z side. */
function run(out, detail, { x0, x1, wall, sill, eaves, piers, windows, clear, chapel, head = 26.6 }) {
  const F = facade([0, wall], [1, 0]),
    C = facade([0, 7.6], [1, 0]);
  flat(out, 'stone', F, x0, x1, -1.2, eaves, 0, STONE);
  face(out, 'lead', [[x0, eaves, wall], [x1, eaves, wall], [x1, 19.4, 7.4], [x0, 19.4, 7.4]], UP, LEAD_DARK);
  if (detail > 1) stud(out, 'trim', F, x0, x1, eaves - 0.5, eaves, 0, 0.4, PALE, { bottom: detail > 1 });
  rail(out, F, x0, x1, eaves, eaves + 1.1, 0.3, detail, PALE, SHADE);
  if (detail > 1) stud(out, 'trim', F, x0, x1, 0, 1.1, 0, 0.25, GREY);
  for (const u of windows) {
    lancet(out, F, u, sill, chapel, 13.2, detail, { color: PALE, glass: GLASS, lights: 4, depth: 0.28 });
    if (detail > 1) gablet(out, F, u, chapel + 0.35, 11.4, 16.6, 0.45, detail, { color: PALE, field: STONE });
  }
  flat(out, 'stone', C, clear[0], clear[1], 18.8, 27.9, 0, STONE);
  if (detail > 1) stud(out, 'trim', C, clear[0], clear[1], 27.4, 27.9, 0, 0.5, PALE, { bottom: detail > 1 });
  rail(out, C, clear[0], clear[1], 27.9, 29.1, 0.5, detail, PALE, SHADE);
  for (const u of windows) lancet(out, C, u, 20.4, 1.85, head, detail, { color: PALE, glass: GLASS, lights: 4, rise: 2.3 });
  for (const u of piers) {
    if (detail > 1) butt(out, 'stone', F, u, 0.45, [[8, 0.95], [eaves + 0.5, 0.6]], STONE, { detail });
    // The pier over the aisle wall and the flyer it takes.
    block(out, 'stone', u - 0.5, wall - 2.6, u + 0.5, wall - 0.35, eaves - 0.6, 21.6, STONE);
    pinn(out, [u, wall - 0.9], 0.5, 21.6, 23.2, 26.6, detail, STONE);
    if (detail > 2) pinn(out, [u, wall - 2.1], 0.38, 21.6, 22.4, 25, detail, PALE);
    if (detail > 2) pinn(out, [u, wall + 0.15], 0.3, eaves, eaves + 1.9, eaves + 4.4, detail, PALE);
    flyer(out, 'stone', C, u, 0.32, [0, 26], [wall - 10.1, 21.4], detail, PALE, { thin: 0.9, deep: 4 });
    if (detail > 2) pinn(out, [u, 7.85], 0.28, 27.4, 30, 32.6, detail, PALE);
  }
}

const roofSide = (out, x0, x1, top, slot = 'lead', color = LEAD) => {
  quad4(out, slot, [x0, 27.85, 8.1], [x1, 27.85, 8.1], [x1, top, 0], [x0, top, 0], color);
};

function nave(out, detail) {
  twice(
    out,
    (o) => {
      run(o, detail, { x0: -55, x1: -13.4, wall: 16.6, sill: 4, eaves: 16.3, piers: BAYS, windows: BAYS.slice(1).map((x) => x - 2.67), clear: [-64.4, -6.5], chapel: 1.6 });
      roofSide(o, -64.4, 0.5, 36);
    },
    AXIS,
  );
}

function transept(out, detail) {
  twice(
    out,
    (o) => {
      const X = 0.35;
      // The arm's roof and its high walls, the aisle beside it.
      for (const s of [-1, 1]) {
        const G = facade([X + s * 7.3, 0], [0, -s]);
        flat(o, 'stone', G, s > 0 ? -29.6 : 7.4, s > 0 ? -7.4 : 29.6, 17, 28, 0, STONE);
        if (detail > 1) rail(o, G, s > 0 ? -21 : 7.4, s > 0 ? -7.4 : 21, 27.9, 29.1, 0.3, detail, PALE, SHADE);
        face(o, 'lead', [[X + s * 7.9, 27.8, 0], [X + s * 7.9, 27.8, 29.6], [X, 35.6, 29.6], [X, 35.6, 0]], [s, 1, 0], LEAD);
        block(o, 'stone', s > 0 ? 7 : -14.2, 8, s > 0 ? 14.2 : -7, 21, -1.2, 18, STONE, { topSlot: 'lead', topColor: LEAD_DARK });
        if (detail > 1) lancet(o, G, s > 0 ? -14 : 14, 20.2, 2.1, 26.8, detail, { color: PALE, glass: GLASS, lights: 4 });
        tower4(o, X + s * 9.25, 24.6, s, detail);
      }
      front(o, X, detail);
    },
    AXIS,
  );
}

/** One of the four transept towers: closed below, one tall open window in every side above, flat on top. */
function tower4(out, x, z, s, detail) {
  const h = 4.55;
  block(out, 'stone', x - h, z - h, x + h, z + h, -1.2, 37.8, WHITE, { topSlot: 'lead', topColor: LEAD });
  sides(x, z, h).forEach((F, k) => {
    const outer = k === 0 || k === (s > 0 ? 1 : 3);
    if (outer) {
      lancet(out, F, 0, 4.6, 1.75, 14.6, detail, { color: PALE, glass: GLASS, lights: 2, depth: 0.35, frame: 0.45 });
      if (detail > 1) for (const u of [-3.7, 3.7]) butt(out, 'stone', F, u, 0.95, [[16.5, 1.35], [35, 0.9]], WHITE, { detail });
      if (detail > 1) stud(out, 'trim', F, -h, h, 17.2, 17.6, 0, 0.35, PALE, { bottom: true });
      if (detail > 1) stud(out, 'trim', F, -h, h, 20.4, 20.9, 0, 0.4, PALE, { bottom: true });
    }
    lancet(out, F, 0, 21.6, 1.75, 34.4, detail, { color: PALE, glass: LOUVRE, lights: 2, depth: 0.4, frame: 0.6, rise: 3 });
    if (detail > 2) for (const u of [-3, 3]) flat(out, 'trim', F, u - 0.35, u + 0.35, 34.4, 35.1, 0.06, SHADE);
    stud(out, 'trim', F, -h - 0.35, h + 0.35, 37, 37.8, -0.1, 0.4, PALE, { bottom: detail > 1 });
    if (detail > 1) rail(out, F, -h - 0.3, h + 0.3, 37.8, 39, 0.35, detail, PALE, SHADE);
  });
}

/** A transept front: portal under an openwork gable, glazed gallery, rose, sculptured gable, two spired turrets. */
function front(out, X, detail) {
  const z = 29.7,
    F = facade([X, z], [1, 0]);
  portal(out, F, -3.9, 3.9, -1.2, 14.6, { half: 3.4, spring: 6.2, rise: 6.2, door: 1.75, doorTop: 5.2, depth: 2.5, orders: 5, stone: STONE, color: PALE, shade: GREY, wood: DOOR }, detail);
  arcadeBand(out, F, -3.7, 3.7, 15.2, 18.9, 6, 0, detail, { color: PALE, dark: GLASS });
  flat(out, 'stone', F, -3.9, 3.9, 14.6, 19.4, 0, STONE);
  const steps = pick(detail, 1, 2, 4, 7),
    a = arch(0, 3.75, 19.4, 23.6, 4.6, steps),
    b = arch(0, 3.5, 19.4, 23.6, 4.2, steps);
  pierced(out, 'stone', F, -3.9, 3.9, 19.4, 28.6, a, 0, STONE);
  reveal(out, 'trim', F, a, b, 0, -0.8, SHADE);
  pane(out, 'stone', F, b, -0.8, GREY);
  roseWin(out, F, 0, 23.6, 3.4, -0.77, detail, { color: PALE, glass: GLASS, petals: 12 });
  fbox(out, 'stone', F, -3.9, 3.9, 28.6, 29.2, -1.2, 0.15, PALE, { bottom: detail > 1 });
  gablet(out, F, 0, 3.85, 29.2, 39.2, 0, detail, { color: PALE, field: STONE, t: 1, w: 0.5 });
  tri(out, 'stone', [X - 7.9, 27.8, z - 0.2], [X + 7.9, 27.8, z - 0.2], [X, 35.6, z - 0.2], STONE);
  pinn(out, [X, z - 0.4], 0.28, 38.4, 39.4, 41.6, detail, PALE);
  if (detail > 1) {
    for (const [u, y, h] of [[0, 30.8, 2.6], [-0.9, 30.4, 1.9], [0.9, 30.4, 1.9], [-1.8, 30, 1.6], [1.8, 30, 1.6]]) figure(out, F.P(u, y, 0.2), h, detail, { color: WHITE });
    for (const s of [-1, 1]) beam(out, 'trim', F.P(s * 3.5, 10.4, 0.45), F.P(0, 21.2, 0.45), 0.42, 0.42, PALE);
    beam(out, 'trim', F.P(-1.7, 15.6, 0.45), F.P(1.7, 15.6, 0.45), 0.25, 0.25, PALE);
    if (detail > 2) {
      hoop(out, 'trim', F, 0, 14.2, 0.95, 0.95, 0.16, 0.5, 12, PALE, 0.25);
      for (const s of [-1, 1]) hoop(out, 'trim', F, s * 1.35, 12.4, 0.65, 0.65, 0.14, 0.5, 10, PALE, 0.25);
    }
  }
  for (const s of [-1, 1]) {
    const x = X + s * 4.75,
      G = facade([x, z + 1.5], [1, 0]);
    block(out, 'stone', x - 1.05, z - 0.6, x + 1.05, z + 1.5, -1.2, 38.4, STONE);
    if (detail > 1)
      for (const y of [5, 16, 27]) {
        lancet(out, G, 0, y, 0.55, y + 6.4, detail, { color: PALE, glass: SHADE, lights: 1, eye: false, sill: false });
        gablet(out, G, 0, 0.95, y + 5.8, y + 9.4, 0.3, detail, { color: PALE, field: STONE });
        figure(out, G.P(0, y + 0.8, 0.3), 2.5, detail, { color: WHITE });
        stud(out, 'trim', G, -0.7, 0.7, y + 0.3, y + 0.8, 0, 0.6, PALE, { bottom: true });
      }
    pinn(out, [x, z + 0.45], 1.05, 38.4, 41, 51, detail, STONE);
    if (detail > 2) for (const [p, q] of [[-0.95, 1.4], [0.95, 1.4], [-0.95, -0.5], [0.95, -0.5]]) pinn(out, [x + p, z + q], 0.24, 38, 41, 43.6, detail, PALE);
  }
}

// ------------------------------------------------------------------------------------- lantern tower and spire

function lantern(out, detail) {
  const [x, z] = [0.5, 0.5],
    h = 7.3;
  block(out, 'stone', x - h, z - h, x + h, z + h, 26, 62.6, STONE, { top: false });
  for (const F of sides(x, z, h)) {
    for (const u of [-2.45, 2.45]) {
      lancet(out, F, u, 38, 1.55, 48.4, detail, { color: PALE, glass: GLASS, lights: 2, depth: 0.35, frame: 0.4 });
      if (detail > 1) gablet(out, F, u, 2.05, 46.4, 50.4, 0.42, detail, { color: PALE, field: STONE });
    }
    if (detail > 1) {
      stud(out, 'trim', F, -h, h, 36.6, 37.1, 0, 0.45, PALE, { bottom: true });
      stud(out, 'trim', F, -h, h, 50.2, 50.8, 0, 0.5, PALE, { bottom: true });
    }
    for (const u of [-3.2, -1.05, 1.05, 3.2]) lancet(out, F, u, 52, 0.66, 60.4, detail, { color: WARM_PALE, glass: LOUVRE, lights: 1, eye: false, frame: 0.18 });
    if (detail > 1) for (const u of [-4.3, -2.12, 0, 2.12, 4.3]) {
      butt(out, 'trim', F, u, 0.3, [[56, 0.95], [61, 0.55]], WARM_PALE, { base: 50.8, detail });
      if (detail > 2) pinn(out, F.P(u, 0, 0.75).filter((_, i) => i !== 1), 0.24, 56, 57.6, 60, detail, WARM_PALE);
    }
    if (detail > 1) stud(out, 'trim', F, -h - 0.5, h + 0.5, 61.6, 62.6, -0.2, 0.6, WARM_PALE, { bottom: true });
    // The copper gallery at the foot of the spire.
    fbox(out, 'iron', F, -h - 0.7, h + 0.7, 62.6, 63, -1, 0.75, COPPER_DARK, { bottom: true });
    rail(out, F, -h - 0.6, h + 0.6, 63, 64.3, 0.65, detail, COPPER, COPPER_DARK, { slot: 'iron' });
  }
  cap(out, 'lead', rect(x - h - 0.5, z - h - 0.5, x + h + 0.5, z + h + 0.5), 63.02, LEAD_DARK);
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      // Corner piers, turned to the diagonal, with their own pinnacles.
      const c = [x + a * 7.6, z + b * 7.6];
      lathe(out, 'stone', c, [[26, 2.7, 2.7], [38, 2.7, 2.7], [39.6, 2.2, 2.2], [50, 2.2, 2.2], [51.6, 1.75, 1.75], [62.6, 1.6, 1.6]].filter((_, i) => detail > 1 || i % 5 === 0), detail > 2 ? 8 : 4, STONE, { capTop: false });
      if (detail > 1)
        for (const [p, q] of [[1.75, 0], [0, 1.75]]) {
          if (detail > 2) pinn(out, [c[0] + a * p, c[1] + b * q], 0.42, 36, 45, 50.6, detail, PALE);
          pinn(out, [c[0] + a * p * 0.8, c[1] + b * q * 0.8], 0.34, 48, 56, 60.6, detail, WARM_PALE);
        }
      clocheton(out, x + a * 6, z + b * 6, detail);
      if (detail > 1) beam(out, 'iron', [x + a * 5.1, 70.5, z + b * 5.1], [x + a * 2.9, 74, z + b * 2.9], 0.3, 0.5, COPPER);
    }
  spireOf(out, x, z, detail);
}

function clocheton(out, x, z, detail) {
  const n = detail > 2 ? 8 : detail > 1 ? 6 : 4;
  lathe(out, 'iron', [x, z], detail > 1 ? [[63, 1.35, 1.35], [75.6, 1.2, 1.2], [75.6, 1.45, 1.45], [76.4, 1.1, 1.1], [90, 0.08, 0.08]] : [[63, 1.5, 1.5], [76, 1.3, 1.3], [90, 0, 0]], n, COPPER);
  if (detail < 2) return;
  for (const i of range(n)) {
    const a = (i / n) * 2 * Math.PI,
      F = tangent([x, z], 1.26 * Math.cos(Math.PI / n), 90 - ((a + Math.PI / n) * 180) / Math.PI);
    const w = 1.2 * Math.sin(Math.PI / n) * 0.62;
    flat(out, 'iron', F, -w, w, 65, 69, 0.06, COPPER_DARK);
    flat(out, 'iron', F, -w, w, 70, 74.6, 0.06, COPPER_DARK);
    if (detail > 2) pinn(out, [x + 1.42 * Math.cos(a), z + 1.42 * Math.sin(a)], 0.14, 63, 76.6, 79.4, 2, COPPER, { slot: 'iron' });
  }
  if (detail < 3) return;
  for (const i of range(5)) lathe(out, 'iron', [x, z], [[78 + i * 2, 0.95 - i * 0.16, 0.95 - i * 0.16], [78.4 + i * 2, 1.2 - i * 0.17, 1.2 - i * 0.17], [78.5 + i * 2, 0.9 - i * 0.16, 0.9 - i * 0.16]], 8, COPPER, { capTop: false });
}

/** The iron spire: eight crocketed ribs, rings and glazing bars, open to the sky, round its spiral stair. */
function spireOf(out, x, z, detail) {
  const R = (y) => 4.55 - (y - 63) * 0.0635 + 5e-4 * (y - 63) * (126 - y);
  const top = 126;
  const at = (y, i, k = 1) => {
    const a = (i * Math.PI) / 4 + Math.PI / 8;
    return [x + R(y) * k * Math.cos(a), y, z + R(y) * k * Math.sin(a)];
  };
  if (detail < 2) {
    lathe(out, 'iron', [x, z], [63, 94, 126].map((y) => [y, R(y), R(y)]), 8, IRON, { rotation: Math.PI / 8, capTop: false });
  } else {
    const count = detail > 2 ? 14 : 5;
    const levels = range(count + 1).map((i) => 63 + ((top - 63) * i) / count);
    const seg = detail > 2 ? 4 : 2;
    for (const i of range(8)) {
      for (const k of range(seg)) beam(out, 'iron', at(63 + (63 * k) / seg, i), at(63 + (63 * (k + 1)) / seg, i), 0.5 - k * 0.07, 0.5 - k * 0.07, IRON);
      levels.forEach((y, j) => {
        if (j) strut(out, 'iron', at(y, i), at(y, i + 1), 0.36, j % 2 ? RUST : IRON);
        if (!j) return;
        const y0 = levels[j - 1];
        // Two bars a panel, meeting the ring above, with a pointed head between the ribs.
        const mid = (h, f) => {
          const p = at(h, i),
            q = at(h, i + 1);
          return p.map((v, m) => v + (q[m] - v) * f);
        };
        strut(out, 'iron', mid(y0, 0.5), mid(y, 0.5), detail > 2 ? 0.2 : 0.34, IRON);
        if (detail > 2) for (const q of [i, i + 1]) strut(out, 'iron', at(y - (y - y0) * 0.36, q), mid(y, 0.5), 0.2, IRON);
      });
      // Crockets.
      const m = detail > 2 ? 22 : 0;
      for (const k of range(m)) {
        const y = 65 + (60 * k) / m,
          p = at(y, i),
          q = at(y + 0.15, i, 1 + 0.55 / R(y)),
          s = at(y + 0.55, i);
        const side = [-(q[2] - p[2]), 0, q[0] - p[0]].map((v) => v * 0.3);
        const l = p.map((v, e) => v + side[e]),
          r = p.map((v, e) => v - side[e]);
        tri(out, 'iron', l, r, q, RUST);
        tri(out, 'iron', r, l, q, RUST);
        tri(out, 'iron', l, q, s, RUST);
        tri(out, 'iron', q, r, s, RUST);
      }
    }
    lathe(out, 'iron', [x, z], [[63, 0.95, 0.95], [100, 0.85, 0.85], [126, 0.6, 0.6]], detail > 2 ? 10 : 6, IRON, { capTop: false });
  }
  // The upper gallery, the lantern and the needle.
  const n = detail > 1 ? 8 : 6,
    rot = { rotation: Math.PI / 8 };
  if (detail < 2) return lathe(out, 'iron', [x, z], [[125.4, 1.2, 1.2], [127.6, 2.4, 2.4], [134.6, 1.5, 1.5], [148, 0.1, 0.1]], n, RUST, rot);
  lathe(out, 'iron', [x, z], [[125.4, 1.2, 1.2], [127, 2.35, 2.35], [128.3, 2.35, 2.35], [128.3, 1.35, 1.35], [133.6, 1.25, 1.25], [133.8, 1.7, 1.7], [135.4, 1.1, 1.1], [145.6, 0.12, 0.12]], n, RUST, { ...rot, capTop: true, capBottom: true });

  for (const i of range(8)) {
    const a = (i * Math.PI) / 4,
      F = tangent([x, z], 1.35 * Math.cos(Math.PI / 8), 90 - (a * 180) / Math.PI);
    lancet(out, F, 0, 128.7, 0.36, 133.2, 2, { color: RUST, glass: LOUVRE, lights: 1, eye: false, frame: 0.1, slot: 'iron', depth: 0.12 });
    if (detail > 2) {
      const b = a + Math.PI / 8;
      pinn(out, [x + 2.1 * Math.cos(b), z + 2.1 * Math.sin(b)], 0.12, 127, 132, 135.4, 2, RUST, { slot: 'iron' });
    }
  }
  if (detail > 2) for (const i of range(6)) lathe(out, 'iron', [x, z], [[136.6 + i * 1.4, 0.95 - i * 0.13, 0.95 - i * 0.13], [136.9 + i * 1.4, 1.2 - i * 0.14, 1.2 - i * 0.14], [137 + i * 1.4, 0.9 - i * 0.13, 0.9 - i * 0.13]], 8, IRON, { ...rot, capTop: false });
  lathe(out, 'iron', [x, z], [[145.4, 0.16, 0.16], [150, 0.1, 0.1]], 4, IRON);
  block(out, 'iron', x - 0.08, z - 1, x + 0.08, z + 1, 147.8, 148.1, IRON, { bottom: true });
  block(out, 'iron', x - 0.07, z - 0.5, x + 0.07, z + 0.5, 150, 151, GOLD, { bottom: true });
}

// -------------------------------------------------------------------------------------------------- the east end

const CHOIR = [14, 19.4, 24.7, 30.1];

function choir(out, detail) {
  const E = 34.6; // where the choir begins to turn
  twice(
    out,
    (o) => {
      run(o, detail, { x0: 8, x1: E, wall: 15.4, sill: 5, eaves: 15.8, piers: CHOIR, windows: [16.7, 22, 27.4], clear: [7.5, E], chapel: 1.3 });
      roofSide(o, 0.5, E, 36.8);
      // The chapel of the transept, round under a lead cone.
      const n = detail > 1 ? 12 : 6;
      drum(o, [20.4, 15.6], 5.7, 14.6, 23, n, detail, [40, 0, -40]);
      drum(o, [39.7, 14], 5.7, 15.4, 23.2, n, detail, [70, 25, -20]);
      // Flyers round the turn, and the piers they lean on.
      for (const t of [18, 54]) {
        const a = (t * Math.PI) / 180,
          F = facade([E + 7.4 * Math.cos(a), 7.4 * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
        if (detail > 1) flyer(o, 'stone', F, 0, 0.34, [0, 25.6], [6.4, 21], detail, PALE, { thin: 0.9, deep: 4.4 });
        if (detail > 1) fbox(o, 'stone', F, -0.6, 0.6, 14, 21.4, 5.4, 7.6, STONE);
        pinn(o, F.P(0, 0, 6.6).filter((_, i) => i !== 1), 0.55, 21.4, 22.6, 26.4, detail, STONE);
        if (detail > 2) pinn(o, F.P(0, 0, 0.3).filter((_, i) => i !== 1), 0.26, 27, 30, 32.6, detail, PALE);
      }
    },
    AXIS,
  );
  // The apse: five sides with tall windows under a half-cone of lead; the ambulatory round it.
  const turn = (r, i, n) => {
    const a = Math.PI / 2 - (i / n) * Math.PI;
    return [E + r * Math.cos(a), AXIS + r * Math.sin(a)];
  };
  const P = range(6).map((i) => turn(7.6, i, 5));
  for (const i of range(5)) {
    const F = wallFace(P[i], P[i + 1]),
      l = F.length;
    flat(out, 'stone', F, 0, l, 18.8, 27.9, 0, STONE);
    lancet(out, F, l / 2, 20.6, 1.3, 26.8, detail, { color: PALE, glass: GLASS, lights: 2 });
    stud(out, 'trim', F, -0.1, l + 0.1, 27.4, 27.9, 0, 0.5, PALE, { bottom: true });
    rail(out, F, -0.1, l + 0.1, 27.9, 29.1, 0.45, detail, PALE, SHADE);
    const [a, b] = [turn(8.1, i, 5), turn(8.1, i + 1, 5)];
    tri(out, 'lead', [a[0], 27.85, a[1]], [b[0], 27.85, b[1]], [E, 36.8, AXIS], LEAD);
  }
  lathe(out, 'lead', [E - 0.3, AXIS], [[36, 0.4, 0.4], [38.2, 0.3, 0.3], [39.6, 0, 0]], detail > 1 ? 6 : 4, LEAD_DARK);
  const n = detail > 1 ? 14 : 5,
    r = 13.4;
  for (const i of range(n)) {
    const F = wallFace(turn(r, i, n), turn(r, i + 1, n)),
      l = F.length;
    flat(out, 'stone', F, 0, l, -1.2, 17.2, 0, STONE);
    const [a, b, c, d] = [turn(r, i, n), turn(r, i + 1, n), turn(7.3, i + 1, n), turn(7.3, i, n)];
    face(out, 'lead', [[a[0], 17.2, a[1]], [b[0], 17.2, b[1]], [c[0], 20.4, c[1]], [d[0], 20.4, d[1]]], UP, LEAD_DARK);
    if (detail < 2) continue;
    stud(out, 'trim', F, 0, l, 16.7, 17.2, 0, 0.35, PALE, { bottom: true });
    rail(out, F, 0, l, 17.2, 18.2, 0.3, detail, PALE, SHADE);
    if (i % 2 === 0 && detail > 2) lancet(out, F, l / 2, 8.6, 0.8, 13.6, detail, { rise: 0.8, color: PALE, glass: GLASS, lights: 1, eye: false });
    if (detail > 2) for (const e of [-0.65, 0.65]) lancet(out, F, l / 2 + e, 3.2, 0.48, 6.6, detail, { rise: 0.48, color: PALE, glass: SHADE, lights: 1, eye: false, sill: false, frame: 0.12 });
  }
  // The chapel with a hipped roof that stands beside the south choir aisle.
  const [x0, x1, z0, z1] = [27.3, 35.7, 14, 22.6];
  block(out, 'stone', x0, z0, x1, z1, -1.2, 15.4, STONE, { top: false });
  hipRoof(out, 'lead', x0, z0, x1, z1, 15.4, 21.4, LEAD_DARK, { over: 0.4 });
  const [S, W] = [facade([31.5, z1], [1, 0]), facade([x0, 18.6], [0, 1])];
  lancet(out, S, 0, 4.6, 1.7, 13.6, detail, { color: PALE, glass: GLASS, lights: 3 });
  if (detail > 1) lancet(out, W, 1.2, 4.6, 1.2, 13, detail, { color: PALE, glass: GLASS });
  if (detail > 1) for (const u of [-3.8, 3.8]) butt(out, 'stone', S, u, 0.45, [[8, 1.2], [14, 0.7]], STONE, { detail });
}

/** A round chapel under a lead cone; windows at the given bearings from +Z toward +X. */
function drum(out, at, r, y, Y, n, detail, turns) {
  lathe(out, 'stone', at, [[-1.2, r, r], [y, r, r]], n, STONE, { capTop: false, rotation: Math.PI / n });
  lathe(out, 'lead', at, [[y - 0.35, r + 0.05, r + 0.05], [y - 0.05, r + 0.45, r + 0.45], [Y, 0.1, 0.1]], n, LEAD_DARK, { capTop: false, rotation: Math.PI / n });
  const q = r * Math.cos(Math.PI / n);
  for (const t of turns) {
    const snap = (Math.round((t * n) / 360) * 360) / n,
      F = tangent(at, q, snap);
    lancet(out, F, 0, 5, 0.95, 12.6, detail, { color: PALE, glass: GLASS, lights: 2 });
    if (detail > 1) for (const s of [-1, 1]) butt(out, 'stone', tangent(at, r, snap + (s * 180) / n), 0, 0.35, [[7, 0.9], [13, 0.5]], STONE, { detail });
  }
}

function ladyChapel(out, detail) {
  const h = 5.1,
    [x0, x1] = [46, 69.2],
    top = 19.4;
  const nose = [[x1, h], [73.2, 2], [73.2, -2], [x1, -h]].map(([x, z]) => [x, z + 0.1]);
  const bay = (o, F, u, w, gable) => {
    lancet(o, F, u, 5.8, w, 17.8, detail, { color: PALE, glass: GLASS, lights: w > 1.2 ? 4 : 2, depth: 0.35, frame: 0.35, bars: detail > 2 ? 2 : 0 });
    if (detail > 1) gablet(o, F, u, w + 0.7, 17.2, gable, 0.45, detail, { color: PALE, field: STONE, t: 0.4 });
  };
  twice(
    out,
    (o) => {
      const F = facade([0, h], [1, 0]);
      flat(o, 'stone', F, x0, x1, -1.2, top, 0, STONE);
      course(o, F, x0, x1, 4.6, 5.1, 0.4, detail, PALE);
      if (detail > 1) stud(o, 'trim', F, x0, x1, top - 0.5, top, 0, 0.4, PALE, { bottom: true });
      rail(o, F, x0, x1, top, top + 1, 0.3, detail, PALE, SHADE);
      for (const u of [51.4, 57.3, 63.3]) bay(o, F, u, 1.75, 23.4);
      for (const u of [48.6, 54.3, 60.3, 66.3]) {
        if (detail > 1) butt(o, 'stone', F, u, 0.55, [[5, 1.7], [12, 1.35], [18.4, 1]], STONE, { detail });
        pinn(o, [u, h + 0.6], 0.5, 18.6, 21.4, 25.4, detail, PALE);
      }
      quad4(o, 'lead', [x0, top - 0.05, h + 0.4], [x1, top - 0.05, h + 0.4], [x1 - 1.4, 26.2, 0], [x0 - 4, 26.2, 0], LEAD);
      face(o, 'lead', [[x0, 16.8, h + 0.4], [x0, top - 0.05, h + 0.4], [x0 - 4, 26.2, 0], [x0 - 4, 19, 0]], [-1, 0.2, 1], LEAD_DARK);
    },
    0.1,
  );
  for (const i of range(3)) {
    const F = wallFace(nose[i], nose[i + 1]),
      l = F.length,
      a = F.P(-0.15, top - 0.05, 0.4),
      b = F.P(l + 0.15, top - 0.05, 0.4);
    flat(out, 'stone', F, 0, l, -1.2, top, 0, STONE);
    if (detail > 1) stud(out, 'trim', F, 0, l, 4.6, 5.1, 0, 0.4, PALE, { bottom: true });
    stud(out, 'trim', F, -0.2, l + 0.2, top - 0.5, top, 0, 0.4, PALE, { bottom: true });
    bay(out, F, l / 2, Math.min(1.2, l * 0.28), 23.4);
    tri(out, 'lead', a, b, [x1 - 1.4, 26.2, 0.1], LEAD);
  }
  for (const [x, z] of nose) {
    const l = Math.hypot(x - 67, z - 0.1),
      d = [(x - 67) / l, (z - 0.1) / l];
    if (detail > 1) butt(out, 'stone', facade([x, z], [d[1], -d[0]]), 0, 0.5, [[5, 1.6], [12, 1.3], [18.4, 0.95]], STONE, { detail });
    pinn(out, [x + d[0] * 0.5, z + d[1] * 0.5], 0.5, 18.4, 21.4, 25.6, detail, PALE);
  }
  // Our Lady, gilded, at the end of the ridge.
  if (!detail) return;
  lathe(out, 'lead', [67.6, 0.1], [[25.6, 0.5, 0.5], [27.4, 0.35, 0.35]], 6, LEAD_DARK);
  figure(out, [67.6, 27.4, 0.1], 3, detail, { slot: 'iron', color: GOLD });
}

/** The low sacristy on the south, the bookshop court's ranges on the north. */
function annexes(out, detail) {
  extrude(out, 'stone', [[59.2, 11.4], [46.8, 16.7], [45, 13], [45, 6], [57, 5]], -1.2, 7.2, STONE, { topSlot: 'lead', topColor: LEAD_DARK });
  block(out, 'stone', -27.8, -27.6, -13, -15.6, -1.2, 6, STONE, { topSlot: 'lead', topColor: LEAD_DARK });
  if (detail > 1) block(out, 'stone', -14.9, -29.2, -13, -20, -1.2, 9, STONE);
}

function build(out, detail) {
  westFront(out, detail);
  saintRomain(out, detail);
  butterTower(out, detail);
  nave(out, detail);
  transept(out, detail);
  lantern(out, detail);
  choir(out, detail);
  ladyChapel(out, detail);
  annexes(out, detail);
}

/** Far off: masses, roofs, the three towers and the needle. */
function skyline(out) {
  const box = (slot, x0, z0, x1, z1, y, Y, color, o) => block(out, slot, x0, z0, x1, z1, y, Y, color, o);
  const peak = (slot, x, z, r, y, Y, color, n = 4) => lathe(out, slot, [x, z], [[y, r, r], [Y, 0, 0]], n, color, { rotation: Math.PI / n });
  // West front.
  box('stone', -68.2, -16.4, -64, 15.8, -1.2, 14.5, STONE);
  box('stone', -66.4, -15.3, -62.8, 15.3, 14.5, 25, STONE);
  box('stone', -66.4, -4.2, -63, 4.2, 25, 35.5, STONE);
  for (const z of [-13.2, -6, 6, 13.2]) {
    box('stone', -66.7, z - 2, -62.7, z + 2, 25, 34.6, STONE);
    box('trim', -66, z - 1.35, -63.3, z + 1.35, 34.6, 41.6, PALE);
    peak('trim', -64.65, z, 1.9, 41.4, 51, PALE);
  }
  const F = facade([-68.2, 0], [0, 1]),
    U = facade([-66.4, 0], [0, 1]);
  for (const [u, h, y, Y] of [[0, 3.6, 0, 13.4], [-10.6, 2.5, 0, 10.8], [10.6, 2.5, 0, 10.8]]) pane(out, 'trim', F, arch(u, h, y, Y - h * 1.3, h * 1.3, 2), 0.12, SHADE);
  pane(out, 'glass', U, arch(0, 3.4, 15.5, 23, 5, 2), 0.12, GLASS);
  for (const z of [-5.8, 5.8]) {
    box('trim', -71, z - 1.4, -68.1, z + 1.4, -1.2, 14.2, GREY, { top: false });
    peak('trim', -69.55, z, 2, 14.2, 22, GREY);
  }
  // Tour Saint-Romain.
  box('stone', -67.6, -31.6, -54.6, -18.6, -1.2, 46.5, WHITE);
  box('stone', -66.6, -30.6, -55.6, -19.6, 46.5, 60, GREY, { top: false });
  loft(out, 'slate', [[[-66.6, 60, -30.6], [-66.6, 60, -19.6], [-55.6, 60, -19.6], [-55.6, 60, -30.6]], [[-61.6, 76.5, -26.6], [-61.6, 76.5, -23.6], [-60.6, 76.5, -23.6], [-60.6, 76.5, -26.6]]], SLATE);
  for (const z of [-26.4, -23.8]) lathe(out, 'iron', [-61.1, z], [[76, 0.3, 0.3], [83.4, 0.1, 0.1]], 3, SLATE);
  for (const G of sides(-61.1, -25.1, 6.5)) for (const u of [-2.6, 2.6]) for (const [y, Y] of [[26.6, 32.3], [34.4, 42]]) flat(out, 'glass', G, u - 1.4, u + 1.4, y, Y, 0.12, LOUVRE);
  for (const G of sides(-61.1, -25.1, 5.5)) flat(out, 'glass', G, -4.4, 4.4, 48.4, 56.4, 0.12, LOUVRE);
  // Tour de Beurre.
  box('stone', -66.2, 16.2, -52.6, 29.8, -1.2, 46.5, WARM);
  box('stone', -65.2, 17.2, -53.6, 28.8, 46.5, 61.4, WARM);
  lathe(out, 'stone', [-59.4, 23], [[61.4, 4.7, 4.7], [76.6, 4.7, 4.7]], 8, WARM, { rotation: Math.PI / 8 });
  for (const G of sides(-59.4, 23, 5.8)) for (const u of [-2.6, 2.6]) flat(out, 'glass', G, u - 1.6, u + 1.6, 48.4, 59, 0.12, LOUVRE);
  for (const G of sides(-59.4, 23, 6.8)) for (const u of [-2.6, 2.6]) flat(out, 'glass', G, u - 0.9, u + 0.9, 3.6, 13, 0.12, GLASS);
  for (const G of sides(-59.4, 23, 4.35)) flat(out, 'glass', G, -1, 1, 62.6, 73, 0.12, LOUVRE);
  for (const a of [-1, 1]) for (const b of [-1, 1]) peak('trim', -59.4 + a * 5, 23 + b * 5, 1.2, 61.4, 72, WARM_PALE);
  // Nave, choir, aisles.
  const bar = (x0, x1, w, y, eave, top, base) => {
    twice(out, (o) => {
      const G = facade([0, w], [1, 0]);
      flat(o, 'stone', G, x0, x1, base, eave, 0, STONE);
      if (top) quad4(o, 'lead', [x0, eave, w + 0.3], [x1, eave, w + 0.3], [x1, top, 0], [x0, top, 0], LEAD);
    }, AXIS);
  };
  bar(-64.4, 35, 7.8, 0, 28.4, 36.4, 17);
  twice(out, (o) => {
    for (const [x0, x1, w, eave] of [[-55, -8, 16.6, 16.8], [8, 35, 15.4, 16.6]]) {
      const G = facade([0, w], [1, 0]);
      flat(o, 'stone', G, x0, x1, -1.2, eave, 0, STONE);
      quad4(o, 'lead', [x0, eave, w], [x1, eave, w], [x1, 19.6, 7.6], [x0, 19.6, 7.6], LEAD_DARK);
      flat(o, 'glass', G, x0 + 3, x1 - 7, 5, 12.4, 0.12, GLASS);
    }
    for (const u of [-43, 24.7]) face(o, 'stone', [[u, 17, 15.6], [u, 23, 15.6], [u, 26, 7.8], [u, 21.6, 7.8]], [1, 0, 0], PALE), face(o, 'stone', [[u, 17, 15.6], [u, 23, 15.6], [u, 26, 7.8], [u, 21.6, 7.8]], [-1, 0, 0], PALE);
    flat(o, 'glass', facade([0, 7.8], [1, 0]), -55, -10, 21, 26, 0.12, GLASS);
    // Transept.
    for (const s of [-1, 1]) {
      block(o, 'stone', 0.35 + s * 9.25 - 4.8, 19.8, 0.35 + s * 9.25 + 4.8, 29.4, -1.2, 39, WHITE, { topSlot: 'lead', topColor: LEAD });
      for (const [k, G] of sides(0.35 + s * 9.25, 24.6, 4.8).entries()) if (k !== (s > 0 ? 3 : 1)) flat(o, 'glass', G, -1.5, 1.5, 21.8, 33, 0.12, LOUVRE);
      face(o, 'lead', [[0.35 + s * 7.9, 28, 0], [0.35 + s * 7.9, 28, 29.6], [0.35, 35.6, 29.6], [0.35, 35.6, 0]], [s, 1, 0], LEAD);
      block(o, 'stone', s > 0 ? 7 : -14, 8, s > 0 ? 14 : -7, 20, -1.2, 18, STONE, { topSlot: 'lead', topColor: LEAD_DARK });
      lathe(o, 'trim', [0.35 + s * 4.75, 30.2], [[-1.2, 1.5, 1.5], [40, 1.5, 1.5], [51, 0, 0]], 4, PALE, { rotation: Math.PI / 4 });
    }
    const G = facade([0.35, 29.7], [1, 0]);
    flat(o, 'stone', G, -4, 4, -1.2, 29, 0, STONE);
    gablet(o, G, 0, 4, 29, 40, 0, 0, { color: STONE, t: 1 });
    pane(o, 'trim', G, arch(0, 3, 0, 7, 5, 2), 0.12, SHADE);
    pane(o, 'glass', G, ring(0, 23.4, 3.4, 3.4, 8), 0.12, GLASS);
    lathe(o, 'stone', [39.7, 14], [[-1.2, 5.7, 5.7], [15.4, 5.7, 5.7], [23, 0, 0]], 6, STONE);
    lathe(o, 'stone', [20.4, 15.6], [[-1.2, 5.7, 5.7], [14.6, 5.7, 5.7], [23, 0, 0]], 6, STONE);
  }, AXIS);
  // Lantern and spire.
  box('stone', -7.8, -7.8, 8.8, 8.8, 26, 63.4, STONE);
  for (const G of sides(0.5, 0.5, 8.3)) {
    for (const u of [-2.6, 2.6]) flat(out, 'glass', G, u - 1.4, u + 1.4, 38, 47.4, 0.12, GLASS);
    flat(out, 'glass', G, -4, 4, 52, 60, 0.12, SHADE);
  }
  for (const a of [-1, 1]) for (const b of [-1, 1]) lathe(out, 'iron', [0.5 + a * 6, 0.5 + b * 6], [[63.4, 1.6, 1.6], [76, 1.4, 1.4], [90, 0, 0]], 4, COPPER);
  lathe(out, 'iron', [0.5, 0.5], [[63.4, 4.6, 4.6], [95, 2.9, 2.9], [126, 1.1, 1.1], [127.6, 2.3, 2.3], [135, 1.5, 1.5], [148, 0.1, 0.1]], 8, IRON, { rotation: Math.PI / 8 });
  // East end.
  const turn = (r, i) => [34.6 + r * Math.cos(Math.PI / 2 - (i / 4) * Math.PI), 0.5 + r * Math.sin(Math.PI / 2 - (i / 4) * Math.PI)];
  for (const i of range(4)) {
    const wall = (r, y, Y) => { const [a, b] = [turn(r, i), turn(r, i + 1)]; quad4(out, 'stone', [a[0], y, a[1]], [b[0], y, b[1]], [b[0], Y, b[1]], [a[0], Y, a[1]], STONE); return [a, b]; };
    const [a, b] = wall(7.8, 18, 28.4);
    tri(out, 'lead', [a[0], 28.4, a[1]], [b[0], 28.4, b[1]], [35, 36.4, 0.5], LEAD);
    const [c, d] = wall(13.4, -1.2, 17.8);
    quad4(out, 'lead', [c[0], 17.8, c[1]], [d[0], 17.8, d[1]], [b[0], 20.4, b[1]], [a[0], 20.4, a[1]], LEAD_DARK);
  }
  extrude(out, 'stone', [[45, -5.2], [69.4, -5.2], [73.4, -2], [73.4, 2.2], [69.4, 5.4], [45, 5.4]], -1.2, 20.4, STONE, { top: false });
  hipRoof(out, 'lead', 45, -5.2, 73.4, 5.4, 20.4, 26.2, LEAD, { over: 0.2, thick: 0 });
  for (const G of [facade([57, 5.4], [1, 0]), facade([57, -5.2], [-1, 0])]) for (const u of [-6, 0, 6]) flat(out, 'glass', G, u - 1.6, u + 1.6, 6, 17, 0.12, GLASS);
  annexes(out);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'lead', 'slate', 'trim', 'iron', 'door', 'glass'] });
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
