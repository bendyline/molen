/**
 * Sanctuary of Our Lady of Las Lajas near Ipiales (1916-1949): a neo-Gothic church of dark grey stone trimmed with white
 * tracery, built on a bridge over the gorge of the Guaitara. The church backs into the cliff, stands on a base of three
 * storeys that reaches down to the river, and opens onto a bridge of two round arches lined with white angels.
 *
 * Frame (footprint.json): +Z runs from the church over the bridge to the far bank (north-east), +X down the river; the church is
 * drawn about its own axis, x = 0. Y = 0 is the paving of the bridge and the terrace, the river lies some 33 m lower.
 * Plan from OpenStreetMap; heights and bays read from one nearly side-on photograph and one square on the front.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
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
/** A standing figure, h meters tall. */
function figure(out, [x, y, z], h, detail, { slot = 'trim', color } = {}) {
  const r = h * 0.15;
  if (detail < 3) lathe(out, slot, [x, z], [[y, r * 1.1, r * 1.1], [y + h, r * 0.5, r * 0.5]], 3, color);
  else lathe(out, slot, [x, z], [[y, r * 1.15, r * 1.15], [y + h * 0.76, r, r], [y + h * 0.84, r * 0.45, r * 0.45], [y + h * 0.92, r * 0.55, r * 0.55], [y + h, r * 0.15, r * 0.15]], 5, color);
}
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
/** The four walls of a block round [x, z], each with u = 0 at its middle: south (+Z), east, north, west. */
const sides = (x, z, hx, hz = hx) => [facade([x, z + hz], [1, 0]), facade([x + hx, z], [0, -1]), facade([x, z - hz], [-1, 0]), facade([x - hx, z], [0, 1])];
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
/** A solid of revolution from [y, radius] pairs. */
const turned = (out, slot, at, layers, n, color, o = {}) =>
  lathe(out, slot, at, layers.map(([y, r]) => [y, r, r]), n, color, { capTop: false, ...o });
/** The walls of a regular tower of `n` sides: face i as a facade, u = 0 at its middle. */
const faces = ([x, z], r, n, turn = 0) =>
  range(n).map((i) => {
    const a = turn + ((i + 0.5) / n) * 2 * Math.PI,
      d = r * Math.cos(Math.PI / n);
    return { ...facade([x + d * Math.cos(a), z + d * Math.sin(a)], [Math.sin(a), -Math.cos(a)]), half: r * Math.sin(Math.PI / n) };
  });
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.92 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.8 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.85 },
};

const STONE = rgb('75777a'),
  PIER = rgb('828487'),
  EDGE = rgb('66686b'),
  BASE = rgb('6f7174'),
  BASE2 = rgb('7a7c7e'),
  RUBBLE = rgb('8c867a'),
  PAVE = rgb('8a8780'),
  ROOF = rgb('a5a49e');
const FAR = rgb('9b9d9d'); // stone and tracery together, from afar
const WHITE = rgb('e9eae6'),
  SHADE = rgb('c3c5c2'),
  GAP = rgb('55544f'),
  GLASS = rgb('2b3238'),
  PALE = rgb('8fa3a3'),
  WOOD = rgb('6b3322'),
  BRICK = rgb('66493c'),
  GOLD = rgb('b98f3e');

const HW = 7.9, // half width of the front
  NW = 3.75, // half width of nave and tower
  ZF = 17.4,
  ZT = 9.5, // back of the tower
  ZR = -17.2;
const PIERS = [ZF, 13.4, ZT, 4.9, 0.3, -4.3, -11.2, ZR];
const DEEP = -36;

