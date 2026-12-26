/**
 * The Jokhang in Lhasa: the west front on Barkhor Square with its portal between two white wings, the courtyard, the
 * Dalai Lamas' apartment with its gilded pavilion, and the main temple with four gilded roofs and corner pavilions;
 * on the forecourt the walled treaty pillars, two poles of prayer flags and two incense burners.
 *
 * Frame (footprint.json): +Z looks west over the square, +X south; x = 0 is the axis of portal, courtyard and temple;
 * y = 0 is the paving of the square. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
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
/** A bar along Z with cross-section `points` [x, y], left to right over the top; ends at z0 and z1, open below. */
function ridge(out, slot, points, z0, z1, color, { endSlot = slot, endColor = color, front = true, back = true } = {}) {
  for (let i = 0; i + 1 < points.length; i++) {
    const [[x, y], [X, Y]] = [points[i], points[i + 1]];
    quad4(out, slot, [x, y, z1], [X, Y, z1], [X, Y, z0], [x, y, z0], color);
  }
  if (front) face(out, endSlot, points.map(([x, y]) => [x, y, z1]), [0, 0, 1], endColor);
  if (back) face(out, endSlot, points.map(([x, y]) => [x, y, z0]), [0, 0, -1], endColor);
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
  white: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  penbe: { slot: 'trim', graph: 'stucco', roughness: 0.95 },
  gold: { slot: 'roof', graph: 'metal_painted', roughness: 0.38, metallic: 0.35 },
  dark: { slot: 'door', graph: 'wood_plain', roughness: 0.8 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9 },
};

const WHITE = rgb('e6e1d6'),
  PENBE = rgb('5a2421'),
  CAP = rgb('8f3a34'),
  CREAM = rgb('d9cbb0'),
  ORANGE = rgb('b4532f'),
  EARTH = rgb('ab9a84'),
  PAVE = rgb('9b968d');
const BLACK = rgb('2a2322'),
  CLOTH = rgb('352a27'),
  WOOD = rgb('5d3326'),
  OCHRE = rgb('b98636'),
  PANE = rgb('77654a'),
  CURTAIN = rgb('cfc7b6'),
  RED = rgb('a3302c'),
  BLUE = rgb('38547c');
const GILT = rgb('c9973c'),
  LIGHT = rgb('d9ad55'),
  DEEP = rgb('9c7029');
const GOLD = { tile: GILT, rib: LIGHT, edge: DEEP, under: rgb('5a3323'), ridge: LIGHT };
/** Height of the roof terrace round the courtyard. */
const T = 7.6;

/** Highest point of a set of triangles over (x, z). */
function over(list, x, z) {
  let best = -Infinity;
  for (const [a, b, c] of list) {
    const d = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]);
    if (Math.abs(d) < 1e-9) continue;
    const p = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / d,
      q = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / d,
      r = 1 - p - q;
    if (Math.min(p, q, r) > -0.02) best = Math.max(best, p * a[1] + q * b[1] + r * c[1]);
  }
  return best;
}

/**
 * Tiled slopes between an eave line [x0, z0, x1, z1] at height y (its corners turned up) and an inner line at Y, with
 * the edge of the tiles and the boards under them back to the wall. `only` lists the sides: 0 front, 1 right, 2 back,
 * 3 left.
 */
function slopes(out, E, K, y, Y, look, detail, { lift = 0.45, only = [0, 1, 3, 2] } = {}) {
  const [x0, z0, x1, z1] = E,
    [a0, c0, a1, c1] = K;
  const eave = [[x0, z1], [x1, z1], [x1, z0], [x0, z0]],
    knee = [[a0, c1], [a1, c1], [a1, c0], [a0, c0]];
  const list = [];
  for (const s of only) {
    const [p, q] = [eave[s], eave[(s + 1) % 4]],
      [k, l] = [knee[s], knee[(s + 1) % 4]].map(([x, z]) => [x, Y, z]);
    const n = [[0, 1], [1, 0], [0, -1], [-1, 0]][s];
    const at = (t, up) => [p[0] + (q[0] - p[0]) * t, y + up, p[1] + (q[1] - p[1]) * t];
    const top = detail < 1 ? [at(0, 0), at(1, 0)] : [at(0, lift), at(0.2, 0.04), at(0.8, 0.04), at(1, lift)];
    const dir = [n[0] * 0.6, 1, n[1] * 0.6];
    const add = (...t) => {
      list.push(t);
      face(out, 'gold', t, dir, look.tile);
    };
    if (detail < 1) {
      add(top[0], top[1], l);
      add(top[0], l, k);
    } else {
      add(top[0], top[1], k);
      add(top[1], top[2], l);
      add(top[1], l, k);
      add(top[2], top[3], l);
    }
    const t = pick(detail, 0.3, 0.3, 0.24, 0.24),
      low = top.map((v) => [v[0], v[1] - t, v[2]]);
    const under = [k, l].map((v) => [v[0], y - t + 0.1, v[2]]);
    for (let i = 0; i + 1 < top.length; i++) face(out, 'gold', [low[i], low[i + 1], top[i + 1], top[i]], [n[0], 0, n[1]], look.edge);
    if (detail < 1) face(out, 'dark', [low[0], low[1], under[1], under[0]], DOWN, look.under);
    else {
      face(out, 'dark', [low[0], low[1], under[0]], DOWN, look.under);
      face(out, 'dark', [low[1], low[2], under[1], under[0]], DOWN, look.under);
      face(out, 'dark', [low[2], low[3], under[1]], DOWN, look.under);
    }
    if (detail < 3 || s === 2) continue;
    // Ribs of round tiles running down the slope, ending on the hips.
    const w = s === 0 ? x1 - x0 : z1 - z0,
      m = Math.round(w / 0.8),
      deep = s === 0 ? z1 - c1 : s === 1 ? x1 - a1 : a0 - x0,
      cut = s === 0 ? a0 - x0 : z1 - c1;
    for (const i of range(m)) {
      const u = ((i + 0.5) * w) / m,
        side = Math.min(u, w - u),
        reach = deep * Math.min(1, side / Math.max(0.01, cut));
      const spot = (v, d) => (s === 0 ? [x0 + v, z1 - d] : s === 1 ? [x1 - d, z1 - v] : [x0 + d, z0 + v]);
      rib(out, list, spot(u, 0.01), spot(u, reach), look.rib);
    }
  }
  return list;
}

