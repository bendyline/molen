/**
 * Nelson's Column and Trafalgar Square, London: William Railton's Corinthian column of 1840-43, 51.6 m to the admiral's
 * hat, on a stepped granite base with four bronze reliefs and Landseer's four couchant lions of 1867; around it the
 * square as Charles Barry laid it out: the terrace wall with its balustrade, the broad central stairs of 2003, the
 * quarter-round corner flights, the side walls, two fountains and the four corner plinths with their statues.
 *
 * Frame (footprint.json): the origin is the axis of the column, -Z looks north to the National Gallery, Y = 0 is the
 * floor of the square. Plan: mapped outlines. Heights: the survey of 2006 (51.59 m), mapped heights, photographs.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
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
  quad4,
  rgb,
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
/** Draws a half and its mirror image across x = 0. */
function both(out, draw) {
  draw(placed(out));
  draw(placed(out, { flip: true }));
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
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.92 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.88 },
  bronze: { slot: 'trim', graph: 'metal_painted', roughness: 0.55 },
  water: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.15 },
};
const GRANITE = rgb('cbc4b7'),
  PALE = rgb('dcd6ca'),
  WALL = rgb('cdc9c0'),
  PAVE = rgb('bfbbb2'),
  JOINT = rgb('9b958a'),
  DARK = rgb('77736a');
const FLUTE = rgb('a59c8c'),
  STATUE = rgb('9b9382'),
  BRONZE = rgb('45423b'),
  HIGH = rgb('5f5b50'),
  IRON = rgb('2f3234');
const GOLD = rgb('cdba93'),
  WATER = rgb('6fa3a6');

/** Terrace level over the square's floor; the plan of the north wall. */
const TOP = 3.55;
const NORTH = { wall: -61, back: -71, end: -83, stair: 13.1, side: 39.5, edge: 51.8 };

/** Skins rings of equal length, each a closed loop of [x, y, z]; the outside is away from the rings' middles. */
function hull(out, slot, rings, color, { first = true, last = true } = {}) {
  const mid = rings.map((r) => r[0].map((_, k) => r.reduce((a, p) => a + p[k], 0) / r.length));
  for (let k = 0; k + 1 < rings.length; k++) {
    const [A, B] = [rings[k], rings[k + 1]],
      m = mid[k].map((v, i) => (v + mid[k + 1][i]) / 2);
    for (const i of range(A.length)) {
      const j = (i + 1) % A.length;
      for (const t of [[A[i], A[j], B[j]], [A[i], B[j], B[i]]]) {
        const c = [0, 1, 2].map((q) => (t[0][q] + t[1][q] + t[2][q]) / 3 - m[q]);
        const u = [0, 1, 2].map((q) => t[1][q] - t[0][q]),
          v = [0, 1, 2].map((q) => t[2][q] - t[0][q]);
        if (Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) > 1e-4) face(out, slot, t, c, color);
      }
    }
  }
  const dir = (a, b) => a.map((v, i) => v - b[i]);
  if (first) fanCap(out, slot, rings[0], dir(mid[0], mid[1]), color);
  if (last) fanCap(out, slot, rings.at(-1), dir(mid.at(-1), mid.at(-2)), color);
}
function fanCap(out, slot, ring3, dir, color) {
  for (let i = 1; i + 1 < ring3.length; i++) face(out, slot, [ring3[0], ring3[i], ring3[i + 1]], dir, color);
}
/** An upright section across the axis at `at`: half width w, from y to Y, n points; `v` tells which way the axis runs. */
const section = (at, w, y, Y, n, square = 0) =>
  range(n).map((i) => {
    const a = ((i + 0.5) * 2 * Math.PI) / n,
      k = square ? 1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))) : 1;
    const r = 1 + (k - 1) * square;
    return [w * r * Math.cos(a), (y + Y) / 2 + ((Y - y) / 2) * r * Math.sin(a), at];
  });
/** A level section round [x, z] at height y, half axes rx and rz. */
const slice = (x, y, z, rx, rz, n) => range(n).map((i) => [x + rx * Math.cos(((i + 0.5) * 2 * Math.PI) / n), y, z + rz * Math.sin(((i + 0.5) * 2 * Math.PI) / n)]);

