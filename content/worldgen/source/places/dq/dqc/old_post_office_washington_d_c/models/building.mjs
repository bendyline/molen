/**
 * The Old Post Office in Washington (Willoughby J. Edbrooke, 1892-1899): a Romanesque Revival castle of granite filling a block on
 * Pennsylvania Avenue, 63 by 96 m, with four corner blocks held by round turrets, tiers of arches, steep slate roofs with stone
 * dormers, a glazed roof over the great court, and a clock tower 96 m high in the middle of the front.
 *
 * Frame (footprint.json): +X east, +Z south; the front looks north. The building is drawn as one quarter mirrored about its centre at
 * (CX, CZ), with the tower and the entrance porches added. Plan and heights are read off the 2014 airborne laser survey, bays, storeys
 * and ornament off photographs. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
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
/** A square pinnacle: shaft, gablet collar, tapering needle. */
function pinn(out, at, r, y0, y1, top, detail, color, { slot = 'trim', sides: n = 4 } = {}) {
  const q = r * 1.41;
  const L = detail < 2 ? (r < 0.6 ? [[y0, q, q], [top, 0, 0]] : [[y0, q, q], [y1, q, q], [top, 0, 0]]) : detail < 3 ? [[y0, q, q], [y1, q * 1.1, q * 1.1], [top, 0, 0]] : [[y0, q, q], [y1, q, q], [y1 + r * 0.5, q * 1.3, q * 1.3], [y1 + r * 1.1, q * 0.85, q * 0.85], [top, 0, 0]];
  lathe(out, slot, at, L, n, color, { rotation: Math.PI / n });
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
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.92 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.8 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.7 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};

const STONE = rgb('b9b3a7'),
  PALE = rgb('c6c0b4'),
  SHADE = rgb('928c81'),
  BASE = rgb('a8a195'),
  DEEP = rgb('6b665f');
const SLATE = rgb('666c70'),
  DECK = rgb('868a88'),
  COPPER = rgb('7f9c90'),
  WHITE = rgb('dcdad2'),
  BLACK = rgb('3a3d3e'),
  FACE = rgb('e3dfd2');
const GLASS = rgb('4c575c'),
  SKY = rgb('9fb0b4'),
  DARK = rgb('2c2f30');

const CX = 1.7,
  CZ = 20.2;
const [BELT, STRING, EAVES, DECKY] = [14, 28.7, 38.3, 47.8];
const R = 1.75;

const N = (z) => facade([0, -z], [-1, 0]); // u = distance west of the axis
const WF = (x) => facade([-x, 0], [0, 1]); // u = z, so the northern half is negative
/** One quarter of the outline: the middle of a short front round the corner to the middle of a long side. */
const EDGE = [[0, -39.9], [-14.4, -39.9], [-14.4, -47.4], [-30.9, -47.4], [-30.9, -9], [-26.4, -9], [-26.4, 0]];
/** Turret axes in the quarter: outer corner, street recess, side recess. */
const TURRETS = [[-29.7, -46.2], [-15.6, -46.2], [-29.7, -10.2]];

/** A rectangular sash window with white bars and a stone lintel. */
function sash(out, F, u, w, y, Y, detail) {
  flat(out, 'glass', F, u - w / 2, u + w / 2, y, Y, detail > 1 ? 0.06 : 0.12, GLASS);
  if (detail < 3) return;
  const m = y + (Y - y) * 0.52;
  flat(out, 'iron', F, u - w / 2, u + w / 2, m - 0.05, m + 0.05, 0.1, WHITE);
  for (const s of [-1, 1]) flat(out, 'iron', F, u + s * (w / 2 - 0.05) - 0.05, u + s * (w / 2 - 0.05) + 0.05, y, Y, 0.1, WHITE);
  stud(out, 'stone', F, u - w / 2 - 0.12, u + w / 2 + 0.12, y - 0.2, y, 0, 0.2, PALE);
}

/** An arched light: glass, bars, and a stone ring standing out from the wall. */
function arched(out, F, u, half, low, spring, ringOut, d, detail, { glass = GLASS, bars = 1, ringColor = PALE } = {}) {
  const n = detail > 2 ? (half > 0.9 ? 6 : 4) : 2;
  const hole = arch(u, half, low, spring, half, n);
  if (detail < 2) return flat(out, 'glass', F, u - half, u + half, low, spring + half * 0.7, 0.12, glass);
  pane(out, 'glass', F, hole, 0.06, glass);
  const a = arch(u, ringOut, spring, spring, ringOut, n),
    b = arch(u, half, spring, spring, half, n);
  reveal(out, 'stone', F, a, b, d, d, ringColor);
  if (detail < 3) return;
  reveal(out, 'stone', F, a, a, 0, d, ringColor);
  reveal(out, 'stone', F, b, b, d, 0.05, SHADE);
  if (bars) {
    flat(out, 'iron', F, u - half, u + half, spring - 0.06, spring + 0.06, 0.1, WHITE);
    for (const v of half > 1 ? [-half / 3, half / 3] : [0]) flat(out, 'iron', F, u + v - 0.05, u + v + 0.05, low, spring + half * 0.85, 0.1, WHITE);
  }
}