/** One rib of round tiles over the slopes in `list`, from plan point a up to b. */
function rib(out, list, a, b, color) {
  const w = 0.13,
    [dx, dz] = [b[0] - a[0], b[1] - a[1]],
    l = Math.hypot(dx, dz);
  if (l < 0.25) return;
  const [ex, ez] = [(-dz / l) * w, (dx / l) * w];
  const [ya, yb] = [over(list, a[0], a[1]), over(list, a[0] + dx * 0.985, a[1] + dz * 0.985)];
  if (!Number.isFinite(ya) || !Number.isFinite(yb)) return;
  const P = (p, y, k, h) => [p[0] + ex * k, y + h, p[1] + ez * k];
  for (const k of [-1, 1]) face(out, 'gold', [P(a, ya, k, 0), P(b, yb, k, 0), P(b, yb, 0, 0.14), P(a, ya, 0, 0.14)], [ex * k * 4, 0.5, ez * k * 4], color);
  face(out, 'gold', [P(a, ya, -1, 0), P(a, ya, 1, 0), P(a, ya, 0, 0.14)], [-dx, 0.2, -dz], color);
}

/** A hip-and-gable roof over an eave rectangle, its ridge along X. */
function gabled(out, E, y, H, look, detail, { inset = 0.24, lift = 0.5 } = {}) {
  const [x0, z0, x1, z1] = E,
    w = x1 - x0,
    d = z1 - z0,
    a = Math.min(w, d) * inset;
  const K = [x0 + a, z0 + d * 0.24, x1 - a, z1 - d * 0.24],
    Y = y + H * 0.36,
    top = y + H,
    m = (z0 + z1) / 2;
  slopes(out, E, K, y, Y, look, detail, { lift, only: detail ? [0, 1, 3, 2] : [0, 1, 3] });
  const upper = [];
  for (const [z, k] of [[K[3], 1], [K[1], -1]]) {
    const q = [[K[0], Y, z], [K[2], Y, z], [K[2], top, m], [K[0], top, m]];
    face(out, 'gold', q, [0, 1, k], look.tile);
    if (k > 0) upper.push([q[0], q[1], q[2]], [q[0], q[2], q[3]]);
  }
  for (const [x, k] of [[K[0], -1], [K[2], 1]]) face(out, 'gold', [[x, Y, K[1]], [x, Y, K[3]], [x, top, m]], [k, 0, 0], look.edge);
  if (detail < 1) return;
  // Ridge with the dragon heads at its ends, and the ridges down the gables and hips.
  block(out, 'gold', K[0] - 0.06, m - 0.13, K[2] + 0.06, m + 0.13, top - 0.1, top + 0.3, look.ridge);
  if (detail < 2) return;
  for (const x of [K[0], K[2]]) {
    const s = x === K[0] ? 1 : -1;
    block(out, 'gold', Math.min(x - 0.1 * s, x + 0.32 * s), m - 0.16, Math.max(x - 0.1 * s, x + 0.32 * s), m + 0.16, top + 0.28, top + 0.85, look.ridge);
    strut(out, 'gold', [x, Y + 0.1, K[3]], [x, top + 0.1, m], 0.24, look.ridge);
  }
  for (const [ex, kx] of [[x0, K[0]], [x1, K[2]]]) {
    strut(out, 'gold', [kx, Y + 0.08, K[3]], [ex + (kx - ex) * 0.06, y + lift * 0.86 + 0.1, z1 - (z1 - K[3]) * 0.06], 0.24, look.ridge);
    if (detail > 2) block(out, 'gold', ex - 0.12 + (kx - ex) * 0.08, z1 - 0.42, ex + 0.12 + (kx - ex) * 0.08, z1 - 0.18, y + lift, y + lift + 0.5, look.ridge);
  }
  if (detail < 3) return;
  const n = Math.round((K[2] - K[0]) / 0.8);
  for (const i of range(n)) {
    const x = K[0] + ((i + 0.5) * (K[2] - K[0])) / n;
    rib(out, upper, [x, K[3]], [x, m + 0.05], look.rib);
  }
}

/** A wall face leaning inward by `k` per meter above y0. */
const lean = (F, y0, k) => ({ ...F, P: (u, y, d) => F.P(u, y, d - Math.max(0, y - y0) * k) });
const BATTER = 0.035;

/** A flat-roofed white block with battered walls, the maroon band of brushwood and its coping, a parapet round the roof. */
function mass(out, ring, y, Y, detail, { slot = 'white', color = WHITE, band = 1.5, roof = EARTH, holes = [], k = BATTER } = {}) {
  const path = outwardRing(ring);
  if (detail < 1) {
    sweep(out, slot, path, [[0, y], [0, Y - band, color], [0, Y, PENBE, 'penbe']], color);
    return cap(out, 'stone', path, Y, roof, { holes });
  }
  const s = -k * (Y - band - Math.max(0, y));
  const foot = y < 0 ? [[0, y], [0, 0, color]] : [[0, y]];
  const top =
    detail < 2
      ? [[s, Y - band, color], [s, Y, PENBE, 'penbe'], [s - 0.7, Y, CAP, 'penbe'], [s - 0.7, Y - 0.6, PENBE, 'penbe']]
      : [
          [s, Y - band, color],
          [s + 0.2, Y - band, CREAM, 'penbe'],
          [s + 0.2, Y - band + 0.22, CREAM, 'penbe'],
          [s + 0.08, Y - band + 0.22, CREAM, 'penbe'],
          [s + 0.08, Y - 0.38, PENBE, 'penbe'],
          [s + 0.4, Y - 0.38, CREAM, 'penbe'],
          [s + 0.4, Y - 0.16, CAP, 'penbe'],
          [s - 0.15, Y, CAP, 'penbe'],
          [s - 0.7, Y - 0.12, CAP, 'penbe'],
          [s - 0.7, Y - 0.6, PENBE, 'penbe'],
        ];
  sweep(out, slot, path, [...foot, ...top], color);
  cap(out, 'stone', offset(path, s - 0.7, true), Y - 0.6, roof, { holes });
}

