/**
 * The Don CeSar in St. Pete Beach (1928), the pink palace on the Gulf: a stepped core under a tiled hip with four white-domed belfries,
 * lower ranges running out to two tiled wings with towers of their own, balconies, white pilasters and strings, the arcades along
 * the street, the ramp that carries the entrance drive over Gulf Boulevard, the bell tower on the beach side and the low ballrooms.
 *
 * Frame (footprint.json): +X toward the street, east by 11.5 degrees north, +Z along the front to the south, the origin just behind
 * the core; Y 0 is the street, 1.4 m over the sea, and the ground behind stands half a meter higher. The hotel is symmetric about
 * z = 5.2. Outlines and every height off the 2018 airborne laser survey, openings off photographs. One recipe draws four levels:
 * 0 skyline, 1 district, 2 street, 3 closeup.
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
/** A prism standing on a wall, symmetric about `u`: `steps` is a list of [half width, y] from its foot to its top. */
function gablet2(out, slot, F, u, steps, d0, d1, color, { edge = color, back = true } = {}) {
  const P = F.P;
  for (let i = 0; i + 1 < steps.length; i++) {
    const [w, y] = steps[i],
      [W, Y] = steps[i + 1];
    if (Y - y > 1e-4) {
      face(out, slot, W < 1e-4 ? [P(u - w, y, d1), P(u + w, y, d1), P(u, Y, d1)] : w < 1e-4 ? [P(u, y, d1), P(u + W, Y, d1), P(u - W, Y, d1)] : [P(u - w, y, d1), P(u + w, y, d1), P(u + W, Y, d1), P(u - W, Y, d1)], out3(F), color);
      if (back) face(out, slot, W < 1e-4 ? [P(u - w, y, d0), P(u + w, y, d0), P(u, Y, d0)] : w < 1e-4 ? [P(u, y, d0), P(u + W, Y, d0), P(u - W, Y, d0)] : [P(u - w, y, d0), P(u + w, y, d0), P(u + W, Y, d0), P(u - W, Y, d0)], out3(F, -1), color);
    }
    if (Math.hypot(W - w, Y - y) < 1e-4) continue;
    quad4(out, slot, P(u + w, y, d1), P(u + w, y, d0), P(u + W, Y, d0), P(u + W, Y, d1), edge);
    quad4(out, slot, P(u - w, y, d0), P(u - w, y, d1), P(u - W, Y, d1), P(u - W, Y, d0), edge);
  }
  const [w, y] = steps.at(-1);
  if (w > 1e-4) quad4(out, slot, P(u - w, y, d1), P(u + w, y, d1), P(u + w, y, d0), P(u - w, y, d0), edge);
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
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stucco', roughness: 0.92 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.45 },
};

const PINK = rgb('edbbb0'),
  ROSE = rgb('e2aca0'),
  WHITE = rgb('efeae2'),
  DECK = rgb('cfc8bc'),
  GRAVEL = rgb('b9b4aa'),
  ROAD = rgb('8d8a85');
const TILE = rgb('87604f'),
  TILE2 = rgb('7d5747'),
  MAROON = rgb('7c3a3c');
const PANE = rgb('46545c'),
  MIST = rgb('b09a92'),
  DARK = rgb('413a3a');
const B = -1.4,
  C = 5.2;
const FLOORS = [9.9, 13, 16.1];

/** Even stations between two ends, in the middle of their bays. */
const steps = (a, b, n) => range(n).map((i) => a + ((b - a) * (i + 0.5)) / n);

/** A white-framed sash window with its bars; from the district level a dark pane. */
function sash(out, F, u, y, w, h, L) {
  if (!L) return;
  if (L > 1) flat(out, 'trim', F, u - w / 2 - 0.13, u + w / 2 + 0.13, y - 0.16, y + h + 0.13, 0.05, WHITE);
  flat(out, 'glass', F, u - w / 2, u + w / 2, y, y + h, 0.09, L > 1 ? PANE : MIST);
  if (L < 3) return;
  for (const k of w > 2 ? [-1, 1] : [0]) flat(out, 'trim', F, u + (k * w) / 6 - 0.05, u + (k * w) / 6 + 0.05, y, y + h, 0.13, WHITE);
  flat(out, 'trim', F, u - w / 2, u + w / 2, y + h / 2 - 0.05, y + h / 2 + 0.05, 0.13, WHITE);
}

/** A round-headed window with a white band round it. */
function arched(out, F, u, low, half, spring, L, { glass = PANE, rim = 0.22, d = 0.05 } = {}) {
  if (!L) return;
  if (L < 2) return flat(out, 'glass', F, u - half, u + half, low, spring + half * 0.7, 0.08, glass);
  const k = L > 2 ? 8 : 4;
  pane(out, 'trim', F, arch(u, half + rim, low - 0.1, spring, half + rim, k), d, WHITE);
  pane(out, 'glass', F, arch(u, half, low, spring, half, k), d + 0.05, glass);
  if (L > 2 && half > 0.6) {
    flat(out, 'trim', F, u - 0.05, u + 0.05, low, spring + half * 0.95, d + 0.09, WHITE);
    flat(out, 'trim', F, u - half, u + half, spring - 0.05, spring + 0.05, d + 0.09, WHITE);
  }
}