/** White uprights with a band of small quatrefoils, between two heights. */
function slats(out, F, a, b, y, Y, detail, d = 0.08) {
  if (detail < 2) return flat(out, 'trim', F, a, b, y + (Y - y) * 0.2, Y, d + 0.08, SHADE);
  const n = Math.max(2, Math.round((b - a) / pick(detail, 1, 1, 0.75, 0.42))),
    s = (b - a) / n,
    w = pick(detail, 0, 0, 0.17, 0.075);
  for (const i of range(n + 1)) flat(out, 'trim', F, a + s * i - w, a + s * i + w, y, Y, d, WHITE);
  flat(out, 'trim', F, a - w, b + w, Y - 0.35, Y, d + 0.05, WHITE);
  if (detail > 2) flat(out, 'trim', F, a - w, b + w, y + (Y - y) * 0.52, y + (Y - y) * 0.52 + 0.3, d + 0.04, WHITE);
}
/** The pierced white parapet on a cornice. */
const parapet = (out, F, a, b, y, Y, d, detail) => rail(out, F, a, b, y, Y, d, detail, WHITE, GAP, { step: 0.95, thick: 0.2 });
/** Cresting of small leaves on the roof edge. */
function crest(out, F, a, b, y, h, d, detail) {
  if (detail < 1) return;
  const P = F.P;
  const low = pick(detail, 0, 0.9, 0.55, 0.45);
  for (const [k, way] of [[0, 1], [-0.12, -1]]) face(out, 'trim', [P(a, y, d + k), P(b, y, d + k), P(b, y + h * low, d + k), P(a, y + h * low, d + k)], out3(F, way), WHITE);
  if (detail < 2) return;
  const n = Math.max(1, Math.round((b - a) / pick(detail, 1, 1, 1.4, 0.7))),
    s = (b - a) / n;
  for (const i of range(n))
    for (const [k, way] of [[0, 1], [-0.12, -1]]) face(out, 'trim', [P(a + s * (i + 0.25), y + h * low, d + k), P(a + s * (i + 0.75), y + h * low, d + k), P(a + s * (i + 0.5), y + h * 1.15, d + k)], out3(F, way), WHITE);
}
/** A white pinnacle with crockets, dark in its lower half. */
function spike(out, at, r, y, mid, top, detail, { angel = 0, small = 0 } = {}) {
  if (detail < 1) return lathe(out, 'trim', at, [[y, r, r], [top, 0, 0]], 4, SHADE, { rotation: Math.PI / 4 });
  pinn(out, at, r, y, mid, top, detail, WHITE);
  if (detail > 2) {
    for (const k of [0.3, 0.55, 0.78]) {
      const Y = mid + r + (top - mid - r) * k,
        q = r * 1.05 * (1 - k * 0.75);
      lathe(out, 'trim', at, [[Y - 0.12, q * 0.8, q * 0.8], [Y, q * 1.55, q * 1.55], [Y + 0.1, q * 0.7, q * 0.7]], 4, WHITE, { rotation: 0 });
    }
    for (const F of sides(at[0], at[1], r)) pane(out, 'stone', F, arch(0, r * 0.55, y + 0.3, mid - 0.5, 0.4, 1), 0.06, STONE);
  }
  if (angel && detail > 1) figure(out, [at[0], top - 0.35, at[1]], angel, detail, { color: WHITE });
  if (small && detail > 1) for (const [x, z] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) if ((small === 1) === (x === 0)) pinn(out, [at[0] + x * r * 2.2, at[1] + z * r * 2.2], r * 0.42, y, y + (mid - y) * 0.6, y + (top - y) * 0.55, 2, WHITE);
}
/** A steep white-edged gable over an opening, with a carved field. */
function peak(out, F, u, half, y, Y, d, detail, field = STONE) {
  gablet(out, F, u, half, y, Y, d, detail, { color: WHITE, field, t: 0.2, w: detail > 2 ? 0.16 : 0.24 });
  if (detail > 2) {
    const r = half * 0.3,
      m = y + (Y - y) * 0.3;
    hoop(out, 'trim', F, u, m, r, r, 0.1, 0.05, 10, WHITE, d);
    hoop(out, 'trim', F, u, m + (Y - y) * 0.3, r * 0.6, r * 0.6, 0.08, 0.05, 8, WHITE, d);
    pinn(out, [F.P(u, Y, d - 0.1)[0], F.P(u, Y, d - 0.1)[2]], 0.12, Y - 0.2, Y + 0.35, Y + 0.9, 2, WHITE);
  }
}
/** Angel under a canopy on a buttress. */
function niche(out, F, u, d, detail) {
  if (detail < 2) return;
  const at = F.P(u, 0, d + 0.4);
  figure(out, [at[0], 5.4, at[2]], 1.9, detail, { color: WHITE });
  if (detail > 2) {
    lathe(out, 'trim', [at[0], at[2]], [[4.9, 0.08, 0.08], [5.4, 0.36, 0.36]], 6, WHITE, { capTop: true });
    pinn(out, [at[0], at[2]], 0.3, 7.5, 7.9, 9.1, 2, WHITE);
  }
}
const GATE = { orders: 3, stone: STONE, color: WHITE, shade: SHADE, wood: WOOD, figures: 0 };
/** A portal with its mosaic and gable; the wall panel from u0 to u1 up to y1 belongs to it. */
function gate(out, F, u0, u1, y1, { u, half, spring, apex, door, top, gable, foot, depth = 1.1 }, detail) {
  if (detail < 1) {
    flat(out, 'stone', F, u0, u1, 0, y1, 0, FAR);
    return pane(out, 'door', F, arch(u, half * 0.8, 0, spring, apex - spring, 1), 0.1, WOOD);
  }
  portal(out, F, u0, u1, 0, y1, { ...GATE, u, half, low: 0.02, spring, rise: apex - spring, door, doorTop: top, depth }, detail);
  if (detail > 1) {
    const h = (apex - spring) * (door / half);
    pane(out, 'door', F, arch(u, door * 0.82, top + 0.2, top + 0.35, h * 0.8 + (spring - top) * 0.4, 3), -depth + 0.3, GOLD);
    reveal(out, 'trim', F, arch(u, half + 0.22, 0.02, spring, apex - spring + 0.3, detail > 2 ? 5 : 3), arch(u, half, 0.02, spring, apex - spring, detail > 2 ? 5 : 3), 0.1, 0.1, WHITE);
  }
  // The gable's two limbs beside the arch and its head above.
  const P = F.P,
    k = 0.16;
  const inner = arch(u, half + 0.25, foot, spring, apex - spring + 0.35, detail > 1 ? 4 : 2).filter((q) => q[1] >= foot + 0.01);
  const w = half + 0.55;
  for (const s of [-1, 1]) {
    const line = inner.filter((q) => (q[0] - u) * s >= -0.01).sort((a, b) => a[1] - b[1]);
    const edge = (y) => u + s * w * Math.max(0, (gable - y) / (gable - foot));
    for (let i = 0; i + 1 < line.length; i++) {
      const [a, b] = [line[i], line[i + 1]];
      if ((edge(a[1]) - a[0]) * s < 0.02 && (edge(b[1]) - b[0]) * s < 0.02) continue;
      face(out, 'stone', [P(a[0], a[1], k), P(edge(a[1]), a[1], k), P(edge(b[1]), b[1], k), P(b[0], b[1], k)], out3(F), STONE);
    }
    const head = line.at(-1);
    face(out, 'stone', [P(u, head[1], k), P(edge(head[1]), head[1], k), P(u, gable, k)], out3(F), STONE);
    const bar = 0.2;
    face(out, 'trim', [P(u + s * w, foot, k + 0.1), P(u, gable, k + 0.1), P(u, gable - (bar * 1.2 * (gable - foot)) / w, k + 0.1), P(u + s * (w - bar * 1.2), foot, k + 0.1)], out3(F), WHITE);
  }
  if (detail > 2) {
    hoop(out, 'trim', F, u, apex + (gable - apex) * 0.38, 0.42 * (half / 1.5), 0.42 * (half / 1.5), 0.1, 0.05, 10, WHITE, k);
    pane(out, 'door', F, ring(u, apex + (gable - apex) * 0.38, 0.36 * (half / 1.5), 0.36 * (half / 1.5), 10), k + 0.03, GOLD);
    pinn(out, [P(u, 0, k)[0], P(u, 0, k)[2]], 0.13, gable - 0.3, gable + 0.3, gable + 0.9, 2, WHITE);
  }
}

// --------------------------------------------------------------------------------------- the church