/** Landseer's lion, couchant, looking along +Z of its own frame. */
function lion(out, detail) {
  const n = pick(detail, 4, 5, 6, 10);
  const all = [[-3, 0.45, 0.25, 1.15], [-2.6, 1, 0, 1.95], [-1.8, 1.12, 0, 2.1], [-0.8, 0.88, 0, 1.85], [0.3, 0.98, 0, 2.05], [0.95, 1.25, 0.1, 2.8], [1.5, 1.28, 0.2, 3.25], [1.95, 1.1, 0.5, 3.42], [2.3, 0.78, 1.35, 3.3], [2.55, 0.52, 1.75, 2.95], [3, 0.36, 1.85, 2.5]];
  const rows = detail > 2 ? all : detail > 1 ? all.filter((_, i) => ![3, 9].includes(i)) : all.filter((_, i) => [0, 1, 4, 7, 10].includes(i));
  hull(out, 'bronze', rows.map(([u, w, y, Y]) => section(u, w, y, Y, n, 0.25)), BRONZE);
  if (detail < 2) return;
  for (const s of [-1, 1]) {
    // Fore and hind paws.
    hull(out, 'bronze', [[0.7, 0.34, 0.9], [2.7, 0.3, 0.62], [3.15, 0.34, 0.45]].map(([u, w, h]) => section(u, w, 0, h, detail > 2 ? 6 : 4, 0.6).map(([x, y, z]) => [x + s * 0.72, y, z])), BRONZE);
    hull(out, 'bronze', [[-2.5, 0.35, 1.3], [-1.4, 0.45, 1.2], [-0.4, 0.32, 0.5]].map(([u, w, h]) => section(u, w, 0, h, detail > 2 ? 6 : 4, 0.5).map(([x, y, z]) => [x + s * 1.02, y, z])), BRONZE);
    if (detail < 3) continue;
    hull(out, 'bronze', [slice(s * 0.6, 2.95, 1.75, 0.22, 0.16, 5), slice(s * 0.72, 3.3, 1.7, 0.12, 0.08, 5)], BRONZE);
  }
  if (detail > 2) {
    hull(out, 'bronze', [section(2.75, 0.3, 1.55, 1.95, 6), section(3, 0.24, 1.62, 1.9, 6)], BRONZE);
    hull(out, 'bronze', [slice(1.2, 0.3, -2.6, 0.16, 0.16, 5), slice(1.55, 0.16, -1.4, 0.14, 0.14, 5), slice(1.5, 0.14, -0.6, 0.24, 0.3, 5)], BRONZE);
  }
}
/** Bronze relief in the pedestal: a sunk field crowded with figures under sails. */
function panel(out, F, detail) {
  const c = F.length / 2,
    h = 2.15,
    y = 5.75;
  flat(out, 'bronze', F, c - h, c + h, y, y + 2 * h, detail < 2 ? 0.13 : 0.05, BRONZE);
  if (detail < 2) return;
  for (const [a, b, p, q] of [[c - h - 0.16, c - h, y - 0.16, y + 2 * h + 0.16], [c + h, c + h + 0.16, y - 0.16, y + 2 * h + 0.16], [c - h, c + h, y - 0.16, y], [c - h, c + h, y + 2 * h, y + 2 * h + 0.16]])
    if (detail > 2) stud(out, 'bronze', F, a, b, p, q, 0, 0.16, BRONZE, { bottom: true });
    else flat(out, 'bronze', F, a, b, p, q, 0.14, HIGH);
  if (detail < 3) return;
  for (const i of range(27)) {
    const row = 2 - Math.floor(i / 9),
      u = c - h + 0.32 + ((i % 9) + (row % 2) * 0.5) * 0.43,
      foot = y + 0.1 + row * 0.72,
      t = 1.5 + ((i * 3) % 4) * 0.08,
      d = 0.24 - row * 0.06,
      lean = (((i * 5) % 7) / 7 - 0.5) * 0.5;
    const tint = i % 2 ? HIGH : rgb('534f45');
    pane(out, 'bronze', F, [[u - 0.11, foot], [u - 0.17 + lean * 0.6, foot + t * 0.45], [u - 0.19 + lean, foot + t * 0.76], [u + 0.15 + lean, foot + t * 0.76], [u + 0.13 + lean * 0.6, foot + t * 0.45], [u + 0.13, foot]], d, tint);
    pane(out, 'bronze', F, ring(u + lean * 1.1, foot + t * 0.87, 0.09, 0.12, 6), d + 0.02, HIGH);
    if (i % 3 === 1) pane(out, 'bronze', F, [[u + lean + 0.1, foot + t * 0.62], [u + lean + 0.1, foot + t * 0.72], [u + lean + 0.45, foot + t * 0.95], [u + lean + 0.5, foot + t * 0.88]], d + 0.015, HIGH);
  }
  for (const [u, w, a, b] of [[c - 1.2, 1.3, 2.9, 4], [c + 0.8, 1.7, 3.1, 4.1]]) pane(out, 'bronze', F, [[u - w / 2, y + a], [u - w / 2 + 0.2, y + b], [u + w / 2, y + b - 0.2], [u + w / 2 - 0.3, y + a + 0.15]], 0.1, HIGH);
}
/** The stepped base with its four arms for the lions, and the pedestal. */
function pedestal(out, detail) {
  const arm = [[6.4, 8.4], [10.6, 12.6], [12.6, 10.6], [8.4, 6.4]];
  const plan = [...arm, ...arm.map(([x, z]) => [x, -z]).reverse(), ...arm.map(([x, z]) => [-x, -z]), ...arm.map(([x, z]) => [-x, z]).reverse()];
  extrude(out, 'stone', plan, -1.2, 1.7, GRANITE);
  if (detail > 1) sweep(out, 'trim', plan, [[0, 1.3], [0.14, 1.38], [0.14, 1.64], [0, 1.7]], PALE);
  if (detail > 2) sweep(out, 'trim', plan, [[0.12, -1.2], [0.12, 0.34], [0, 0.4]], PALE);
  block(out, 'stone', -5.1, -5.1, 5.1, 5.1, 1.7, 2.7, GRANITE);
  block(out, 'stone', -4.3, -4.3, 4.3, 4.3, 2.7, 3.7, GRANITE);
  const sq = (h) => rect(-h, -h, h, h);
  sweep(out, 'stone', sq(2.7), detail > 1 ? [[0.85, 3.7], [0.85, 4.05], [0.62, 4.15], [0.66, 4.35], [0.5, 4.5], [0.12, 4.75], [0, 4.8]] : [[0.85, 3.7], [0.85, 4.1], [0, 4.8]], GRANITE);
  wallRun(out, 'stone', [...sq(2.7), sq(2.7)[0]], 4.7, 11.2, GRANITE);
  sweep(out, 'trim', sq(2.7), detail > 1 ? [[0, 10.9], [0.12, 11], [0.12, 11.35], [0.62, 11.45], [0.62, 11.75], [0.78, 11.9], [0.7, 12], [0.1, 12.6], [-0.1, 12.85]] : [[0, 11], [0.75, 11.6], [0.75, 11.9], [-0.1, 12.85]], PALE);
  block(out, 'stone', -2.6, -2.6, 2.6, 2.6, 12.8, 13.6, GRANITE);
  const ringOf = [...sq(2.7), sq(2.7)[0]];
  for (const i of range(4)) {
    const F = wallFace(ringOf[i], ringOf[i + 1]);
    panel(out, F, detail);
    if (detail > 2) brackets(out, wallFace(...offset([ringOf[i], ringOf[i + 1]], 0, false)), 11.42, 0.3, 0.1, 0.5, 0.42, 0.22, PALE);
    if (detail > 1) {
      flat(out, 'stone', F, 0, F.length, 5.3, 5.36, 0.03, JOINT);
      flat(out, 'stone', F, 0, F.length, 10.5, 10.56, 0.03, JOINT);
    }
  }
  if (detail < 2) return;
  // Bed joints of the big granite blocks in the steps.
  for (const [h, y, Y1] of [[5.1, 1.7, 2.7], [4.3, 2.7, 3.7]]) {
    const r = [...sq(h), sq(h)[0]];
    for (const i of range(4)) {
      const F = wallFace(r[i], r[i + 1]);
      for (const k of range(4)) flat(out, 'stone', F, (F.length * (k + 0.8)) / 4.6, (F.length * (k + 0.8)) / 4.6 + 0.06, y, Y1 - 0.02, 0.03, JOINT);
    }
  }
  for (const [sx, sz, turn] of [[1, 1, 45], [1, -1, 135], [-1, -1, 225], [-1, 1, 315]]) lion(placed(out, { x: sx * 9.4, y: 1.7, z: sz * 9.4, turn }), detail);
}
/** Fluted granite shaft between a roped base and the bronze capital. */
function shaft(out, detail) {
  const c = [0, 0],
    n = pick(detail, 6, 10, 20, 24);
  lathe(out, 'stone', c, detail > 1 ? [[13.6, 2.45, 2.45], [13.95, 2.55, 2.55], [14.2, 2.2, 2.2], [14.5, 2.25, 2.25], [14.7, 2, 2], [14.8, 1.8, 1.8]] : [[13.6, 2.5, 2.5], [14.8, 1.8, 1.8]], n, PALE, { capTop: false });
  const levels = detail > 1 ? [[14.8, 1.78], [23.5, 1.74], [32, 1.62], [39.7, 1.5]] : [[14.8, 1.76], [39.7, 1.5]];
  if (detail < 3) lathe(out, 'stone', c, levels.map(([y, r]) => [y, r, r]), n, GRANITE, { capTop: false });
  else {
    // Twenty-four hollow flutes: ridge, slope, bottom.
    for (let l = 0; l + 1 < levels.length; l++) {
      const [[y, r], [Y1, R]] = [levels[l], levels[l + 1]];
      for (const f of range(24)) {
        const at = (yy, rr, e, deep) => {
          const a = (f + e) * (Math.PI / 12);
          return [(rr - deep) * Math.sin(a), yy, (rr - deep) * Math.cos(a)];
        };
        const cols = [[0, 0], [0.24, 0], [0.62, 0.14], [1, 0]];
        for (const i of range(3)) {
          const [[e0, d0], [e1, d1]] = [cols[i], cols[i + 1]];
          const a = (f + (e0 + e1) / 2) * (Math.PI / 12);
          face(out, 'stone', [at(y, r, e0, d0), at(y, r, e1, d1), at(Y1, R, e1, d1), at(Y1, R, e0, d0)], [Math.sin(a), 0, Math.cos(a)], i ? (i > 1 ? GRANITE : FLUTE) : PALE);
        }
      }
    }
  }
  if (detail > 1) for (const y of [20, 26, 32]) lathe(out, 'stone', c, [[y, 1.79 - (y - 14.8) * 0.011, 1.79 - (y - 14.8) * 0.011], [y + 0.07, 1.79 - (y - 14.8) * 0.011, 1.79 - (y - 14.8) * 0.011]], n, JOINT, { capTop: false });
  capital(out, detail);
  // Drum and statue.
  lathe(out, 'stone', c, detail > 1 ? [[43.6, 1.62, 1.62], [44.2, 1.62, 1.62], [44.35, 1.45, 1.45], [45.9, 1.4, 1.4], [46.1, 1.25, 1.25]] : [[43.6, 1.55, 1.55], [46.1, 1.3, 1.3]], pick(detail, 5, 8, 12, 20), GRANITE);
  nelson(placed(out, { y: 46.1 }), detail);
}
/** Bronze Corinthian capital, two tiers of leaves and corner volutes, under a concave stone abacus. */
function capital(out, detail) {
  const c = [0, 0],
    n = pick(detail, 6, 8, 12, 16);
  lathe(out, 'bronze', c, detail > 1 ? [[39.7, 1.5, 1.5], [39.75, 1.72, 1.72], [40, 1.72, 1.72], [40.05, 1.5, 1.5], [41.6, 1.62, 1.62], [43, 2.1, 2.1]] : [[39.7, 1.6, 1.6], [41.4, 1.75, 1.75], [43, 2.6, 2.6]], n, BRONZE, { capTop: false });
  // Abacus with hollowed sides and cut corners.
  const plan = [];
  for (const q of range(4)) {
    const a = q * (Math.PI / 2),
      turn = ([x, z]) => [x * Math.cos(a) + z * Math.sin(a), -x * Math.sin(a) + z * Math.cos(a)];
    for (const p of detail > 1 ? [[-2.05, 2.5], [-1.1, 1.95], [0, 1.78], [1.1, 1.95], [2.05, 2.5]] : [[-2.05, 2.5], [0, 1.9], [2.05, 2.5]]) plan.push(turn(p));
  }
  extrude(out, 'trim', plan, 42.9, 43.6, PALE, { capBottom: true });
  if (detail < 2) return;
  for (const [y, h, r, m, off] of [[40, 1.5, 1.55, 8, 0], [40.9, 1.75, 1.62, 8, 0.5]]) {
    for (const k of range(m)) {
      const F = tangent(c, r, ((k + off) * 360) / m);
      const w = 0.62;
      // A leaf leaning out and curling over.
      const P = F.P;
      const pts = [[w * 0.8, 0, 0.04], [w, h * 0.55, 0.2], [w * 0.55, h, 0.62]];
      for (const i of range(2)) {
        const [[w0, y0, d0], [w1, y1, d1]] = [pts[i], pts[i + 1]];
        face(out, 'bronze', [P(-w0, y + y0, d0), P(w0, y + y0, d0), P(w1, y + y1, d1), P(-w1, y + y1, d1)], out3(F), i ? HIGH : BRONZE);
        if (detail > 2) face(out, 'bronze', [P(-w0, y + y0, d0 - 0.06), P(w0, y + y0, d0 - 0.06), P(w1, y + y1, d1 - 0.06), P(-w1, y + y1, d1 - 0.06)], [-F.normal[0], -0.3, -F.normal[1]], BRONZE);
      }
      face(out, 'bronze', [P(-w * 0.55, y + h, 0.62), P(w * 0.55, y + h, 0.62), P(w * 0.35, y + h - 0.32, 0.78), P(-w * 0.35, y + h - 0.32, 0.78)], out3(F), HIGH);
      if (detail > 2) face(out, 'bronze', [P(-w * 0.55, y + h, 0.62), P(w * 0.55, y + h, 0.62), P(w * 0.35, y + h - 0.32, 0.78), P(-w * 0.35, y + h - 0.32, 0.78)], [-F.normal[0], -1, -F.normal[1]], BRONZE);
    }
  }
  for (const q of range(4)) {
    const o = placed(out, { turn: 45 + q * 90 });
    // Volute: a scroll standing out under the abacus corner.
    const r = 0.55,
      m = detail > 2 ? 10 : 6,
      y = 42.2;
    const disc = (x) => range(m).map((i) => [x, y + r * Math.sin((i * 2 * Math.PI) / m), 2.45 + r * Math.cos((i * 2 * Math.PI) / m)]);
    hull(o, 'bronze', [disc(-0.24), disc(0.24)], BRONZE);
    hull(o, 'bronze', [slice(0, 40.9, 1.5, 0.18, 0.14, 4), slice(0, 42, 2.1, 0.2, 0.16, 4)], BRONZE, { first: false });
  }
  if (detail > 2) for (const q of range(4)) hull(placed(out, { turn: q * 90 }), 'bronze', [range(8).map((i) => [0.5 * Math.cos((i * Math.PI) / 4), 43.2 + 0.5 * Math.sin((i * Math.PI) / 4), 1.75]), range(8).map((i) => [0.28 * Math.cos((i * Math.PI) / 4), 43.2 + 0.28 * Math.sin((i * Math.PI) / 4), 2.05])], BRONZE, { first: false });
}
/** Baily's statue, 5.5 m with the hat: cocked hat, coat, empty sleeve, sword, coil of rope behind. Looks south. */
function nelson(out, detail) {
  if (detail < 2) return hull(out, 'trim', [slice(0, 0, 0, 1, 0.9, 5), slice(0, 2.4, 0, 0.85, 0.7, 5), slice(0, 4.2, 0, 0.95, 0.6, 5), slice(0, 4.6, 0.05, 0.4, 0.4, 5), slice(0, 5.5, 0.05, 0.3, 0.3, 5)], STATUE);
  const n = detail > 2 ? 9 : 6;
  for (const s of [-1, 1]) hull(out, 'trim', [slice(s * 0.42, 0, 0.35 + (s > 0 ? 0.25 : 0), 0.28, 0.42, n), slice(s * 0.4, 0.35, 0.15, 0.24, 0.26, n), slice(s * 0.36, 1.3, 0.12, 0.3, 0.32, n), slice(s * 0.32, 2.5, 0.05, 0.42, 0.45, n)], STATUE);
  // Coat with its tails.
  hull(out, 'trim', [slice(0, 1, -0.35, 0.82, 0.4, n), slice(0, 2.3, -0.12, 0.8, 0.6, n), slice(0, 3, 0, 0.72, 0.56, n), slice(0, 3.8, 0, 0.92, 0.6, n), slice(0, 4.2, -0.02, 0.74, 0.42, n), slice(0, 4.35, 0, 0.28, 0.28, n)], STATUE);
  // Head and hat.
  hull(out, 'trim', [slice(0, 4.3, 0.05, 0.24, 0.26, n), slice(0, 4.6, 0.08, 0.32, 0.36, n), slice(0, 4.95, 0.05, 0.32, 0.36, n)], STATUE, { first: false });
  hull(out, 'trim', [[-0.8, 0.07, 4.82, 4.95], [-0.45, 0.3, 4.82, 5.25], [-0.12, 0.38, 4.85, 5.52], [0.12, 0.38, 4.85, 5.52], [0.45, 0.3, 4.82, 5.25], [0.8, 0.07, 4.82, 4.95]].map(([u, w, y, Y1]) => section(u, w, y, Y1, 6).map(([a, b, c]) => [c, b, a + 0.05])), STATUE);
  // Left arm down to the sword, right sleeve pinned across the chest.
  hull(out, 'trim', [slice(0.98, 4.05, 0, 0.26, 0.3, n), slice(1.22, 3, 0.1, 0.22, 0.24, n), slice(1.32, 2.4, 0.5, 0.17, 0.2, n)], STATUE);
  hull(out, 'trim', [slice(-0.98, 4.05, 0, 0.26, 0.3, n), slice(-1.16, 3.1, 0.2, 0.22, 0.24, n)], STATUE);
  hull(out, 'trim', [section(0, 0.17, 2.95, 3.3, 6).map(([x, y, z]) => [-1.1, y, 0.25 + x + z]), section(0, 0.15, 3.05, 3.35, 6).map(([x, y, z]) => [-0.15, y + 0.12, 0.6 + x + z])], STATUE);
  beam(out, 'trim', [1.36, 2.4, 0.55], [1.2, 0.05, 0.95], 0.1, 0.1, STATUE);
  // Coil of rope.
  for (const i of range(detail > 2 ? 4 : 2)) lathe(out, 'trim', [-0.35, -0.75], [[i * 0.4, 0.72, 0.72], [i * 0.4 + 0.2, 0.8, 0.8], [i * 0.4 + 0.4, 0.72, 0.72]], n, i % 2 ? STATUE : FLUTE, { capTop: i === (detail > 2 ? 3 : 1) });
}
/** Two shell basins on a drum in a wide lobed pool. */
function fountain(out, x, z, detail) {
  const o = placed(out, { x, z });
  const k = pick(detail, 2, 3, 6, 10);
  const plan = [];
  for (const q of range(4)) {
    const a = q * (Math.PI / 2),
      turn = ([u, v]) => [u * Math.cos(a) + v * Math.sin(a), -u * Math.sin(a) + v * Math.cos(a)];
    plan.push(turn([-9.35, 9.35]), turn([-5.3, 9.35]));
    for (const i of range(k - 1)) {
      const t = Math.PI - ((i + 1) * Math.PI) / k;
      plan.push(turn([5.3 * Math.cos(t), 9.35 + 4.9 * Math.sin(t)]));
    }
    plan.push(turn([5.3, 9.35]));
  }
  sweep(o, 'stone', plan, detail > 1 ? [[0.12, -1], [0.12, 0.2], [0, 0.25], [0, 0.78], [0.16, 0.84], [0.16, 1.02], [-0.5, 1.02], [-0.5, -0.2]] : [[0, -1], [0, 1.02], [-0.5, 1.02], [-0.5, -0.2]], GRANITE);
  cap(o, 'water', offset(plan, -0.4), 0.78, WATER);
  const c = [0, 0],
    n = pick(detail, 6, 8, 14, 24);
  lathe(o, 'stone', c, detail > 1 ? [[0, 3.35, 3.35], [0.95, 3.35, 3.35], [1.2, 3.1, 3.1], [1.9, 3.1, 3.1], [2, 3.3, 3.3], [2.35, 3.3, 3.3], [2.4, 3.1, 3.1], [2.4, 2.5, 2.5], [2.15, 2.4, 2.4]] : [[0, 3.3, 3.3], [2.4, 3.2, 3.2]], n, GOLD, { capTop: detail < 2 });
  if (detail > 1) lathe(o, 'water', c, [[2.15, 2.4, 2.4], [2.2, 0, 0]], n, WATER);
  const bowl = (y, r, h, r0) => {
    lathe(o, 'stone', c, [[y - h * 1.6, r0, r0], [y - h, r0, r0], [y - h * 0.25, r * 0.86, r * 0.86], [y, r, r], [y + 0.14, r, r], [y + 0.1, r * 0.86, r * 0.86]], n, GOLD, { capTop: false });
    lathe(o, 'water', c, [[y + 0.08, r * 0.87, r * 0.87], [y + 0.1, 0, 0]], n, WATER);
  };
  bowl(2.95, 1.25, 0.4, 0.5);
  bowl(4.15, 2.05, 0.55, 0.4);
  if (detail < 2) return;
  // Bronze mermaids and tritons with dolphins in the side lobes.
  for (const s of [-1, 1]) {
    const g = placed(out, { x: x + s * 10.8, z, turn: s * 90 });
    hull(g, 'bronze', [slice(0, 0.3, 0, 1.15, 0.9, 7), slice(0, 1, 0, 0.8, 0.75, 7), slice(0, 1.7, -0.1, 0.42, 0.36, 7), slice(0, 2.35, -0.05, 0.52, 0.32, 7), slice(0, 2.6, 0, 0.16, 0.16, 7)], BRONZE);
    hull(g, 'bronze', [slice(0, 2.55, 0, 0.17, 0.18, 6), slice(0, 2.75, 0, 0.23, 0.24, 6), slice(0, 3.02, 0, 0.12, 0.13, 6)], BRONZE);
    for (const t of [-1, 1]) hull(g, 'bronze', [[-0.9, 0.12, 0.9, 1.15], [0, 0.34, 0.45, 1.15], [0.9, 0.3, 0.75, 1.35], [1.3, 0.12, 0.95, 1.2]].map(([u, w, a, b]) => section(u, w, a, b, 6).map((p) => [p[0] + t * 0.85, p[1], p[2]])), BRONZE);
  }
}
/** Level of the pavement outside the side walls, over the floor. */
const LEVELS = [[-10, 0.45], [-30, 0.9], [-50, 1.4], [-60, 2], [-68, 2.9], [-72, TOP]];
const pavement = (z) => {
  for (let i = 0; i + 1 < LEVELS.length; i++) {
    const [[a, p], [b, q]] = [LEVELS[i], LEVELS[i + 1]];
    if (z >= b) return p + ((q - p) * Math.max(0, a - z)) / (a - b);
  }
  return TOP;
};
/** Everything of the square on its east half; the west half mirrors it. */
function sideOf(out, detail) {
  const { wall, back, side, edge, stair } = NORTH;
  // Curved walk round the corner: straight along the side, then a quarter turn up to the terrace.
  const k = pick(detail, 2, 2, 4, 7);
  const line = [[edge, -10], [edge, -30], [edge, -50], [edge, wall]];
  for (const i of range(k)) {
    const a = ((i + 1) * Math.PI) / 2 / k;
    line.push([side + (edge - side) * Math.cos(a), wall - 10 * Math.sin(a)]);
  }
  const outer = line.map(([x, z], i) => (i < 4 ? [x + 3.9, z] : [side + (x - side) * 1.32, wall + (z - wall) * 1.4]));
  const H = (p) => pavement(p[1]);
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b, p, q] = [line[i], line[i + 1], outer[i], outer[i + 1]];
    const y = i === line.length - 2 ? [H(a), TOP] : [H(a), H(b)];
    for (const t of [[[a[0], y[0], a[1]], [p[0], y[0], p[1]], [q[0], y[1], q[1]]], [[a[0], y[0], a[1]], [q[0], y[1], q[1]], [b[0], y[1], b[1]]]]) face(out, 'trim', t, UP, PAVE);
    for (const t of [[[p[0], -0.8, p[1]], [q[0], -0.8, q[1]], [q[0], y[1], q[1]]], [[p[0], -0.8, p[1]], [q[0], y[1], q[1]], [p[0], y[0], p[1]]]]) face(out, 'trim', t, [p[0] - a[0] + q[0] - b[0], 0, p[1] - a[1] + q[1] - b[1]], WALL);
    // Parapet wall between walk and square.
    const F = wallFace(b, a),
      top = [y[0] + 0.95, y[1] + 0.95];
    const w = 0.45,
      P = (u, v, d) => F.P(u, v, d);
    const L = F.length;
    // wallFace(b, a) looks out of the square; the inner side is at -w.
    for (const [d, dir] of [[w, 1], [-w, -1]])
      for (const t of [[P(0, -1, d), P(L, -1, d), P(L, top[0], d)], [P(0, -1, d), P(L, top[0], d), P(0, top[1], d)]]) face(out, 'stone', t, out3(F, dir), WALL);
    face(out, 'trim', [P(0, top[1], w), P(L, top[0], w), P(L, top[0], -w)], UP, PALE);
    face(out, 'trim', [P(0, top[1], w), P(L, top[0], -w), P(0, top[1], -w)], UP, PALE);
    if (detail > 1) for (const e of [w, -w]) {
      const s = Math.sign(e);
      for (const t of [[P(0, top[1] - 0.24, e + s * 0.08), P(L, top[0] - 0.24, e + s * 0.08), P(L, top[0], e + s * 0.08)], [P(0, top[1] - 0.24, e + s * 0.08), P(L, top[0], e + s * 0.08), P(0, top[1], e + s * 0.08)]]) face(out, 'trim', t, out3(F, s), PALE);
    }
  }
  // End of the south pavement and the lamp pillar.
  face(out, 'trim', [[edge, -0.8, -10], [edge + 3.9, -0.8, -10], [edge + 3.9, 0.45, -10], [edge, 0.45, -10]], [0, 0, 1], WALL);
  block(out, 'stone', edge - 1, -11.2, edge + 1, -9.2, -1, 2.5, GRANITE);
  if (detail > 1) block(out, 'trim', edge - 1.15, -11.35, edge + 1.15, -9.05, 2.5, 2.75, PALE, { bottom: true });
  lamp(out, edge, -10.2, detail > 1 ? 2.75 : 2.5, detail);
  // Corner flights: up from the floor to a landing, then up to the terrace.
  const n = pick(detail, 1, 3, 6, 13);
  const S = facade([side + 2.6, wall], [1, 0]);
  stairs(out, 'trim', S, 0, edge - side - 3, 0, 2.15, 0, 4.5, n, PALE);
  const arc = line.slice(3).map(([x, z]) => [x - 0.2, z]);
  extrude(out, 'trim', [[side, back], [side, wall], ...arc.slice(0, -1)], -0.8, 2.15, PAVE);
  stairs(out, 'trim', facade([side, -65], [0, -1]), 0, 4, 2.15, TOP, 0, 1.6, pick(detail, 1, 2, 3, 6), PALE);
  // Corner plinth.
  block(out, 'stone', side - 0.1, -61.8, side + 2.6, -56.4, -1, 5.9, GRANITE);
  if (detail > 1) {
    const r = rect(side - 0.1, -61.8, side + 2.6, -56.4);
    sweep(out, 'trim', r, [[0.25, -1], [0.25, 0.9], [0.05, 1.05]], PALE);
    sweep(out, 'trim', r, [[0, 5.3], [0.3, 5.5], [0.3, 5.8], [0.1, 5.95]], PALE);
  }
  // Terrace wall from the central stairs to the plinth, its return along the stairs, balustrade.
  const T = wallFace([stair, wall], [side, wall]);
  if (detail > 1) {
    stud(out, 'trim', T, 0, T.length, -1, 0.5, 0, 0.16, PALE);
    stud(out, 'trim', T, 0, T.length, TOP - 0.35, TOP - 0.05, 0, 0.2, PALE, { bottom: true });
    courses(out, T, 0, T.length, 0.5, TOP - 0.35, detail, { color: JOINT, h: 0.62, w: 1.6 });
    for (const u of [0.6, 6.8, 13, 19.2, 25.4]) stud(out, 'stone', T, u - 0.5, u + 0.5, -1, TOP + 1.2, 0, 0.28, WALL);
    if (detail > 2) for (const u of [3.7, 9.9]) {
      // Bronze busts of admirals on the wall.
      stud(out, 'trim', T, u - 0.35, u + 0.35, 0.5, 1.7, 0, 0.5, PALE);
      const c = T.P(u, 0, 0.3);
      hull(out, 'bronze', [slice(c[0], 1.7, c[2], 0.2, 0.18, 6), slice(c[0], 2.05, c[2], 0.36, 0.2, 6), slice(c[0], 2.2, c[2], 0.14, 0.14, 6), slice(c[0], 2.4, c[2], 0.17, 0.19, 6), slice(c[0], 2.62, c[2], 0.08, 0.09, 6)], BRONZE);
    }
  }
  balustrade(out, [[stair, back], [stair, wall], [side, wall]], TOP, 1.1, detail, { color: PALE, dark: DARK, thick: 0.5, step: 0.42, every: 7 });
  lamp(out, side - 0.6, back - 0.6, TOP, detail);
  // Handrails of the central stairs.
  if (detail > 2) for (const x of [4.4]) for (const e of [0, 0.5]) beam(out, 'bronze', [x + e, TOP + 0.95, back], [x + e, 0.95, wall + 1.1], 0.07, 0.07, IRON);
  if (detail > 1) for (const [x, z] of [[8, 13], [16, 12.8], [24, 12.2], [32, 10.6], [40, 8.2], [47, 5]]) lathe(out, 'stone', [x, z], [[-0.8, 0.24, 0.24], [0.8, 0.2, 0.2], [0.95, 0.12, 0.12]], detail > 2 ? 8 : 5, GRANITE);
}
/** A lantern on an iron post. */
function lamp(out, x, z, y, detail) {
  if (detail < 2) return;
  lathe(out, 'bronze', [x, z], [[y, 0.22, 0.22], [y + 0.5, 0.1, 0.1], [y + 3, 0.07, 0.07], [y + 3.05, 0.2, 0.2], [y + 3.8, 0.36, 0.36], [y + 4.1, 0.16, 0.16], [y + 4.4, 0, 0]], detail > 2 ? 8 : 5, IRON);
}
/** Terrace slab, its easy edge to the street level behind, the central stairs. */
function terrace(out, detail) {
  const { wall, back, end, stair, side } = NORTH;
  extrude(out, 'stone', [[-side, end], [-side, wall], [-stair, wall], [-stair, back], [stair, back], [stair, wall], [side, wall], [side, end]], -1, TOP, WALL, { topSlot: 'trim', topColor: PAVE });
  quad4(out, 'trim', [-side, TOP, end], [side, TOP, end], [side, TOP - 0.55, end - 3], [-side, TOP - 0.55, end - 3], PAVE);
  for (const s of [-1, 1]) face(out, 'trim', [[s * side, TOP, end], [s * side, TOP - 0.55, end - 3], [s * side, TOP - 0.55, end]], [s, 0, 0], PAVE);
  const F = facade([-stair, back], [1, 0]);
  stairs(out, 'trim', F, 0, stair * 2, 0, TOP, 0, 10.9, pick(detail, 2, 5, 11, 21), PALE);
}
/** A bronze on a tall granite plinth. */
function standing(out, x, z, detail) {
  block(out, 'stone', x - 1.35, z - 1.35, x + 1.35, z + 1.35, -1, 4.6, GRANITE);
  if (detail > 1) {
    const r = rect(x - 1.35, z - 1.35, x + 1.35, z + 1.35);
    sweep(out, 'trim', r, [[0.45, -1], [0.45, 0.5], [0.15, 0.9], [0, 1]], PALE);
    sweep(out, 'trim', r, [[0, 4], [0.28, 4.2], [0.28, 4.45], [0, 4.62]], PALE);
  }
  const n = pick(detail, 4, 4, 5, 8);
  hull(out, 'bronze', [slice(x, 4.6, z, 0.6, 0.5, n), slice(x, 6.1, z, 0.5, 0.42, n), slice(x, 7.4, z, 0.66, 0.4, n), slice(x, 7.65, z, 0.18, 0.18, n), slice(x, 7.9, z, 0.23, 0.25, n), slice(x, 8.2, z, 0.1, 0.12, n)], BRONZE);
}
/** King George IV on horseback, without stirrups, looking south. */
function rider(out, x, y, z, detail) {
  const o = placed(out, { x, y, z }),
    n = pick(detail, 4, 4, 6, 9);
  hull(o, 'bronze', [[-1.5, 0.3, 1.6, 2.3], [-1, 0.52, 1.45, 2.65], [0, 0.55, 1.4, 2.5], [0.9, 0.5, 1.45, 2.65], [1.3, 0.32, 1.9, 2.9]].map(([u, w, a, b]) => section(u, w, a, b, n)), BRONZE);
  hull(o, 'bronze', [slice(0, 2.2, 1.15, 0.3, 0.45, n), slice(0, 3.2, 1.65, 0.2, 0.32, n), slice(0, 3.5, 1.75, 0.18, 0.3, n)], BRONZE);
  hull(o, 'bronze', [section(1.6, 0.2, 3.05, 3.6, n), section(2.35, 0.13, 2.7, 3.05, n)], BRONZE);
  if (detail > 0) for (const [u, w] of [[-1.1, 0.3], [-1.35, -0.3], [0.95, 0.28], [1.15, -0.28]]) hull(o, 'bronze', [slice(w, 0, u, 0.13, 0.16, 5), slice(w, 1.8, u, 0.2, 0.26, 5)], BRONZE);
  hull(o, 'bronze', [slice(0, 2.3, 0.05, 0.62, 0.42, n), slice(0, 3.2, 0, 0.4, 0.32, n), slice(0, 3.9, 0, 0.52, 0.32, n), slice(0, 4.1, 0, 0.15, 0.15, n), slice(0, 4.35, 0, 0.2, 0.22, n), slice(0, 4.62, 0, 0.1, 0.1, n)], BRONZE);
}
function build(out, detail) {
  pedestal(out, detail);
  shaft(out, detail);
  terrace(out, detail);
  both(out, (o) => sideOf(o, detail));
  fountain(out, -24.4, -34.1, detail);
  fountain(out, 25.9, -34.4, detail);
  standing(out, -40, -10.5, detail);
  standing(out, 40.4, -10.8, detail);
  rider(out, 40.7, 5.9, -59.2, detail);
}
/** From far off: the column on its pedestal, the terrace and the two pools. */
function skyline(out) {
  block(out, 'stone', -8.4, -8.4, 8.4, 8.4, -1.2, 1.7, GRANITE);
  lathe(out, 'stone', [0, 0], [[1.7, 7.1, 7.1], [3.7, 6, 6], [4.8, 3.9, 3.9], [11, 3.85, 3.85], [11.6, 4.8, 4.8], [12.8, 3.6, 3.6], [13.6, 3.5, 3.5]], 4, GRANITE, { rotation: Math.PI / 4 });
  for (const t of range(4)) flat(out, 'bronze', tangent([0, 0], 2.72, t * 90), -2.1, 2.1, 5.8, 10, 0.15, BRONZE);
  lathe(out, 'stone', [0, 0], [[13.6, 2.2, 2.2], [15, 1.76, 1.76], [39.7, 1.5, 1.5]], 8, GRANITE, { capTop: false });
  lathe(out, 'bronze', [0, 0], [[39.7, 1.6, 1.6], [43, 2.7, 2.7], [43.6, 2.7, 2.7]], 8, BRONZE);
  lathe(out, 'stone', [0, 0], [[43.6, 1.5, 1.5], [46.1, 1.3, 1.3], [50.2, 0.85, 0.85], [51.6, 0, 0]], 5, STATUE);
  for (const [sx, sz, turn] of [[1, 1, 45], [1, -1, 135], [-1, -1, 225], [-1, 1, 315]]) block(placed(out, { x: sx * 9.4, z: sz * 9.4, turn }), 'bronze', -1.1, -3, 1.1, 2.8, 1.2, 4.3, BRONZE);
  terrace(out, 0);
  both(out, (o) => {
    const { wall, side, edge, stair } = NORTH;
    block(o, 'trim', stair, wall - 0.5, side, wall, TOP, TOP + 1.1, PALE);
    block(o, 'stone', edge - 0.5, wall, edge + 3.9, -10, -1, 1.6, WALL);
    block(o, 'stone', side, -70, edge + 3, wall, -1, 2.8, WALL, { topSlot: 'trim', topColor: PAVE });
    block(o, 'stone', side, -61.8, side + 2.6, -56.4, -1, 5.9, GRANITE);
  });
  for (const [x, z] of [[-24.4, -34.1], [25.9, -34.4]]) {
    lathe(out, 'stone', [x, z], [[-1, 13, 13], [1, 13, 13]], 8, GRANITE, { capTop: false });
    lathe(out, 'water', [x, z], [[0.99, 13, 13], [1, 0, 0]], 8, WATER);
    lathe(out, 'stone', [x, z], [[1, 3.3, 3.3], [2.4, 3.2, 3.2], [2.6, 0.6, 0.6], [4.2, 2, 2]], 6, GOLD);
  }
  for (const [x, z] of [[-40, -10.5], [40.4, -10.8]]) lathe(out, 'stone', [x, z], [[-1, 1.9, 1.9], [4.6, 1.9, 1.9], [4.7, 0.6, 0.6], [8.2, 0.3, 0.3]], 4, GRANITE, { rotation: Math.PI / 4 });
  rider(out, 40.7, 5.9, -59.2, 0);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'trim', 'bronze', 'water'] });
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