/** A Tibetan window: a black frame widening to its foot, the casement, and a pleated cloth over it. */
function window2(out, F, u, y, w, h, detail, { pane: tint = PANE, cloth = true } = {}) {
  if (detail < 1) return;
  const a = w / 2 + 0.34,
    b = w / 2 + 0.52;
  face(out, 'dark', [F.P(u - b, y - 0.25, 0.06), F.P(u + b, y - 0.25, 0.06), F.P(u + a, y + h + 0.3, 0.06), F.P(u - a, y + h + 0.3, 0.06)], out3(F), BLACK);
  if (detail < 2) return;
  flat(out, 'dark', F, u - w / 2, u + w / 2, y, y + h, 0.11, tint);
  if (detail < 3) return;
  const n = w > 1.3 ? 2 : 1;
  for (const i of range(n)) flat(out, 'dark', F, u - w / 2 + (w * (i + 1)) / (n + 1) - 0.05, u - w / 2 + (w * (i + 1)) / (n + 1) + 0.05, y, y + h, 0.16, WOOD);
  flat(out, 'dark', F, u - w / 2, u + w / 2, y + h * 0.62, y + h * 0.62 + 0.1, 0.17, WOOD);
  if (!cloth) return;
  const t = y + h + 0.3;
  stud(out, 'penbe', F, u - a - 0.1, u + a + 0.1, t, t + 0.16, 0, 0.5, CAP, { bottom: true });
  stud(out, 'white', F, u - a - 0.05, u + a + 0.05, t - 0.36, t, 0, 0.4, CREAM, { bottom: true, top: false });
}

/** A tall finial of bells and rings ending in a jewel. */
function finial(out, x, z, y, h, detail) {
  const r = h * 0.17;
  const p =
    detail < 2
      ? [[y, r], [y + h * 0.3, r], [y + h, 0]]
      : detail < 3
        ? [[y, r * 1.1], [y + h * 0.16, r * 0.7], [y + h * 0.26, r * 1.25], [y + h * 0.4, r * 0.55], [y + h * 0.8, r * 0.3], [y + h, 0]]
        : [[y, r * 1.2], [y + h * 0.1, r * 1.05], [y + h * 0.16, r * 0.6], [y + h * 0.24, r * 1.3], [y + h * 0.32, r * 1.15], [y + h * 0.4, r * 0.55], [y + h * 0.52, r * 0.62], [y + h * 0.58, r * 0.4], [y + h * 0.7, r * 0.44], [y + h * 0.78, r * 0.24], [y + h * 0.88, r * 0.36], [y + h, 0]];
  lathe(out, 'gold', [x, z], p.map(([v, q]) => [v, q, q]), pick(detail, 3, 4, 6, 8), LIGHT);
}

/** A victory banner: a gilded or cloth cylinder under a small canopy. */
function banner(out, x, z, y, h, detail, { cloth = false } = {}) {
  const r = h * (cloth ? 0.17 : 0.22),
    n = pick(detail, 4, 6, 8, 12);
  if (detail < 2) return lathe(out, cloth ? 'dark' : 'gold', [x, z], [[y, r, r], [y + h * 0.75, r * 0.9, r * 0.9], [y + h, 0, 0]], n, cloth ? CLOTH : GILT);
  if (cloth) {
    const bands = [CLOTH, CREAM, CLOTH, RED, CLOTH, CREAM];
    bands.forEach((c, i) => lathe(out, 'dark', [x, z], [[y + h * 0.13 * i, r, r], [y + h * 0.13 * (i + 1), r, r]], n, c, { capTop: i === 5 }));
  } else lathe(out, 'gold', [x, z], [[y, r * 1.12, r * 1.12], [y + h * 0.06, r, r], [y + h * 0.36, r * 0.97, r * 0.97], [y + h * 0.4, r * 1.04, r * 1.04], [y + h * 0.44, r * 0.95, r * 0.95], [y + h * 0.74, r * 0.86, r * 0.86]], n, GILT, { capTop: false });
  lathe(out, 'gold', [x, z], [[y + h * 0.72, r * 1.3, r * 1.3], [y + h * 0.77, r * 1.24, r * 1.24], [y + h * 0.86, r * 0.6, r * 0.6]], n, LIGHT);
  finial(out, x, z, y + h * 0.85, h * 0.2, Math.min(detail, 2));
}

/** The wheel of the law between two resting deer. */
function wheel(out, x, z, y, h, detail) {
  if (detail < 1) return;
  const r = h * 0.42,
    c = y + h * 0.58;
  for (const F of [facade([x, z + 0.18], [1, 0]), facade([x, z - 0.18], [-1, 0])]) {
    pane(out, 'gold', F, ring(0, c, r, r * 1.12, pick(detail, 4, 6, 10, 16)), 0, detail > 2 ? DEEP : GILT);
    if (detail < 3) continue;
    hoop(out, 'gold', F, 0, c, r * 0.74, r * 0.84, r * 0.26, 0.08, 16, LIGHT);
    for (const i of range(4)) {
      const a = (i * Math.PI) / 4,
        [s, t] = [Math.sin(a) * r * 0.76, Math.cos(a) * r * 0.86],
        [p, q] = [Math.cos(a) * 0.07, -Math.sin(a) * 0.07];
      quad4(out, 'gold', F.P(-s - p, c - t - q, 0.06), F.P(-s + p, c - t + q, 0.06), F.P(s + p, c + t + q, 0.06), F.P(s - p, c + t - q, 0.06), LIGHT);
    }
  }
  const n = pick(detail, 4, 6, 10, 16);
  const R = ring(0, c, r, r * 1.12, n);
  for (const i of range(n)) {
    const [a, b] = [R[i], R[(i + 1) % n]];
    face(out, 'gold', [[x + a[0], a[1], z - 0.18], [x + b[0], b[1], z - 0.18], [x + b[0], b[1], z + 0.18], [x + a[0], a[1], z + 0.18]], [a[0] + b[0], a[1] + b[1] - 2 * c, 0], GILT);
  }
  lathe(out, 'gold', [x, z], [[y, r * 0.75, r * 0.45], [y + h * 0.18, r * 0.4, r * 0.3]], pick(detail, 4, 4, 6, 10), DEEP);
  if (detail < 2) return;
  for (const k of [-1, 1]) {
    const u = x + k * r * 2.1;
    block(out, 'gold', u - 0.55, z - 0.24, u + 0.55, z + 0.24, y, y + 0.5, GILT);
    strut(out, 'gold', [u - k * 0.42, y + 0.35, z], [u - k * 0.62, y + 1.05, z], 0.26, GILT);
    block(out, 'gold', u - k * 0.7 - 0.28, z - 0.12, u - k * 0.7 + 0.18, z + 0.12, y + 0.98, y + 1.25, LIGHT, { bottom: true });
  }
}

