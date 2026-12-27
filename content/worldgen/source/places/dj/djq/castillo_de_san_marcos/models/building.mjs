/**
 * Castillo de San Marcos in St. Augustine (1672-1695), the coquina star fort on Matanzas Bay: a square of battered curtain walls
 * round a grass court, four arrow-shaped bastions with sentry boxes at their tips and the taller watchtower on San Carlos at the
 * north-east, merlons and embrasures on the landward faces, the ravelin before the south gate with its wooden bridges, the dry
 * grass moat, the covered way behind its breast wall, the turf glacis and the stone sea wall of the water battery.
 *
 * Frame (footprint.json): +X east, +Z south, the origin in the court; Y 0 is the leveled ground just under the moat's turf. Plan and
 * all heights are read off the 2018 airborne laser survey (outlines of the wall tops, the rim of the moat, the crest of the glacis),
 * openings and stonework off photographs. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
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
/**
 * Stone courses as dark joints on a wall: long bed joints and staggered upright ones. `gaps` are openings
 * [u, half, low, spring] (round heads) the lines stop at.
 */
function courses(out, F, a, b, y, Y, detail, { slot = 'stone', color, h = 0.6, w = 1.9, t = 0.09, d = 0.03, gaps = [], seed = 0 } = {}) {
  if (detail < 2) return;
  const n = Math.max(1, Math.round((Y - y) / (detail > 2 ? h : h * 2.4)));
  const runs = (v) => {
    let free = [[a, b]];
    for (const [u, half, low, spring] of gaps) {
      if (v < low || v > spring + half) continue;
      const e = (v < spring ? half : Math.sqrt(half * half - (v - spring) * (v - spring))) + 0.02;
      free = free.flatMap(([p, q]) => [[p, Math.min(q, u - e)], [Math.max(p, u + e), q]]).filter(([p, q]) => q - p > 0.15);
    }
    return free;
  };
  for (const i of range(n)) {
    const v = y + ((Y - y) * i) / n,
      top = v + (Y - y) / n;
    if (i) for (const [p, q] of runs(v)) flat(out, slot, F, p, q, v - t / 2, v + t / 2, d, color);
    if (detail < 3) continue;
    const m = Math.floor((b - a) / w);
    for (const k of range(m)) {
      const u = a + ((k + 0.5 + (((i * 7 + k * 5 + seed) % 11) / 11 - 0.5) * 0.8) * (b - a)) / m;
      const clear = (at) => runs(at).some(([p, q]) => u > p + 0.1 && u < q - 0.1);
      if (clear(v + 0.02) && clear(top - 0.02)) flat(out, slot, F, u - t / 2, u + t / 2, v, top, d, color);
    }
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
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.96 },
  turf: { slot: 'foundation', graph: 'stucco', roughness: 1 },
  deck: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.8 },
};

const STONE = rgb('a19a8d'),
  WORN = rgb('878074'),
  GREY = rgb('958e81'),
  PALE = rgb('bab4a7'),
  JOINT = rgb('746d62'),
  DECK = rgb('b7b1a6'),
  WALK = rgb('c2b9a6');
const TURF = rgb('797f5e'),
  LAWN = rgb('7e8563'),
  SAND = rgb('bcae92');
const DARK = rgb('38332c'),
  WOOD = rgb('6d5a47'),
  IRON = rgb('3f4c48'),
  WHITE = rgb('ece8dd'),
  RED = rgb('a8423a');

/** The wall heads, from the tip of the north-east bastion round by the north, west and south. */
const FORT = [[41.4, -43.6], [15.4, -36], [14.4, -26.8], [-23, -25.6], [-23.9, -35.2], [-49, -41.8], [-41.4, -17], [-32.2, -16], [-31.2, 26.6], [-40.3, 28.3], [-45.6, 54], [-21.8, 45.6], [-21.6, 35.8], [16.5, 33.4], [17.2, 42], [45, 49], [36.8, 22], [27, 21.6], [26.2, -15.9], [35.7, -17.6]];
/** For each side: height of its parapet, its thickness, its embrasures. */
const PARAPET = [[9.4, 2, 0], [9.4, 1.6, 0], [9.5, 2, 7], [9.4, 1.6, 0], [9.5, 2, 3], [9.4, 2, 3], [9.4, 1.6, 0], [9.4, 2, 5], [9.4, 1.6, 0], [9.5, 2, 4], [9.5, 2, 5], [9.4, 1.6, 1], [9.6, 2, 7], [9.4, 1.6, 1], [9.5, 2, 6], [8.9, 1, 0], [8.8, 1, 0], [8.6, 0.8, 0], [8.8, 1, 0], [8.9, 1, 0]];
const COURT = [[12.8, -13], [-17.8, -12.2], [-16.8, 21.4], [13.6, 19]];
const TOP = 8.1,
  FLOOR = 1.8,
  CORDON = 7.3,
  LEAN = 0.95;