/** Rows of sash windows. */
const grid = (out, F, us, ys, w, h, L) => {
  if (L) for (const y of ys) for (const u of us) sash(out, F, u, y, w, h, L);
};

/** A white pilaster strip hanging on the wall, with a pointed finial over its head. */
function strip(out, F, u, y, Y, L, w = 0.5) {
  if (!L) return;
  if (L < 2) return flat(out, 'trim', F, u - w, u + w, y, Y, 0.1, WHITE);
  stud(out, 'trim', F, u - w, u + w, y, Y, 0, 0.32, WHITE, { bottom: true });
  const p = F.P(u, 0, 0.05);
  lathe(out, 'trim', [p[0], p[2]], [[Y, 0.42, 0.42], [Y + 0.5, 0.16, 0.16], [Y + 0.8, 0.3, 0.3], [Y + 1.5, 0, 0]], L > 2 ? 6 : 4, WHITE);
}

/** A bow-fronted balcony with its door behind. */
function balcony(out, F, u, y, L, { w = 1.45, deep = 1.25 } = {}) {
  if (!L) return;
  if (L < 2) {
    flat(out, 'glass', F, u - 0.8, u + 0.8, y, y + 2.2, 0.08, PANE);
    return;
  }
  flat(out, 'trim', F, u - 0.95, u + 0.95, y, y + 2.4, 0.05, WHITE);
  flat(out, 'glass', F, u - 0.8, u + 0.8, y, y + 2.25, 0.1, PANE);
  const line = [[-w, 0], [-w, deep * 0.45], [-w * 0.6, deep], [w * 0.6, deep], [w, deep * 0.45], [w, 0]];
  const at = ([a, d], yy, k = 1) => F.P(u + a * k, yy, d * k);
  face(out, 'trim', line.map((p) => at(p, y)), UP, DECK);
  face(out, 'trim', line.map((p) => at(p, y - 0.55, 0.6)), DOWN, WHITE);
  for (const i of range(line.length - 1)) {
    const [p, q] = [line[i], line[i + 1]],
      m = [(p[1] + q[1]) / 2, 0, 0],
      dir = [F.along[0] * (p[0] + q[0]) + F.normal[0] * 2 * m[0], -0.4, F.along[1] * (p[0] + q[0]) + F.normal[1] * 2 * m[0]];
    face(out, 'trim', [at(p, y - 0.55, 0.6), at(q, y - 0.55, 0.6), at(q, y), at(p, y)], dir, WHITE);
    const flatDir = [dir[0], 0, dir[2]];
    for (const k of [1, -1]) {
      const dd = flatDir.map((v) => v * k);
      face(out, 'trim', [at(p, y + 0.92), at(q, y + 0.92), at(q, y + 1.05), at(p, y + 1.05)], dd, WHITE);
      if (L > 2) {
        const len = Math.hypot(q[0] - p[0], q[1] - p[1]),
          n = Math.max(1, Math.round(len / 0.34));
        for (const j of range(n)) {
          const t = (j + 0.5) / n,
            h = 0.05 / len;
          const s0 = [p[0] + (q[0] - p[0]) * (t - h), p[1] + (q[1] - p[1]) * (t - h)],
            s1 = [p[0] + (q[0] - p[0]) * (t + h), p[1] + (q[1] - p[1]) * (t + h)];
          face(out, 'trim', [at(s0, y), at(s1, y), at(s1, y + 0.92), at(s0, y + 0.92)], dd, WHITE);
        }
      }
    }
  }
}

/** A flat-topped pink block with a white cornice and a parapet. */
function box(out, x0, z0, x1, z1, Y, L, { y = B, color = PINK, lip = 0.9, roof = GRAVEL, band = 0.5 } = {}) {
  if (L < 2) {
    block(out, 'wall', x0, z0, x1, z1, y, Y + lip * 0.8, color, { topSlot: 'trim', topColor: roof });
    return;
  }
  const p = rect(x0, z0, x1, z1);
  sweep(out, 'wall', p, [[0, y], [0, Y + lip - band]], color);
  sweep(out, 'trim', p, [[0, Y + lip - band], [0.22, Y + lip - band + 0.12], [0.22, Y + lip], [-0.3, Y + lip], [-0.3, Y]], WHITE);
  cap(out, 'trim', offset(p, -0.3), Y, roof);
}

/** A row of arches on round white columns carrying a lean-to of tiles. */
function arcade(out, F, a, b, n, L, { spring = 2.35, top = 3.95 } = {}) {
  const w = (b - a) / n,
    half = w / 2 - 0.26;
  for (const i of range(n)) {
    const u = a + (i + 0.5) * w;
    if (L < 2) {
      flat(out, 'glass', F, u - half, u + half, 0.1, spring + half * 0.7, 0.06, DARK);
      continue;
    }
    const hole = arch(u, half, spring, spring, half, L > 2 ? 8 : 4);
    pierced(out, 'wall', F, u - w / 2, u + w / 2, spring, top, hole, 0, WHITE);
    reveal(out, 'trim', F, hole, hole, 0, -0.4, WHITE);
    if (L > 2) pierced(out, 'wall', F, u - w / 2, u + w / 2, spring, top, hole, -0.4, WHITE, true);
  }
  if (L > 1) for (const i of range(n + 1)) {
    const q = F.P(a + i * w, 0, -0.2);
    column(out, [q[0], q[2]], 0.17, 0, spring, L, { sides: L > 2 ? 7 : 4, color: WHITE });
  }
}