/** A gilded hip-and-gable roof on a dark timber body, with three finials on its ridge (along X). */
function golden(out, [w, d], y, wall, H, detail, { over: o = 2.1, tall = 3.2, sidesTall = 2.5, spread = 0.27 } = {}) {
  block(out, 'dark', -w / 2, -d / 2, w / 2, d / 2, y, y + wall + 0.15, WOOD, { top: false });
  if (detail > 1) {
    for (const F of sides(0, 0, w / 2, d / 2)) {
      const l = Math.abs(F.P(0, 0, 0)[0]) > 0.01 ? d : w;
      flat(out, 'gold', F, -l / 2, l / 2, y + wall - 0.75, y + wall - 0.3, 0.08, DEEP);
      if (detail < 3) continue;
      const n = Math.round(l / 1.6);
      for (const i of range(n)) flat(out, 'dark', F, -l / 2 + ((i + 0.5) * l) / n - 0.6, -l / 2 + ((i + 0.5) * l) / n + 0.6, y + 0.3, y + wall - 0.9, 0.06, OCHRE);
    }
  }
  const E = [-w / 2 - o, -d / 2 - o, w / 2 + o, d / 2 + o];
  gabled(out, E, y + wall, H, GOLD, detail, { inset: 0.27, lift: 0.7 });
  const top = y + wall + H + (detail ? 0.25 : -0.1);
  finial(out, 0, 0, top, tall, detail);
  if (detail > 0) for (const k of [-1, 1]) finial(out, k * w * spread, 0, top, sidesTall, detail);
  if (detail > 2)
    // The horned beasts at the corners.
    for (const [x, z] of [[E[0], E[3]], [E[2], E[3]], [E[2], E[1]], [E[0], E[1]]]) {
      const [a, b] = [Math.sign(x), Math.sign(z)];
      strut(out, 'gold', [x - a * 0.3, y + wall + 0.72, z - b * 0.3], [x + a * 0.55, y + wall + 1.35, z + b * 0.55], 0.32, LIGHT);
    }
}

/** A corner pavilion: maroon walls under a low red roof with a finial. */
function pavilion(out, x, z, y, h, detail) {
  const R = 3.6;
  block(out, 'penbe', x - R, z - R, x + R, z + R, y, y + h, PENBE, { top: false });
  if (detail > 1)
    for (const F of sides(x, z, R)) {
      flat(out, 'penbe', F, -R, R, y + h - 0.55, y + h - 0.35, 0.06, CREAM);
      pane(out, 'gold', F, ring(0, y + h * 0.42, 0.42, 0.42, detail > 2 ? 10 : 6), 0.07, GILT);
    }
  hipRoof(out, 'penbe', x - R, z - R, x + R, z + R, y + h, y + h + 1.1, CAP, { over: 0.7, thick: 0.28 });
  finial(out, x, z, y + h + 1, 2, detail);
}

/** The main temple: white wall with gilded niches, the long gilded eave, frieze and rail, and the roofs above. */
function temple(out, detail) {
  const Z = 4,
    B = -44,
    X = 24;
  const plan = detail < 1 ? [[-X, B], [X, B], [X, Z], [-X, Z]] : [[-X, B], [X, B], [X, Z], [8.6, Z], [8.6, Z + 2.4], [-8.6, Z + 2.4], [-8.6, Z], [-X, Z]];
  const path = outwardRing(plan);
  const wall = 10.7,
    top = 13.6;
  sweep(out, 'white', path, [[0, T - 1], [0, wall + 0.2]], WHITE);
  if (detail < 1) sweep(out, 'gold', path, [[1.2, wall], [-0.2, wall + 1.5], [-0.2, top]], GILT);
  else {
    sweep(out, 'gold', path, [[0, wall - 0.05], [1.5, wall - 0.05, GOLD.under, 'dark'], [1.5, wall + 0.28, DEEP], [-0.2, wall + 1.5, GILT], [-0.2, top, LIGHT], [-0.7, top, DEEP], [-0.7, top - 0.6, DEEP]], GILT);
  }
  cap(out, 'stone', detail < 1 ? offset(path, -0.2) : offset(path, -0.7), detail < 1 ? top : top - 0.6, EARTH);
  if (detail > 1) {
    for (let i = 0; i < path.length; i++) {
      const F = wallFace(path[i], path[(i + 1) % path.length]);
      // Niches under the eave, seated figures on the frieze, ribs on the eave's slope, the rail.
      const n = Math.max(1, Math.round(F.length / 3.4));
      for (const k of range(n)) {
        const u = ((k + 0.5) * F.length) / n;
        if (F.length > 3) pane(out, 'gold', F, [[u - 0.5, T + 0.9], [u - 0.5, T + 1.7], [u, T + 2.3], [u + 0.5, T + 1.7], [u + 0.5, T + 0.9]], 0.08, GILT);
      }
      if (detail < 3) continue;
      const m = Math.round(F.length / 0.9);
      for (const k of range(m)) {
        const u = ((k + 0.5) * F.length) / m;
        const P = (v, y, d) => F.P(v, y, d);
        for (const s of [-1, 1]) face(out, 'gold', [P(u + s * 0.13, wall + 0.28, 1.5), P(u + s * 0.13, wall + 1.5, -0.2), P(u, wall + 1.64, -0.2), P(u, wall + 0.42, 1.5)], [F.along[0] * s * 3, 0.6, F.along[1] * s * 3], LIGHT);
        if (k % 2 === 0) pane(out, 'gold', F, [[u - 0.3, wall + 1.75], [u - 0.18, wall + 2.45], [u + 0.18, wall + 2.45], [u + 0.3, wall + 1.75]], -0.14, DEEP);
      }
      const post = Math.max(1, Math.round(F.length / 2.2));
      for (const k of range(post)) {
        const u = ((k + 0.5) * F.length) / post;
        stud(out, 'gold', F, u - 0.1, u + 0.1, top, top + 0.85, -0.55, -0.35, LIGHT);
      }
      stud(out, 'gold', F, 0.3, F.length - 0.3, top + 0.55, top + 0.72, -0.5, -0.4, GILT, { bottom: true });
    }
  }
  const deck = top - 0.6;
  golden(placed(out, { z: -1.4 }), [9.6, 6], deck, 2.7, 4.6, detail);
  golden(placed(out, { z: -37.5 }), [9.6, 6], deck, 3.3, 4.6, detail);
  for (const k of [-1, 1]) {
    golden(placed(out, { x: 18.4 * k, z: -20, turn: 90 * k }), [7.4, 4.4], deck, 2.2, 3.6, detail, { over: 1.7, tall: 2.5, sidesTall: 1.9 });
    for (const z of [-1.2, -38.8]) pavilion(out, 18.8 * k, z, deck, 2.7, detail);
  }
  // The skylight over the great hall.
  block(out, 'penbe', -8, -27, 8, -11, deck, deck + 1.5, PENBE, { topColor: CAP });
  if (detail > 1) for (const F of sides(0, -19, 8)) flat(out, 'dark', F, -7.4, 7.4, deck + 0.35, deck + 1.05, 0.06, PANE);
}