function front(out, detail) {
  const F = facade([0, ZF], [1, 0]);
  gate(out, F, -NW, NW, 9.3, { u: 0, half: 2.25, spring: 3.7, apex: 7.4, door: 1.35, top: 3.45, gable: 10.4, foot: 5.4, depth: 1.5 }, detail);
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-HW, -NW] : [NW, HW];
    gate(out, F, a, b, 9.3, { u: s * 5.45, half: 1.4, spring: 3.3, apex: 5.7, door: 0.82, top: 3.1, gable: 7.7, foot: 4.6 }, detail);
    if (detail > 0) {
      slats(out, F, s * 4.35 - 0.05 + (s < 0 ? -2.6 : 0), s * 4.35 + 0.05 + (s < 0 ? 0 : 2.6), 6, 9, detail);
      slats(out, F, s < 0 ? -2.9 : 0.55, s < 0 ? -0.55 : 2.9, 7.6, 9, detail);
      stud(out, 'stone', F, s * 3.35 - 0.5, s * 3.35 + 0.5, DEEP * 0 - 0.3, 9.3, 0, 0.45, PIER, { top: false });
      stud(out, 'stone', F, s * 7.35 - 0.55, s * 7.35 + 0.55, -0.3, 9.3, 0, 0.45, PIER, { top: false });
      for (const u of [3.35, 7.35]) niche(out, F, s * u, 0.45, detail);
    }
  }
}
function side(out, detail) {
  const F = facade([HW, 0], [0, -1]);
  const u = PIERS.map((z) => -z);
  for (const [i, c] of [[0, 15.3], [1, 11.45]]) gate(out, F, u[i], u[i + 1], 9.3, { u: -c, half: 1.2, spring: 3.1, apex: 5.1, door: 0.72, top: 2.9, gable: 7.3, foot: 4.2, depth: 0.8 }, detail);
  flat(out, 'stone', F, u[2], u[5], 0, 9.3, 0, STONE);
  flat(out, 'stone', F, u[6], u[7], 0, 9.3, 0, STONE);
  // The transept's portal and rose.
  gate(out, F, u[5], u[6], 9.3, { u: 7.75, half: 1.7, spring: 3.5, apex: 6.2, door: 1.05, top: 3.2, gable: 9.6, foot: 4.8, depth: 1 }, detail);
  for (const [i, c] of [[2, 7.1], [3, 2.6], [4, -2], [6, -14.1]]) lancet(out, F, -c, 1.9, 1.25, 7.6, detail, { rise: 2, lights: 4, color: WHITE, glass: GLASS, frame: 0.26, bars: 0, d: 0 }), i;
  if (detail > 0) {
    for (const i of range(7)) {
      if (i < 2) slats(out, F, u[i] + 0.55, u[i + 1] - 0.45, 5.6, 9, detail);
      else if (i !== 5) for (const [a, b] of [[u[i] + 0.45, u[i] + (u[i + 1] - u[i]) / 2 - 0.75], [u[i] + (u[i + 1] - u[i]) / 2 + 0.75, u[i + 1] - 0.45]]) slats(out, F, a, b, 7.1, 9, detail);
      else for (const [a, b] of [[u[5] + 0.5, 6.2], [9.3, u[6] - 0.5]]) slats(out, F, a, b, 5.6, 9, detail);
    }
    PIERS.forEach((z, i) => {
      const [half, d] = i === 0 ? [0.5, 0.45] : [0.45, 0.55];
      const at = i === 0 ? -z + 0.55 : i === 7 ? -z - 0.45 : -z;
      stud(out, 'stone', F, at - half, at + half, -0.3, 9.3, 0, d, PIER, { top: false });
      if (i < 7) niche(out, F, at, d, detail);
    });
  }
}
/** Cornice, parapet and roofs of the aisles; the galleries, spirelets and pinnacles at the front. */
function aisles(out, detail) {
  const path = rect(-HW, ZR, HW, ZF);
  if (detail < 1) sweep(out, 'stone', path, [[0, 9.3], [0.3, 9.6], [0, 9.9]], EDGE);
  else sweep(out, 'stone', path, [[0, 9.2], [0.75, 9.3], [0.75, 9.6], [0.4, 9.95]], EDGE);
  cap(out, 'stone', detail < 1 ? path : offset(path, 0.4), 9.95, ROOF);
  if (detail < 1) return;
  for (const F of sides(0, (ZF + ZR) / 2, HW, (ZF - ZR) / 2)) {
    if (F.normal[1] < -0.5) continue;
    const half = Math.abs(F.along[0]) > 0.5 ? HW : (ZF - ZR) / 2;
    parapet(out, F, -half, half, 9.95, 10.75, 0.3, detail);
  }
  for (const s of [-1, 1]) {
    // The gallery over the first bay with a small spire on it.
    const [x0, x1] = s < 0 ? [-HW + 0.2, -NW] : [NW, HW - 0.2];
    const x = (x0 + x1) / 2;
    const [Fz, Fx] = [facade([x, ZF - 0.2], [1, 0]), s < 0 ? facade([x0, 15.3], [0, 1]) : facade([x1, 15.3], [0, -1])];
    block(out, 'stone', x0 + 0.35, 13.4, x1 - 0.35, ZF - 0.55, 9.9, 13.2, GAP, { topColor: ROOF });
    for (const [F, h] of [[Fz, (x1 - x0) / 2], [Fx, 1.9]]) {
      if (detail > 1) {
        const n = pick(detail, 0, 0, 5, 9);
        for (const i of range(n + 1)) stud(out, 'trim', F, -h + ((2 * h - 0.16) * i) / n, -h + ((2 * h - 0.16) * i) / n + 0.16, 10.7, 13, -0.3, 0, WHITE, { top: false });
        for (const [y, Y] of [[11.75, 12], [12.85, 13.2]]) stud(out, 'trim', F, -h, h, y, Y, -0.35, 0.04, WHITE, { bottom: true });
        crest(out, F, -h, h, 13.2, 1, 0, detail);
      } else flat(out, 'trim', F, -h, h, 10.7, 13.2, 0, SHADE);
    }
    turned(out, 'stone', [x, 15.2], [[13.1, 1.35], [14.6, 1.2], [19.4, 0.28], [19.6, 0.4], [19.9, 0.25]], detail > 1 ? 8 : 6, PIER);
    if (detail > 1) {
      for (const k of range(8)) {
        const a = (k * Math.PI) / 4;
        strut(out, 'trim', [x + Math.sin(a) * 1.27, 14.4, 15.2 + Math.cos(a) * 1.27], [x + Math.sin(a) * 0.33, 19.4, 15.2 + Math.cos(a) * 0.33], 0.13, WHITE);
      }
      pinn(out, [x, 15.2], 0.16, 19.7, 20.2, 21.3, 2, WHITE);
    }
    spike(out, [s * (HW - 0.35), ZF - 0.35], 0.42, 9.9, 13.6, 17.6, detail, { angel: 1.9 });
    for (const z of [13.4, ZT]) spike(out, [s * (HW - 0.2), z], 0.38, 9.9, 13.6, 17.4, detail, { angel: 1.7 });
    // Flying buttresses over the aisles.
    const F = s > 0 ? facade([NW, 0], [0, -1]) : facade([-NW, 0], [0, 1]);
    for (const z of [ZT - 0.05, 4.9, 0.3, -14.2]) {
      const u = s > 0 ? -z : z;
      if (z !== ZT - 0.05) spike(out, [s * (HW - 0.35), z], 0.34, 9.9, 12.6, 15.6, detail);
      if (detail > 1) flyer(out, 'stone', F, u, 0.22, [0, 14.4], [HW - NW - 0.5, 11.8], detail, WHITE, { thin: 0.55, deep: 1.1 });
    }
  }
}
function nave(out, detail) {
  // Clerestory, transept and roof terrace.
  const T = [-4.3, -11.2],
    TX = HW - 0.15,
    top = 16.7;
  for (const s of [-1, 1]) {
    const F = s > 0 ? facade([NW, 0], [0, -1]) : facade([-NW, 0], [0, 1]),
      at = (z) => (s > 0 ? -z : z);
    const wall = (a, b) => flat(out, 'stone', F, Math.min(at(a), at(b)), Math.max(at(a), at(b)), 9.9, top, 0, STONE);
    wall(ZT, T[0]);
    wall(T[1], ZR);
    const bay = (z) => {
      const u = at(z);
      lancet(out, F, u, 10.9, 0.62, 14, detail, { rise: 1.2, lights: 2, color: WHITE, glass: GLASS, frame: 0.2, eye: false, sill: false });
      if (detail < 2) return;
      if (detail > 2) {
        hoop(out, 'trim', F, u, 13.5, 0.45, 0.45, 0.12, 0.05, 8, WHITE, 0.2);
        for (const k of [-1, 1]) {
          lancet(out, F, u + k * 1.25, 10.9, 0.3, 12.7, detail, { rise: 0.6, lights: 1, color: WHITE, glass: GLASS, frame: 0.12, eye: false, sill: false });
          tri(out, 'trim', F.P(u + k * 1.25 - 0.4, 12.8, 0.12), F.P(u + k * 1.25 + 0.4, 12.8, 0.12), F.P(u + k * 1.25, 14.1, 0.12), WHITE);
        }
      }
      tri(out, 'trim', F.P(u - 0.62, 14, 0.12), F.P(u + 0.62, 14, 0.12), F.P(u, 16.2, 0.12), WHITE);
    };
    for (const z of [7.1, 2.6, -2, -14.2]) bay(z);
    // The transept.
    const G = s > 0 ? facade([TX, -7.75], [0, -1]) : facade([-TX, -7.75], [0, 1]);
    flat(out, 'stone', G, -3.45, 3.45, 9.9, top, 0, STONE);
    for (const [z, way] of [[T[0], 1], [T[1], -1]]) face(out, 'stone', [[s * NW, 9.9, z], [s * TX, 9.9, z], [s * TX, top, z], [s * NW, top, z]], [0, 0, way], STONE);
    rose(out, G, 13.4, 2.25, detail);
    if (detail > 0) for (const k of [-1, 1]) stud(out, 'stone', G, k * 3 - 0.45, k * 3 + 0.45, 9.9, top, 0, 0.3, PIER, { top: false });
  }
  const ring2 = [[-NW, ZR], [-NW, T[1]], [-TX, T[1]], [-TX, T[0]], [-NW, T[0]], [-NW, ZT], [NW, ZT], [NW, T[0]], [TX, T[0]], [TX, T[1]], [NW, T[1]], [NW, ZR]];
  face(out, 'stone', [[-NW, DEEP * 0 + 9.9, ZR], [NW, 9.9, ZR], [NW, top, ZR], [-NW, top, ZR]], [0, 0, -1], STONE);
  sweep(out, 'stone', ring2, detail < 1 ? [[0, top], [0.2, 17.1]] : [[0, top - 0.1], [0.5, top], [0.5, 17], [0.3, 17.15]], EDGE);
  cap(out, 'stone', offset(ring2, detail < 1 ? 0.2 : 0.3), detail < 1 ? 17.1 : 17.15, ROOF);
  if (detail < 1) return;
  for (let i = 0; i < ring2.length; i++) {
    if (i === 5 || i === 11) continue;
    const F = wallFace(ring2[i], ring2[(i + 1) % ring2.length]);
    crest(out, F, 0.2, F.length - 0.2, 17.15, 0.85, 0.2, detail);
  }
  for (const s of [-1, 1]) {
    for (const z of [4.9, 0.3, -15.6]) spike(out, [s * NW, z], 0.34, 17.1, 18.6, 21.1, detail, { small: 1 });
    for (const z of T) spike(out, [s * (TX - 0.1), z], 0.4, 17.1, 19, 22.2, detail, { small: detail > 2 ? 1 : 0 });
    if (detail > 1) for (const z of T) spike(out, [s * (NW + 0.1), z], 0.3, 17.1, 18.4, 20.4, detail);
  }
}
/** The wheel window in its square panel. */
function rose(out, F, y, r, detail) {
  if (detail > 1) for (const [a, b, c, d] of [[-r - 0.35, -r - 0.15, y - r - 0.3, y + r + 0.3], [r + 0.15, r + 0.35, y - r - 0.3, y + r + 0.3], [-r - 0.35, r + 0.35, y - r - 0.42, y - r - 0.22], [-r - 0.35, r + 0.35, y + r + 0.22, y + r + 0.42]]) flat(out, 'trim', F, a, b, c, d, 0.07, WHITE);
  roseWin(out, F, 0, y, r, 0, detail, { color: WHITE, glass: GLASS, petals: 14 });
  if (detail > 2)
    for (const [i, k] of [[-1, -1], [1, -1], [-1, 1], [1, 1]])
      for (const t of [-0.32, 0, 0.32]) {
        const a = Math.PI / 4 + t,
          q = [i * Math.cos(a), k * Math.sin(a)],
          n = [-q[1], q[0]];
        const at = (m, w) => F.P(q[0] * m + n[0] * w, y + q[1] * m + n[1] * w, 0.09);
        const [m0, m1] = [r * 1.13, r * (t ? 1.26 : 1.4)];
        face(out, 'trim', [at(m0, 0), at((m0 + m1) / 2, 0.13), at(m1, 0), at((m0 + m1) / 2, -0.13)], out3(F), WHITE);
      }
}
function tower(out, detail) {
  const zc = (ZF + ZT) / 2,
    hz = (ZF - ZT) / 2;
  const S = sides(0, zc, NW, hz);
  // The rose stage: front open, sides against the galleries, back over the nave.
  for (const F of S) {
    const half = Math.abs(F.along[0]) > 0.5 ? NW : hz;
    flat(out, 'stone', F, -half, half, F.normal[1] < -0.5 ? 17 : 9.9, 16.6, 0, STONE);
  }
  rose(out, S[0], 13.4, 2.25, detail);
  const path = rect(-NW, ZT, NW, ZF);
  if (detail > 0) for (const k of [-1, 1]) stud(out, 'stone', S[0], k * 3.3 - 0.45, k * 3.3 + 0.45, 9.9, 16.6, 0, 0.35, PIER, { top: false });
  sweep(out, 'stone', path, detail < 1 ? [[0, 16.6], [0.3, 17]] : [[0, 16.5], [0.75, 16.65], [0.75, 16.95], [0.35, 17.15]], EDGE);
  if (detail < 1) {
    block(out, 'stone', -NW, ZT, NW, ZF, 16.6, 22.4, FAR, { topColor: ROOF });
  } else {
    cap(out, 'stone', offset(path, 0.35), 17.15, ROOF);
    // The belfry: slatted panels beside tall pointed windows under gables with clocks.
    block(out, 'stone', -NW + 0.15, ZT + 0.15, NW - 0.15, ZF - 0.15, 17.1, 22.1, STONE, { top: false });
    const inner = rect(-NW + 0.15, ZT + 0.15, NW - 0.15, ZF - 0.15);
    sweep(out, 'stone', inner, [[0, 22], [0.45, 22.15], [0.45, 22.4], [0.2, 22.5]], EDGE);
    cap(out, 'stone', offset(inner, 0.2), 22.5, ROOF);
    for (const F of S) {
      const half = Math.abs(F.along[0]) > 0.5 ? NW : hz;
      parapet(out, F, -half, half, 17.15, 17.95, 0.25, detail);
      const d = -0.15;
      for (const k of [-1, 1]) stud(out, 'stone', F, k * (half - 0.45) - 0.45, k * (half - 0.45) + 0.45, 17.1, 22, d, d + 0.3, PIER, { top: false });
      const [a, b] = [1.55, half - 0.95];
      for (const k of [-1, 1]) {
        const [p, q] = k < 0 ? [-b, -a] : [a, b];
        if (detail > 1) {
          const n = pick(detail, 0, 0, 3, 6);
          for (const i of range(n)) flat(out, 'trim', F, p + ((q - p) * (i + 0.15)) / n, p + ((q - p) * (i + 0.85)) / n, 18, 21.7, d + 0.1, WHITE);
          if (detail > 2) for (const y of [18, 19.7, 21.4]) flat(out, 'trim', F, p, q, y, y + 0.3, d + 0.16, WHITE);
        } else flat(out, 'trim', F, p, q, 18, 21.7, d + 0.14, SHADE);
      }
      lancet(out, F, 0, 17.95, 1.05, 22.1, detail, { d, rise: 1.5, lights: 4, color: WHITE, glass: PALE, frame: 0.3, eye: false, sill: false, depth: 0.35 });
      // The gable over the window, standing clear of the roof.
      gablet(out, F, 0, 1.75, 21.6, 27.3, d + 0.3, detail, { color: WHITE, field: STONE, t: 0.4, w: 0.25 });
      if (detail > 1) {
        hoop(out, 'trim', F, 0, 22.9, 0.95, 0.95, 0.25, 0.1, detail > 2 ? 14 : 8, WHITE, d + 0.3);
        pane(out, 'glass', F, ring(0, 22.9, 0.66, 0.66, detail > 2 ? 14 : 8), d + 0.38, GLASS);
        if (detail > 2) {
          hoop(out, 'trim', F, 0, 24.6, 0.32, 0.32, 0.1, 0.06, 8, WHITE, d + 0.3);
          for (const [p, q] of [[[0, 22.9], [0.3, 23.15]], [[0, 22.9], [-0.1, 23.4]]]) {
            const n = [-(q[1] - p[1]) * 0.09, (q[0] - p[0]) * 0.09];
            face(out, 'trim', [F.P(p[0] - n[0], p[1] - n[1], d + 0.42), F.P(q[0] - n[0], q[1] - n[1], d + 0.42), F.P(q[0] + n[0], q[1] + n[1], d + 0.42), F.P(p[0] + n[0], p[1] + n[1], d + 0.42)], out3(F), GOLD);
          }
        }
      }
      crest(out, F, -half + 0.3, -1.7, 22.5, 0.75, 0, detail);
      crest(out, F, 1.7, half - 0.3, 22.5, 0.75, 0, detail);
    }
  }
  // Lantern and spire.
  const at = [0, zc],
    n = detail > 1 ? 8 : 6;
  turned(out, 'stone', at, detail < 1 ? [[22.3, 1.9], [27.3, 1.9], [28.2, 1.15], [36, 0.3], [38.4, 0]] : [[22.4, 1.85], [26.7, 1.85], [27, 2.2], [27.4, 2.2], [27.5, 1.9]], n, detail < 1 ? PIER : STONE);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) spike(out, [sx * (NW - 0.45), zc + sz * (hz - 0.45)], 0.36, 22.4, 25.4, 28.3, detail, { angel: 1.3 });
  if (detail < 1) return;
  cap(out, 'stone', range(8).map((i) => [Math.sin((-i * Math.PI) / 4) * 1.85, zc + Math.cos((-i * Math.PI) / 4) * 1.85]).reverse(), 27.5, ROOF);
  if (detail > 1) {
    faces(at, 1.85 * Math.cos(Math.PI / 8), 8, 22.5).forEach((F) => {
      const h = 0.6;
      pane(out, 'trim', F, arch(0, h, 22.9, 25.3, 0.9, 2), 0.05, WHITE);
      if (detail > 2) for (const k of [-1, 1]) pane(out, 'glass', F, arch(k * 0.27, 0.19, 23.1, 25.1, 0.4, 2), 0.1, GLASS);
      else pane(out, 'glass', F, arch(0, 0.36, 23.1, 25.2, 0.6, 1), 0.12, GLASS);
    });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) strut(out, 'trim', [sx * (NW - 0.45), 24.4, zc + sz * (hz - 0.45)], [sx * 1.2, 25.3, zc + sz * 1.2], 0.42, WHITE);
  }
  lathe(out, 'trim', at, [[27.4, 1.95, 1.95], [28.4, 2.05, 2.05], [28.4, 1.85, 1.85], [27.6, 1.75, 1.75]], 8, WHITE, { capTop: false, rotation: detail > 1 ? 0 : 0 });
  turned(out, 'stone', at, [[27.5, 1.35], [28.4, 1.25], [35.3, 0.42], [35.4, 0.62], [35.75, 0.62], [35.8, 0.3]], detail > 1 ? 8 : 6, PIER);
  if (detail > 1) {
    for (const k of range(8)) {
      const a = (k * Math.PI) / 4;
      strut(out, 'trim', [Math.sin(a) * 1.3, 28.2, zc + Math.cos(a) * 1.3], [Math.sin(a) * 0.46, 35.3, zc + Math.cos(a) * 0.46], 0.15, WHITE);
    }
    for (const y of [30.6, 33.2]) {
      const r = 1.25 - ((y - 28.4) / 6.9) * 0.83;
      lathe(out, 'trim', at, [[y - 0.1, r, r], [y - 0.1, r + 0.12, r + 0.12], [y + 0.12, r + 0.1, r + 0.1], [y + 0.12, r - 0.02, r - 0.02]], 8, WHITE, { capTop: false });
    }
    if (detail > 2)
      for (const k of range(8)) {
        // Pierced tracery in the faces.
        const a = ((k + 0.5) * Math.PI) / 4,
          [c, s] = [Math.cos(a), Math.sin(a)];
        for (const [y, Y] of [[28.6, 30.4], [30.9, 33], [33.5, 35.1]]) {
          const rr = (h) => (1.25 - ((h - 28.4) / 6.9) * 0.83) * Math.cos(Math.PI / 8) + 0.05;
          const w = (h) => rr(h) * 0.16;
          const P = (h, k2) => [s * rr(h) + c * w(h) * k2, h, zc + c * rr(h) - s * w(h) * k2];
          face(out, 'trim', [P(y, -1), P(y, 1), P(Y, 1), P(Y, -1)], [s, 0.1, c], WHITE);
        }
      }
  }
  turned(out, 'trim', at, [[35.8, 0.3], [36.9, 0.16], [37, 0.3], [37.25, 0.1], [38.3, 0.09], [38.4, 0]], 6, WHITE);
  if (detail > 1) block(out, 'trim', -0.42, zc - 0.08, 0.42, zc + 0.08, 37.7, 37.88, WHITE, { bottom: true });
}