/** One bay, 5.4 m wide: ground arch, mezzanine pair, two pairs under a great arch, a pair and an arcade under the eaves. */
function bay(out, F, u, detail, { low = true, w = 5.4 } = {}) {
  if (detail === 1) {
    if (low) flat(out, 'glass', F, u - 1.4, u + 1.4, 2.4, 8, 0.24, GLASS);
    flat(out, 'glass', F, u - 1.45, u + 1.45, 15.2, 26.6, 0.12, GLASS);
    flat(out, 'stone', F, u - 1.45, u + 1.45, 18.5, 19.6, 0.24, STONE);
    flat(out, 'stone', F, u - 1.45, u + 1.45, 22.6, 23.8, 0.24, STONE);
    return flat(out, 'glass', F, u - 1.5, u + 1.5, 29.4, 35, 0.12, GLASS);
  }
  if (low) {
    const L = facadeAt(F, 0.12); // the lower storeys stand out a little
    sash(out, L, u, 2.7, 2.6, 6.2, detail);
    arched(out, L, u, 1.35, 6.75, 6.9, 2.5, 0.42, detail, { ringColor: STONE });
    if (detail > 2) {
      flat(out, 'iron', L, u - 0.06, u + 0.06, 2.6, 6.2, 0.11, WHITE);
      for (const i of range(9)) {
        const a = (Math.PI * (i + 0.5)) / 9,
          c = [Math.cos(a), Math.sin(a)];
        face(out, 'stone', [[1.45, -0.03], [2.45, -0.04], [2.45, 0.04], [1.45, 0.03]].map(([r, t]) => L.P(u + r * c[0] - t * c[1], 6.9 + r * c[1] + t * c[0], 0.45)), out3(L), DEEP);
      }
    }
    for (const s of [-1, 1]) sash(out, L, u + s * 0.75, 1.15, 10.8, 12.9, detail);
  }
  // Two storeys and a lunette between piers, under one arch.
  for (const s of [-1, 1]) {
    sash(out, F, u + s * 0.78, 1.25, 15.2, 18.3, detail);
    sash(out, F, u + s * 0.78, 1.25, 19.7, 22.5, detail);
    stud(out, 'stone', F, u + s * (w / 2) - (s > 0 ? 0.85 : 0), u + s * (w / 2) + (s > 0 ? 0 : 0.85), BELT, 25.2, 0, 0.4, STONE, { top: false });
  }
  if (detail > 2) {
    flat(out, 'stone', F, u - 1.6, u + 1.6, 18.75, 19.35, 0.12, PALE);
    flat(out, 'stone', F, u - 1.6, u + 1.6, 22.9, 23.6, 0.12, PALE);
    stud(out, 'stone', F, u - w / 2, u - w / 2 + 0.95, 24.9, 25.3, 0, 0.55, PALE, { bottom: true });
    stud(out, 'stone', F, u + w / 2 - 0.95, u + w / 2, 24.9, 25.3, 0, 0.55, PALE, { bottom: true });
  }
  arched(out, F, u, 1.6, 23.95, 25.3, Math.min(2.6, w / 2 - 0.05), 0.4, detail);
  // Upper pair and arcade.
  for (const s of [-1, 1]) {
    sash(out, F, u + s * 1.32, 1.35, 29.3, 31.7, detail);
    arched(out, F, u + s * 1.32, 0.68, 32.9, 34.5, 1.22, 0.3, detail);
  }
  if (detail > 2) for (const s of [-1, 0, 1]) {
    const v = u + s * 2.64;
    if (Math.abs(s) * 2.64 > w / 2) continue;
    stud(out, 'stone', F, v - 0.3, v + 0.3, STRING + 0.4, 34.3, 0, 0.26, STONE, { top: false });
    stud(out, 'stone', F, v - 0.42, v + 0.42, 34.2, 34.55, 0, 0.38, PALE, { bottom: true });
  }
}

/** A gabled stone dormer, its face `d` out from the wall line: windows, steep gable with a round eye, finials. */
function dormer(out, F, u, w, d, deep, detail, { y = EAVES, body = 2.9, rise = 4.4 } = {}) {
  const P = F.P,
    h = w / 2,
    t = y + body;
  if (detail > 0) stud(out, 'stone', F, u - h, u + h, y - 0.1, t, d - deep, d, STONE, { top: false });
  const L = P(u - h, t, d),
    Q = P(u + h, t, d),
    A = P(u, t + rise, d);
  if (detail === 0) {
    stud(out, 'stone', F, u - h, u + h, y - 0.1, t, d - deep, d, STONE, { top: false });
  }
  tri(out, 'stone', L, Q, A, STONE);
  for (const s of [-1, 1]) face(out, 'slate', [P(u + s * h, t, d), A, P(u, t + rise, d - deep), P(u + s * h, t, d - deep)], UP, detail > 1 ? SLATE : SHADE);
  const small = w < 3.4;
  if (detail < 2) return flat(out, 'glass', F, u - h * 0.55, u + h * 0.55, y + 0.5, t - 0.3, d + 0.12, GLASS);
  const G = facade([F.P(u, 0, d)[0], F.P(u, 0, d)[2]], F.along);
  if (small) sash(out, G, 0, w * 0.42, y + 0.5, t - 0.1, detail);
  else for (const s of [-1, 1]) sash(out, G, s * w * 0.18, w * 0.28, y + 0.5, t - 0.1, detail);
  // Raking copings, corner posts, finials.
  for (const s of [-1, 1]) {
    const k = rise / h;
    face(out, 'stone', [P(u + s * h, t, d + 0.25), P(u, t + rise, d + 0.25), P(u, t + rise - 0.75, d + 0.25), P(u + s * (h - 0.75 / k), t, d + 0.25)], out3(F), PALE);
    if (detail > 2) {
      face(out, 'stone', [P(u + s * h, t, d - 0.3), P(u + s * h, t, d + 0.25), P(u, t + rise, d + 0.25), P(u, t + rise, d - 0.3)], [s * F.along[0], 1, s * F.along[1]], PALE);
      face(out, 'stone', [P(u + s * (h - 0.75 / k), t, d), P(u + s * (h - 0.75 / k), t, d + 0.25), P(u, t + rise - 0.75, d + 0.25), P(u, t + rise - 0.75, d)], DOWN, SHADE);
    }
    if (small && detail < 3) continue;
    const [x, , z] = P(u + s * h, 0, d - 0.1);
    pinn(out, [x, z], small ? 0.24 : 0.34, y, t + 0.3, t + (small ? 1.3 : 1.8), detail > 2 ? 3 : 2, PALE, { slot: 'stone' });
  }
  if (!small) {
    pane(out, 'glass', F, ring(u, t + rise * 0.3, 0.42, 0.42, detail > 2 ? 12 : 6), d + 0.1, DARK);
    if (detail > 2) hoop(out, 'stone', F, u, t + rise * 0.3, 0.42, 0.42, 0.2, d + 0.22, 12, PALE, d);
  }
  const [x, , z] = P(u, 0, d);
  finial(out, [x, z], t + rise - 0.15, small ? 1 : 1.5, detail);
}