/** The courtyard: paving, dark galleries behind posts, a black valance under the edge of the terrace. */
function courtyard(out, [x0, z0, x1, z1], floor, Y, detail, { cloth = CLOTH } = {}) {
  face(out, 'stone', [[x0, floor, z0], [x1, floor, z0], [x1, floor, z1], [x0, floor, z1]], UP, PAVE);
  const xm = (x0 + x1) / 2,
    zm = (z0 + z1) / 2;
  const list = [[facade([x0, zm], [0, -1]), z1 - z0], [facade([x1, zm], [0, 1]), z1 - z0], [facade([xm, z0], [1, 0]), x1 - x0], [facade([xm, z1], [-1, 0]), x1 - x0]];
  for (const [F, l] of list) {
    flat(out, 'dark', F, -l / 2, l / 2, floor, Y, 0, detail > 1 ? BLACK : cloth);
    if (detail < 2) continue;
    flat(out, 'dark', F, -l / 2 + 0.1, l / 2 - 0.1, Y - 2, Y - 0.45, 0.1, cloth);
    flat(out, 'white', F, -l / 2 + 0.1, l / 2 - 0.1, Y - 0.45, Y, 0.12, CREAM);
    const n = Math.round(l / 3.2);
    for (const i of range(n)) {
      const u = -l / 2 + ((i + 0.5) * l) / n;
      stud(out, 'dark', F, u - 0.17, u + 0.17, floor, Y - 1.9, 0, 0.3, WOOD, { top: false });
      if (detail > 2) knot(out, F, u, Y - 1.2, 0.5, 0.15);
    }
  }
}

/** A white applique on black cloth, drawn as a lozenge with a dark heart. */
function knot(out, F, u, y, r, d) {
  pane(out, 'white', F, [[u - r, y], [u, y + r], [u + r, y], [u, y - r]], d, CURTAIN);
  pane(out, 'dark', F, [[u - r * 0.45, y], [u, y + r * 0.45], [u + r * 0.45, y], [u, y - r * 0.45]], d + 0.04, CLOTH);
}