/** One end of the hotel, drawn for the +Z side and mirrored: the tiled wing, its tower, the arcade round its foot. */
function wing(out, L) {
  const x0 = -4.4,
    x1 = 27,
    z0 = 35.8,
    z1 = 50.9,
    E = 23.6;
  block(out, 'wall', x0, z0, x1, z1, B, E, PINK, { top: false });
  hipRoof(out, 'roof', x0, z0, x1, z1, E, 25.6, TILE, { over: 1, thick: 0.28 });
  box(out, -20.6, z0, x0 + 0.4, z1, 19.1, L);
  box(out, -16.4, z0 + 2.6, -6, z1 - 2.6, 22, L, { y: 18.8, lip: 0.4, band: 0.3 });
  // The tower on the inner slope: tiled skirt, stage with four turrets, white dome.
  const [tx, tz] = [15.5, 38.6];
  block(out, 'wall', tx - 3.4, tz - 3.7, tx + 3.4, tz + 3.7, 23, 26.4, PINK, { top: false });
  hipRoof(out, 'roof', tx - 3.4, tz - 3.7, tx + 3.4, tz + 3.7, 26.3, 28.8, TILE, { over: 0.7, thick: 0.25 });
  block(out, 'wall', tx - 2.5, tz - 2.3, tx + 2.5, tz + 2.3, 26, 30.6, PINK, { topSlot: 'roof', topColor: TILE2 });
  for (const [sx, sz] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
    const [cx, cz] = [tx + sx * 2, tz + sz * 1.8];
    if (L) block(out, 'wall', cx - 0.85, cz - 0.85, cx + 0.85, cz + 0.85, 26.5, 31.5, PINK, { top: false });
    if (L) lathe(out, 'roof', [cx, cz], [[31.5, 1.35, 1.35], [32.5, 0, 0]], 4, TILE, { rotation: Math.PI / 4 });
  }
  const o = L > 1 ? 8 : 4,
    turn = Math.PI / o;
  lathe(out, 'wall', [tx, tz], [[29, 1.9, 1.9], [34.1, 1.9, 1.9]], o, PINK, { capTop: false, rotation: turn });
  lathe(out, 'trim', [tx, tz], L ? [[34, 1.95, 1.95], [34.2, 2.2, 2.2], [34.5, 2.2, 2.2], [34.6, 1.7, 1.7], [35.6, 1.35, 1.35], [36.2, 0.7, 0.7], [36.4, 0.15, 0.15], [37.3, 0, 0]] : [[34, 2.1, 2.1], [35.5, 1.5, 1.5], [36.8, 0, 0]], L > 2 ? 10 : o, WHITE);
  if (L > 1) for (const F of faces([tx, tz], 1.9, 8, turn)) arched(out, F, 0, 31.4, 0.4, 32.7, L, { glass: DARK, rim: 0.12 });
  if (!L) return;
  const [S, E1, N] = sides((x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2);
  // String over the last full storey.
  for (const [F, h] of [[S, 15.7], [E1, 7.55], [N, 15.7]]) if (L > 1) stud(out, 'trim', F, -h, h, 19.1, 19.5, 0, 0.2, WHITE, { bottom: true });
  // Street front: balcony bays at the corners, two narrow windows between white strips.
  for (const s of [-1, 1]) {
    for (const y of FLOORS) balcony(out, E1, s * 5.4, y - 0.2, L);
    strip(out, E1, s * 3, 15.2, 21.6, L);
    grid(out, E1, [s * 1.3], [6, ...FLOORS], 1.15, 1.9, L);
    arched(out, E1, s * 5.4, 5.8, 0.85, 7.5, L);
    arched(out, E1, s * 5.4, 16.2, 0.95, 18, L, { rim: 0.16 });
    for (const u of [1.2, 5.4]) arched(out, E1, s * u, 20.3, 0.5, 21.2, L, { glass: DARK });
  }
  if (L > 2) for (const F of [E1]) lathe(out, 'trim', [F.P(0, 0, 0.3)[0], F.P(0, 0, 0.3)[2]], [[20, 0.2, 0.2], [20.6, 0.7, 0.7], [21.4, 0.9, 0.9], [21.5, 0.4, 0.4], [21.9, 0, 0]], 8, WHITE);
  // Outer side, from the street inland (u = x - 11.3).
  for (const u of [11.7, -3.3]) {
    grid(out, S, [u], FLOORS.slice(0, 2), 2, 1.9, L);
    arched(out, S, u, 16.1, 1, 17.9, L);
    for (const k of [-1.1, 1.1]) arched(out, S, u + k, 5.7, 0.75, 7.7, L);
    for (const k of [-1, 1]) arched(out, S, u + k, 20.3, 0.5, 21.2, L, { glass: DARK });
  }
  for (const u of [8.5, -0.2]) strip(out, S, u, 13.2, 21.6, L);
  grid(out, S, [2.4, 5.9], FLOORS, 1.15, 1.9, L);
  for (const u of [2.4, 5.9]) arched(out, S, u, 5.7, 0.7, 7.6, L);
  const W2 = facade([-12.5, z1], [1, 0]);
  const us = [-6.3, -2.4, 1.5, 5.4];
  grid(out, W2, us, FLOORS, 1.7, 1.9, L);
  for (const u of us) arched(out, W2, u, 5.4, 0.95, 7.7, L);
  grid(out, S, [-7.3, -11.2, -14.6], FLOORS, 1.7, 1.9, L);
  for (const u of [-7.3, -11.2, -14.6]) {
    arched(out, S, u, 5.4, 0.95, 7.7, L);
    arched(out, S, u, 20.2, 0.8, 21.2, L);
  }
  // Inner side toward the garden, and the end toward the beach.
  grid(out, N, [16, 12, 8].map((u) => u - 1), FLOORS, 1.7, 1.9, L);
  grid(out, facade([-12.5, z0], [-1, 0]), us, [...FLOORS, 6], 1.7, 1.9, L);
  grid(out, facade([-20.6, (z0 + z1) / 2], [0, 1]), [-5.2, -1.7, 1.7, 5.2], FLOORS, 1.7, 1.9, L);
  for (const [F, h] of [[facade([-11.2, z1 - 2.6], [1, 0]), 4], [facade([-11.2, z0 + 2.6], [-1, 0]), 4], [facade([-16.4, 43.35], [0, 1]), 3.5]]) for (const u of [-0.6, 0.6]) arched(out, F, u * h, 19.8, 0.85, 20.8, L);
  // Arcade round the foot.
  const E2 = facade([31.4, 43.5], [0, -1]),
    S2 = facade([18, 55], [1, 0]);
  if (L > 1) {
    const eave = [[32, 32.2], [32, 55.6], [4.4, 55.6]],
      wall = [[x1, 32.2], [x1, z1], [4.4, z1]];
    for (const i of [0, 1]) {
      const q = [[...eave[i]], [...eave[i + 1]], [...wall[i + 1]], [...wall[i]]].map((p, k) => [p[0], k < 2 ? 3.85 : 5.1, p[1]]);
      face(out, 'roof', q, i ? [0, 1, 0.3] : [0.3, 1, 0], TILE);
      face(out, 'roof', q.map((p, k) => (k < 2 ? p : [q[3 - k][0], 3.65, q[3 - k][2]])), i ? [0, 0, 1] : [1, 0, 0], TILE2);
      face(out, 'trim', q.map((p, k) => [p[0], k < 2 ? 3.65 : 3.65, p[2]]), DOWN, DECK);
    }
    face(out, 'wall', [[4.4, B, 55], [4.4, B, z1], [4.4, 5.1, z1], [4.4, 3.85, 55]], [-1, 0, 0], PINK);
    face(out, 'wall', [[31.4, B, 32.2], [x1, B, 32.2], [x1, 5.1, 32.2], [31.4, 3.85, 32.2]], [0, 0, -1], PINK);
    face(out, 'wall', [[x1, B, 32.2], [x1, B, z0], [x1, 5.1, z0], [x1, 5.1, 32.2]], [-1, 0, 0], PINK);
    face(out, 'wall', [[x1, B, 32.2], [x1, B, z0], [x1, 5.1, z0], [x1, 5.1, 32.2]], [1, 0, 0], PINK);
    face(out, 'trim', [[4.4, 0.12, z1], [31.4, 0.12, z1], [31.4, 0.12, 55], [4.4, 0.12, 55]], UP, DECK);
    face(out, 'trim', [[x1, 0.12, 32.2], [31.4, 0.12, 32.2], [31.4, 0.12, z1], [x1, 0.12, z1]], UP, DECK);
    stud(out, 'trim', S2, -13.6, 13.4, B, 0.12, -0.3, 0, DECK, { top: false });
    stud(out, 'trim', E2, -11.5, 11.3, B, 0.12, -0.3, 0, DECK, { top: false });
    for (const u of [-4, 0, 4]) flat(out, 'glass', facade([x1, 43], [0, -1]), u - 1.2, u + 1.2, 0.15, 2.8, 0.06, DARK);
    for (const u of [-4, 0, 4, 8]) flat(out, 'glass', facade([17, z1], [1, 0]), u - 1.2, u + 1.2, 0.15, 2.8, 0.06, DARK);
  } else {
    block(out, 'wall', 4.4, z1 - 0.5, 31.4, 55, B, 3.8, WHITE, { topSlot: 'roof', topColor: TILE });
    block(out, 'wall', x1 - 0.5, 32.2, 31.4, 51, B, 3.8, WHITE, { topSlot: 'roof', topColor: TILE });
  }
  arcade(out, E2, -11.5, 11.3, L > 1 ? 9 : 6, L);
  arcade(out, S2, -13.6, 13.4, L > 1 ? 10 : 6, L);
}

/** The lower range between core and wing with its tall top storey, and the shoulder of the core. */
function range3(out, L) {
  box(out, 6.5, 17.6, 23.6, 36.4, 24.2, L, { lip: 0.8 });
  box(out, 6.3, 7, 23.9, 18, 31.3, L);
  if (!L) return;
  for (const [x, along, k] of [[23.6, [0, -1], 1], [6.5, [0, 1], -1]]) {
    const F = facade([x, 26.7], along),
      us = steps(-8.8, 8.8, 5);
    grid(out, F, us, FLOORS, 1.7, 1.9, L);
    for (const u of us) {
      arched(out, F, u, 5.6, 0.95, 7.6, L);
      if (L > 1) {
        for (const e of [-0.72, 0.72]) sash(out, F, u + e, 19.9, 1.25, 2.8, L);
        stud(out, 'trim', F, u - 1.95, u - 1.6, 19.4, 23.8, 0, 0.15, WHITE);
      } else flat(out, 'glass', F, u - 1.4, u + 1.4, 19.9, 22.7, 0.08, PANE);
      // Scalloped awnings over the ground-floor openings on the street.
      if (k > 0 && L > 1) {
        flat(out, 'glass', F, u - 1.1, u + 1.1, 0.2, 3, 0.05, DARK);
        for (const [y0, d0, y1, d1] of [[2.6, 1.3, 3.5, 0.9], [3.5, 0.9, 3.9, 0]]) face(out, 'roof', [F.P(u - 1.4, y0, d0), F.P(u + 1.4, y0, d0), F.P(u + 1.4, y1, d1), F.P(u - 1.4, y1, d1)], [F.normal[0], 1, F.normal[1]], MAROON);
      }
    }
    if (L > 1) {
      stud(out, 'trim', F, -8.9, 8.9, 19.1, 19.4, 0, 0.18, WHITE, { bottom: true });
      stud(out, 'trim', F, -8.9, 8.9, 23.1, 23.5, 0, 0.18, WHITE, { bottom: true });
    }
    if (k > 0) for (const y of [...FLOORS, 6.8]) balcony(out, F, -7.2, y - 0.2, L > 1 ? L : 0);
    // Shoulder.
    const G = facade([x + k * 0.25, 13.2], along);
    grid(out, G, [-2.4, 1.6], [...FLOORS, 6.4, 23.7, 26.8], 1.7, 1.9, L);
    for (const u of [-2.4, 1.6]) sash(out, G, u, 19.7, 2.3, 2.7, L);
    if (L > 1) stud(out, 'trim', G, -4.7, 4.7, 19.1, 19.4, 0, 0.18, WHITE, { bottom: true });
  }
  const S = facade([15, 18], [1, 0]);
  grid(out, S, [-6, -2, 2, 6], [26.8], 1.7, 1.9, L);
}

/** The core: street projection, back range, penthouse, tiled hip and four belfries. */
function core(out, L) {
  box(out, 23, -8.2, 31, 8.2, 31.3, L);
  box(out, -2.6, -8.4, 7, 8.4, 31.3, L);
  box(out, -20, -8.5, -2.2, 8.5, 24.4, L, { lip: 0.6 });
  block(out, 'wall', 5.8, -8.4, 24.6, 8.4, 30.8, 39.5, PINK, { top: false });
  hipRoof(out, 'roof', 5.8, -8.4, 24.6, 8.4, 39.5, 42.6, TILE, { over: 0.7, thick: 0.3 });
  for (const x of [8, 22.4]) for (const z of [-7.2, 7.2]) belfry(out, L, x, z);
  if (!L) return;
  // Street projection.
  const F = facade([31, 0], [0, -1]);
  const HI = [23.6, 26.8];
  for (const s of [-1, 1]) {
    for (const y of [13, 16.1, 19.8, ...HI]) balcony(out, F, s * 6.3, y - 0.2, L);
    strip(out, F, s * 4.3, 23, 32.2, L);
    grid(out, F, [s * 2], [...FLOORS.slice(1), ...HI], 1.6, 1.9, L);
    arched(out, F, s * 6.3, 26.6, 0.95, 28.6, L, { rim: 0.16 });
  }
  if (L > 1) {
    pane(out, 'trim', F, arch(0, 3.3, 19.4, 21.8, 1.1, 8), 0.06, WHITE);
    for (const u of [-1.9, 0, 1.9]) sash(out, F, u, 19.6, 1.5, 2.3, L);
    stud(out, 'trim', F, -3.6, 3.6, 18.9, 19.15, 0, 0.7, WHITE, { bottom: true });
    const at = (u) => [F.P(u, 0, 0.55)[0], F.P(u, 0, 0.55)[2]];
    balustrade(out, [at(-3.5), at(3.5)], 19.15, 0.9, L, { color: WHITE, dark: ROSE, thick: 0.2, step: 0.4, every: 20 });
    stud(out, 'trim', F, -8.2, 8.2, 29.6, 29.9, 0, 0.18, WHITE, { bottom: true });
  } else flat(out, 'glass', F, -2.8, 2.8, 19.6, 22, 0.08, PANE);
  for (const [G, us] of [[facade([27, 8.2], [1, 0]), [0]], [facade([27, -8.2], [-1, 0]), [0]]]) grid(out, G, us, [...FLOORS, 19.8, ...HI], 1.7, 1.9, L);
  // Penthouse: a band of small arched windows under the eaves, a gabled niche on each long front.
  for (const [G, h, n] of [[facade([24.6, 0], [0, -1]), 5.4, 7], [facade([5.8, 0], [0, 1]), 5.4, 7], [facade([15.2, 8.4], [1, 0]), 5.2, 7], [facade([15.2, -8.4], [-1, 0]), 5.2, 7]]) {
    if (L < 2) {
      flat(out, 'glass', G, -h, h, 36.4, 38.2, 0.08, MIST);
      continue;
    }
    for (const u of steps(-h, h, n)) arched(out, G, u, 36.4, 0.42, 37.6, L, { glass: DARK, rim: 0.14 });
    stud(out, 'trim', G, -h, h, 35.7, 36, 0, 0.18, WHITE, { bottom: true });
    if (L > 2) grid(out, G, [-3, 3], [32.8], 1.4, 1.8, L);
    if (G.normal[0] > 0.5) {
      gablet2(out, 'wall', G, 0, [[1.8, 31.3], [1.8, 36.6], [0, 38.2]], 0, 1.1, PINK, { edge: WHITE });
      const H = facade([25.7, 0], [0, -1]);
      arched(out, H, 0, 32.4, 0.95, 34.9, L, { glass: DARK });
    }
  }
  // Garden side.
  for (const [z, along] of [[8.5, [1, 0]], [-8.5, [-1, 0]]]) grid(out, facade([-11, z], along), steps(-8.4, 8.4, 5), [...FLOORS, 6.4], 1.7, 1.9, L);
  for (const [z, along] of [[8.5, [1, 0]], [-8.5, [-1, 0]]]) for (const u of steps(-8.4, 8.4, 5)) sash(out, facade([-11, z], along), u, 19.9, 2.3, 2.6, L);
  const W = facade([-20, 0], [0, 1]);
  for (const s of [-1, 1]) {
    for (const y of FLOORS) balcony(out, W, s * 6, y - 0.2, L);
    sash(out, W, s * 6, 19.9, 2.3, 2.6, L);
  }
  grid(out, facade([-2.6, 0], [0, 1]), [-6, -2, 2, 6], [26.8], 1.7, 1.9, L);
  for (const [z, along] of [[8.4, [1, 0]], [-8.4, [-1, 0]]]) grid(out, facade([2, z], along), [-2.2], [26.8, 20], 1.7, 1.9, L);
}

/** One of the four belfries: square shaft, white string, an open arched stage, white dome and finial. */
function belfry(out, L, x, z) {
  const s = 1.75;
  block(out, 'wall', x - s, z - s, x + s, z + s, 31, 41.6, PINK, { topSlot: 'trim', topColor: WHITE });
  if (L < 2) {
    block(out, 'wall', x - 1.35, z - 1.35, x + 1.35, z + 1.35, 41.6, 45.2, PINK, { top: false });
    if (L) for (const F of sides(x, z, 1.35)) flat(out, 'glass', F, -0.6, 0.6, 42.2, 44.6, 0.06, DARK);
    lathe(out, 'trim', [x, z], L ? [[45.2, 1.85, 1.85], [46.4, 1.35, 1.35], [47.3, 0.2, 0.2], [48.2, 0, 0]] : [[45.2, 1.85, 1.85], [46.4, 1.4, 1.4], [47.6, 0, 0]], L ? 6 : 4, WHITE);
    return;
  }
  sweep(out, 'trim', rect(x - s, z - s, x + s, z + s), [[0, 41.1], [0.2, 41.25], [0.2, 41.6], [0, 41.65]], WHITE);
  const k = L > 2 ? 8 : 4;
  for (const F of sides(x, z, 1.4)) {
    const hole = arch(0, 0.62, 42.3, 43.8, 0.62, k);
    flat(out, 'wall', F, -1.4, 1.4, 41.6, 42.3, 0, PINK);
    pierced(out, 'wall', F, -1.4, 1.4, 42.3, 45, hole, 0, PINK);
    reveal(out, 'wall', F, hole, hole, 0, -0.45, ROSE);
    pane(out, 'glass', F, hole, -0.45, DARK);
    if (L > 2) stud(out, 'trim', F, -1.4, 1.4, 42.1, 42.3, 0, 0.12, WHITE, { bottom: true });
  }
  for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) if (L > 2) turned(out, 'trim', [x + a * 1.55, z + b * 1.55], [[41.6, 0.22], [42.1, 0.1], [42.4, 0.22], [43, 0]], 5, WHITE);
  lathe(out, 'trim', [x, z], [[44.9, 1.5, 1.5], [45.1, 1.95, 1.95], [45.4, 1.95, 1.95], [45.6, 1.6, 1.6], [46.4, 1.35, 1.35], [47, 0.75, 0.75], [47.25, 0.18, 0.18], [48.2, 0, 0]], L > 2 ? 12 : 8, WHITE);
}