/** The rim of the moat, from the north-east round by the west to the entrance at the south-east. */
const MOAT = [[37.4, -55.6], [-4.2, -42.8], [-48.6, -54.4], [-56.6, -52.8], [-60.4, -48.6], [-61.8, -40.8], [-48.2, 4.4], [-58.6, 55.2], [-58, 60], [-54.4, 64.6], [-50, 66.8], [-44.2, 66.8], [-27.4, 60], [-21.8, 59.6], [-3, 78.4], [0.6, 79.2], [5.8, 76], [16.6, 61.4], [18.8, 57], [25, 56.8], [41.8, 60.8]];
/** The breast wall of the covered way, the crest of the glacis. */
const CREST = [[38, -57.6], [34.6, -64], [24.2, -62], [19, -59.6], [8.6, -58.8], [-4.6, -71.2], [-18.6, -58.2], [-27.4, -58.2], [-43.8, -65], [-50, -64.4], [-71.4, -70], [-80, -72], [-71.4, -42.4], [-69.8, -34], [-63.8, -16], [-63.6, -8], [-74, 1], [-75.4, 7], [-62.6, 20], [-62.4, 28], [-66.2, 46.4], [-69.2, 51], [-68, 55.5], [-75.4, 88.6], [-44, 76.2], [-24.2, 69.8], [3, 106], [18, 79.5]];
/** The foot of the glacis with its heights, a little under the ground it runs into. */
const FOOT = [[38, -72, 0.5], [23.5, -80.4, 0.3], [18, -92, 0.9], [-5, -98, 1.5], [-40, -97, 1.4], [-70, -97, 1.4], [-98, -94, 1.6], [-101, -70, 1.8], [-97, -30, 1.7], [-95, 3, 1.6], [-94, 30, 1.4], [-98, 60, 1.6], [-100, 95, 1.1], [-75, 110, 0.7], [-45, 104, 0.8], [-20, 114, 1.2], [3, 128, 0.9], [22, 114, 0.1], [38, 96, -0.4], [43.5, 89, -0.6], [43.8, 82, 1.2], [43.8, 75, 3.1], [36, 78, 3.2]];
const SEA = [[23.4, -80.4], [49, -73.4], [66.6, -70.8], [58.4, -28], [50.4, -5], [62.6, 2.6], [51, 11.6], [62, 43], [69.8, 72.4], [47.6, 87.6], [42.6, 89]];
const SHORE = [[24.4, -75.6], [38, -70.8], [59.6, -65.6], [52.6, -29], [45, -4.4], [53.2, 3.4], [45, 10.6], [56.6, 45], [65, 70.4], [54.6, 77.8], [43.8, 83]];

const rim = ([x, z]) => (x > 15 && z > 50 ? 3.2 : z > 76 ? 2.7 : 2.3);
const way = ([x, z]) => (x > 14 && z > 50 ? 3.2 : z > 84 ? 2.9 : 2.3);
const crest = ([x, z]) => (x > 14 && z > 50 ? 3.3 : 3.7);

/** A cap whose height follows a function of the plan point. */
function field(out, slot, ring, height, color, holes = []) {
  if (!out.addCap(slot, 'palette:#ffffff', outwardRing(ring), holes.map((h) => outwardRing(h).reverse()), height, [0, 1, 0], (p) => p, color)) throw new Error('field: triangulation failed');
}
const near = (list, p) => list.reduce((a, b) => (Math.hypot(a[0] - p[0], a[1] - p[1]) < Math.hypot(b[0] - p[0], b[1] - p[1]) ? a : b));
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** A battered wall's own facade: d is measured from its sloping face. */
function battered(a, b) {
  const F = wallFace(a, b);
  return { ...F, P: (u, y, d = 0) => F.P(u, y, d + LEAN * (1 - Math.min(y, CORDON) / CORDON)) };
}