// --------------------------------------------------------------------------------------- base and bridge

const X0 = -14.5,
  X1 = 16.5,
  BX0 = -4.9,
  BX1 = 10.6,
  ZB = 16.8;
const TERRACE = [[X0, ZR], [X0, 6.7], [-10.3, 6.7], [-10.3, ZB], [X1, ZB], [X1, ZR]];
/** Three round-headed lights under one arch. */
function triple(out, F, u, low, detail, blind) {
  const g = blind ? BASE2 : GLASS,
    slot = blind ? 'stone' : 'glass';
  for (const [k, w, top] of [[-1.55, 0.42, low + 4.6], [0, 0.55, low + 5.9], [1.55, 0.42, low + 4.6]]) {
    const o = arch(u + k, w, low, top - w, w, detail > 2 ? 4 : 2);
    pane(out, slot, F, o, 0.06, g);
    if (detail > 1) reveal(out, 'stone', F, arch(u + k, w + 0.28, low, top - w, w + 0.28, detail > 2 ? 4 : 2), o, 0.2, 0.2, PIER);
  }
  if (detail > 1) {
    const o = arch(u, 2.5, low + 4, low + 4.4, 2.3, detail > 2 ? 8 : 4),
      i = arch(u, 2.2, low + 4, low + 4.4, 2, detail > 2 ? 8 : 4);
    reveal(out, 'stone', F, o, i, 0.16, 0.16, PIER);
    stud(out, 'stone', F, u - 2.4, u + 2.4, low - 0.9, low - 0.35, 0, 0.3, PIER, { bottom: true });
  }
}
function base(out, detail) {
  const all = TERRACE.length;
  for (let i = 0; i < all; i++) {
    const F = wallFace(TERRACE[i], TERRACE[(i + 1) % all]);
    flat(out, 'stone', F, 0, F.length, DEEP, -0.9, 0, BASE);
    if (detail < 1 || i === 5) continue;
    for (const [y, h, d] of [[-10.9, 0.45, 0.28], [-15.6, 0.35, 0.22]]) if (detail > 1) stud(out, 'stone', F, -0.1, F.length + 0.1, y, y + h, 0, d, PIER, { bottom: true });
  }
  sweep(out, 'stone', TERRACE, detail < 1 ? [[0, -0.9], [0, 0]] : [[0, -1.3], [0.35, -0.8], [0.35, 0]], EDGE);
  cap(out, 'stone', detail < 1 ? TERRACE : offset(TERRACE, 0.35), 0, PAVE);
  const E = facade([X1, 0], [0, -1]),
    W = facade([X0, 0], [0, 1]);
  const low = -9.8;
  for (const [F, list, at] of [[E, [11.9, 6.6, 1.4], (z) => -z], [W, [3.6, -1.6, -6.6], (z) => z]]) {
    list.forEach((z, i) => {
      if (detail > 0) triple(out, F, at(z), low, detail, i === 1 && F === E);
      if (detail > 1) {
        const o = arch(at(z), 0.55, -14.7, -13, 0.55, detail > 2 ? 4 : 2);
        pane(out, 'glass', F, o, 0.06, GLASS);
        reveal(out, 'stone', F, arch(at(z), 0.85, -14.7, -13, 0.85, detail > 2 ? 4 : 2), o, 0.18, 0.18, PIER);
        stud(out, 'stone', F, at(z) - 0.75, at(z) + 0.75, -15.2, -14.6, 0, 0.35, PIER, { bottom: true });
      }
    });
  }
  // The two tall archways into the undercroft on the river side, drawn as dark recesses.
  for (const [z, w] of [[12.2, 1.85], [6.7, 2.2]]) {
    const o = arch(-z, w, -24.6, -16.6 - w, w, pick(detail, 2, 3, 5, 9));
    pane(out, 'glass', E, o, 0.06, GAP);
    if (detail > 1) wedges(out, E, -z, -16.6 - w, w, w + 0.6, detail, { color: PIER, slot: 'stone', d: 0.18 });
  }
  if (detail > 0) {
    const eye = (F, u, y, r) => oculus(out, F, u, y, r, r, detail, { rim: 0.4, color: PIER, glass: GLASS, d: 0.2, slot: 'stone' });
    eye(E, -12.2, -27, 1.05);
    eye(E, 5.9, -3.3, 0.95);
    eye(E, 5.9, -7.4, 0.95);
    eye(W, 5.4, -13.6, 0.8);
  }
  if (detail > 1) {
    // Small windows in the narrow fronts beside the bridge and under its arch.
    const N = facade([0, ZB], [1, 0]);
    for (const [u, list] of [[13.6, [-5.5, -13, -20, -26.5]], [-7.6, [-5.5, -13, -20, -26.5]], [0, [-13, -20]], [6, [-13, -20]]])
      for (const y of list) {
        const o = arch(u, 0.5, y - 1, y + 0.6, 0.5, detail > 2 ? 4 : 2);
        pane(out, 'glass', N, o, 0.06, GLASS);
        reveal(out, 'stone', N, arch(u, 0.8, y - 1, y + 0.6, 0.8, detail > 2 ? 4 : 2), o, 0.18, 0.18, PIER);
      }
  }
}
const SPANS = [[17.3, 32.2], [35.3, 47.3]],
  END = 50.8;