/** The bell tower on the beach side and its link to the back range. */
function campanile(out, L) {
  const x = -26.1,
    s = 3.35;
  block(out, 'wall', x - s, -s, x + s, s, B, 22.3, PINK, { top: false });
  block(out, 'wall', x + s - 0.2, -2.3, -19.8, 2.3, B, 19.4, PINK);
  hipRoof(out, 'roof', x - s, -s, x + s, s, 22.3, 24.2, TILE, { over: 0.55, thick: 0.25 });
  const n = L > 1 ? 8 : 6;
  lathe(out, 'trim', [x, 0], [[23, 1.8, 1.8], [23.9, 1.8, 1.8], [23.9, 1.45, 1.45], [26.6, 1.45, 1.45], [26.7, 1.75, 1.75], [27, 1.75, 1.75], [28, 1.2, 1.2], [28.6, 0.4, 0.4], [29.4, 0, 0]], n, WHITE, { rotation: Math.PI / n });
  if (!L) return;
  if (L > 1) for (const F of faces([x, 0], 1.45, 8, Math.PI / 8)) arched(out, F, 0, 24.4, 0.36, 25.8, L, { rim: 0.05 });
  for (const F of sides(x, 0, s)) {
    arched(out, F, 0, 17.6, 1.05, 20, L, { glass: DARK, rim: 0.3 });
    if (L > 1) for (const y of [6.4, 10, 13.6]) {
      flat(out, 'trim', F, -0.85, 0.85, y - 0.2, y + 1.5, 0.05, WHITE);
      flat(out, 'glass', F, -0.55, 0.55, y + 0.1, y + 1.2, 0.09, DARK);
    }
  }
}

