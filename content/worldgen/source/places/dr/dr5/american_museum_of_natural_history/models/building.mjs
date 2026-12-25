/**
 * The American Museum of Natural History on Theodore Roosevelt Park in Manhattan: the pink granite south front on 77th Street
 * (Cady, Berg & See, 1890s) with its two pairs of round towers, the loggia over the carriage arch and red tiled roofs; the
 * triumphal arch of the Theodore Roosevelt Memorial on Central Park West (John Russell Pope, 1936); the Rose Center for Earth and
 * Space (Polshek, 2000), a sphere in a cube of slender steel trusses above 81st Street; the Gilder Center (Studio Gang, 2023) with
 * its rippling granite shelves on Columbus Avenue; and the ranges and courts between them.
 *
 * Frame (footprint.json): +Z faces 77th Street, +X runs toward Central Park West, the street grid's 29 degrees. Y = 0 is 26.4 m
 * above the sea. Roofs are read off the city's 3-D building model of 2014 and the airborne laser survey, fronts off photographs
 * scaled to them. The south front is drawn as one half and its mirror image. One recipe draws four levels: 0 skyline, 1 district,
 * 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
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
/** A stone vase or ball finial. */
const vase = (out, [x, z], y, h, detail, color, slot = 'trim') =>
  detail < 3
    ? lathe(out, slot, [x, z], [[y, h * 0.12, h * 0.12], [y + h * 0.5, h * 0.2, h * 0.2], [y + h, 0, 0]], 4, color)
    : lathe(out, slot, [x, z], [[y, h * 0.17, h * 0.17], [y + h * 0.18, h * 0.08, h * 0.08], [y + h * 0.5, h * 0.2, h * 0.2], [y + h * 0.66, h * 0.09, h * 0.09], [y + h * 0.82, h * 0.13, h * 0.13], [y + h, 0, 0]], 6, color);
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
/** Brackets under a cornice, along one wall. */
function brackets(out, F, y, h, d0, d1, step, width, color, slot = 'trim') {
  const n = Math.max(1, Math.round(F.length / step));
  for (const k of range(n)) {
    const u = ((k + 0.5) * F.length) / n;
    stud(out, slot, F, u - width / 2, u + width / 2, y - h, y, d0, d1, color, { bottom: true, top: false });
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
/** A solid of revolution from [y, radius] pairs. */
const turned = (out, slot, at, layers, n, color, o = {}) =>
  lathe(out, slot, at, layers.map(([y, r]) => [y, r, r]), n, color, { capTop: false, ...o });
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.9 },
  pale: { slot: 'trim', graph: 'stone_limestone', roughness: 0.85 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.8 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};

const PINK = rgb('b18f82'),
  PINK2 = rgb('a27e71'),
  PINK3 = rgb('c0a094'),
  SHADE = rgb('876a60'),
  LAND = rgb('c3aea1');
const BRICK = rgb('8c6555'),
  BRICK2 = rgb('795447');
const MEM = rgb('dcd3c8'),
  MEM2 = rgb('c6bcb0'),
  MEM3 = rgb('a99f94');
const GILD = rgb('d6d1c6'),
  GILD2 = rgb('c6c0b3');
const TILE = rgb('8f5450'),
  TILE2 = rgb('7e4a46'),
  COPPER = rgb('7d9d91'),
  FLAT = rgb('8d8a84'),
  FLAT2 = rgb('77766f'),
  DECK = rgb('b3afa6'),
  LAWN = rgb('7d9160');
const GLASS = rgb('515d66'),
  DARK = rgb('2f3436'),
  FRAME = rgb('dcd6cb'),
  BRONZE = rgb('4d4a43'),
  BLUE = rgb('7f9cab'),
  GREEN = rgb('7fa39c');
const STEEL = rgb('e4e6e4'),
  BALL = rgb('d6d6cf'),
  BALL2 = rgb('c8c8c1'),
  PURPLE = rgb('857b7e');

const FOOT = -1.8;
const CX = -40.2; // axis of the south front
const X = [1, 0],
  W = [-1, 0],
  E = [0, -1], // a facade along this looks east
  O = [0, 1]; // and this one west

/** A roof whose ridge runs from a to b over a rectangle; ends slope unless the ridge reaches them. */
function hip(out, [x0, z0, x1, z1], y, [ax, az, bx, bz], Y, color, { over = 0.5, ends = [true, true] } = {}) {
  const [p, q, r, s] = [[x0 - over, y, z0 - over], [x0 - over, y, z1 + over], [x1 + over, y, z1 + over], [x1 + over, y, z0 - over]];
  const [A, B] = [[ax, Y, az], [bx, Y, bz]];
  const put = (pts, dir) => face(out, 'roof', pts, dir, color);
  if (az === bz) {
    put([q, r, B, A], UP);
    put([p, s, B, A], UP);
    if (ends[0]) put([p, q, A], UP);
    if (ends[1]) put([r, s, B], UP);
  } else {
    put([p, q, B, A], UP);
    put([s, r, B, A], UP);
    if (ends[0]) put([p, s, A], UP);
    if (ends[1]) put([q, r, B], UP);
  }
}

/** A rectangular or arched window: glass, stone frame, mullions up close. */
function light(out, F, u, low, half, top, detail, { round = false, lights = 1, d = 0, color = PINK3, glass = GLASS, slot = 'stone', frame = true, bar = FRAME } = {}) {
  const spring = round ? top - half : top;
  const shape = (e) => (round ? arch(u, half + e, low, spring, half + e, detail > 2 ? 4 : 2) : [[u - half - e, low], [u - half - e, top + e], [u + half + e, top + e], [u + half + e, low]]);
  if (detail < 2) return flat(out, 'glass', F, u - half, u + half, low, round ? spring + half * 0.7 : top, d + 0.12, glass);
  const o = shape(0);
  pane(out, 'glass', F, o, d + 0.05, glass);
  if (detail < 3) return;
  if (frame) {
    const e = shape(0.3);
    reveal(out, slot, F, e, o, d + 0.18, d + 0.18, color);
    reveal(out, slot, F, e, e, d, d + 0.18, color);
    stud(out, slot, F, u - half - 0.35, u + half + 0.35, low - 0.3, low, d, d + 0.3, color, { bottom: true });
  }
  for (const i of range(lights - 1)) {
    const v = u - half + (2 * half * (i + 1)) / lights;
    flat(out, 'glass', F, v - 0.11, v + 0.11, low, spring, d + 0.12, color);
  }
  if (!round && top - low > 1.6) flat(out, 'glass', F, u - half, u + half, (low + top) / 2 - 0.06, (low + top) / 2 + 0.06, d + 0.1, bar);
}

/** Rows of windows over a wall: `at` positions and levels [low, top, half width, options]. */
function grid(out, F, at, levels, detail, o = {}) {
  if (detail === 0) return;
  if (detail === 1) {
    for (const [low, top, half] of levels) for (const u of at) flat(out, 'glass', F, u - half, u + half, low, top, 0.12, o.glass ?? GLASS);
    return;
  }
  for (const [low, top, half, more] of levels) for (const u of at) light(out, F, u, low, half, top, detail, { ...o, ...more });
}
const even = (a, b, n) => range(n).map((i) => a + ((b - a) * (i + 0.5)) / n);

/** A molding along a run. */
const band = (out, slot, path, y, Y, d, color, closed = false) => sweep(out, slot, path, [[0, y - d * 0.3], [d, y + (Y - y) * 0.3], [d, Y], [0, Y + 0.05]], color, { closed });

/** The eaves: corbel table and copper gutter. */
function eaves(out, path, y, detail, { slot = 'stone', color = PINK3, gutter = COPPER } = {}) {
  if (detail === 0) return;
  if (detail === 1) return sweep(out, slot, path, [[0, y - 1], [0.6, y - 0.3], [0.6, y + 0.1], [0, y + 0.15]], color, { closed: false });
  sweep(out, slot, path, [[0, y - 1.3], [0.2, y - 1.25], [0.2, y - 0.7, SHADE], [0.55, y - 0.6], [0.55, y - 0.15]], color, { closed: false });
  sweep(out, 'roof', path, [[0.55, y - 0.15], [0.75, y - 0.1], [0.75, y + 0.15], [0, y + 0.2]], gutter, { closed: false });
  if (detail > 2) for (const i of range(path.length - 1)) brackets(out, wallFace(path[i], path[i + 1]), y - 0.62, 0.55, 0.18, 0.5, 1.15, 0.5, color, slot);
}

/** A slim round turret engaged in a wall, with a ball cap. */
function turret(out, at, r, y0, y1, detail, k = 1) {
  if (detail < 1) return;
  const n = pick(detail, 4, 5, 8, 14);
  if (detail === 1) return turned(out, 'stone', at, [[y0, r], [y1, r], [y1 + 2.6 * k, 0.05]], n, PINK3);
  turned(out, 'stone', at, [[y0 - r, 0.1], [y0, r], [y1, r], [y1 + 0.2, r * 1.32], [y1 + 0.9, r * 1.32], [y1 + 1, r * 1.05], [y1 + 1.7, r * 1.25], [y1 + 2.6, r * 0.95], [y1 + 3.1, r * 0.4], [y1 + 3.3, r * 0.2], [y1 + 3.3 + k, 0.03]], n, PINK3);
}

/** Windows round a drum at the given turns (degrees from +Z toward +X). */
const round = (out, at, r, turns, low, top, half, detail, o = {}) => {
  for (const t of turns) light(out, tangent(at, r, t), 0, low, half, top, detail, { d: detail > 1 ? 0.06 : 0.25, ...o });
};

const WING = [
  [0.9, 3.5, 0.85, { lights: 2 }],
  [5.4, 8.6, 0.95, { round: true }],
  [11.9, 15.3, 0.95, { lights: 2 }],
  [16.8, 19.3, 0.95, { lights: 2 }],
  [20.6, 22.2, 0.9, { lights: 2 }],
];

/** Half of the front on 77th Street, seen in its own frame: x from the axis, z as the plan's. */
function southHalf(out, detail) {
  const S = 87.6;
  // Pavilion wall.
  const F = facade([0, S], X);
  quad4(out, 'stone', F.P(0, FOOT), F.P(26.4, FOOT), F.P(26.4, 26.6), F.P(0, 26.6), PINK);
  if (detail === 0) {
    flat(out, 'glass', F, 1, 15, 13, 24.6, 0.15, SHADE);
  } else {
    const at = [1.7, 4.4, 9.8, 13.2];
    grid(out, F, [...at], [[17.4, 20, 0.85, { lights: 2 }], [22.4, 24.6, 0.85, { lights: 2 }]], detail);
    if (detail > 1) {
      for (const u of at) flat(out, 'stone', F, u - 0.95, u + 0.95, 14.3, 17, 0.06, LAND);
      grid(out, F, at, [[12.3, 13.7, 0.85, { lights: 2 }]], detail);
      band(out, 'stone', [[0, S], [16.5, S]], 21, 21.5, 0.25, PINK3);
    }
    eaves(out, [[0, S], [16.5, S]], 26.6, detail);
    turret(out, [7, S + 0.2], 1.15, 11.4, 28.6, detail);
  }
  // Loggia: seven round arches, balustrade, terrace.
  const L = facade([0, 94.2], X),
    hall = 5;
  if (detail > 1) block(out, 'stone', 0, S, 17.2, 91.5, hall - 0.05, 10.9, SHADE, { topSlot: 'pale', topColor: LAND, bottom: false });
  if (detail < 2) {
    quad4(out, 'stone', L.P(0, FOOT), L.P(17.2, FOOT), L.P(17.2, 11.9), L.P(0, 11.9), PINK);
    quad4(out, 'pale', [0, 11.9, 94.2], [17.2, 11.9, 94.2], [17.2, 11, S], [0, 11, S], LAND);
    if (detail) for (const u of [0, 4.55, 9.1, 13.65]) flat(out, 'glass', L, Math.max(0, u - 1.6), u + 1.6, 5.6, 9, 0.12, DARK);
  } else {
    const n = detail > 2 ? 6 : 3;
    quad4(out, 'stone', L.P(0, FOOT), L.P(17.2, FOOT), L.P(17.2, hall), L.P(0, hall), PINK);
    quad4(out, 'pale', [0, hall, 94.2], [17.2, hall, 94.2], [17.2, hall, 91.4], [0, hall, 91.4], LAND);
    quad4(out, 'pale', [0, 10.9, 94.2], [17.2, 10.9, 94.2], [17.2, 10.9, S], [0, 10.9, S], LAND);
    for (const [k, u] of [0, 4.55, 9.1, 13.65].entries()) {
      const o = arch(u, 1.65, hall, 7.7, 1.65, n),
        half = k ? null : u;
      const cut = half === null ? o : o.filter(([a]) => a >= -0.001);
      if (k) pierced(out, 'stone', L, u - 2.275, u + 2.275, hall, 10.9, o, 0, PINK);
      else pierced(out, 'stone', L, 0, 2.275, hall, 10.9, [[0, hall], ...cut], 0, PINK);
      reveal(out, 'stone', L, cut, cut, 0, -1.2, SHADE);
      if (detail > 2) {
        const e = arch(u, 2.1, hall, 7.7, 2.1, n).filter(([a]) => half === null || a >= -0.001);
        reveal(out, 'stone', L, e, cut, 0.16, 0.16, PINK3);
        reveal(out, 'stone', L, e, e, 0, 0.16, PINK3);
      }
      flat(out, 'glass', facade([0, 91.5], X), Math.max(0, u - 1.7), u + 1.7, hall + 0.6, 9.2, 0.08, DARK);
    }
    quad4(out, 'stone', L.P(15.925, hall), L.P(17.2, hall), L.P(17.2, 10.9), L.P(15.925, 10.9), PINK);
    band(out, 'stone', [[0, 94.2], [17.2, 94.2]], 10.3, 10.9, 0.3, PINK3);
    balustrade(out, [[0, 94.3], [16.6, 94.3]], 10.9, 1.1, detail, { color: PINK3, dark: SHADE, slot: 'stone', step: 0.5 });
  }
  // The landing over the carriage arch and the steps beside it.
  const D = facade([0, 106.8], X);
  if (detail < 2) {
    block(out, 'pale', 0, 94, 7.6, 106.8, FOOT, 5.8, LAND);
    if (detail) flat(out, 'glass', D, 0, 4.6, FOOT, 2.6, 0.14, DARK);
    if (detail) block(out, 'pale', 7.6, 94, 15.6, 101, FOOT, 4.2, LAND);
    if (detail) block(out, 'pale', 7.6, 101, 15.6, 106.5, FOOT, 2, LAND);
  } else {
    const head = bowed(5.5, 3.1, detail > 2 ? 16 : 8).filter(([a]) => a >= -0.001),
      o = [[0, FOOT], ...head.map(([a, y]) => [a, 0.4 + y]), [5.5, FOOT]];
    pierced(out, 'pale', D, 0, 7.6, FOOT, 5, o, 0, LAND);
    reveal(out, 'pale', D, o.slice(1), o.slice(1), 0, -5.5, MEM3);
    flat(out, 'glass', facade([0, 101.3], X), 0, 5.6, FOOT, 3.6, 0, DARK);
    if (detail > 2) {
      const e = [...bowed(6.4, 3.75, 16).filter(([a]) => a >= -0.001).map(([a, y]) => [a, 0.4 + y])];
      reveal(out, 'pale', D, e, head.map(([a, y]) => [a, 0.4 + y]), 0.12, 0.12, PINK3);
    }
    quad4(out, 'pale', [0, 5, 106.8], [7.6, 5, 106.8], [7.6, 5, 94], [0, 5, 94], LAND);
    sweep(out, 'pale', [[0, 106.9], [7.8, 106.9], [7.8, 99]], [[0, 4.7], [0.12, 4.75], [0.12, 6.1], [-0.45, 6.1], [-0.45, 5]], LAND, { closed: false });
    quad4(out, 'pale', [7.6, FOOT, 106.8], [7.6, FOOT, 97], [7.6, 5, 97], [7.6, 5, 106.8], LAND);
    quad4(out, 'pale', [7.6, 5, 99], [15.4, 5, 99], [15.4, 5, 94], [7.6, 5, 94], LAND);
    stairs(out, 'pale', facade([0, 99], X), 7.7, 14.6, -0.6, 5, 0, 8.6, detail > 2 ? 18 : 7, LAND);
    // Cheek walls, falling with the steps.
    const cheek = [[14.6, 97, 6.1], [14.7, 100, 5.6], [15.2, 103, 3.8], [16.2, 106, 2], [17.8, 108.6, 1.1]];
    for (const i of range(cheek.length - 1)) {
      const [a, b] = [cheek[i], cheek[i + 1]],
        t = 0.7;
      quad4(out, 'pale', [a[0] + t, a[2], a[1]], [b[0] + t, b[2], b[1]], [b[0], b[2], b[1]], [a[0], a[2], a[1]], LAND);
      quad4(out, 'pale', [a[0], FOOT, a[1]], [b[0], FOOT, b[1]], [b[0], b[2], b[1]], [a[0], a[2], a[1]], LAND);
      quad4(out, 'pale', [b[0] + t, FOOT, b[1]], [a[0] + t, FOOT, a[1]], [a[0] + t, a[2], a[1]], [b[0] + t, b[2], b[1]], LAND);
    }
    const g = cheek.at(-1);
    turned(out, 'pale', [g[0] + 0.35, g[1] + 0.2], [[FOOT, 0.55], [1.5, 0.55], [1.7, 0.1]], detail > 2 ? 10 : 6, LAND);
  }
  // Round tower beside the loggia, with its chimney.
  const T = [21.5, 93.2],
    n = pick(detail, 6, 12, 16, 32);
  if (detail < 2) turned(out, 'stone', T, [[FOOT, 5.7], [26.8, 5.9]], n, PINK);
  else if (detail < 3) turned(out, 'stone', T, [[FOOT, 5.9], [10.4, 5.7], [10.5, 5.95], [11, 5.95], [11.1, 5.65], [22, 5.65], [22.2, 5.85], [25.6, 5.65], [25.9, 6.15], [27.1, 6.4]], n, PINK);
  else {
    turned(out, 'stone', T, [[FOOT, 6.1], [1.2, 6.1], [1.6, 5.7], [10.4, 5.7], [10.5, 5.95], [11, 5.95], [11.1, 5.65], [16.6, 5.65], [16.7, 5.95], [17.1, 5.95], [17.2, 5.65], [22, 5.65], [22.2, 5.85], [22.7, 5.85], [22.8, 5.65], [25.6, 5.65], [25.9, 6.15], [26.9, 6.15]], n, PINK);
    turned(out, 'roof', T, [[26.8, 6.15], [26.9, 6.45], [27.2, 6.45], [27.2, 6.1]], n, COPPER);
  }
  turned(out, 'roof', T, detail > 2 ? [[27.1, 6.3], [30.4, 3.6], [33.8, 0.9], [34.6, 0.55], [34.7, 0.5]] : [[26.8, 6.4], [35, 0.1]], n, TILE);
  if (detail > 2) turned(out, 'roof', T, [[34.6, 0.5], [35, 0.6], [35.4, 0.3], [36.4, 0.04]], 8, COPPER);
  if (detail) block(out, 'stone', 24.9, 90.4, 27.1, 95, detail ? 22 : 26, 36.2, PINK2, { bottom: true });
  if (detail > 1) block(out, 'stone', 24.7, 90.2, 27.3, 95.2, 35.4, 37, PINK3, { bottom: true });
  if (detail) {
    const turns = detail > 1 ? [-75, -38, 0, 38, 75, 112] : [-60, 0, 60];
    round(out, T, 5.7, turns, 4.8, 8.6, 0.85, detail);
    round(out, T, 5.65, turns, 12.4, 15.8, 0.85, detail);
    round(out, T, 5.65, turns, 18.4, 21.2, 0.85, detail);
    if (detail > 1) round(out, T, 5.65, range(12).map((i) => -88 + i * 19), 23.3, 25.2, 0.55, detail, { frame: false });
  }
  // The long wing.
  const [a, b] = [26.4, 75.6],
    G = facade([0, S], X);
  quad4(out, 'stone', G.P(a, FOOT), G.P(b, FOOT), G.P(b, 23.7), G.P(a, 23.7), PINK);
  if (detail === 0) flat(out, 'glass', G, 29, 74, 5, 22.2, 0.15, SHADE);
  else {
    const bays = [[28.2, 38.9, 4], [40.9, 59.6, 7], [61.6, 72.1, 4]];
    for (const [p, q, m] of bays) grid(out, G, even(p, q, m), detail > 1 ? WING : WING.slice(1, 4), detail);
    eaves(out, [[a, S], [b, S]], 23.7, detail);
    if (detail > 1) {
      band(out, 'stone', [[a, S], [b, S]], 4.2, 4.7, 0.25, PINK3);
      band(out, 'stone', [[a, S], [b, S]], 10.3, 10.9, 0.3, PINK3);
      band(out, 'stone', [[a, S], [b, S]], 19.6, 20, 0.2, PINK3);
      stud(out, 'stone', G, a, b, FOOT, 0.5, 0, 0.35, PINK2);
    }
    for (const u of [39.9, 60.6, 73.1]) turret(out, [u, S + 0.1], 0.95, detail > 1 ? 5 : 0, 25, detail, 0.4);
    // Dormer ranges behind the gutter.
    for (const [p, q, m] of bays) {
      const H = facade([0, S - 0.5], X);
      block(out, 'roof', p, 82.6, q, S - 0.5, 23.7, 27.7, COPPER, { topColor: FLAT });
      const at = even(p, q, Math.round(m * 1.5));
      if (detail > 1) for (const u of at) light(out, H, u, 24.7, 0.62, 27, detail, { frame: false, d: 0.02 });
      if (detail > 1) stud(out, 'roof', H, p - 0.2, q + 0.2, 27.3, 27.8, 0, 0.35, COPPER, { bottom: true });
    }
  }
  // Corner pavilion.
  const [c, e, z0, z1] = [75.6, 99.9, 64.5, 92.3];
  wallRun(out, 'stone', [[c, S - 0.5], [c, z1], [e, z1], [e, z0], [c + 1, z0]], FOOT, 27.5, PINK);
  const top = [83.2, 73.4, 91.2, 81.4];
  for (const [p, q, r, s, d] of [
    [[c - 0.4, z1 + 0.4], [e + 0.4, z1 + 0.4], [top[2], top[3]], [top[0], top[3]]],
    [[e + 0.4, z1 + 0.4], [e + 0.4, z0], [top[2], top[1]], [top[2], top[3]]],
    [[e + 0.4, z0], [c - 0.4, z0], [top[0], top[1]], [top[2], top[1]]],
    [[c - 0.4, z0], [c - 0.4, z1 + 0.4], [top[0], top[3]], [top[0], top[1]]],
  ]) quad4(out, 'roof', [p[0], 27.5, p[1]], [q[0], 27.5, q[1]], [r[0], 38.2, r[1]], [s[0], 38.2, s[1]], TILE);
  quad4(out, 'roof', [top[0], 38.2, top[3]], [top[2], 38.2, top[3]], [top[2], 38.2, top[1]], [top[0], 38.2, top[1]], FLAT);
  if (detail > 1) sweep(out, 'roof', rect(...top), [[0.1, 37.9], [0.35, 38], [0.35, 38.5], [-0.2, 38.5], [-0.2, 38.2]], COPPER);
  const K = facade([0, z1], X),
    M = facade([e, 0], E);
  if (detail === 0) flat(out, 'glass', K, 78, 93, 5, 22, 0.15, SHADE);
  else {
    const at = [77.9, 82, 86, 90.6];
    grid(out, K, at, detail > 1 ? [[0.9, 3.5, 0.85, { lights: 2 }], [5.4, 9, 0.95], [11.9, 15.3, 0.95, { lights: 2 }], [16.8, 19.6, 0.95, { lights: 2 }], [22.2, 25.4, 0.8, { round: true }]] : WING.slice(1, 4), detail);
    grid(out, M, [-84, -79, -74, -69].map((z) => z), detail > 1 ? WING : WING.slice(1, 4), detail);
    eaves(out, [[c, z1], [e, z1], [e, z0]], 27.5, detail);
    if (detail > 1) for (const [y, Y] of [[4.2, 4.7], [10.3, 10.9], [20.4, 20.9]]) band(out, 'stone', [[c, z1], [e, z1], [e, z0]], y, Y, 0.25, PINK3);
  }
  // Shaped gables over both fronts, each with an arched window and a gabled roof behind.
  for (const [H, u, deep] of detail ? [[K, 84.2, 9], [M, -74.8, 9]] : []) {
    const P = H.P,
      [y0, y1, h] = [27.3, 36.4, 5.9];
    const line = detail > 1 ? [[u - h, y0], [u - h, 29.2], [u - h + 0.9, 29.2], [u - 1.2, y1 - 1.2], [u - 1.2, y1], [u + 1.2, y1], [u + 1.2, y1 - 1.2], [u + h - 0.9, 29.2], [u + h, 29.2], [u + h, y0]] : [[u - h, y0], [u, y1], [u + h, y0]];
    pane(out, 'stone', H, line, 0.3, PINK);
    for (const s of [-1, 1]) face(out, 'roof', [P(u + s * h, 28, 0.2), P(u, y1 - 0.9, 0.2), P(u, y1 - 0.9, -deep), P(u + s * h, 28, -deep)], UP, TILE);
    if (detail < 2) continue;
    reveal(out, 'stone', H, line, line, 0.3, -0.5, PINK3);
    pane(out, 'stone', H, line.map(([p, q]) => [2 * u - p, q]).map(([p, q]) => [p, q]), 0.3, PINK);
    light(out, H, u, 29.6, 1.1, 33.2, detail, { round: true, lights: 2, d: 0.3 });
    vase(out, [P(u, 0, 0)[0], P(u, 0, 0)[2]], y1, 2.4, detail, PINK3, 'stone');
  }
  // The great corner tower: corbelled gallery, colonnaded top storey, stepped cone, copper ball.
  const Q = [101.6, 93.5],
    m = pick(detail, 7, 13, 16, 36);
  if (detail < 2) turned(out, 'stone', Q, detail ? [[FOOT, 6.8], [21, 6.8], [21.6, 7.5], [33.4, 7], [34, 7.7], [34.2, 6.6], [37.4, 6.4]] : [[FOOT, 7], [36.8, 7]], m, PINK);
  else if (detail < 3) turned(out, 'stone', Q, [[FOOT, 7.1], [10.3, 6.8], [10.4, 7.1], [10.9, 7.1], [11, 6.75], [20.2, 6.75], [21.6, 7.75], [22.6, 7.75], [22.7, 6.6], [27.6, 6.6], [28.3, 6.9], [28.4, 6.3], [32.4, 6.3], [33.4, 7.7], [34.2, 7.7], [34.3, 6.6], [36.2, 6.6]], m, PINK);
  else turned(out, 'stone', Q, [[FOOT, 7.4], [1.2, 7.4], [1.7, 6.8], [10.3, 6.8], [10.4, 7.1], [10.9, 7.1], [11, 6.75], [20.2, 6.75], [20.8, 7.1], [21.6, 7.75], [22.7, 7.75], [22.7, 7.35], [21.9, 7.35], [21.9, 6.6], [27.6, 6.6], [27.8, 6.9], [28.3, 6.9], [28.4, 6.3], [32.4, 6.3], [32.6, 6.8], [33.1, 7], [33.4, 7.7], [34.2, 7.7], [34.3, 6.6], [35.6, 6.5], [35.7, 6.7], [36.2, 6.7]], m, PINK);
  const steps = detail > 2 ? range(7).flatMap((i) => [[36.2 + i * 1.2, 6.1 - i * 0.78], [36.2 + (i + 1) * 1.2 - 0.1, 5.75 - i * 0.78]]) : detail ? [[36.2, 6.2], [44.8, 1]] : [[36.8, 6.8], [46.6, 0.3]];
  turned(out, 'stone', Q, steps, m, PINK3);
  if (detail) turned(out, 'roof', Q, detail > 1 ? [[44.4, 0.9], [44.8, 0.7], [45.2, 1.05], [45.9, 1.1], [46.6, 0.7], [46.9, 0.1]] : [[44.6, 1], [45.8, 1.1], [46.9, 0.1]], pick(detail, 4, 6, 8, 14), COPPER);
  if (detail) {
    const turns = detail > 1 ? [-50, -15, 20, 55, 90, 125, 160] : [-20, 45, 110];
    round(out, Q, 6.8, turns, 5, 9, 0.95, detail, { lights: 2 });
    round(out, Q, 6.75, turns, 12, 15.6, 0.95, detail, { lights: 2 });
    round(out, Q, 6.6, turns, 23, 26.6, 0.95, detail, { lights: 2, d: detail > 1 ? 0.06 : 0.9 });
    if (detail > 1) {
      round(out, Q, 6.75, turns, 17, 19.3, 0.85, detail, { lights: 2 });
      const k = 18;
      for (const i of range(k)) {
        const H = tangent(Q, 6.3, -90 + (i * 360) / k);
        flat(out, 'glass', H, -0.72, 0.72, 29, 31.6, 0.09, DARK);
        if (detail > 2) {
          const C = tangent(Q, 6.5, -90 + ((i + 0.5) * 360) / k);
          turned(out, 'stone', [C.P(0, 0)[0], C.P(0, 0)[2]], [[28.4, 0.24], [32.4, 0.24]], 6, PINK3);
        }
      }
      // Carved eagles on the cornice, as plain perched shapes.
      for (const i of range(8)) {
        const H = tangent(Q, 7.1, i * 45 + 22);
        turned(out, 'stone', [H.P(0, 0)[0], H.P(0, 0)[2]], [[34.2, 0.42], [35.2, 0.55], [35.9, 0.3], [36.3, 0.05]], detail > 2 ? 7 : 4, PINK3);
      }
    }
  }
}

/** The ranges behind the fronts: walls, roofs and windows. */
function ranges(out, detail) {
  const S = 87.6;
  // Roofs of the south front.
  hip(out, [CX - 26.4, 68, CX + 26.4, S], 26.6, [CX - 16, 77.8, CX + 16, 77.8], 39.6, TILE, { over: 0.55 });
  if (detail > 1) for (const s of [-1, 1]) turned(out, 'roof', [CX + 16 * s, 77.8], [[39.4, 0.35], [40, 0.3], [40.6, 0.3], [41.4, 0.03]], 6, COPPER);
  if (detail > 1) block(out, 'roof', CX - 16, 77.6, CX + 16, 78, 39.4, 39.9, COPPER);
  for (const [x0, x1] of [[CX - 76, CX - 26.4], [CX + 26.4, CX + 76]]) {
    hip(out, [x0, 68, x1, S], 23.7, [x0, 77.8, x1, 77.8], 32.2, TILE, { over: 0.3, ends: [false, false] });
    const s = x0 < CX ? 0 : 1;
    face(out, 'stone', [[s ? x1 : x0, 23.6, 68], [s ? x1 : x0, 23.6, S], [s ? x1 : x0, 32.1, 77.8]], [s ? 1 : -1, 0, 0], PINK);
  }
  const back = facade([CX, 68], W);
  flat(out, 'stone', back, -76, 76, FOOT, 26.5, 0, BRICK);
  grid(out, back, even(-74, -14, 11).concat(even(14, 74, 11)), detail > 1 ? [[12, 15, 0.8], [17, 20, 0.8]] : [], detail, { frame: false });
  /** A brick or granite range with a pitched roof. */
  const range2 = (box, y, r, Y, wall, o = {}) => {
    extrude(out, o.slot ?? 'stone', rect(...box), FOOT, y, wall, { top: false });
    hip(out, box, y, r, Y, o.color ?? TILE2, { over: detail > 1 ? 0.4 : 0.2, ends: o.ends });
  };
  range2([-52, 8, -28, 68], 27.4, [-40, 16, -40, 68], 30.8, BRICK, { ends: [true, false] });
  range2([-137.2, 16.4, -115, 66], 24.6, [-125.8, 24, -125.8, 66], 32, PINK, { ends: [true, false] });
  range2([35, 17, 55.5, 66], 27.5, [45.4, 24, 45.4, 66], 33.5, PINK, { ends: [true, false] });
  range2([33.6, -30, 56.8, 10.6], 33.5, [45.6, -23, 45.6, 4], 38.6, BRICK);
  range2([35.6, -86, 55.4, -30], 28.9, [45.6, -79, 45.6, -30], 34, BRICK, { ends: [true, false] });
  // Wing walls to the avenues.
  const west = facade([-137.2, 41], O),
    east = facade([55.5, 41.5], E),
    ne = facade([55.4, -58], E);
  if (detail === 0) {
    flat(out, 'glass', west, -22, 22, 5, 22, 0.15, SHADE);
    flat(out, 'glass', east, -22, 22, 5, 22, 0.15, SHADE);
    flat(out, 'glass', ne, -26, 18, 5, 26, 0.15, MEM3);
  } else {
    for (const [F, len] of [[west, 24], [east, 23.4]]) {
      const lv = [[0.9, 3.5, 0.85, { lights: 2 }], [5.4, 9, 0.95, { lights: 2 }], [11.9, 15.3, 0.95, { lights: 2 }], [16.8, 19.6, 0.95, { lights: 2 }], [21.2, 22.8, 0.9, { lights: 2 }]];
      grid(out, F, even(-len, len, 11), detail > 1 ? lv : lv.slice(1, 4), detail);
      const p = [F.P(-len, 0), F.P(len, 0)].map((v) => [v[0], v[2]]);
      eaves(out, p, F === west ? 24.6 : 27.5, detail);
      if (detail > 1) for (const [y, Y] of [[4.2, 4.7], [10.3, 10.9], [20.2, 20.6]]) band(out, 'stone', p, y, Y, 0.25, PINK3);
      if (F === west && detail > 1) for (const u of even(-len, len, 7)) {
        const H = { ...F, P: (a, y, d = 0) => F.P(a, y, d - 1) };
        stud(out, 'roof', H, u - 1.5, u + 1.5, 24.6, 27.8, -5, 0, COPPER);
        light(out, H, u, 25.3, 1, 27.2, detail, { frame: false, lights: 2 });
      }
    }
    // The pale granite wing north of the memorial.
    flat(out, 'pale', ne, -28, 21, FOOT, 28.8, 0.05, MEM2);
    grid(out, ne, even(-27, 19, 9), [[3, 6.4, 0.95], [9.2, 13.4, 0.95], [15.2, 18.6, 0.95], [21, 23.4, 0.95]], detail, { slot: 'pale', color: MEM, d: 0.05 });
    if (detail > 1) {
      const p = [ne.P(-28, 0), ne.P(28, 0)].map((v) => [v[0], v[2]]);
      eaves(out, p, 28.9, detail, { slot: 'pale', color: MEM, gutter: MEM2 });
      band(out, 'pale', p, 7.6, 8.2, 0.3, MEM);
      const nn = facade([45.5, -86], W),
        we = facade([35.6, -62], O);
      grid(out, nn, [-7.6, -4.4, 4.4, 7.6], [[7, 9.6, 0.8], [11.4, 14, 0.8], [15.8, 18.4, 0.8], [20.2, 22.8, 0.8], [24.4, 26.8, 0.8]], detail, { color: MEM });
      grid(out, we, [-20, -16, 21, 24.6], [[11.4, 14, 0.8], [15.8, 18.4, 0.8], [20.2, 22.8, 0.8]], detail, { color: MEM });
    }
  }
  block(out, 'stone', 42.7, -92, 50.1, -85, FOOT, 35.6, BRICK2, { topSlot: 'roof', topColor: FLAT });
  // Links beside the memorial.
  for (const [z0, z1] of [[-39.4, -29], [8.1, 18.2]]) block(out, 'pale', 50, z0, 61.3, z1, FOOT, 27.2, MEM2, { topSlot: 'roof', topColor: FLAT });
  if (detail) for (const z of [-34.2, 13.2]) grid(out, facade([61.3, z], E), [-2.6, 2.6], [[3, 6.4, 0.95], [9.2, 13.4, 0.95], [15.2, 18.6, 0.95], [21, 23.4, 0.95]], detail, { slot: 'pale', color: MEM });
  // Flat roofs of the inner blocks: x0, z0, x1, z1, top, wall, roof.
  const boxes = [
    [-17.6, 5.2, 23.8, 22.4, 37.4, BRICK, FLAT], [-18, -18.5, 25.7, 5.2, 31.2, BRICK, FLAT2], [-5, -42, 25.7, -18.5, 28.5, BRICK, FLAT],
    [-13.8, 54.4, 35.4, 68, 33.6, BRICK, FLAT2], [-115, 18.7, -76, 33.8, 27.5, BRICK, FLAT],
    [-106, -76.5, -82, -41, 23.9, BRICK2, FLAT], [25.5, -30, 34, 10.6, 32, BRICK, FLAT],
    [-30, 17, -13.8, 68, 22.4, BRICK, FLAT2], [-97, -36.8, -4, -18.5, 10.3, BRICK, FLAT], [-116.4, -71, -105.9, -44.4, 6.2, BRICK2, FLAT2],
    [-23.6, -18.5, -18, -6, 40.5, BRICK, FLAT], [-9, 8, 5, 19, 43.3, BRICK2, FLAT], [-101, -77.8, -92.6, -73, 28.7, BRICK2, FLAT],
    [23.7, 17, 35.2, 54.6, 27.2, BRICK, FLAT],
  ];
  for (const [x0, z0, x1, z1, Y, wall, top] of detail ? boxes : boxes.slice(0, 6)) block(out, 'stone', x0, z0, x1, z1, 4.8, Y, wall, { topSlot: 'roof', topColor: top });
  for (const [x0, z0, x1, z1] of detail ? [[-116.4, -71, -82, -41.6], [-101.3, -77.8, -92.6, -70]] : [[-106, -76.5, -82, -41]]) block(out, 'stone', x0, z0, x1, z1, FOOT, 5, BRICK2, { top: false });
  // Courts.
  quad4(out, 'roof', [-116, 5, 68], [35.5, 5, 68], [35.5, 5, -37], [-116, 5, -37], FLAT2);
  if (detail) {
    // Roofs with a shape: the ocean hall, the theatre, the hall behind the library.
    hip(out, [-13.9, 22.4, 24, 54.4], 8.1, [-2, 38.4, 12, 38.4], 16.7, FLAT, { over: 0 });
    block(out, 'stone', -54, -20.9, -26, 8.2, 4.8, 13.5, BRICK, { top: false });
    hip(out, [-54, -20.9, -26, 8.2], 13.5, [-40, -10, -40, -2.5], 18, FLAT, { over: 0.2 });
    block(out, 'stone', -107, 33.8, -58, 50.3, 4.8, 19.8, BRICK, { top: false });
    hip(out, [-107, 33.8, -58, 50.3], 19.8, [-107, 42, -58, 42], 23.3, TILE2, { over: 0.2 });
    // Power house front on the terrace.
    const N = facade([-94, -76.5], W),
      V = facade([-106, -58], O),
      R = facade([-82, -58.5], E);
    grid(out, N, [4.2, 8.6], [[8, 12, 1], [15, 19, 1]], detail, { frame: false });
    grid(out, V, even(-15, 15, 6), [[8, 12, 1.1], [14.6, 19.6, 1.1]], detail, { frame: false });
    grid(out, R, even(-16, 16, 6), [[8, 12, 1.1], [14.6, 19.6, 1.1]], detail, { frame: false });
    for (const z of [-68, -58, -48]) block(out, 'roof', -100, z - 2.5, -88, z + 2.5, 23.8, 26.4, FLAT2);
  }
  if (detail > 1) {
    for (const [F, us, y] of [[facade([3, 22.4], X), even(-20, 20, 9), 37.4], [facade([10, 68], X), even(-23, 23, 1), 0]]) if (y) grid(out, F, us, [[25, 28, 0.8], [30.5, 33.5, 0.8]], detail, { frame: false });
    grid(out, facade([-52, 38], O), even(-28, 28, 12), [[8, 11.4, 0.9], [14, 17.4, 0.9], [20, 23.4, 0.9]], detail, { frame: false });
    grid(out, facade([-95, 18.7], W), even(-18, 18, 8), [[20.5, 25, 1.2]], detail, { frame: false });
    for (const [x, z, w, d, y, h] of [[10, -9, 8, 5, 31.2, 3], [18, 14, 5, 4, 37.4, 2.6], [8, 61, 12, 4, 33.6, 2.4], [16, -31, 9, 6, 28.5, 2.6], [-88, 26, 8, 6, 27.5, 2.4], [-60, -27, 6, 4, 10.3, 2]]) block(out, 'roof', x - w / 2, z - d / 2, x + w / 2, z + d / 2, y, y + h, DECK);
  }
}

/** The Theodore Roosevelt Memorial: a triumphal arch of pale granite with four free-standing Ionic columns. */
function memorial(out, detail) {
  const F = facade([68.9, -10.4], E),
    H = 18.4,
    floor = 3.9,
    Y0 = FOOT,
    TOP = 32.9;
  const cols = [-15.3, -7.75, 7.75, 15.3];
  const P = F.P;
  // Body.
  quad4(out, 'pale', P(-H, Y0, -12.5), P(-H, Y0, 0), P(-H, TOP, 0), P(-H, TOP, -12.5), MEM);
  quad4(out, 'pale', P(H, Y0, 0), P(H, Y0, -12.5), P(H, TOP, -12.5), P(H, TOP, 0), MEM);
  quad4(out, 'pale', P(H, 26, -12.5), P(-H, 26, -12.5), P(-H, TOP, -12.5), P(H, TOP, -12.5), MEM);
  quad4(out, 'roof', P(-H, TOP - 0.3, 0), P(H, TOP - 0.3, 0), P(H, TOP - 0.3, -12.5), P(-H, TOP - 0.3, -12.5), DECK);
  const n = pick(detail, 2, 3, 6, 12),
    A = arch(0, 5.2, floor, 14.4, 5.2, n / 2 < 1 ? 1 : n / 2);
  if (detail < 2) {
    quad4(out, 'pale', P(-H, Y0, 0), P(H, Y0, 0), P(H, TOP, 0), P(-H, TOP, 0), MEM);
    flat(out, 'glass', F, -5, 5, floor, 18.4, 0.15, DARK);
    for (const u of cols) {
      stud(out, 'pale', F, u - 1.1, u + 1.1, 2, 22.3, 0, 2.6, MEM, { top: false });
      stud(out, 'pale', F, u - 1.8, u + 1.8, 22.3, 26.2, 0, 3.2, MEM, { bottom: detail > 0 });
    }
    if (detail) stud(out, 'pale', F, -H, H, 24.9, 26.1, 0, 0.9, MEM2);
    block(out, 'pale', 68.8, -30.5, 76.5, 9.7, FOOT, 2.1, MEM2);
    return;
  }
  pierced(out, 'pale', F, -H, H, Y0, TOP, A, 0, MEM);
  reveal(out, 'pale', F, A, A, 0, -5.2, MEM3);
  quad4(out, 'pale', P(-5.2, floor, 0), P(5.2, floor, 0), P(5.2, floor, -5.2), P(-5.2, floor, -5.2), MEM2);
  pane(out, 'glass', F, A, -5.1, DARK);
  // Bronze screen and doors.
  const s = detail > 2;
  for (const u of [-3.9, -1.3, 1.3, 3.9]) flat(out, 'glass', F, u - 0.2, u + 0.2, floor, 17, -5, BRONZE);
  for (const y of [7.6, 10.6, 14.2]) flat(out, 'glass', F, -5.1, 5.1, y, y + 0.45, -4.95, BRONZE);
  // Archivolt, keystone, impost.
  const o = arch(0, 6.4, floor, 14.4, 6.4, n / 2);
  reveal(out, 'pale', F, o.slice(1, -1), A.slice(1, -1), 0.35, 0.35, MEM);
  if (s) reveal(out, 'pale', F, o.slice(1, -1), o.slice(1, -1), 0, 0.35, MEM2);
  if (s) reveal(out, 'pale', F, A.slice(1, -1), A.slice(1, -1), 0.35, 0, MEM2);
  stud(out, 'pale', F, -0.7, 0.7, 19.3, 21.9, 0, 0.9, MEM, { bottom: true });
  for (const k of [-1, 1]) {
    stud(out, 'pale', F, k * 6 - 0.85, k * 6 + 0.85, 13.6, 14.4, 0, 0.45, MEM, { bottom: true });
    if (s) for (const i of range(5)) flat(out, 'pale', { ...F, P: (u, y, d) => P(k * 5.18, y, -0.7 - (k > 0 ? u : 0.8 - u)) }, i * 0.85 + 0.05, i * 0.85 + 0.75, 14.2, 14.5, 0, MEM);
    const c = k * 11.55;
    // Side window under a segmental pediment, medallion above.
    light(out, F, c, 6.2, 1.15, 11.2, detail, { slot: 'pale', color: MEM2, glass: DARK, bar: BRONZE });
    for (const e of [-1, 1]) stud(out, 'pale', F, c + e * 1.85 - 0.28, c + e * 1.85 + 0.28, 5.4, 11.6, 0, 0.5, MEM, { top: false });
    stud(out, 'pale', F, c - 2.5, c + 2.5, 11.6, 12.4, 0, 0.75, MEM, { bottom: true });
    stud(out, 'pale', F, c - 2.5, c + 2.5, 4.7, 5.4, 0, 0.7, MEM, { bottom: s });
    const b = bowed(2.5, 1.15, s ? 10 : 4).map(([a, y]) => [c + a, 12.4 + y]);
    pane(out, 'pale', F, b, 0.72, MEM2);
    reveal(out, 'pale', F, b, b, 0.72, 0, MEM);
    hoop(out, 'pale', F, c, 17.6, 1.75, 1.75, 0.28, 0.25, s ? 20 : 8, MEM2);
    if (s) hoop(out, 'pale', F, c, 17.6, 0.9, 0.9, 0.15, 0.12, 14, MEM2);
  }
  // Plinth, entablature, attic.
  stud(out, 'pale', F, -H - 0.3, -5.6, Y0, 4.7, 0, 0.5, MEM2);
  stud(out, 'pale', F, 5.6, H + 0.3, Y0, 4.7, 0, 0.5, MEM2);
  const back = (u, d) => {
    const v = P(u, 0, d);
    return [v[0], v[2]];
  };
  const run = [back(-H, -12.4), back(-H, 0), back(H, 0), back(H, -12.4)];
  sweep(out, 'pale', run, [[0, 22.2], [0.3, 22.25], [0.3, 23.2], [0.2, 23.25], [0.2, 24.7], [0.7, 24.9, MEM2], [1.05, 25.4], [1.05, 26], [0, 26.2]], MEM, { closed: false });
  sweep(out, 'pale', run, [[0, 31.6], [0.45, 31.9], [0.45, 32.5], [0.1, 32.6], [0.1, TOP], [-0.6, TOP], [-0.6, TOP - 0.35]], MEM, { closed: false });
  if (s) brackets(out, F, 25, 0.45, 0.2, 0.75, 1.1, 0.5, MEM2, 'pale');
  for (const u of cols) {
    const d = 1.75,
      [x, , z] = P(u, 0, d);
    stud(out, 'pale', F, u - 1.95, u + 1.95, Y0, 4.4, 0, 3.6, MEM2);
    stud(out, 'pale', F, u - 2.1, u + 2.1, 4.4, 4.9, 0, 3.8, MEM, { bottom: s });
    const m = s ? 18 : 9;
    turned(out, 'pale', [x, z], [[4.9, 1.6], [5.3, 1.6], [5.5, 1.35], [5.8, 1.4], [6, 1.2], [12, 1.2], [20.9, 1.03], [21, 1.15], [21.2, 1.15]], m, MEM);
    // Ionic capital: volutes as two drums across the front, abacus over them.
    for (const k of [-1, 1]) {
      const c = ring(u + k * 1.2, 21.15, 0.55, 0.55, s ? 10 : 6);
      pane(out, 'pale', F, c, d + 1.2, MEM2);
      reveal(out, 'pale', F, c, c, d + 1.2, d - 1.2, MEM2);
    }
    stud(out, 'pale', F, u - 1.45, u + 1.45, 21.55, 22.2, d - 1.4, d + 1.4, MEM, { bottom: true });
    stud(out, 'pale', F, u - 1.5, u + 1.5, 22.2, 24.8, 0, d + 1.35, MEM, { bottom: true, top: false });
    stud(out, 'pale', F, u - 2.05, u + 2.05, 24.8, 25.5, 0, d + 1.9, MEM2, { bottom: true, top: false });
    stud(out, 'pale', F, u - 2.3, u + 2.3, 25.5, 26.1, 0, d + 2.15, MEM, { bottom: true });
    stud(out, 'pale', F, u - 1.1, u + 1.1, 26.1, 27.6, 0, d + 0.9, MEM2);
    stud(out, 'pale', F, u - 1.3, u + 1.3, 26.1, 31.6, 0, 0.5, MEM, { top: false });
  }
  // Terrace and steps on Central Park West.
  block(out, 'pale', 68.8, -30.5, 76, 9.7, FOOT, 2.1, MEM2);
  stairs(out, 'pale', facade([76, -10.4], E), -20, 20, 0.5, 2.1, 0, 3.2, s ? 7 : 3, MEM2);
  stairs(out, 'pale', F, -5.4, 5.4, 2.1, floor, 0, 4.4, s ? 9 : 4, MEM);
}

/** The Rose Center: terrace, entrance wall with its flat arch, cage of white steel, planetarium sphere. */
function rose(out, detail) {
  const [x0, z0, x1, z1] = [-7.3, -79.1, 29.5, -42.1],
    G = 5.3,
    TOP = 32.4;
  // Terrace.
  const edge = [[36, -86.2], [33, -86.2], [33, -91.7], [-12.7, -91.7], [-12.7, -89.3], [-21.8, -89.2], [-21.8, -87.4], [-36.6, -88.4], [-82, -87.9], [-82, -76]];
  wallRun(out, 'stone', edge, FOOT, G, PURPLE);
  cap(out, 'pale', [...edge, [-82, -36.6], [36, -36.6]], G, DECK);
  if (detail) {
    quad4(out, 'roof', [-78, G + 0.03, -40], [-50, G + 0.03, -40], [-50, G + 0.03, -84], [-78, G + 0.03, -84], LAWN);
    quad4(out, 'roof', [-32, G + 0.03, -40], [-14, G + 0.03, -40], [-14, G + 0.03, -50], [-32, G + 0.03, -50], LAWN);
    quad4(out, 'roof', [-32, G + 0.03, -72], [-14, G + 0.03, -72], [-14, G + 0.03, -84], [-32, G + 0.03, -84], LAWN);
  }
  const N = facade([10.2, -91.7], W);
  if (detail < 2) {
    if (detail) flat(out, 'glass', N, -11, 11, FOOT, 2.8, 0.12, DARK);
  } else {
    const head = bowed(12.6, 3.7, detail > 2 ? 20 : 8).map(([a, y]) => [a, y + 0.1]),
      A = [[-12.6, FOOT], ...head, [12.6, FOOT]];
    pierced(out, 'stone', N, -22.8, 22.9, FOOT, 6.3, A, 0.45, PURPLE);
    stud(out, 'stone', N, -22.8, 22.9, 5.3, 6.3, 0, 0.45, PURPLE);
    quad4(out, 'stone', N.P(22.9, 5, 0), N.P(-22.8, 5, 0), N.P(-22.8, 6.3, 0), N.P(22.9, 6.3, 0), PURPLE);
    pane(out, 'glass', N, A, 0.1, DARK);
    reveal(out, 'stone', N, A, A, 0.45, 0.1, FLAT);
    for (const u of [-9, -6, -3, 0, 3, 6, 9]) flat(out, 'glass', N, u - 0.12, u + 0.12, 0, 3.7 * (1 - (u * u) / 170), 0.16, BLUE);
  }
  // Glass and slate volumes east and south of the cage.
  const east = facade([33, -88], W);
  block(out, 'roof', 29.6, -77, 36, -42, G, 27.2, GREEN, { topColor: FLAT });
  block(out, 'roof', -7, -42.1, 30, -36.5, G, 27.2, GREEN, { topColor: FLAT });
  if (detail > 1) {
    const T = facade([32.8, -77], W),
      V = facade([-7, -39.3], O);
    for (const i of range(10)) {
      const y = 7 + i * 2;
      flat(out, 'glass', T, -3.1, 3.1, y, y + 0.9, 0.08, i % 3 ? BLUE : GREEN);
      flat(out, 'glass', V, -2.7, 2.7, y, y + 0.9, 0.08, i % 3 ? BLUE : GREEN);
    }
  }
  // Sphere and its legs.
  const C = [11.1, -60.6],
    R = 13.25,
    cy = 11.8,
    m = pick(detail, 8, 14, 22, 40),
    k = pick(detail, 2, 6, 9, 16);
  const low = Math.asin((G - cy) / R);
  const lat = range(k + 1).map((i) => low + ((Math.PI / 2 - low) * i) / k);
  for (const i of range(k)) turned(out, 'pale', C, [lat[i], lat[i + 1]].map((a) => [cy + R * Math.sin(a), Math.max(0.01, R * Math.cos(a))]), m, detail > 2 && i % 4 === 3 ? BALL2 : BALL);
  // Ceiling slab.
  const i0 = 2.6;
  block(out, 'roof', x0 + i0, z0 + i0, x1 - i0, z1 - 0.2, 30.6, 31.8, FLAT, { bottom: detail > 0, topColor: FLAT2 });
  // The cage: edges, mullions, transoms; an inner row of trusses up close.
  const w = pick(detail, 0.9, 0.7, 0.36, 0.3);
  const fronts = [facade([x1, z0], W), facade([x0, z0], O), facade([x1, z1], E)];
  const L = x1 - x0;
  for (const [j, F] of fronts.entries()) {
    const nv = pick(detail, 1, 3, 5, 5);
    const bars = range(nv + 1).filter((i) => detail > 1 || i < nv || j === 1);
    for (const i of bars) {
      const u = (L * i) / nv;
      beam(out, 'pale', F.P(u, G, -w / 2), F.P(u, TOP, -w / 2), w, w, STEEL);
    }
    const nh = pick(detail, 1, 2, 5, 5);
    for (const i of range(nh)) {
      const y = TOP - w / 2 - ((TOP - G) * i) / nh;
      beam(out, 'pale', F.P(0, y, -w / 2), F.P(L, y, -w / 2), i ? w * 0.7 : w, i ? w * 0.7 : w, STEEL);
    }
    if (detail < 2) continue;
    const D = -2.3;
    for (const i of range(nv + 1)) {
      const u = Math.min(L - 2.4, Math.max(2.4, (L * i) / nv));
      beam(out, 'pale', F.P(u, G, D), F.P(u, 30.6, D), 0.24, 0.24, STEEL);
      if (detail < 3) continue;
      for (const q of range(5)) {
        const a = G + (25.3 * q) / 5,
          b = G + (25.3 * (q + 1)) / 5;
        beam(out, 'pale', F.P(u, q % 2 ? b : a, D), F.P(u, q % 2 ? a : b, -0.3), 0.15, 0.15, STEEL);
      }
    }
    for (const y of [13.7, 22.2]) beam(out, 'pale', F.P(2.3, y, D), F.P(L - 2.3, y, D), 0.24, 0.24, STEEL);
  }
  if (detail > 1) for (const i of range(7)) beam(out, 'pale', [x0, TOP - 0.3, z0 + (L * i) / 6], [x1, TOP - 0.3, z0 + (L * i) / 6], 0.26, 0.26, STEEL);
  if (detail > 1) for (const s of [-1, 1]) for (const e of [0.35, 1.1]) {
    const a = s * e;
    beam(out, 'pale', [C[0] + Math.sin(a) * 14.4, G, C[1] - Math.cos(a) * 14.4], [C[0] + Math.sin(a) * 12.4, cy + 3.4, C[1] - Math.cos(a) * 12.4], 0.9, 0.9, STEEL);
  }
}

// The Gilder Center's front on Columbus Avenue, south to north.
const GS = [[-134.6, 17], [-135.29, 13.2], [-136.2, 10.6], [-136.8, 7.3], [-136.75, 2.2], [-134.2, 0], [-131.1, -2.1], [-129.8, -4.6], [-128.2, -6.4], [-126.2, -7.6], [-122.6, -7.9], [-119.8, -8.6]];
const GN = [[-116.4, -15.7], [-117.6, -18.3], [-118, -21.2], [-118.1, -24.8], [-117.1, -27.1], [-115.2, -28.7], [-113, -29.8], [-110.8, -31.6], [-108.4, -32.9], [-105, -33.8], [-102.6, -35], [-101.2, -37.3]];

/** A swelling mass: along the path, storeys of windows as lenses between projecting shelves: [low, high, lean, [from, to], …]. */
function mass(out, path, tops, lenses, detail) {
  // Resample the path.
  const len = [0];
  for (const i of range(path.length - 1)) len.push(len[i] + Math.hypot(path[i + 1][0] - path[i][0], path[i + 1][1] - path[i][1]));
  const T = len.at(-1),
    n = pick(detail, 3, 8, 14, 40);
  const at = (s) => {
    const d = s * T;
    let i = 0;
    while (i < path.length - 2 && len[i + 1] < d) i++;
    const f = (d - len[i]) / (len[i + 1] - len[i]);
    return [path[i][0] + (path[i + 1][0] - path[i][0]) * f, path[i][1] + (path[i + 1][1] - path[i][1]) * f];
  };
  const S = range(n + 1).map((i) => i / n),
    plan = S.map(at);
  const smooth = (x) => x * x * (3 - 2 * x);
  const column = S.map((s) => {
    const rows = [[FOOT, 0]];
    for (const [lo, hi, lean, ...spans] of lenses) {
      const open = Math.max(...spans.map(([a, b]) => (s <= a || s >= b ? 0 : Math.pow(Math.sin((Math.PI * (s - a)) / (b - a)), 0.45))));
      const mid = lo + lean * (s - 0.5) + 0.35 * Math.sin(s * 9 + lo),
        h = (hi - lo) * open;
      const brow = 0.25 + 0.6 * open;
      rows.push([mid + 0.02, 0.15], [mid + 0.04, -0.45 * open + 0.1], [mid + 0.06 + h, -0.45 * open + 0.1], [mid + 0.1 + h, brow], [mid + 0.9 + h, brow * 0.9]);
    }
    const t = tops[0] + (tops[1] - tops[0]) * smooth(Math.min(1, s / 0.35)) + (tops[2] - tops[1]) * smooth(Math.max(0, (s - 0.6) / 0.4));
    rows.push([t - 1.6, 0.1], [t - 0.5, -0.5], [t, -2]);
    return rows;
  });
  const count = column[0].length;
  const pt = (i, r, rings) => {
    const [y] = column[i][r];
    return [rings[i][0], y, rings[i][1]];
  };
  // Each vertex offset along the plan's normal.
  const normal = plan.map((p, i) => {
    const a = plan[Math.max(0, i - 1)],
      b = plan[Math.min(n, i + 1)],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  });
  const sign = normal[Math.floor(n / 2)][0] > 0 ? -1 : 1; // outward is west
  const V = (i, r) => {
    const [y, d] = column[i][r];
    return [plan[i][0] + normal[i][0] * sign * d, y, plan[i][1] + normal[i][1] * sign * d];
  };
  for (const i of range(n)) {
    const [a, b] = [plan[i], plan[i + 1]],
      side = [-(b[1] - a[1]) * sign, (b[0] - a[0]) * sign];
    for (const r of range(count - 1)) {
      const q = [V(i, r), V(i + 1, r), V(i + 1, r + 1), V(i, r + 1)];
      const k = r - 1,
        glass = r > 0 && k < lenses.length * 5 && k % 5 === 1;
      const rise = Math.max(q[3][1] - q[0][1], q[2][1] - q[1][1]);
      if (detail < 2 && r > 0 && k < lenses.length * 5 && !glass && k % 5 !== 4 && k % 5 !== 3) continue;
      if (glass && rise < 0.1) continue;
      const dir = r >= count - 2 ? UP : [side[0], 0, side[1]];
      const c = glass ? (detail > 1 && i % 2 ? GLASS : BLUE) : k % 5 === 2 ? GILD2 : GILD;
      // Split so that every triangle is flat.
      for (const t of [[q[0], q[1], q[2]], [q[0], q[2], q[3]]]) {
        const area = Math.hypot((t[1][1] - t[0][1]) * (t[2][2] - t[0][2]) - (t[1][2] - t[0][2]) * (t[2][1] - t[0][1]), (t[1][2] - t[0][2]) * (t[2][0] - t[0][0]) - (t[1][0] - t[0][0]) * (t[2][2] - t[0][2]), (t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[1][1] - t[0][1]) * (t[2][0] - t[0][0]));
        if (area > 1e-3) face(out, glass ? 'glass' : 'pale', t, k % 5 === 2 ? [dir[0], -2, dir[2]] : dir, c);
      }
    }
  }
  // Roof: back from the front's crest to the body.
  for (const i of range(n)) {
    const [a, b] = [V(i, count - 1), V(i + 1, count - 1)],
      e = -96;
    for (const t of [[a, b, [e, b[1], b[2]]], [a, [e, b[1], b[2]], [e, a[1], a[2]]]]) face(out, 'roof', t, UP, GILD2);
    face(out, 'pale', [[e, a[1], a[2]], [e, b[1], b[2]], [e, 26, b[2]], [e, 26, a[2]]], [1, 0, 0], GILD2);
  }
  return { first: V(0, count - 1), last: V(n, count - 1), crest: [column[0][count - 1][0], column[n][count - 1][0]] };
}

function gilder(out, detail) {
  const pickStoreys = (all) => (detail > 1 ? all : all.filter((_, i) => (detail ? i !== 0 && i !== 2 : i === 1 || i === 3)));
  mass(out, GS, [31, 31.4, 26.2], pickStoreys([[0.4, 4.8, 0, [-0.12, 0.38], [0.44, 0.9]], [8.7, 11, 1.2, [-0.15, 0.4], [0.62, 0.93]], [14.4, 16.7, 1.2, [-0.15, 0.36], [0.68, 0.92]], [19.8, 23.6, -1, [-0.06, 0.95]], [26.4, 28.4, 0.6, [-0.15, 0.5]]]), detail);
  mass(out, GN, [26.4, 32, 31], pickStoreys([[0.8, 4.4, 0, [0.12, 1.1]], [8.7, 11.8, 0, [0.1, 1.1]], [14.6, 14.7, 0, [2, 3]], [20.2, 23.2, 0, [0.14, 0.9]], [27.4, 29.8, 0, [0.2, 1.1]]]), detail);
  // Body behind.
  block(out, 'pale', -97, -37.3, -76, 18.6, 4.8, 27, GILD2, { topSlot: 'roof', topColor: FLAT });
  quad4(out, 'pale', [-96, FOOT, -37.3], [-101.2, FOOT, -37.3], [-101.2, 30.8, -37.3], [-96, 30.8, -37.3], GILD);
  quad4(out, 'pale', [-134.6, 24, 17], [-96, 24, 17], [-96, 31, 17], [-132.8, 31, 17], GILD);
  if (detail > 1) for (const [x, z, r] of [[-104, 2, 3.4], [-103, -22, 2.8]]) turned(out, 'glass', [x, z], [[30.6, r], [31.8, r], [32.3, 0.05]], detail > 2 ? 20 : 10, BLUE);
  // The glass bay between the masses, its vestibule and the saddle above.
  const [a, b] = [[-117.6, -8.7], [-114.6, -16.4]],
    F = wallFace(b, a)
  const J = F.normal[0] < 0 ? F : wallFace(a, b),
    L = J.length;
  flat(out, 'glass', J, -1.2, L + 1.2, FOOT, 25, 0, detail > 1 ? GLASS : BLUE);
  quad4(out, 'pale', J.P(-1.6, 23.4, 0.8), J.P(L + 1.6, 23.4, 0.8), J.P(L + 1.6, 26.3, 0.4), J.P(-1.6, 26.3, 0.4), GILD);
  const [p, q] = [J.P(-1.6, 26.3, 0.4), J.P(L + 1.6, 26.3, 0.4)];
  face(out, 'roof', [p, q, [-96, 26.3, q[2]], [-96, 26.3, p[2]]], UP, GILD2);
  if (detail < 2) return;
  face(out, 'pale', [J.P(-1.6, 23.4, 0.8), J.P(L + 1.6, 23.4, 0.8), J.P(L + 1.6, 23.4, 0), J.P(-1.6, 23.4, 0)], DOWN, GILD2);
  for (const i of range(4)) stud(out, 'glass', J, (L * (i + 0.5)) / 4 - 0.13, (L * (i + 0.5)) / 4 + 0.13, 4, 23.4, 0, 0.25, BRONZE, { top: false });
  for (const y of range(6)) flat(out, 'glass', J, -0.9, L + 0.9, 6.6 + y * 2.9, 6.85 + y * 2.9, 0.1, BRONZE);
  stud(out, 'glass', J, 0.1, L - 0.1, FOOT, 3.6, 0, 2.6, GLASS, { top: false });
  stud(out, 'pale', J, -0.1, L + 0.1, 3.6, 4.1, 0, 2.9, GILD, { bottom: true });
  if (detail > 2) for (const i of range(6)) flat(out, 'glass', J, 0.6 + i * 1.4 - 0.08, 0.6 + i * 1.4 + 0.08, 0, 3.6, 2.66, BRONZE);
}

function build(out, detail) {
  southHalf(placed(out, { x: CX }), detail);
  southHalf(placed(out, { x: CX, flip: true }), detail);
  ranges(out, detail);
  memorial(out, detail);
  rose(out, detail);
  gilder(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'pale', 'roof', 'glass'] });
export const parts = {
  south: (out, d) => southHalf(placed(out, { x: CX }), d),
  ranges,
  memorial,
  rose,
  gilder,
};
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