/** A stone finial like a small cross. */
function finial(out, at, y, h, detail, { slot = 'stone', color = PALE } = {}) {
  if (detail < 2) return;
  if (detail < 3) return lathe(out, slot, at, [[y, h * 0.1, h * 0.1], [y + h * 0.5, h * 0.24, h * 0.24], [y + h, h * 0.05, h * 0.05]], 4, color);
  lathe(out, slot, at, [[y, h * 0.1, h * 0.1], [y + h * 0.35, h * 0.07, h * 0.07], [y + h * 0.45, h * 0.24, h * 0.24], [y + h * 0.65, h * 0.24, h * 0.24], [y + h * 0.75, h * 0.08, h * 0.08], [y + h, h * 0.1, h * 0.1]], 4, color);
}

/** A round corner turret with slit windows in tiers, an arcaded head and a stepped stone cone. */
function turret(out, at, detail, turns) {
  const n = pick(detail, 5, 6, 8, 14);
  const L = (r, y, c) => [y, r, r, c];
  const shaft = detail === 2 ? [L(R + 0.05, -1.5), L(R + 0.05, 9.9), L(R + 0.3, 10.2), L(R, 10.5), L(R, BELT - 0.4), L(R + 0.35, BELT), L(R, BELT + 0.3), L(R, STRING - 0.3), L(R + 0.28, STRING), L(R, STRING + 0.3), L(R, 36.6), L(R + 0.3, 37.4), L(R + 0.5, 39.6), L(R + 0.2, 40)] : detail > 2 ? [L(R + 0.12, -1.5), L(R + 0.12, 9.9), L(R + 0.3, 10), L(R + 0.3, 10.4), L(R, 10.5), L(R, BELT - 0.4), L(R + 0.35, BELT - 0.2), L(R + 0.35, BELT + 0.2), L(R, BELT + 0.3), L(R, STRING - 0.3), L(R + 0.28, STRING - 0.1), L(R + 0.28, STRING + 0.2), L(R, STRING + 0.3), L(R, 36.6), L(R + 0.3, 37.4), L(R + 0.3, 39.3), L(R + 0.5, 39.5), L(R + 0.5, 39.8), L(R + 0.2, 40)] : [L(R, -1.5), L(R, 36.6), L(R + 0.4, 37.6), L(R + 0.4, 39.8)];
  lathe(out, 'stone', at, shaft.map(([y, r]) => [y, r, r]), n, STONE, { capTop: false });
  const steps = detail > 2 ? 6 : 2;
  const cone = [];
  if (detail < 2) cone.push([39.8, R + 0.4], [44, 0.1]);
  else
    for (const i of range(steps)) {
      const r = (R + 0.3) * (1 - i / steps) + 0.12,
        q = (R + 0.3) * (1 - (i + 0.75) / steps) + 0.12;
      cone.push([39.98 + (i * 4) / steps, r], [39.98 + ((i + 0.28) * 4) / steps, r], [39.98 + ((i + 0.95) * 4) / steps, q]);
    }
  turned(out, 'stone', at, cone, n, PALE, { capTop: detail > 1 });
  finial(out, at, 43.85, 1.3, detail);
  if (detail < 1) return;
  for (const a of turns) {
    const F = tangent(at, R * Math.cos(Math.PI / n), a);
    const w = detail > 1 ? 0.62 : 0.9;
    if (detail === 1) {
      flat(out, 'glass', F, -w / 2, w / 2, 15, 27, 0.16, GLASS);
      flat(out, 'glass', F, -w / 2, w / 2, 29.6, 35.5, 0.16, GLASS);
      continue;
    }
    for (const [y, Y] of [[3, 4.6], [5.2, 6.8], [10.9, 12.9], [15.1, 17.9], [19.5, 22], [22.4, 23.2], [24.3, 25.7], [26.1, 27.1], [29.5, 31.7], [33, 35.2]]) {
      const d = y < BELT ? 0.2 : 0.08;
      flat(out, 'glass', F, -w / 2, w / 2, y, Y, d, GLASS);
      if (detail > 2) flat(out, 'iron', F, -w / 2, w / 2, (y + Y) / 2 - 0.04, (y + Y) / 2 + 0.04, d + 0.04, WHITE);
    }
  }
  if (detail > 2) for (const i of range(14)) flat(out, 'stone', tangent(at, (R + 0.3) * Math.cos(Math.PI / 14), (i + 0.5) * (360 / 14)), -0.15, 0.15, 37.6, 39.1, 0.04, DEEP);
}