function walls(out, L) {
  const n = FORT.length;
  const foot = offset(FORT, LEAN * (1 + 1.2 / CORDON));
  for (const i of range(n)) {
    const [a, b, p, q] = [FORT[i], FORT[(i + 1) % n], foot[i], foot[(i + 1) % n]];
    const tint = [STONE, WORN, GREY][(i * 5) % 3];
    quad4(out, 'stone', [p[0], -1.2, p[1]], [q[0], -1.2, q[1]], [b[0], CORDON, b[1]], [a[0], CORDON, a[1]], tint);
    if (L < 2) continue;
    const F = battered(a, b);
    const gate = i === 12 ? [[F.length * 0.5, 1.7, 0, 5]] : [];
    if (i === 12) gate[0][0] = 19.2;
    courses(out, F, 0.2, F.length - 0.2, 0.3, CORDON, L, { color: i % 2 ? JOINT : PALE, h: 0.62, w: 1.7, t: 0.07, d: 0.03, seed: i, gaps: gate });
  }
  if (L > 1) sweep(out, 'stone', FORT, [[-0.1, CORDON - 0.05], [0.28, CORDON], [0.28, CORDON + 0.3], [0, CORDON + 0.35], [0, TOP]], PALE);
  else sweep(out, 'stone', FORT, [[0, CORDON], [0, TOP]], PALE);
  cap(out, 'deck', FORT, TOP, DECK, { holes: [COURT] });
  parapets(out, L);
}

function parapets(out, L) {
  const n = FORT.length;
  const inner = FORT.map((_, i) => {
    // Each corner of the inside line: where the two sides, moved in by their own thickness, meet.
    const a = FORT[(i + n - 1) % n], b = FORT[i], c = FORT[(i + 1) % n];
    const F = wallFace(a, b), G = wallFace(b, c), s = -PARAPET[(i + n - 1) % n][1], t = -PARAPET[i][1];
    const det = F.normal[0] * G.normal[1] - F.normal[1] * G.normal[0];
    const [e, f] = [F.normal[0] * b[0] + F.normal[1] * b[1] + s, G.normal[0] * b[0] + G.normal[1] * b[1] + t];
    return [(e * G.normal[1] - f * F.normal[1]) / det, (F.normal[0] * f - G.normal[0] * e) / det];
  });
  for (const i of range(n)) {
    const j = (i + 1) % n,
      [Y, , gaps] = PARAPET[i];
    const [a, b, p, q] = [FORT[i], FORT[j], inner[i], inner[j]];
    const at = (t, o) => (o ? mix(a, b, t) : mix(p, q, t));
    const count = L < 1 ? 0 : gaps,
      w = 1.1 / Math.hypot(b[0] - a[0], b[1] - a[1]);
    const cuts = [0];
    for (const k of range(count)) cuts.push((k + 0.75) / (count + 0.5) - w / 2, (k + 0.75) / (count + 0.5) + w / 2);
    cuts.push(1);
    let last = 0;
    const V = ([x, z], y) => [x, y, z];
    for (let k = 0; k + 1 < cuts.length; k++) {
      const h = k % 2 ? TOP + 0.45 : Y,
        [s, t] = [cuts[k], cuts[k + 1]];
      const tint = k % 4 ? PALE : STONE;
      quad4(out, 'stone', V(at(s, 1), TOP), V(at(t, 1), TOP), V(at(t, 1), h), V(at(s, 1), h), tint);
      quad4(out, 'stone', V(at(t, 0), TOP), V(at(s, 0), TOP), V(at(s, 0), h), V(at(t, 0), h), tint);
      quad4(out, 'stone', V(at(s, 1), h), V(at(t, 1), h), V(at(t, 0), h), V(at(s, 0), h), PALE);
      if (k) face(out, 'stone', [V(at(s, 1), Math.min(h, last)), V(at(s, 1), Math.max(h, last)), V(at(s, 0), Math.max(h, last)), V(at(s, 0), Math.min(h, last))], h > last ? [a[0] - b[0], 0, a[1] - b[1]] : [b[0] - a[0], 0, b[1] - a[1]], WORN);
      last = h;
    }
    // The end of a higher parapet over a lower neighbor.
    const next = PARAPET[j][0];
    if (Math.abs(next - Y) > 0.05) face(out, 'stone', [V(b, Math.min(Y, next)), V(b, Math.max(Y, next)), V(q, Math.max(Y, next)), V(q, Math.min(Y, next))], Y > next ? [b[0] - a[0], 0, b[1] - a[1]] : [FORT[j][0] - FORT[(j + 1) % n][0], 0, FORT[j][1] - FORT[(j + 1) % n][1]], STONE);
  }
}