/** The car porch on its deck over the boulevard, and the ramp down to the parking field. Local z runs from the hotel's axis. */
export const ramp = { x0: 31, x1: 96, z0: -4.2, z1: 6.8, deck: 5.8, y: (x) => (x < 57 ? 5.8 : Math.max(0, 5.8 - (x - 57) * 0.1205)) };
function entrance(out, L) {
  const top = 5.8,
    under = 4.75,
    x1 = 56.5;
  // Deck, open below for the road, on a wall at the far side of it.
  block(out, 'trim', 31, -9.8, x1, 11.2, under, top, WHITE, { bottom: true, topColor: ROAD });
  block(out, 'wall', 30.8, -9.6, 34.6, 11, B, under + 0.4, PINK);
  block(out, 'wall', 52.4, -9.6, x1 - 0.1, 11, B, under + 0.4, PINK);
  const rail = (pts, y) => {
    if (L > 1) balustrade(out, pts, y, 0.95, L, { color: WHITE, dark: ROSE, thick: 0.3, step: 0.45, every: 10 });
    else if (L) for (const i of range(pts.length - 1)) {
      const F = wallFace(pts[i], pts[i + 1]);
      stud(out, 'trim', F, 0, F.length, y, y + 0.9, -0.3, 0, WHITE);
      flat(out, 'trim', { ...F, P: (u, yy, d) => F.P(u, yy, d) }, 0, F.length, y, y + 0.9, 0.02, WHITE);
    }
  };
  rail([[31.4, 11], [x1 - 0.2, 11], [x1 - 0.2, 7]], top);
  rail([[x1 - 0.2, -4.4], [x1 - 0.2, -9.6], [31.4, -9.6]], top);
  // Ramp: sloping road between solid pink parapets.
  const { z0, z1, y } = ramp,
    xs = L > 1 ? [x1, 70, 83, 96] : [x1, 96];
  for (const i of range(xs.length - 1)) {
    const [a, b] = [xs[i], xs[i + 1]],
      [ya, yb] = [y(a), y(b)];
    face(out, 'trim', [[a, ya, z0], [a, ya, z1], [b, yb, z1], [b, yb, z0]], UP, ROAD);
    for (const [z, s] of [[z0, -1], [z1, 1]]) {
      const o = z + s * 0.45,
        h = 0.95;
      face(out, 'wall', [[a, B, o], [b, B, o], [b, yb + h, o], [a, ya + h, o]], [0, 0, s], PINK);
      face(out, 'wall', [[a, ya, z], [b, yb, z], [b, yb + h, z], [a, ya + h, z]], [0, 0, -s], WHITE);
      face(out, 'trim', [[a, ya + h, z], [b, yb + h, z], [b, yb + h, o], [a, ya + h, o]], UP, WHITE);
      if (!i) face(out, 'wall', [[a, B, z], [a, B, o], [a, ya + h, o], [a, ya + h, z]], [-1, 0, 0], WHITE);
      if (i === xs.length - 2) face(out, 'wall', [[b, B, z], [b, B, o], [b, yb + h, o], [b, yb + h, z]], [1, 0, 0], WHITE);
    }
  }
  face(out, 'trim', [[96, B, z0], [96, B, z1], [96, y(96), z1], [96, y(96), z0]], [1, 0, 0], WHITE);
  // Porch: a tiled gable on white columns.
  const e = 9.7,
    rg = 11.4,
    p0 = 31,
    p1 = 45.4,
    h = 5;
  for (const s of [-1, 1]) {
    face(out, 'roof', [[p0, rg, 0.6], [p1 + 0.6, rg, 0.6], [p1 + 0.6, e, 0.6 + s * (h + 0.6)], [p0, e, 0.6 + s * (h + 0.6)]], [0, 1, s * 0.3], TILE);
    face(out, 'trim', [[p0, e - 0.05, 0.6 + s * (h + 0.6)], [p1 + 0.6, e - 0.05, 0.6 + s * (h + 0.6)], [p1 + 0.6, e - 0.35, 0.6 + s * (h + 0.6)], [p0, e - 0.35, 0.6 + s * (h + 0.6)]], [0, 0, s], WHITE);
  }
  face(out, 'trim', [[p0, e - 0.35, 0.6 - h - 0.6], [p1 + 0.6, e - 0.35, 0.6 - h - 0.6], [p1 + 0.6, e - 0.35, 0.6 + h + 0.6], [p0, e - 0.35, 0.6 + h + 0.6]], DOWN, DECK);
  face(out, 'wall', [[p1 + 0.3, e - 0.35, 0.6 - h - 0.5], [p1 + 0.3, e - 0.35, 0.6 + h + 0.5], [p1 + 0.3, rg - 0.05, 0.6]], [1, 0, 0], PINK);
  block(out, 'wall', 30.8, 5.6, 36, 10.3, 5, 8.9, PINK, { topSlot: 'roof', topColor: TILE2 });
  if (L) for (const x of L > 1 ? [34.5, 39.8, 45] : [45]) for (const s of [-1, 1]) column(out, [x, 0.6 + s * h], 0.28, top, e - 0.35, L, { sides: L > 2 ? 8 : 4, color: WHITE });
  if (L > 1) {
    for (const u of [-3, 0, 3]) arched(out, facade([31.05, 0.6], [0, -1]), u, top + 0.05, 1, top + 2.2, L, { glass: PANE });
    // The planters at the head of the ramp.
    for (const [a, b] of [[-9.6, -4.4], [7, 11]]) block(out, 'wall', x1, a, x1 + 3, b, B, 3.2, PINK, { topSlot: 'trim', topColor: WHITE });
  }
}