/** Walls, strings and the corbelled cornice of a quarter. */
function walls(out, detail) {
  const S = (d, y, c = STONE) => [d, y, c];
  const tall = detail > 1
    ? [S(0.5, -1.5, BASE), S(0.5, 1.9, BASE), S(0.12, 2.1, BASE), S(0.12, 9.9, BASE), S(0.4, 10, PALE), S(0.4, 10.3, PALE), S(0.12, 10.45, PALE), S(0.12, BELT - 0.45, BASE), S(0.55, BELT - 0.2, SHADE), S(0.55, BELT + 0.1, PALE), S(0, BELT + 0.3, PALE), S(0, STRING - 0.25), S(0.32, STRING - 0.1, SHADE), S(0.32, STRING + 0.1, PALE), S(0, STRING + 0.3, PALE), S(0, 36.5), S(0.12, 36.55), S(0.12, 37.4), S(0.6, 37.5, SHADE), S(0.75, EAVES, PALE), S(-0.6, EAVES + 0.04, PALE)]
    : detail ? [S(0.1, -1.5, BASE), S(0.1, BELT - 0.4, BASE), S(0.5, BELT - 0.2, SHADE), S(0.5, BELT + 0.1, PALE), S(0, BELT + 0.3), S(0, 37.2), S(0.7, 37.5, SHADE), S(0.7, EAVES, PALE), S(-0.6, EAVES + 0.04, PALE)] : [S(0, -1.5), S(0, 37.2), S(0.6, 37.5, SHADE), S(0.6, EAVES, PALE)];
  sweep(out, 'stone', EDGE, tall, STONE, { closed: false });
  if (detail < 2) return;
  for (const [i, a, b] of [[0, 0, 14.4], [1, 0, 5], [2, 2.6, 13.9], [3, 2.6, 35.2], [4, 0.5, 3], [5, 0, 9]]) {
    const F = wallFace(EDGE[i], EDGE[i + 1]);
    const k = Math.round((b - a) / (detail > 2 ? 0.95 : 2.4));
    for (const j of range(k)) {
      const u = a + ((b - a) * (j + 0.5)) / k,
        w = ((b - a) / k) * 0.24;
      if (detail > 2) stud(out, 'stone', F, u - w, u + w, 36.7, 37.45, 0.12, 0.55, PALE, { top: false, bottom: true });
      else flat(out, 'stone', F, u - w, u + w, 36.7, 37.45, 0.3, PALE);
    }
    if (detail > 2) for (const y of [2.9, 3.9, 4.9, 5.9, 7, 8.2, 9.2, 11.2, 12.2, 13.1]) flat(out, 'stone', F, a, b, y - 0.05, y + 0.05, 0.15, SHADE);
  }
}

/** Everything of a quarter: walls, bays, turrets, the pavilion's roof and dormers. */
function quarter(out, detail, side) {
  walls(out, detail);
  const front = N(47.4),
    long = WF(30.9),
    back = N(39.9),
    recess = WF(26.4),
    inner = facade([-14.4, 0], [0, -1]);
  const turns = [[180, 225, 270], [135, 180], [270, 315]];
  TURRETS.forEach((t, i) => turret(out, t, detail, turns[i]));
  if (detail === 0) {
    for (const [F, a, b] of [[front, 18, 27.4], [long, -43.8, -12.6]]) for (const [y, Y] of [[3, 8], [15.4, 26.5], [29.5, 35]]) flat(out, 'glass', F, a, b, y, Y, 0.14, SHADE);
  } else {
    for (const u of [19.95, 25.35]) bay(out, front, u, detail);
    for (const i of range(6)) bay(out, long, -14.7 - i * 5.4, detail);
    bay(out, inner, 42.6, detail, { w: 4.6, low: side < 0 });
    bay(out, back, 11.2, detail, { low: side < 0 });
    if (side < 0) bay(out, back, 5.6, detail);
    bay(out, recess, -5.6, detail, { low: false });
  }
  // Slate roof of the corner block: steep to the streets, gentler to the court, a short ridge deck.
  const [b, t] = [rect(-30.7, -47.2, -14.6, -9.2), rect(-26, -40.6, -22.6, -17.2)];
  for (const i of range(4)) {
    const j = (i + 1) % 4;
    quad4(out, 'slate', [b[i][0], EAVES, b[i][1]], [b[j][0], EAVES, b[j][1]], [t[j][0], 51, t[j][1]], [t[i][0], 51, t[i][1]], SLATE);
    if (detail > 1) strut(out, 'iron', [b[i][0], EAVES, b[i][1]], [t[i][0], 51, t[i][1]], 0.18, COPPER);
  }
  if (detail > 1) sweep(out, 'iron', t, [[0.05, 50.9], [0.2, 51], [0.2, 51.25], [-0.1, 51.3]], COPPER);
  cap(out, 'iron', detail > 1 ? offset(t, -0.05) : t, detail > 1 ? 51.28 : 51, COPPER);
  if (detail > 1) finial(out, [-24.3, -40.2], 51.2, 1.6, detail, { slot: 'iron', color: COPPER });
  if (detail === 0) return dormer(out, front, 22.65, 4.8, -0.1, 3.5, 0);
  dormer(out, front, 22.65, 4.8, -0.1, 5, detail);
  for (const z of [17.4, 28.2, 39]) dormer(out, long, -z, 4.4, -0.1, 3.4, detail);
  dormer(out, inner, 42.6, 2.6, -0.1, 3, detail, { body: 2.6, rise: 2.8 });
  dormer(out, back, 11.2, 2.8, -0.1, 3.4, detail, { body: 2.7, rise: 3 });
  dormer(out, recess, -5.6, 2.8, -0.1, 2.4, detail, { body: 2.7, rise: 3 });
}