/** The four walls of the court, seen from inside; u runs left to right. */
const inside = (i) => wallFace(COURT[(i + 1) % 4], COURT[i]);

function court(out, L) {
  for (const i of range(4)) {
    const F = inside(i);
    flat(out, 'stone', F, 0, F.length, -1.2, TOP, 0, [PALE, GREY, PALE, GREY][i]);
    // The low wall round the edge of the deck.
    fbox(out, 'stone', F, -0.7, F.length + 0.7, TOP - 0.05, TOP + 0.65, -0.7, 0, WORN);
    if (L < 1) continue;
    if (L > 1) stud(out, 'stone', F, 0, F.length, TOP - 0.75, TOP - 0.4, 0, 0.25, STONE, { bottom: true, ends: false });
    const m = 6;
    const busy = (u, w) => (i === 2 && u > 18.5 - w) || (i === 3 && u < 16 + w);
    for (const k of range(m)) {
      const u = (F.length * (k + 0.6)) / (m + 0.2);
      const portal = i === 0 && k === 3;
      const put = (x, y, w, h) => {
        if (busy(x, w)) return;
        if (L > 1) flat(out, 'stone', F, x - w / 2 - 0.22, x + w / 2 + 0.22, y - (y > 2 ? 0.2 : 0), y + h + 0.25, 0.05, WALK);
        flat(out, 'dark', F, x - w / 2, x + w / 2, y, y + h, 0.1, DARK);
        if (L > 2 && y > 2) for (const e of [-0.25, 0, 0.25]) flat(out, 'dark', F, x + e * w - 0.03, x + e * w + 0.03, y, y + h, 0.14, IRON);
      };
      if (portal) {
        const d = 0.3;
        pane(out, 'dark', F, arch(u, 0.85, FLOOR, 4.2, 0.85, pick(L, 1, 1, 2, 5)), 0.08, WOOD);
        if (L < 2) continue;
        for (const s of [-1, 1]) stud(out, 'stone', F, u + s * 1.45 - 0.28, u + s * 1.45 + 0.28, FLOOR, 5.5, 0, d, WALK, { top: false });
        stud(out, 'stone', F, u - 2.05, u + 2.05, 5.5, 6, 0, 0.5, WALK, { bottom: true });
        gablet2(out, 'stone', F, u, [[1.0, 6], [0.8, 7.1], [0, 7.6]], 0, 0.3, WALK, { back: false });
        flat(out, 'dark', F, u - 0.35, u + 0.35, 6.1, 6.95, 0.35, DARK);
        continue;
      }
      put(u, 5.35, 1.05, 1.35);
      if ((k + i) % 2) put(u - 0.2, FLOOR, 1.35, 2.5);
      else for (const e of [-1, 1]) if (L > 1) put(u + e * 0.95, 2.9, 0.7, 1.05);
    }
  }
  field(out, 'deck', COURT, () => FLOOR, WALK);
  if (L) field(out, 'turf', offset(outwardRing(COURT), -3.4), () => FLOOR + 0.1, LAWN);
  // The stair in the south-east corner: along the south wall, then up the east wall to the deck.
  const S = inside(2),
    E = inside(3);
  const steps = (F, u0, u1, y0, y1, d, n) => {
    for (const k of range(n)) {
      const a = u0 + ((u1 - u0) * k) / n,
        b = u0 + ((u1 - u0) * (k + 1)) / n,
        y = y0 + ((y1 - y0) * (k + 1)) / n;
      stud(out, 'stone', F, Math.min(a, b), Math.max(a, b), FLOOR - 0.5, y, 0, d, k % 2 ? GREY : STONE);
    }
  };
  const n = pick(L, 1, 3, 8, 16);
  if (!L) return;
  steps(S, 17.2, 28, FLOOR, 5, 2.6, n);
  steps(E, 2.6, 13.6, 5.1, TOP, 2.5, n);
  stud(out, 'stone', E, 0, 2.6, FLOOR - 0.5, 5.05, 0, 2.5, STONE);
  stud(out, 'stone', S, 28, S.length, FLOOR - 0.5, 5, 0, 2.6, STONE);
  stud(out, 'stone', E, 13.6, 16, FLOOR - 0.5, TOP, 0, 2.5, STONE);
}