function bridge(out, detail) {
  const n = pick(detail, 4, 6, 10, 18),
    top = -0.8;
  const spring = [-10.3, -9];
  const line = ([a, b], i) => arch((a + b) / 2, (b - a) / 2, spring[i], spring[i], -2.9 - spring[i], n).filter((q, k, l) => !k || Math.hypot(q[0] - l[k - 1][0], q[1] - l[k - 1][1]) > 1e-4);
  const arches = SPANS.map(line);
  for (const [x, way] of [[BX0, -1], [BX1, 1]]) {
    const P = (z, y) => [x, y, z];
    const wall = (a, b, y, Y = top) => face(out, 'stone', [P(a, y), P(b, y), P(b, Y), P(a, Y)], [way, 0, 0], BASE);
    wall(ZB, SPANS[0][0], spring[0]);
    wall(SPANS[0][1], SPANS[1][0], DEEP);
    wall(SPANS[1][1], END, -26);
    for (const l of arches) for (let i = 0; i + 1 < l.length; i++) face(out, 'stone', [P(...l[i]), P(...l[i + 1]), P(l[i + 1][0], top), P(l[i][0], top)], [way, 0, 0], BASE);
    if (detail > 1) {
      const F = way > 0 ? facade([x, 0], [0, -1]) : facade([x, 0], [0, 1]);
      SPANS.forEach(([a, b], i) => {
        // The ring of dressed stones.
        const c = (a + b) / 2,
          h = (b - a) / 2,
          rise = -2.9 - spring[i];
        const o = arch(-c * way, h + 0.9, spring[i] - 0.3, spring[i], rise + 0.9, n),
          l = arch(-c * way, h, spring[i] - 0.3, spring[i], rise, n);
        reveal(out, 'stone', F, o, l, 0.14, 0.14, PIER);
        reveal(out, 'stone', F, o, o, 0, 0.14, PIER);
      });
      stud(out, 'stone', F, Math.min(-32 * way, -35.5 * way), Math.max(-32 * way, -35.5 * way), -10.7, -10.1, 0, 0.3, PIER, { bottom: true });
      const u = -33.75 * way,
        q = arch(u, 0.95, -6.8, -4, 0.95, detail > 2 ? 6 : 3);
      pane(out, 'trim', F, q, 0.06, GAP);
      reveal(out, 'stone', F, arch(u, 1.4, -6.8, -4, 1.4, detail > 2 ? 6 : 3), q, 0.2, 0.2, PIER);
      const at = F.P(u, 0, 0.35);
      stud(out, 'stone', F, u - 0.9, u + 0.9, -7.3, -6.8, 0, 0.7, PIER, { bottom: true });
      figure(out, [at[0], -6.8, at[2]], 3.1, detail, { color: WHITE });
    }
  }
  // Brick vaults, the pier's inner faces and the abutment.
  const across = (z, y, Y, way, color, slot = 'stone') => face(out, slot, [[BX0, y, z], [BX1, y, z], [BX1, Y, z], [BX0, Y, z]], [0, 0, way], color);
  arches.forEach((l) => {
    const c = (l[0][0] + l.at(-1)[0]) / 2;
    for (let i = 0; i + 1 < l.length; i++) {
      const [a, b] = [l[i], l[i + 1]];
      face(out, 'door', [[BX0, a[1], a[0]], [BX1, a[1], a[0]], [BX1, b[1], b[0]], [BX0, b[1], b[0]]], [0, -1, (c - (a[0] + b[0]) / 2) * 0.3], BRICK);
    }
  });
  across(SPANS[0][1], DEEP, spring[0], -1, BASE);
  across(SPANS[1][0], DEEP, spring[1], 1, BASE);
  across(SPANS[1][1], -26, spring[1], -1, BASE);
  across(END, -26, top, 1, BASE);
  if (spring[0] !== spring[1]) across(SPANS[0][1], spring[0], spring[0], -1, BASE);
  // Deck and balustrades with their angels.
  block(out, 'stone', BX0 - (detail ? 0.35 : 0), ZB + 0.3, BX1 + (detail ? 0.35 : 0), END, top, 0.02, EDGE, { bottom: detail > 0, topColor: PAVE });
  const runs = [[[BX1 + 0.2, END], [BX1 + 0.2, ZB + 0.2], [X1 + 0.2, ZB + 0.2], [X1 + 0.2, 1.6]], [[X0 - 0.2, -9.4], [X0 - 0.2, 6.9], [-10.5, 6.9], [-10.5, ZB + 0.2], [BX0 - 0.2, ZB + 0.2], [BX0 - 0.2, END]]];
  for (const [i, r] of runs.entries()) {
    if (detail < 1) for (let k = 0; k + 1 < r.length; k++) wallRun(out, 'stone', [r[k], r[k + 1]], 0, 1.1, PIER);
    else balustrade(out, r, 0, 1.15, detail, { color: PIER, dark: GAP, thick: 0.35, slot: 'stone', step: 0.42, every: 7 });
  }
  if (detail > 1)
    for (const x of [BX0 - 0.02, BX1 + 0.02])
      for (const z of [47.5, 41.8, 36, 30, 24.2, 18.6]) {
        block(out, 'stone', x - 0.4, z - 0.4, x + 0.4, z + 0.4, 0, 1.6, PIER);
        figure(out, [x, 1.6, z], 1.95, detail, { color: WHITE });
      }
}
/** The house of two storeys against the rock, on a tall wall of rubble; the stairs up to the road. */
function wing(out, detail) {
  const [a, b, c, d] = [-24.2, ZR, -12.6, -9.5];
  block(out, 'stone', a, b, c, d, -16, -0.2, RUBBLE, { top: false });
  block(out, 'stone', a, b, c, d, -0.2, 7, BASE2, { topColor: ROOF });
  if (detail < 1) return;
  const S = [facade([(a + c) / 2, d], [1, 0]), facade([a, (b + d) / 2], [0, 1])];
  S.forEach((F, k) => {
    const half = k ? (d - b) / 2 : (c - a) / 2,
      n = k ? 3 : 5;
    if (detail > 1) for (const y of [-0.3, 3.3, 6.7]) stud(out, 'trim', F, -half, half, y, y + 0.25, 0, 0.2, WHITE, { bottom: true });
    crest(out, F, -half, half, 7, 0.7, 0.05, detail);
    for (const i of range(n))
      for (const y of [0.5, 4.1]) {
        const u = -half + (2 * half * (i + 0.5)) / n;
        lancet(out, F, u, y, 0.72, y + 2.3, detail, { rise: 1, lights: 2, color: WHITE, glass: i % 2 ? rgb('4b6a52') : GLASS, frame: 0.18, sill: false });
      }
  });
}
function stair(out, detail) {
  // First flight along the terrace's edge toward the rock, then up the cliff to the road.
  const flights = [[[14.6, 1.6], [14.6, -10], 0, 5, 2.2, -0.4], [[15.7, -10.9], [33, -14.6], 5, 9.4, 2.4, -14]];
  for (const [p, q, y, Y, w, foot] of flights) {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]),
      t = [(q[0] - p[0]) / l, (q[1] - p[1]) / l],
      s = [-t[1], t[0]];
    const at = (k, side, h) => [p[0] + t[0] * l * k + s[0] * side * w * 0.5, h, p[1] + t[1] * l * k + s[1] * side * w * 0.5];
    const n = pick(detail, 1, 1, 8, 26);
    for (const i of range(n)) {
      const h = n > 1 ? y + ((Y - y) * (i + 1)) / n : null;
      const [k, K] = [i / n, (i + 1) / n];
      if (n > 1) {
        face(out, 'stone', [at(k, -1, h), at(k, 1, h), at(K, 1, h), at(K, -1, h)], UP, PAVE);
        face(out, 'stone', [at(k, -1, h - (Y - y) / n), at(k, 1, h - (Y - y) / n), at(k, 1, h), at(k, -1, h)], [-t[0], 0, -t[1]], PIER);
      } else face(out, 'stone', [at(0, -1, y), at(0, 1, y), at(1, 1, Y), at(1, -1, Y)], UP, PAVE);
    }
    for (const side of [-1, 1]) {
      // Solid parapets following the steps.
      const o = (k, h, e) => {
        const g = at(k, side, h);
        return [g[0] + s[0] * side * e, h, g[2] + s[1] * side * e];
      };
      const up = 1.1;
      face(out, 'stone', [o(0, foot, 0.3), o(1, foot, 0.3), o(1, Y + up, 0.3), o(0, y + up, 0.3)], [s[0] * side, 0, s[1] * side], BASE2);
      face(out, 'stone', [o(0, y, 0), o(1, Y, 0), o(1, Y + up, 0), o(0, y + up, 0)], [-s[0] * side, 0, -s[1] * side], BASE2);
      face(out, 'stone', [o(0, y + up, 0.3), o(1, Y + up, 0.3), o(1, Y + up, 0), o(0, y + up, 0)], UP, PIER);
      for (const [k, h, way] of [[0, y, -1], [1, Y, 1]]) face(out, 'stone', [o(k, way < 0 ? foot : h, 0.3), o(k, way < 0 ? foot : h, 0), o(k, h + up, 0), o(k, h + up, 0.3)], [t[0] * way, 0, t[1] * way], BASE2);
    }
    face(out, 'stone', [at(1, -1, foot), at(1, 1, foot), at(1, 1, Y), at(1, -1, Y)], [t[0], 0, t[1]], BASE2);
    if (y > 0) face(out, 'stone', [at(0, -1, foot), at(0, 1, foot), at(0, 1, y), at(0, -1, y)], [-t[0], 0, -t[1]], BASE2);
  }
  block(out, 'stone', 13.2, -12.4, 16.4, -10, -0.4, 5, BASE2, { topColor: PAVE });
}
function whole(out, detail) {
  base(out, detail);
  bridge(out, detail);
  wing(out, detail);
  if (detail > 0) stair(out, detail);
  front(out, detail);
  if (detail > 0) both(out, (o) => side(o, detail));
  else for (const F of sides(0, (ZF + ZR) / 2, HW, (ZF - ZR) / 2)) if (F.normal[1] < 0.5) flat(out, 'stone', F, F.normal[0] ? -(ZF - ZR) / 2 : -HW, F.normal[0] ? (ZF - ZR) / 2 : HW, 0, 9.3, 0, FAR);
  if (detail > 0) face(out, 'stone', [[-HW, 0, ZR], [HW, 0, ZR], [HW, 9.9, ZR], [-HW, 9.9, ZR]], [0, 0, -1], STONE);
  aisles(out, detail);
  nave(out, detail);
  tower(out, detail);
}
export const raw = {
  skyline: (out) => whole(out, 0),
  district: (out) => whole(out, 1),
  street: (out) => whole(out, 2),
  closeup: (out) => whole(out, 3),
};
const over = ['stone', 'trim', 'glass', 'door'];
const level = (build, maxTriangles) => layered(outward(build, { maxTriangles }), { over });
export const buildSkyline = level(raw.skyline, 1000);
export const buildDistrict = level(raw.district, 4000);
export const buildStreet = level(raw.street, 16000);
export const buildCloseup = level(raw.closeup, 64000);