/** The ranges' slate slopes, the deck and the glazed roof of the court. */
function roofs(out, detail) {
  const [b, t] = [rect(-26.4, -39.9, 26.4, 39.9), rect(-21.6, -33, 21.6, 33)];
  for (const i of range(4)) {
    const j = (i + 1) % 4;
    quad4(out, 'slate', [b[i][0], EAVES, b[i][1]], [b[j][0], EAVES, b[j][1]], [t[j][0], DECKY, t[j][1]], [t[i][0], DECKY, t[i][1]], SLATE);
  }
  cap(out, 'iron', t, DECKY, DECK);
  const [w, l] = [15.4, 25.5];
  sweep(out, 'iron', rect(-w, -l, w, l), [[0, DECKY - 0.1], [0, 50]], DECK);
  // Glass: two long slopes and hipped ends.
  const A = [0, 59.1, -l + 8],
    B = [0, 59.1, l - 8];
  for (const s of [-1, 1]) {
    face(out, 'glass', [[s * w, 50, -l], [s * w, 50, l], B, A], [s, 1, 0], SKY);
    face(out, 'glass', [[-w, 50, s * l], [w, 50, s * l], s > 0 ? B : A], [0, 1, s], SKY);
    if (detail < 2) continue;
    const n = detail > 2 ? 16 : 8;
    for (const i of range(n + 1)) {
      const q = i / n,
        z = -l + 2 * l * q,
        e = Math.min(1, Math.min(q, 1 - q) * (2 * l) / 8);
      if (e < 0.05) continue;
      strut(out, 'iron', [s * w, 50, z], [s * w * (1 - e), 50 + 9.1 * e, z], detail > 2 ? 0.2 : 0.26, WHITE);
    }
    for (const q of detail > 2 ? [0.33, 0.66] : [0.5]) strut(out, 'iron', [s * w * (1 - q), 50 + 9.1 * q, -l + 8 * q], [s * w * (1 - q), 50 + 9.1 * q, l - 8 * q], 0.2, WHITE);
  }
  if (detail > 1) {
    strut(out, 'iron', A, B, 0.35, WHITE);
    for (const s of [-1, 1]) {
      for (const [p, q] of [[[s * w, 50, -l], A], [[s * w, 50, l], B]]) strut(out, 'iron', p, q, 0.3, WHITE);
      block(out, 'iron', s * 18.5 - 1.3, -8, s * 18.5 + 1.3, -3, DECKY, 49.8, DECK);
      block(out, 'iron', s * 18.5 - 1.2, 12, s * 18.5 + 1.2, 15, DECKY, 49.4, DECK);
    }
    // Iron railing round the deck.
    for (const F of [facade([0, -33], [-1, 0]), facade([0, 33], [1, 0]), facade([-21.6, 0], [0, 1]), facade([21.6, 0], [0, -1])]) {
      const half = Math.abs(F.normal[0]) > 0.5 ? 16 : 14;
      for (const s of [1, -1]) {
        for (const y of [48.4, 48.95]) face(out, 'iron', [F.P(-half, y, 0), F.P(half, y, 0), F.P(half, y + 0.09, 0), F.P(-half, y + 0.09, 0)], out3(F, s), BLACK);
        if (detail > 2) for (const i of range(half * 2 + 1)) face(out, 'iron', [F.P(-half + i - 0.04, DECKY, 0), F.P(-half + i + 0.04, DECKY, 0), F.P(-half + i + 0.04, 49, 0), F.P(-half + i - 0.04, 49, 0)], out3(F, s), BLACK);
      }
    }
  }
}