/** A sentry box standing out over the tip of a bastion. */
function garita(out, i, L) {
  if (!L) return turned(out, 'stone', offset(FORT, -0.75)[i], i ? [[CORDON, 1.2], [11.4, 1.2], [12.3, 0]] : [[CORDON, 1.7], [14, 1.7], [15.7, 0]], 5, STONE);
  const p = FORT[i],
    c = offset(FORT, -0.75)[i],
    n = pick(L, 5, 6, 9, 16);
  if (i === 0) {
    // The watchtower of San Carlos with its open windows.
    turned(out, 'stone', c, [[CORDON - 1.7, 0.7], [CORDON, 1.85], [CORDON + 0.4, 1.85], [CORDON + 0.45, 1.65], [13.7, 1.6], [13.75, 1.95], [14.1, 1.95]], n, STONE);
    turned(out, 'stone', c, [[14.1, 1.75], [15, 1.35], [15.45, 0.7], [15.7, 0]], n, WORN);
    if (L > 0) for (const k of range(4)) {
      const F = tangent(c, 1.66, 15 + k * 90);
      pane(out, 'dark', F, arch(0, 0.36, 10.7, 12.4, 0.36, pick(L, 1, 1, 2, 4)), 0.03, DARK);
      if (L > 2) reveal(out, 'stone', F, arch(0, 0.52, 10.6, 12.4, 0.52, 4), arch(0, 0.36, 10.6, 12.4, 0.36, 4), 0.1, 0.1, PALE);
    }
    return;
  }
  turned(out, 'stone', mix(c, p, 0.4), [[CORDON - 1.3, 0.3], [CORDON - 0.5, 1.05], [CORDON, 1.3], [CORDON + 0.35, 1.3], [CORDON + 0.4, 1.12], [11, 1.08], [11.05, 1.36], [11.35, 1.36], [11.4, 1.15], [11.95, 0.85], [12.3, 0]], n, i === 5 ? WORN : STONE);
  if (L > 1) for (const k of range(4)) flat(out, 'dark', tangent(mix(c, p, 0.4), 1.12, 20 + k * 90), -0.14, 0.14, 9.7, 10.35, 0.04, DARK);
}