/** The assembly hall's front between courtyard and temple: a red roof over black cloth. */
function hall(out, detail) {
  const [x0, z0, x1, z1] = [-9.4, 9.5, 9.4, 21.9];
  block(out, 'dark', x0, z0, x1, z1, T - 0.6, T + 2.7, CLOTH, { top: false });
  hipRoof(out, 'penbe', x0, z0, x1, z1, T + 2.9, T + 3.45, CAP, { over: 0.5, thick: 0.3 });
  if (detail < 2) return;
  for (const F of sides((x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2)) {
    const l = Math.abs(F.P(0, 0, 0)[0]) > 0.01 ? z1 - z0 : x1 - x0,
      n = 5,
      front = F.normal[1] > 0.5;
    flat(out, 'white', F, -l / 2, l / 2, T + 2.15, T + 2.7, 0.08, CREAM);
    for (const i of range(n + 1)) flat(out, 'white', F, -l / 2 + (l * i) / n - 0.08, -l / 2 + (l * i) / n + 0.08, T - 0.5, T + 2.15, 0.06, CURTAIN);
    if (detail < 3 || !front) continue;
    for (const i of range(n)) {
      const u = -l / 2 + ((i + 0.5) * l) / n;
      if (i !== 2) knot(out, F, u, T + 0.85, 0.75, 0.09);
      else {
        hoop(out, 'white', F, u, T + 0.85, 0.55, 0.55, 0.3, 0.1, 12, CURTAIN, 0.02);
        pane(out, 'white', F, ring(u, T + 0.85, 0.2, 0.2, 6), 0.1, CURTAIN);
      }
    }
  }
}

/** The Dalai Lamas' apartment north of the terrace, with its gilded pavilion. */
function apartment(out, detail) {
  mass(out, [[-41.2, 6], [-25, 6], [-25, 41], [-40.9, 41]], T - 1, 14.4, detail, { color: ORANGE, slot: 'penbe', band: 2.4, k: 0.01 });
  const F = facade([-25, 23.5], [0, -1]);
  if (detail > 0) flat(out, 'white', wallFace([-41.2, 6], [-40.9, 41]).normal[0] < 0 ? wallFace([-41.2, 6], [-40.9, 41]) : wallFace([-40.9, 41], [-41.2, 6]), 0, 35, T, 12, 0.1, WHITE);
  const [w, d] = [6.6, 5.2];
  const p = placed(out, { x: -25 + d / 2, z: 23.5, turn: 90 });
  // The pavilion in its own frame: x along the wall, +z out over the terrace.
  block(p, 'dark', -w, -d / 2, w, d / 2, T - 0.2, 13.5, WOOD, { top: false });
  if (detail > 0) {
    slopes(p, [-w - 1, -d / 2, w + 1, d / 2 + 1], [-w, -d / 2, w, d / 2], 10.4, 11.2, GOLD, Math.min(detail, 2), { only: [0, 1, 3], lift: 0.3 });
    for (const [G, l] of [[facade([0, d / 2], [1, 0]), 2 * w], [facade([w, 0], [0, -1]), d], [facade([-w, 0], [0, 1]), d]]) {
      flat(p, 'dark', G, -l / 2 + 0.3, l / 2 - 0.3, 11.5, 13, 0.07, OCHRE);
      if (detail < 2) continue;
      flat(p, 'dark', G, -l / 2 + 0.5, l / 2 - 0.5, T + 0.5, T + 2.1, 0.07, OCHRE);
      stud(p, 'gold', G, -l / 2 - 0.4, l / 2 + 0.4, 11.15, 11.75, 0.3, 0.42, LIGHT, { bottom: true });
      const n = Math.round(l / 1.7);
      for (const i of range(n + 1)) {
        const u = -l / 2 + 0.12 + ((l - 0.24) * i) / n;
        stud(p, 'dark', G, u - 0.13, u + 0.13, T, 13.4, 0, 0.16, i % 2 && detail > 2 ? BLUE : WOOD, { top: false });
      }
    }
  }
  gabled(p, [-w - 1.4, -d / 2 - 0.6, w + 1.4, d / 2 + 1.5], 13.5, 3, GOLD, detail, { inset: 0.3, lift: 0.5 });
  finial(p, 0, 0.4, 16.6, 2.3, detail);
  if (detail > 0) for (const k of [-1, 1]) finial(p, k * 4.1, 0.4, 16.6, 1.8, detail);
  if (detail > 0)
    for (const u of [-14.4, -10, 10, 14.4]) window2(out, F, u, 8.6, 1.3, 2.3, detail, { pane: CURTAIN });
  if (detail > 1) for (const u of [-12.2, 12.2]) pane(out, 'gold', F, ring(u, 13, 0.4, 0.4, 8), 0.16, GILT);
  for (const z of [14, 33]) banner(out, -33.5, z, 13.8, 4, detail, { cloth: true });
}

/** The portal between the wings: posts and black cloth, the yellow gallery, medallions, banners and the wheel. */
function portal2(out, detail) {
  const [x0, x1, z] = [-10.8, 9.9, 63.4],
    Y = 11.4;
  mass(out, [[x0, 47], [x1, 47], [x1, z], [x0, z]], -1.2, Y, detail, { slot: 'penbe', color: PENBE, band: 0.9, k: 0 });
  const F = facade([(x0 + x1) / 2, z], [1, 0]),
    h = (x1 - x0) / 2;
  if (detail < 1) return;
  flat(out, 'dark', F, -h, h, 0, 6.4, 0.08, BLACK);
  stud(out, 'dark', F, -h, h, 2.7, 6.2, 0, 1.4, CLOTH, { bottom: true, ends: false });
  stud(out, 'white', F, -h, h, 6.1, 6.6, 0, 1.6, CREAM, { bottom: true, ends: false });
  stud(out, 'dark', F, -6.2, 6.2, 6.6, 9.4, 0, 0.7, OCHRE);
  stud(out, 'penbe', F, -6.5, 6.5, 9.4, 10.3, 0, 1.3, RED, { bottom: true });
  if (detail > 1) {
    for (const i of range(6)) flat(out, 'white', F, -h + (2 * h * i) / 5 - 0.09, -h + (2 * h * i) / 5 + 0.09, 2.7, 6.1, 1.46, CURTAIN);
    for (const i of range(4)) stud(out, 'dark', F, -6.3 + 4.2 * i - 0.28, -6.3 + 4.2 * i + 0.28, 0, 2.7, 0.6, 1.1, WOOD, { top: false });
    for (const i of range(7)) flat(out, 'dark', F, -6.1 + (12.2 * i) / 6 - 0.09, -6.1 + (12.2 * i) / 6 + 0.09, 6.6, 9.4, 0.76, i === 0 || i === 6 ? BLACK : BLUE);
    for (const k of [-1, 1]) {
      pane(out, 'gold', F, ring(8.3 * k, 8.3, 1.05, 1.15, detail > 2 ? 16 : 8), 0.16, GILT);
      if (detail > 2) {
        hoop(out, 'gold', F, 8.3 * k, 8.3, 0.75, 0.85, 0.18, 0.22, 16, LIGHT, 0.17);
        flat(out, 'gold', F, 8.3 * k - 0.3, 8.3 * k + 0.3, 7.7, 8.9, 0.21, DEEP);
      }
    }
  }
  if (detail > 2) for (const i of range(5)) {
    const u = -h + (2 * h * (i + 0.5)) / 5;
    pane(out, 'white', F, [[u - 1, 4.5], [u - 0.62, 5.2], [u, 5.6], [u + 0.62, 5.2], [u + 1, 4.5], [u + 0.62, 3.8], [u, 3.3], [u - 0.62, 3.8]], 1.45, CURTAIN);
    knot(out, F, u, 4.45, 0.62, 1.5);
    pane(out, 'dark', F, ring(u, 4.45, 0.75, 0.85, 8), 1.48, CLOTH);
  }
  block(out, 'penbe', -3.3, z - 3.2, 3.3, z - 0.4, Y - 0.4, Y + 1.5, PENBE, { topColor: CAP });
  if (detail > 1) flat(out, 'penbe', facade([0, z - 0.4], [1, 0]), -3.3, 3.3, Y + 1.1, Y + 1.32, 0.07, CREAM);
  wheel(out, 0, z - 1.8, Y + 1.5, 2.4, detail);
  for (const k of [-1, 1]) banner(out, 8 * k, z - 2, Y - 0.5, 4.3, detail);
}

/** The two wings of the west front with their rows of black-framed windows. */
function wings(out, detail) {
  const n = 13.6,
    s = 12.4;
  const A = [-30.9, 67.2],
    B = [-10.8, 72.7],
    C = [-47.2, 56.6];
  mass(out, [[-40.8, 42.1], [-10.8, 44], B, A, C], -1.2, n, detail);
  mass(out, [[9.9, 44], [29.8, 44], [29.8, 74], [9.9, 74]], -1.2, s, detail);
  if (detail < 1) return;
  const N = lean(wallFace(A, B), 0, BATTER),
    M = lean(wallFace(C, A), 0, BATTER),
    S = lean(wallFace([9.9, 74], [29.8, 74]), 0, BATTER);
  // North wing: a high row and a middle row, small lights below, the boxed gallery at the portal's corner.
  for (const u of [2.4, 5.2, 8, 10.8]) window2(out, N, u, 8.7, 1.25, 1.9, detail);
  for (const u of [2.4, 5.2, 8, 10.8, 14.6, 17.8]) window2(out, N, u, 5, 1.25, 1.8, detail);
  for (const u of [3.4, 7.6, 11.8, 16]) window2(out, N, u, 1.7, 0.6, 0.7, detail, { cloth: false });
  for (const u of [3, 7, 11, 15]) {
    window2(out, M, u, 8.7, 1.25, 1.9, detail);
    window2(out, M, u, 5, 1.25, 1.8, detail);
  }
  // South wing: three bays of large windows in two rows.
  for (const u of [3.5, 9.9, 16.3]) {
    window2(out, S, u, 7.5, 2.1, 2.2, detail);
    window2(out, S, u, 3.9, 2.1, 2.1, detail, { pane: CURTAIN });
    window2(out, S, u + 0.4, 1.3, 0.6, 0.8, detail, { cloth: false });
  }
  for (const [x, dir] of [[-10.8, -1], [9.9, 1]]) {
    const F = lean(facade([x, 68], [0, dir]), 0, BATTER);
    for (const u of [-2.3, 2]) {
      window2(out, F, u, 7.5, 1.2, 1.9, detail);
      window2(out, F, u, 3.9, 1.2, 1.9, detail);
    }
  }
  const G = wallFace(A, B),
    l = G.length;
  stud(out, 'dark', G, l - 7.2, l + 0.8, 8.3, 11.3, -2.5, 0.9, OCHRE, { bottom: true });
  stud(out, 'penbe', G, l - 7.5, l + 1.1, 11.3, 12, -2.5, 1.4, RED, { bottom: true });
  if (detail > 1) {
    stud(out, 'dark', G, l - 7.4, l + 1, 8.1, 8.5, -2.6, 1, WOOD, { bottom: true });
    const K = facade(G.P(l + 0.8, 0, -0.8).filter((_, i) => i !== 1), G.normal.map((v) => -v));
    for (const [H, a, b, d] of [[G, l - 7.2, l + 0.8, 0.9], [K, -1.6, 1.6, 0]]) {
      const m = Math.round((b - a) / 1.5);
      for (const i of range(m)) {
        const u = a + ((i + 0.5) * (b - a)) / m;
        flat(out, 'dark', H, u - 0.55, u + 0.55, 8.8, 11, d + 0.06, WOOD);
        flat(out, 'dark', H, u - 0.36, u + 0.36, 9, 10.8, d + 0.12, OCHRE);
        if (detail > 2) flat(out, 'dark', H, u - 0.17, u + 0.17, 9.6, 10.2, d + 0.17, BLUE);
      }
    }
  }
  for (const [x, z, y] of [[-29.6, 65.6, n], [-12.3, 70.6, n], [-44.6, 56.2, n], [11.3, 72.4, s], [28.4, 72.4, s]]) banner(out, x, z, y - 0.3, 2.5, detail);
}

/** The lower ranges south of the terrace with the kitchen court. */
function south(out, detail) {
  const box = [31, 44.5, 45, 62.5];
  const ringed = [[29.5, 71.7], [45.3, 74.9], [46.3, 71.4], [67.8, 76.8], [77.1, 37.7], [57.7, 33.3], [58, 6.3], [47.9, 6.3], [47.9, -6.7], [36, -10.6], [29.5, -10.6]];
  const square = [[box[0], box[1]], [box[2], box[1]], [box[2], box[3]], [box[0], box[3]]];
  mass(out, ringed, -1.2, 8.6, detail, { band: 1.2, holes: detail > 0 ? [square] : [] });
  if (detail < 1) return;
  courtyard(out, box, 0.3, 8, detail, { cloth: rgb('b9b1a3') });
  // Low walls between the roofs of the separate houses.
  for (const [x0, z0, x1, z1] of [[46.6, 38, 47.2, 70.4], [47.2, 38, 75.6, 38.6], [30.4, 25, 57, 25.6], [47.4, 6.6, 48, 25]]) block(out, 'penbe', x0, z0, x1, z1, 7.9, 8.7, PENBE, { topColor: CAP });
  block(out, 'white', 51, 45, 64, 60, 7.9, 10.6, WHITE, { topSlot: 'penbe', topColor: CAP });
  if (detail > 1) for (const F of sides(57.5, 52.5, 6.5, 7.5)) for (const u of [-3.6, 0, 3.6]) window2(out, F, u, 8.7, 1.1, 1.1, 2);
  for (const [a, b, list] of [[[29.5, 71.7], [45.3, 74.9], [3, 6.6, 10.2, 13.8]], [[46.3, 71.4], [67.8, 76.8], [3, 7, 11, 15, 19]], [[67.8, 76.8], [77.1, 37.7], [4, 9, 14, 19, 24, 29, 34]]]) {
    const F = lean(wallFace(a, b), 0, BATTER);
    for (const u of list) {
      window2(out, F, u, 4.4, 1.3, 1.8, detail);
      if (detail > 1) window2(out, F, u, 1.6, 0.7, 0.8, detail, { cloth: false });
    }
  }
}

/** Two storeys of rooms under the terrace, with the outer ranges behind the temple. */
function terrace(out, detail) {
  const court = [-8.7, 22.4, 8.3, 35.4];
  const outer = [[-41.5, 4], [-41, 42.5], [-9, 46], [-9, 60], [9, 60], [9, 44.5], [30.5, 44.5], [30.5, -10.6], [36, -10.6], [36, -49], [19.5, -49], [19.5, -63.5], [3.7, -63.5], [2.1, -52.4], [2.1, -63.3], [-4.8, -63.3], [-4.8, -73.7], [-31.2, -73.7], [-32, -48.2], [-36.6, -48.2], [-36.9, -28.2], [-41, -28.2], [-46.2, -22.8], [-46.2, -16.3], [-42.9, -16.3], [-43.1, 4]];
  const hole = [[court[0], court[1]], [court[2], court[1]], [court[2], court[3]], [court[0], court[3]]];
  const Y = detail < 1 ? T : T + 0.6;
  mass(out, outer, -1.2, Y, detail, { band: 1.1, holes: [hole] });
  courtyard(out, court, 0.3, T, detail);
  if (detail < 2) return;
  // Flower boxes and white cloth along the edge of the court.
  for (const F of [facade([court[0], 28.9], [0, 1]), facade([court[2], 28.9], [0, -1])]) stud(out, 'stone', F, -6.5, 6.5, T, T + 0.55, 0, 0.8, PENBE);
  stud(out, 'stone', facade([-0.2, court[3]], [1, 0]), -8.5, 8.5, T, T + 0.55, 0, 0.8, PENBE);
  for (const [a, b, list] of [[[-4.8, -73.7], [-31.2, -73.7], [4, 9, 14, 19, 24]], [[36, -10.6], [36, -49], [5, 11, 17, 23, 29, 35]]]) {
    const p = outwardRing(outer);
    const i = p.findIndex((q, j) => (q === a || (q[0] === a[0] && q[1] === a[1])) && p[(j + 1) % p.length][0] === b[0] && p[(j + 1) % p.length][1] === b[1]);
    const G = lean(i >= 0 ? wallFace(a, b) : wallFace(b, a), 0, BATTER);
    for (const u of list) window2(out, G, u, 4, 1.2, 1.7, detail);
  }
}

/** The forecourt: walled treaty pillars, poles of prayer flags, incense burners. */
function forecourt(out, detail) {
  // A low flat-roofed enclosure, open over the pillars and the willow.
  const H = 2.9;
  const ringed = [[-14.6, 83.1], [8.3, 83.1], [8, 107.8], [-8, 107.8], [-8, 90.2], [-14.6, 90.2]];
  const wells = [[[-13.4, 84.2], [-9.6, 84.2], [-9.6, 89], [-13.4, 89]], [[-5.6, 93], [5.6, 93], [5.6, 96.8], [-5.6, 96.8]], [[-5.6, 100], [5.6, 100], [5.6, 103.8], [-5.6, 103.8]]];
  const path = outwardRing(ringed);
  if (detail < 1) {
    sweep(out, 'white', path, [[0, -1.2], [0, H]], WHITE);
    cap(out, 'penbe', path, H, CAP);
  } else {
    sweep(out, 'white', path, detail < 2 ? [[0, -1.2], [0, H - 0.6], [0, H, CAP, 'penbe']] : [[0, -1.2], [0, H - 0.7], [0.45, H - 0.7, CAP, 'penbe'], [0.45, H - 0.1, CAP, 'penbe'], [0, H, CAP, 'penbe']], WHITE);
    cap(out, 'penbe', path, H, rgb('b07a68'), { holes: wells });
    for (const w of wells) {
      const [[x0, z0], , [x1, z1]] = w;
      for (const [F, l] of [[facade([x0, (z0 + z1) / 2], [0, -1]), z1 - z0], [facade([x1, (z0 + z1) / 2], [0, 1]), z1 - z0], [facade([(x0 + x1) / 2, z0], [1, 0]), x1 - x0], [facade([(x0 + x1) / 2, z1], [-1, 0]), x1 - x0]]) flat(out, 'penbe', F, -l / 2, l / 2, 0.3, H, 0, PENBE);
      face(out, 'stone', [[x0, 0.3, z0], [x1, 0.3, z0], [x1, 0.3, z1], [x0, 0.3, z1]], UP, PAVE);
    }
    if (detail > 1)
      for (let i = 0; i < path.length; i++) {
        const F = wallFace(path[i], path[(i + 1) % path.length]),
          n = Math.max(1, Math.round(F.length / 3));
        for (const k of range(n)) flat(out, 'dark', F, (F.length * k) / n + 0.3, (F.length * (k + 1)) / n - 0.3, 0.7, H - 0.95, 0.06, CLOTH);
      }
    // The treaty pillar of 823: a tapering shaft under a hat of stone.
    lathe(out, 'stone', [-11.5, 86.4], [[0.3, 0.55, 0.42], [3.7, 0.47, 0.36]], 4, PAVE);
    block(out, 'stone', -12.1, 85.9, -10.9, 86.9, 3.7, 4.1, rgb('8d877c'), { bottom: true });
  }
  for (const [x, z] of [[-16, 104.5], [15.6, 104.9]]) {
    if (detail < 1) {
      lathe(out, 'dark', [x, z], [[0, 0.5, 0.5], [22, 0.3, 0.3]], 3, CLOTH);
      continue;
    }
    lathe(out, 'dark', [x, z], [[0, 2.1, 2.1], [1.5, 1.9, 1.9], [2.3, 0.6, 0.6]], pick(detail, 4, 6, 8, 12), BLUE);
    const tints = [CLOTH, RED, BLUE, OCHRE, CLOTH, CREAM, CLOTH, RED];
    const n = pick(detail, 1, 1, 8, 16);
    for (const i of range(n)) {
      const [a, b] = [2 + (17.5 * i) / n, 2 + (17.5 * (i + 1)) / n],
        r = 0.42 - 0.012 * i * (8 / n);
      lathe(out, 'dark', [x, z], [[a, r, r], [b, r * 0.92, r * 0.92]], pick(detail, 3, 4, 6, 8), tints[(i * 3) % 8], { capTop: false });
    }
    lathe(out, 'dark', [x, z], [[19.5, 0.62, 0.62], [21, 0.5, 0.5], [22, 0, 0]], pick(detail, 3, 4, 6, 8), CLOTH);
    if (detail > 1)
      // Bright cloths tied round the foot.
      for (const i of range(pick(detail, 0, 0, 4, 8))) {
        const F = tangent([x, z], 2.02, (i * 360) / pick(detail, 1, 1, 4, 8) + 20);
        face(out, 'dark', [F.P(-0.6, 0.3, 0.06), F.P(0.6, 0.3, 0.06), F.P(0.45, 1.4, 0), F.P(-0.45, 1.4, 0)], out3(F), [OCHRE, RED, CREAM, rgb('4d7a55')][i % 4]);
      }
  }
  for (const [x, z] of [[-14, 119], [9.2, 119]]) {
    block(out, 'stone', x - 2.4, z - 2.4, x + 2.4, z + 2.4, -1.2, 0.5, PAVE);
    if (detail > 0) block(out, 'stone', x - 1.9, z - 1.9, x + 1.9, z + 1.9, 0.5, 1, PAVE);
    lathe(out, 'stone', [x, z], (detail < 2 ? [[0.5, 1.6], [2.6, 1.6], [5.2, 0.5]] : [[1, 1.45], [1.8, 1.72], [2.8, 1.62], [3.7, 1.08], [4.5, 0.62], [5.2, 0.52], [5.5, 0.62]]).map(([y, r]) => [y, r, r]), pick(detail, 4, 6, 8, 16), rgb('b0aaa0'));
    if (detail > 1)
      for (const k of [1, -1]) {
        const F = facade([x, z + 1.62 * k], [k, 0]);
        pane(out, 'dark', F, arch(0, 0.5, 1.15, 1.7, 0.5, 3), 0.13, BLACK);
      }
  }
}

function build(out, detail) {
  terrace(out, detail);
  temple(out, detail);
  hall(out, detail);
  apartment(out, detail);
  wings(out, detail);
  portal2(out, detail);
  south(out, detail);
  forecourt(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['white', 'penbe', 'gold', 'dark', 'stone'] });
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