/** One face of the clock tower above the roofs. */
function towerFace(out, F, h, detail) {
  if (detail === 1) {
    pane(out, 'iron', F, ring(0, 61.3, 2.4, 2.4, 8), 0.12, FACE);
    return flat(out, 'glass', F, -3.8, 3.8, 67.2, 71.4, 0.12, DARK);
  }
  const n = detail > 2 ? 24 : 10;
  // Clock, in a broad arch.
  const k = detail > 2 ? 10 : 4;
  const [a, b, c] = [5, 3.75, 3.6].map((r) => arch(0, r, 60, 60, r, k));
  reveal(out, 'stone', F, a, b, 0.32, 0.32, PALE);
  if (detail > 2) {
    reveal(out, 'stone', F, a, a, 0, 0.32, PALE);
    reveal(out, 'stone', F, b, b, 0.32, 0, SHADE);
    reveal(out, 'stone', F, b, c, 0.05, 0.05, DEEP);
  }
  pane(out, 'iron', F, ring(0, 61.3, 2.5, 2.5, n), 0.2, DEEP);
  hoop(out, 'iron', F, 0, 61.3, 2.2, 2.2, 0.34, 0.36, n, FACE);
  if (detail > 2) {
    for (const i of range(12)) {
      const t = (i * Math.PI) / 6,
        s = [Math.sin(t), Math.cos(t)];
      face(out, 'iron', [[1.35, -0.09], [2.08, -0.13], [2.08, 0.13], [1.35, 0.09]].map(([r, q]) => F.P(r * s[0] - q * s[1], 61.3 + r * s[1] + q * s[0], 0.27)), out3(F), FACE);
    }
    hoop(out, 'iron', F, 0, 61.3, 1.15, 1.15, 0.12, 0.28, 16, FACE, 0.2);
    for (const [t, l, w] of [[-0.38, 1.25, 0.13], [3.85, 1.9, 0.09]]) {
      const s = [Math.sin(t), Math.cos(t)];
      face(out, 'iron', [[-0.3, -w], [l, -w * 0.4], [l, w * 0.4], [-0.3, w]].map(([r, q]) => F.P(r * s[0] - q * s[1], 61.3 + r * s[1] + q * s[0], 0.4)), out3(F), BLACK);
    }
    pane(out, 'iron', F, ring(0, 61.3, 0.25, 0.25, 8), 0.42, BLACK);
  }
  // Shallow ribs up the shaft and slits between them.
  for (const u of [-4.7, -1.45, 1.45, 4.7]) stud(out, 'stone', F, u - (Math.abs(u) > 2 ? 1.35 : 0.5), u + (Math.abs(u) > 2 ? 1.35 : 0.5), 40.2, Math.abs(u) > 2 ? 60 : 58.5, 0, 0.22, STONE);
  stud(out, 'stone', F, -2.1, 2.1, 58.3, 58.8, 0, 0.42, PALE, { bottom: true });
  for (const [u, y, Y] of [[-2.75, 41, 42.2], [0, 41, 42.2], [2.75, 41, 42.2], [0, 45.5, 47], [-2.75, 48.5, 50], [2.75, 48.5, 50], [0, 52, 53.5], [-2.75, 55, 56.5], [2.75, 55, 56.5], [0, 56.9, 57.8]]) flat(out, 'glass', F, u - 0.24, u + 0.24, y, Y, 0.1, DARK);
  // Belfry: three deep arches on paired columns.
  stud(out, 'stone', F, -h, h, 66.4, 66.9, 0, 0.42, PALE, { bottom: true });
  for (const u of [-2.95, 0, 2.95]) {
    arched(out, F, u, 0.82, 67.2, 70.1, 1.42, 0.45, detail, { glass: DARK, bars: 0 });
    for (const s of detail > 2 ? [-1, 1] : []) {
      const [x, , z] = F.P(u + s * 1.12, 0, 0.12);
      lathe(out, 'stone', [x, z], [[67, 0.3, 0.3], [67.3, 0.24, 0.24], [69.5, 0.22, 0.22], [69.7, 0.34, 0.34], [70.1, 0.36, 0.36]], 8, PALE, { capTop: false });
    }
  }
  if (detail > 2) {
    for (const i of range(12)) stud(out, 'stone', F, -h + 0.25 + i * 1.04, -h + 0.8 + i * 1.04, 72.3, 73.2, 0.02, 0.8, PALE, { bottom: true, top: false });
  }
  // Parapet with five small arches.
  for (const i of range(5)) arched(out, F, -2.9 + i * 1.45, 0.3, 75.4, 76.7, 0.44, 0.1, Math.min(detail, 2), { glass: DARK, bars: 0 });
}