/** The south gate, the ravelin and the two wooden bridges. */
const RAVELIN = [[-1.4, 50.9], [-13.2, 55.4], [-11.9, 61.6], [-0.4, 72.6], [11.6, 58.6], [11.2, 54.4]];
function gate(out, L) {
  const lean = 0.5;
  const ring = RAVELIN;
  const base = offset(ring, lean);
  for (const i of range(6)) {
    const j = (i + 1) % 6,
      [a, b, p, q] = [ring[i], ring[j], base[i], base[j]],
      Y = i > 0 && i < 4 ? 6 : 3.1;
    quad4(out, 'stone', [p[0], -1.2, p[1]], [q[0], -1.2, q[1]], [b[0], Y, b[1]], [a[0], Y, a[1]], [GREY, STONE, WORN][i % 3]);
  }
  cap(out, 'deck', ring, 3.1, SAND);
  const t = offset(ring, -1);
  const terrace = [ring[1], ring[2], ring[3], ring[4], [7.8, 57.2], [-0.6, 62.4], [-8.4, 58]];
  extrude(out, 'stone', terrace, 3.05, 4.9, STONE, { topSlot: 'deck', topColor: SAND });
  for (const i of [1, 2, 3]) {
    const [a, b, p, q] = [ring[i], ring[i + 1], t[i], t[i + 1]];
    quad4(out, 'stone', [q[0], 3.1, q[1]], [p[0], 3.1, p[1]], [p[0], 6, p[1]], [q[0], 6, q[1]], STONE);
    quad4(out, 'stone', [a[0], 6, a[1]], [b[0], 6, b[1]], [q[0], 6, q[1]], [p[0], 6, p[1]], PALE);
  }
  for (const [k, s] of [[1, 1], [4, -1]]) face(out, 'stone', [[ring[k][0], 3.1, ring[k][1]], [ring[k][0], 6, ring[k][1]], [t[k][0], 6, t[k][1]], [t[k][0], 3.1, t[k][1]]], [-0.3 * s, 0, -1], STONE);
  if (L > 1) for (const i of [1, 2, 3]) {
    const F = wallFace(ring[i], ring[i + 1]);
    courses(out, { ...F, P: (u, y, d) => F.P(u, y, d + lean * (1 - (y + 1.2) / 7.2)) }, 0.2, F.length - 0.2, 0.3, 5.9, L, { color: PALE, h: 0.6, w: 1.5, t: 0.07, d: 0.03, seed: i });
  }
  const F = wallFace(FORT[12], FORT[13]);
  const u = 19.2;
  // The gate: a stone frame standing out of the leaning wall, the arms of Spain over it.
  fbox(out, 'stone', F, u - 2.1, u + 2.1, -1.2, 6.9, -0.4, 0.98, PALE);
  flat(out, 'dark', F, u - 1.05, u + 1.05, 2.75, 5.5, 1.04, DARK);
  if (L > 1) {
    flat(out, 'deck', F, u - 0.75, u + 0.75, 5.75, 6.75, 1.04, WHITE);
    for (const s of [-1, 1]) stud(out, 'stone', F, u + s * 1.75 - 0.25, u + s * 1.75 + 0.25, 2.6, 6.9, 0.9, 1.15, STONE);
  }
  const G = facade(F.P(u - 1.3, 0, 0).filter((_, i) => i !== 1), F.normal);
  // G runs along the bridge: u from the wall outward, d to its west side.
  const span = (H, a, b, w, y) => {
    fbox(out, 'dark', H, a, b, y - 0.3, y, -w, 0, WOOD, { bottom: true });
    if (L < 1) return;
    const m = Math.max(2, Math.round((b - a) / 2.6));
    for (const s of [-w + 0.08, -0.08]) {
      if (L > 1) for (const h of [0.55, 1]) fbox(out, 'dark', H, a, b, y + h - 0.06, y + h + 0.06, s - 0.05, s + 0.05, WOOD, { bottom: true });
      else for (const e of [1, -1]) face(out, 'dark', [H.P(a, y + 0.9, s), H.P(b, y + 0.9, s), H.P(b, y + 1.06, s), H.P(a, y + 1.06, s)], out3(H, e), WOOD);
      for (const k of range(m + 1)) {
        const x = a + ((b - a) * k) / m;
        if (L > 1) fbox(out, 'dark', H, x - 0.09, x + 0.09, L > 1 ? -1.2 : y, y + 1.1, s - 0.09, s + 0.09, WOOD);
      }
    }
  };
  span(G, 0.6, 17.6, 2.6, 2.95);
  const H = wallFace([10.4, 57.9], [17.6, 61.2]);
  span(H, 0, H.length, 2.6, 3.25);
}