/** Low rooms on the beach side, in the hotel's own frame: ballroom block to the north, the spa block and pergola to the south. */
function lowRooms(out, L) {
  box(out, -49.4, -43, 6.7, -19.5, 5.2, L, { lip: 0.7, roof: DECK });
  box(out, -32.3, -47.7, -20, -42.6, 5.1, L, { lip: 0.7, roof: DECK });
  box(out, -10, -19.8, 6.7, -3.4, 4.3, L, { lip: 0.7, roof: DECK });
  box(out, -14, -59.8, 10, -46, 5, L, { lip: 0.5, roof: GRAVEL });
  block(out, 'trim', -60, -48.2, -46.6, -31.4, B, 5.2, WHITE, { top: false });
  hipRoof(out, 'trim', -60, -48.2, -46.6, -31.4, 5.2, 7.8, WHITE, { over: 0.2, thick: 0.15 });
  box(out, -42.8, 39.8, -20.3, 59.4, 13.4, L);
  box(out, -42.4, 47.4, -28, 59.2, 15.5, L, { y: 13, lip: 0.6 });
  box(out, -35.2, 50.6, -19.6, 65.6, 16, L);
  // Pergola: a white roof on posts.
  const p = rect(-67.6, 44, -44.8, 61.6);
  extrude(out, 'trim', p, 5.3, 5.7, WHITE);
  hipRoof(out, 'trim', -66, 45.6, -46.4, 60, 5.7, 7.4, WHITE, { over: 0, thick: 0.05 });
  if (L > 1) face(out, 'trim', p.map(([x, z]) => [x, 5.3, z]), DOWN, DECK);
  const n = pick(L, 2, 3, 5, 5);
  for (const i of range(n)) for (const j of range(n)) {
    if (i && j && i < n - 1 && j < n - 1) continue;
    const [x, z] = [-67.2 + (i * 22) / (n - 1), 44.4 + (j * 16.8) / (n - 1)];
    block(out, 'trim', x - 0.22, z - 0.22, x + 0.22, z + 0.22, B, 5.3, WHITE, { top: false });
  }
  if (!L) return;
  for (const [at, along, us, low, half, spring] of [
    [[-29.4, -19.5], [1, 0], steps(-19, 19, 8), 0.4, 1.3, 2.7],
    [[-49.4, -25.3], [0, 1], [-3, 0, 3], 0.4, 1.1, 2.5],
    [[-10, -11.5], [0, 1], [-5, 0, 5], 0.4, 1.2, 2.4],
    [[-60, -39.8], [0, 1], [-5, 0, 5], 0.4, 1.7, 2.6],
  ]) for (const u of us) arched(out, facade(at, along), u, low, half, spring, L);
  const ys = [1.4, 4.6, 7.8, 10.9];
  grid(out, facade([-42.8, 49.6], [0, 1]), [-7, -3.5, 0, 3.5, 7], ys, 1.7, 1.9, L);
  grid(out, facade([-31.6, 39.8], [-1, 0]), [-8.5, -4.5, -0.5, 3.5, 7.5], ys, 1.7, 1.9, L);
  grid(out, facade([-27.4, 65.6], [1, 0]), [-5.4, -1.8, 1.8, 5.4], [...ys, 13.6], 1.7, 1.6, L);
  grid(out, facade([-19.6, 61], [0, -1]), [-2.4, 1.6], [...ys, 13.6], 1.7, 1.6, L);
}

function build(out, L) {
  twice(out, (o) => {
    wing(o, L);
    range3(o, L);
  }, C);
  const s = placed(out, { z: C });
  core(s, L);
  campanile(s, L);
  entrance(s, L);
  lowRooms(out, L);
}

const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['wall', 'roof', 'glass', 'trim'] });
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