/** The clock tower from the terrace to the finial. */
function tower(out, detail) {
  const at = [0, -34.6],
    h = 6.1;
  const sq = (r) => rect(at[0] - r, at[1] - r, at[0] + r, at[1] + r);
  const S = (d, y, c = STONE) => [d, y, c];
  sweep(out, 'stone', sq(h), detail > 1 ? [S(0.15, -1.5), S(0.15, 33.6), S(0.35, 33.7, PALE), S(0.35, 34, PALE), S(0.15, 34.1, PALE), S(0.15, 38.6), S(0.3, 38.7, PALE), S(0.3, 39.4, DEEP), S(0.8, 39.7, SHADE), S(0.8, 40.1, PALE), S(0, 40.2, PALE), S(0, 73.2), S(0.95, 73.3, SHADE), S(1.2, 74.1, PALE), S(-0.4, 74.15, PALE)] : [S(0, -1.5), S(0, 39.4), S(0.7, 39.7, SHADE), S(0.7, 40.1, PALE), S(0, 40.2), S(0, 72.6), S(1.1, 73.2, SHADE), S(1.1, 74.1, PALE), S(-0.4, 74.15, PALE)], STONE);
  sweep(out, 'stone', sq(h - 0.45), detail > 1 ? [S(0, 74.1), S(0, 77.7), S(0.2, 77.8, PALE), S(0.2, 78.3, PALE), S(-0.6, 78.35, PALE)] : [S(0, 74.1), S(0, 78.3)], STONE);
  // Pyramid.
  const base = sq(h - (detail > 1 ? 1 : 0.45)),
    tip = sq(0.45);
  for (const i of range(4)) {
    const j = (i + 1) % 4;
    quad4(out, 'slate', [base[i][0], 78.32, base[i][1]], [base[j][0], 78.32, base[j][1]], [tip[j][0], 92.6, tip[j][1]], [tip[i][0], 92.6, tip[i][1]], SLATE);
  }
  if (detail > 1) sweep(out, 'iron', tip, [[0, 92.4], [0.3, 92.6], [0.3, 93], [-0.2, 93.3]], COPPER);
  lathe(out, 'iron', at, detail > 1 ? [[92.6, 0.5, 0.5], [93.6, 0.22, 0.22], [95, 0.12, 0.12], [95.15, 0.3, 0.3], [95.45, 0.3, 0.3], [95.6, 0.05, 0.05], [96.5, 0.03, 0.03]] : [[92.6, 0.5, 0.5], [95.6, 0.08, 0.08]], detail > 1 ? 8 : 3, COPPER);
  if (detail === 0) for (const F of sides(...at, h)) {
    pane(out, 'iron', F, ring(0, 61.3, 2.4, 2.4, 5), 0.14, FACE);
    flat(out, 'glass', F, -3.8, 3.8, 67.2, 71.4, 0.14, DARK);
  }
  else for (const F of sides(...at, h)) towerFace(out, F, h, detail);
  // Four corner turrets.
  for (const i of range(4)) {
    const [x, z] = sq(h - 0.55)[i];
    if (detail < 2) {
      lathe(out, 'stone', [x, z], [[74.1, 1.15, 1.15], [80.3, 1.15, 1.15]], 4, STONE, { capTop: false, rotation: Math.PI / 4 });
      lathe(out, 'slate', [x, z], [[80.3, 1.4, 1.4], [83.2, 0.1, 0.1]], 4, SLATE, { rotation: Math.PI / 4 });
      continue;
    }
    const n = detail > 2 ? 12 : 8;
    lathe(out, 'stone', [x, z], [[74.1, 1.35, 1.35], [75, 1.35, 1.35], [75.1, 1.2, 1.2], [79.8, 1.2, 1.2], [80.1, 1.5, 1.5], [80.5, 1.5, 1.5], [80.55, 1.2, 1.2]], n, STONE, { capTop: false });
    const c = [];
    const m = detail > 2 ? 5 : 2;
    for (const q of range(m)) c.push([80.5 + (q * 2.5) / m, 1.35 * (1 - q / m) + 0.1], [80.5 + ((q + 0.9) * 2.5) / m, 1.35 * (1 - (q + 0.65) / m) + 0.1]);
    turned(out, 'slate', [x, z], c, n, SLATE, { capTop: true });
    lathe(out, 'iron', [x, z], [[82.8, 0.1, 0.1], [83.5, 0.05, 0.05], [83.6, 0.16, 0.16], [83.9, 0.05, 0.05]], 5, COPPER);
    if (detail > 2) for (const k of range(6)) flat(out, 'stone', tangent([x, z], 1.2 * Math.cos(Math.PI / 12), k * 60 + 15), -0.13, 0.13, 76.2, 79, 0.05, DEEP);
  }
  if (detail === 0) return;
  // The lower part of the front: one tall arch, the date, three small windows and a carved band.
  const F = facade([at[0], at[1] - h - 0.15], [-1, 0]);
  if (detail === 1) return flat(out, 'glass', F, -1.6, 1.6, 17, 30, 0.14, GLASS);
  for (const s of [-1, 1]) {
    sash(out, F, s * 0.82, 1.25, 17.2, 19.4, detail);
    sash(out, F, s * 0.82, 1.25, 20.6, 23.8, detail);
    sash(out, F, s * 0.82, 1.25, 25.3, 28, detail);
  }
  flat(out, 'stone', F, -1.65, 1.65, 24.1, 25, 0.12, SHADE);
  arched(out, F, 0, 1.65, 28.2, 28.5, 3, 0.4, detail);
  for (const s of [-1, 1]) stud(out, 'stone', F, s * 2.3 - 0.75, s * 2.3 + 0.75, 27.9, 28.5, 0, 0.45, PALE, { bottom: true });
  for (const u of [-2.6, 0, 2.6]) {
    arched(out, F, u, 0.62, 34.7, 36.5, 0.95, 0.25, detail);
    if (detail > 2) stud(out, 'stone', F, u - 0.8, u + 0.8, 34.4, 34.7, 0, 0.25, PALE);
  }
  if (detail > 2) {
    // "ANNO DOMINI MDCCCXCVII" as a line of raised strokes, and the leafy band.
    for (const i of range(22)) if (i !== 4 && i !== 11) flat(out, 'stone', F, -4.3 + i * 0.4, -4.08 + i * 0.4, 32.5, 33.1, 0.1, SHADE);
    for (const G of [F, facade([at[0] - h - 0.15, at[1]], [0, 1]), facade([at[0] + h + 0.15, at[1]], [0, -1])]) for (const i of range(16)) pane(out, 'stone', G, ring(-5.6 + i * 0.75, 39.05, 0.28, 0.28, 6), 0.4, i % 2 ? PALE : SHADE);
  }
}