function earth(out, L) {
  // Moat floor, covered way, breast wall, glacis.
  const ends = [[41.8, 60.8], [46.4, 50], [37.4, 22], [27, 21], [26, -15.4], [36, -17], [42.4, -44.4], [37.4, -55.6]];
  field(out, 'turf', [...MOAT, ...ends.slice(1, -1)], () => 0.3, LAWN);
  const back = CREST.slice().reverse();
  field(out, 'turf', [...MOAT, [43.8, 62.8], [43.8, 75], [36, 78], [24.6, 79.8], ...back], (p) => (MOAT.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.02) ? rim(p) : way(p)), TURF);
  const out2 = L ? offset(CREST.slice().reverse(), -0.6, false).reverse() : CREST;
  for (let i = 0; i + 1 < MOAT.length; i++) {
    const [a, b] = [MOAT[i], MOAT[i + 1]];
    quad4(out, 'stone', [b[0], -1.2, b[1]], [a[0], -1.2, a[1]], [a[0], rim(a) + (L > 1 ? 0.12 : 0), a[1]], [b[0], rim(b) + (L > 1 ? 0.12 : 0), b[1]], i % 2 ? WORN : GREY);
  }
  if (L > 1) {
    const m = offset(MOAT, 0.55, false);
    for (let i = 0; i + 1 < MOAT.length; i++) {
      const [a, b, p, q] = [MOAT[i], MOAT[i + 1], m[i], m[i + 1]];
      const [y, Y] = [rim(a) + 0.12, rim(b) + 0.12];
      quad4(out, 'stone', [a[0], y, a[1]], [b[0], Y, b[1]], [q[0], Y, q[1]], [p[0], y, p[1]], PALE);
      quad4(out, 'stone', [p[0], y - 0.4, p[1]], [q[0], Y - 0.4, q[1]], [q[0], Y, q[1]], [p[0], y, p[1]], STONE);
    }
    // The sandy path the visitors follow round the moat.
    const [r, R] = [offset(MOAT.slice(2, 18), 2.4, false), offset(MOAT.slice(2, 18), 4.8, false)];
    const lay = (a, b, c, d) => face(out, 'deck', [a, b, c, d].map(([x, z]) => [x, rim([x, z]) + 0.12, z]), UP, SAND);
    for (let i = 0; i + 1 < r.length; i++) lay(r[i], r[i + 1], R[i + 1], R[i]);
  }
  for (let i = 0; i + 1 < CREST.length; i++) {
    const [a, b, p, q] = [CREST[i], CREST[i + 1], out2[i], out2[i + 1]];
    if (i === 16 && L > 0) {
      // The way in from the west climbs through a gap here.
      const f = 2.3, g = crest(a) - (L > 1 ? 0.2 : 0);
      quad4(out, 'deck', [a[0], f, a[1]], [b[0], f, b[1]], [q[0], g, q[1]], [p[0], g, p[1]], SAND);
      continue;
    }
    quad4(out, 'stone', [b[0], 1.6, b[1]], [a[0], 1.6, a[1]], [a[0], crest(a), a[1]], [b[0], crest(b), b[1]], i % 2 ? GREY : STONE);
    if (L) quad4(out, 'stone', [a[0], crest(a), a[1]], [b[0], crest(b), b[1]], [q[0], crest(b), q[1]], [p[0], crest(a), p[1]], PALE);
    if (L > 1) quad4(out, 'stone', [p[0], crest(a) - 0.4, p[1]], [q[0], crest(b) - 0.4, q[1]], [q[0], crest(b), q[1]], [p[0], crest(a), p[1]], WORN);
  }
  const drop = L > 1 ? 0.22 : 0.02;
  field(out, 'turf', [...FOOT.map(([x, z]) => [x, z]), ...out2.slice().reverse()], (p) => {
    const f = near(FOOT, p);
    return Math.hypot(f[0] - p[0], f[1] - p[1]) < 0.02 ? f[2] : crest(near(CREST, p)) - drop;
  }, TURF);
}

function seawall(out, L) {
  const m = SEA.length;
  for (let i = 0; i + 1 < m; i++) {
    const [a, b, p, q] = [SEA[i], SEA[i + 1], SHORE[i], SHORE[i + 1]];
    const F = wallFace(b, a);
    quad4(out, 'stone', [b[0], -2.6, b[1]], [a[0], -2.6, a[1]], [a[0], 2.5, a[1]], [b[0], 2.5, b[1]], i % 2 ? STONE : WORN);
    face(out, 'stone', [[a[0], 2.5, a[1]], [b[0], 2.5, b[1]], [q[0], 2.6, q[1]]], UP, PALE);
    face(out, 'stone', [[a[0], 2.5, a[1]], [q[0], 2.6, q[1]], [p[0], 2.6, p[1]]], UP, PALE);
    quad4(out, 'stone', [p[0], -0.6, p[1]], [q[0], -0.6, q[1]], [q[0], 2.6, q[1]], [p[0], 2.6, p[1]], GREY);
    if (L > 1) courses(out, F, 0.2, F.length - 0.2, 0.1, 2.4, L, { color: JOINT, h: 0.6, w: 1.9, t: 0.08, seed: i });
  }
  for (const [i, s] of [[0, -1], [m - 1, 1]]) face(out, 'stone', [[SEA[i][0], -2, SEA[i][1]], [SEA[i][0], 2.5, SEA[i][1]], [SHORE[i][0], 2.6, SHORE[i][1]], [SHORE[i][0], -2, SHORE[i][1]]], [-1, 0, s * 0.3], STONE);
  // The ground of the water battery between the fort and the sea wall.
  field(out, 'deck', [[37.4, -55.6], [42.4, -44.4], [36, -17], [26, -15.4], [27, 21], [37.4, 22], [46.4, 50], [41.8, 60.8], [43.8, 62.8], [43.8, 83], ...SHORE.slice(1, -1).reverse()], () => 0.9, SAND);
  if (L < 1) return;
  // The step from the raised entrance down to it.
  wallRun(out, 'stone', [[43.8, 83], [43.8, 62.8], [41.8, 60.8]].reverse(), -0.6, 3.2, GREY);
  // The furnace for hot shot of 1844.
  extrude(out, 'stone', rect(33.4, 0.6, 36.8, 5.4), -0.4, 3, PALE);
  if (L > 1) hipRoof(out, 'stone', 33.4, 0.6, 36.8, 5.4, 3, 3.9, PALE, { over: 0.1, thick: 0.05, gables: true });
  block(out, 'stone', 34.4, 0.6, 35.8, 1.8, 2.9, 4.9, STONE);
}