/** A block of open arches one storey high with a mezzanine and terrace: the main entrance and those of the side streets. */
function porch(out, F, half, d0, d1, n, step, detail, { parapet = 15 } = {}) {
  const P = F.P;
  const S = (d, y, c = BASE) => [d, y, c];
  if (detail < 2) {
    stud(out, 'stone', F, -half, half, -1.5, parapet, d0, d1, BASE);
    for (const i of range(n)) flat(out, 'glass', F, (i - (n - 1) / 2) * step - 2.4, (i - (n - 1) / 2) * step + 2.4, 0.4, 6.8, d1 + 0.14, DARK);
    return;
  }
  const r = 2.7,
    k = detail > 2 ? 8 : 4;
  const xs = range(n).map((i) => (i - (n - 1) / 2) * step);
  const edge = [-half, ...range(n - 1).map((i) => (xs[i] + xs[i + 1]) / 2), half];
  xs.forEach((u, i) => {
    const hole = arch(u, r, 0.9, 4.9, r, k);
    pierced(out, 'stone', F, edge[i], edge[i + 1], -1.5, 9.9, hole, d1, BASE);
    reveal(out, 'stone', F, hole, hole, d1, d1 - 3.2, SHADE);
    const outer = arch(u, Math.min(3.55, step / 2 - 0.05), 4.9, 4.9, Math.min(3.55, step / 2 - 0.05), k),
      inner = arch(u, r, 4.9, 4.9, r, k);
    reveal(out, 'stone', F, outer, inner, d1 + 0.35, d1 + 0.35, PALE);
    reveal(out, 'stone', F, inner, inner, d1 + 0.35, d1 - 0.05, SHADE);
    reveal(out, 'stone', F, outer, outer, d1, d1 + 0.35, PALE);
    // Back wall with a glazed door, floor and steps.
    pane(out, 'stone', F, hole, d1 - 3.2, STONE);
    flat(out, 'glass', F, u - 1.2, u + 1.2, 0.9, 3.9, d1 - 3.05, DARK);
    pane(out, 'glass', F, arch(u, 1.2, 4.15, 4.2, 1.2, k / 2), d1 - 3.05, DARK);
    face(out, 'stone', [P(u - r, 0.9, d1), P(u + r, 0.9, d1), P(u + r, 0.9, d1 - 3.2), P(u - r, 0.9, d1 - 3.2)], UP, SHADE);
    stairs(out, 'stone', F, u - r, u + r, 0, 0.92, d1, d1 + 1.4, detail > 2 ? 5 : 2, PALE);
    for (const s of [-1, 1]) {
      const v = u + s * (r + 0.42);
      stud(out, 'stone', F, v - 0.42, v + 0.42, -1.5, 1.5, d1, d1 + 1.5, PALE);
      stud(out, 'stone', F, v - 0.45, v + 0.45, 4.35, 4.95, d1, d1 + 0.6, PALE, { bottom: true });
      if (detail > 2) for (const q of [-0.2, 0.2]) {
        const [x, , z] = P(v + q, 0, d1 + 0.22);
        lathe(out, 'stone', [x, z], [[1.5, 0.24, 0.24], [1.7, 0.19, 0.19], [4, 0.17, 0.17], [4.35, 0.27, 0.27]], 8, PALE, { capTop: false });
      }
    }
    for (const s of n === 3 && i === 1 ? [-0.75, 0.75] : [-1.5, 0, 1.5]) sash(out, facadeAt(F, d1), u + s, 1.1, 10.9, 12.9, detail);
  });
  // Upper storey, strings, parapet, the ends and the terrace.
  flat(out, 'stone', F, -half, half, 9.9, parapet, d1, BASE);
  const G = facadeAt(F, d1);
  for (const [y, Y, d] of [[9.8, 10.3, 0.35], [BELT - 0.5, BELT, 0.55], [parapet - 0.25, parapet, 0.2]]) stud(out, 'stone', G, -half, half, y, Y, 0, d, PALE, { bottom: true });
  if (detail > 2) for (const i of range(Math.round(half * 1.4))) stud(out, 'stone', G, -half + 0.3 + i * 1.42, -half + 0.85 + i * 1.42, 13, 13.5, 0, 0.4, PALE, { bottom: true, top: false });
  for (const s of [-1, 1]) {
    face(out, 'stone', [P(s * half, -1.5, d0), P(s * half, -1.5, d1), P(s * half, parapet, d1), P(s * half, parapet, d0)], [s * F.along[0], 0, s * F.along[1]], BASE);
  }
  face(out, 'stone', [P(-half, parapet, d1 - 0.5), P(half, parapet, d1 - 0.5), P(half, parapet, d1), P(-half, parapet, d1)], UP, PALE);
  face(out, 'stone', [P(-half, BELT, d1 - 0.5), P(half, BELT, d1 - 0.5), P(half, parapet, d1 - 0.5), P(-half, parapet, d1 - 0.5)], out3(F, -1), BASE);
  face(out, 'iron', [P(-half, BELT, d0), P(half, BELT, d0), P(half, BELT, d1), P(-half, BELT, d1)], UP, DECK);
}
/** The same facade moved `d` outward. */
const facadeAt = (F, d) => ({ ...F, P: (u, y, e = 0) => F.P(u, y, d + e) });

function build(out, detail) {
  const at = (o) => placed(out, { x: CX, z: CZ, ...o });
  quarter(at({}), detail, 1);
  quarter(at({ flip: true }), detail, 1);
  quarter(at({ turn: 180 }), detail, -1);
  quarter(at({ turn: 180, flip: true }), detail, -1);
  const c = at({});
  if (detail) {
    // The middle bays that lie on the axes.
    bay(c, facade([0, 39.9], [1, 0]), 0, detail);
    dormer(c, facade([0, 39.9], [1, 0]), 0, 2.8, -0.1, 3.4, detail, { body: 2.7, rise: 3 });
    for (const s of [-1, 1]) {
      const F = facade([s * 26.4, 0], [0, -s]);
      bay(c, F, 0, detail, { low: false });
      dormer(c, F, 0, 2.8, -0.1, 2.4, detail, { body: 2.7, rise: 3 });
    }
  }
  roofs(c, detail);
  tower(c, detail);
  porch(c, facade([0, -39.9], [-1, 0]), 14.4, 0, 7.2, 3, 8, detail);
  for (const s of [-1, 1]) porch(c, facade([s * 26.4, 0], [0, -s]), 9, 0, 4.2, 2, 7.6, detail);
  // The low block and steps of the south court.
  block(c, 'stone', -14, 40, 14, 50, -1.5, 5.6, BASE, { topSlot: 'iron', topColor: DECK });
  if (detail) {
    block(c, 'stone', -14.8, 49.9, 14.8, 52.6, -1.5, 3.6, PALE);
    const F = facade([0, 50], [1, 0]);
    for (const u of [-10.4, -5.2, 0, 5.2, 10.4]) flat(c, 'glass', F, u - 1.6, u + 1.6, 3.7, 5.1, 0.12, GLASS);
  }
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'slate', 'iron', 'glass'] });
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