function small(out, L) {
  // Ticket booth on the entrance plaza.
  const O = placed(out, { x: 30.8, y: 3.2, z: 68.6, turn: 8 });
  field(out, 'deck', [[16.6, 61.4], [18.8, 57.4], [25, 57.2], [41.4, 61.2], [43.4, 63], [43.4, 74.6], [36, 77.6], [25, 79.4]], () => 3.3, WALK);
  extrude(O, 'dark', rect(-1.6, -3.1, 1.6, 3.1), -0.2, 2.4, WOOD);
  hipRoof(O, 'dark', -1.6, -3.1, 1.6, 3.1, 2.4, 3.8, rgb('5a4e44'), { over: 0.7, thick: 0.15 });
  if (L < 2) return;
  for (const s of [-1, 1]) flat(O, 'deck', facade([s * 1.6, 0], [0, -s]), -1.8, 1.8, 1, 2, 0.05, WHITE);
  // Flagstaff on San Agustin, flying the ragged red cross of Burgundy.
  const [x, z] = [33, 39];
  lathe(out, 'deck', [x, z], [[TOP, 0.16, 0.16], [TOP + 9.5, 0.08, 0.08]], 6, WHITE);
  const B = facade([x, z], [1, 0.35]);
  for (const s of [1, -1]) {
    face(out, 'deck', [B.P(0.1, 15.6, 0), B.P(2.9, 15.4, 0), B.P(2.9, 17.2, 0), B.P(0.1, 17.4, 0)], out3(B, s), WHITE);
    for (const [y, Y] of [[15.75, 17.05], [17.2, 15.55]]) face(out, 'dark', [B.P(0.25, y - 0.12, 0.03 * s), B.P(2.75, Y - 0.12, 0.03 * s), B.P(2.75, Y + 0.12, 0.03 * s), B.P(0.25, y + 0.12, 0.03 * s)], out3(B, s), RED);
  }
  // Guns behind the embrasures and on the deck.
  if (L < 3) return;
  for (const [gx, gz, dx, dz] of [[-12, 30.6, 0, 1], [-2.5, 30, 0, 1], [6.5, 29.4, 0, 1], [24, 39.6, 0.25, 1], [32, 41.6, 0.25, 1], [-28, 43.6, -0.3, 1], [-39.5, 40, -1, 0.2], [-28, -2, -1, 0], [-28, 8, -1, 0], [-40, -30, -1, 0.3], [-12, -22.4, 0, -1], [2, -22.8, 0, -1], [28, -36, -0.3, -1], [33, -24, 1, 0.2], [23, 4, 1, 0]]) {
    const l = Math.hypot(dx, dz),
      [ux, uz] = [dx / l, dz / l];
    beam(out, 'dark', [gx - ux * 0.9, TOP + 0.95, gz - uz * 0.9], [gx + ux * 1.5, TOP + 1.05, gz + uz * 1.5], 0.34, 0.34, IRON);
    beam(out, 'dark', [gx - ux * 1.1, TOP + 0.35, gz - uz * 1.1], [gx + ux * 0.6, TOP + 0.6, gz + uz * 0.6], 0.8, 0.55, WOOD);
  }
}

function build(out, L) {
  earth(out, L);
  seawall(out, L);
  walls(out, L);
  court(out, L);
  gate(out, L);
  for (const i of [0, 5, 10, 15]) garita(out, i, L);
  if (L) small(out, L);
}

const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles, ground: ['turf'] }), { over: ['turf', 'deck', 'stone', 'dark'] });
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
