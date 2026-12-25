/**
 * Mount Vernon, George Washington's house above the Potomac: the wooden mansion with its bevelled boards sanded to look like stone,
 * the red shingled hip roof with dormers, chimneys and the eight-sided cupola with its dove of peace, the two-storey piazza of
 * eight square columns toward the river, and the two curved colonnades leading to the kitchen and the servants' hall.
 *
 * Frame (footprint.json): +Z faces the Potomac, +X runs north along the house. Y = 0 is 37.9 m above the sea. Roofs, dormers and
 * chimneys are read off the 2018 airborne laser survey (0.4 m grid), the west front off a photograph scaled to the mapped length.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam, loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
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
  boards: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.85 },
  trim: { slot: 'trim', graph: 'concrete_plain', roughness: 0.7 },
  roof: { slot: 'roof', graph: 'slate', roughness: 0.85 },
  brick: { slot: 'foundation', graph: 'brick', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};

const WALL = rgb('ddd3bd'),
  WHITE = rgb('ebe5d8'),
  SHADE = rgb('b9b09c');
const RED = rgb('8f463e');
const BRICK = rgb('8e6350'),
  PAVE = rgb('b5a896');
const GREEN = rgb('2f4a3f'),
  FRIEZE = rgb('54695c'),
  DOOR = rgb('6e4a40');
const GLASS = rgb('55636b'),
  GOLD = rgb('c79a3e'),
  LEAD = rgb('6f7470');

const FOOT = -1.4,
  EAVE = 7.1,
  HX = 14.5, // half length of the house
  W0 = -5.8, // west wall
  E0 = 4, // east wall, under the piazza
  PZ = 8.75; // outer face of the piazza
const south = (z, x = -HX) => facade([x, z], [0, 1]),
  north = (z, x = HX) => facade([x, z], [0, -1]);

/** A sash window: glass, frame, bars; shutters folded back beside it. */
function sash(out, F, u, low, top, half, detail, { shutters = 0, lights = [2, 3], sill = true, d = 0 } = {}) {
  if (detail < 1) return;
  flat(out, 'glass', F, u - half, u + half, low, top, d + (detail < 2 ? 0.08 : 0.03), GLASS);
  if (shutters) for (const s of [-1, 1]) {
    const a = u + s * (half + 0.09),
      b = u + s * (half + 0.09 + shutters);
    if (detail < 3) flat(out, 'trim', F, Math.min(a, b), Math.max(a, b), low - 0.03, top + 0.03, d + 0.08, GREEN);
    else stud(out, 'trim', F, Math.min(a, b), Math.max(a, b), low - 0.03, top + 0.03, d, d + 0.08, GREEN);
  }
  if (detail < 2) return;
  const f = 0.09;
  for (const [a, b, c, e] of [[u - half - f, u - half, low - f, top + f], [u + half, u + half + f, low - f, top + f], [u - half, u + half, top, top + f], [u - half, u + half, low - f, low]])
    if (detail > 2) stud(out, 'trim', F, a, b, c, e, d, d + 0.07, WHITE);
    else flat(out, 'trim', F, a, b, c, e, d + 0.07, WHITE);
  if (detail > 2 && sill) stud(out, 'trim', F, u - half - 0.18, u + half + 0.18, low - 0.17, low - f, d, d + 0.16, WHITE, { bottom: true });
  const [n, m] = lights;
  flat(out, 'trim', F, u - half, u + half, (low + top) / 2 - 0.035, (low + top) / 2 + 0.035, d + 0.06, WHITE);
  if (detail < 3) return;
  for (const i of range(n)) flat(out, 'trim', F, u - half + (2 * half * (i + 1)) / (n + 1) - 0.02, u - half + (2 * half * (i + 1)) / (n + 1) + 0.02, low, top, d + 0.045, WHITE);
  for (const i of range(m)) flat(out, 'trim', F, u - half, u + half, low + ((top - low) * (i + 1)) / (m + 1) - 0.02, low + ((top - low) * (i + 1)) / (m + 1) + 0.02, d + 0.05, WHITE);
}

/** A panelled door between posts, with a light over it or a pediment. */
function door(out, F, u, low, top, half, detail, { transom = 0, pedimentTop = 0 } = {}) {
  if (detail < 1) return;
  flat(out, 'trim', F, u - half, u + half, low, top, detail < 2 ? 0.08 : 0.04, DOOR);
  if (transom) {
    flat(out, 'glass', F, u - half * 0.95, u + half * 0.95, top + 0.35, transom, detail < 2 ? 0.08 : 0.04, GLASS);
    if (detail > 1) {
      for (const [y, Y] of [[top, top + 0.35], [transom, transom + 0.12]]) flat(out, 'trim', F, u - half - 0.12, u + half + 0.12, y, Y, 0.06, WHITE);
      if (detail > 2) for (const v of [-0.16, 0.16]) flat(out, 'trim', F, u + v - 0.02, u + v + 0.02, top + 0.35, transom, 0.07, WHITE);
    }
  }
  if (detail < 2) return;
  for (const s of [-1, 1]) {
    const a = pedimentTop ? 0.3 : 0.12;
    stud(out, 'trim', F, u + s * (half + a / 2) - a / 2, u + s * (half + a / 2) + a / 2, low, pedimentTop ? 3.15 : transom || top, 0, pedimentTop ? 0.16 : 0.08, WHITE, { top: false });
  }
  if (detail > 2) for (const y of [0.3, 0.62]) for (const v of [-0.24, 0.24]) flat(out, 'trim', F, u + v - 0.16, u + v + 0.16, low + (top - low) * y, low + (top - low) * (y + 0.26), 0.055, DOOR);
  if (pedimentTop) {
    stud(out, 'trim', F, u - half - 0.42, u + half + 0.42, 3.15, 3.42, 0, 0.3, WHITE, { bottom: true });
    const h = half + 0.45;
    tri(out, 'trim', F.P(u - h, 3.42, 0.3), F.P(u + h, 3.42, 0.3), F.P(u, pedimentTop, 0.3), WHITE);
    for (const s of [-1, 1]) face(out, 'trim', [F.P(u + s * h, 3.42, 0), F.P(u + s * h, 3.42, 0.3), F.P(u, pedimentTop, 0.3), F.P(u, pedimentTop, 0)], UP, WHITE);
  }
}

/** A dormer: `F` is the facade of its front, `back` how far its roof runs into the slope. */
function dormer(out, F, u, foot, detail, { half = 0.6, eave = 1.45, rise = 0.62, back = 3, light = true } = {}) {
  const P = F.P,
    y = foot + eave,
    Y = y + rise;
  if (detail < 1) return;
  if (detail < 2) {
    pane(out, 'trim', F, [[u - half, foot - 0.3], [u - half, y], [u, Y], [u + half, y], [u + half, foot - 0.3]], 0, WHITE);
    flat(out, 'glass', F, u - 0.36, u + 0.36, foot + 0.2, y - 0.1, 0.06, GLASS);
  } else {
    pane(out, 'trim', F, [[u - half, foot - 0.3], [u - half, y], [u, Y], [u + half, y], [u + half, foot - 0.3]], 0, WHITE);
    if (light) sash(out, F, u, foot + 0.18, y - 0.1, 0.36, detail, { lights: [1, 2], sill: false });
  }
  for (const s of [-1, 1]) {
    const e = half + (detail > 1 ? 0.14 : 0),
      k = rise / half,
      t = detail > 1 ? 0.14 : 0;
    face(out, 'trim', [P(u + s * half, foot - 0.3, 0), P(u + s * half, y, 0), P(u + s * half, y, -back), P(u + s * half, foot - 0.3, -back)], [F.along[0] * s, 0, F.along[1] * s], WALL);
    face(out, 'roof', [P(u + s * e, y - (e - half) * k + 0.05, t), P(u, Y + 0.05, t), P(u, Y + 0.05, -back), P(u + s * e, y - (e - half) * k + 0.05, -back)], UP, RED);
    if (detail > 2) {
      face(out, 'trim', [P(u + s * e, y - (e - half) * k + 0.05, t), P(u, Y + 0.05, t), P(u, Y - 0.12, t), P(u + s * e, y - (e - half) * k - 0.08, t)], out3(F), WHITE);
      face(out, 'trim', [P(u + s * e, y - (e - half) * k - 0.08, t), P(u, Y - 0.12, t), P(u, Y - 0.12, -0.2), P(u + s * e, y - (e - half) * k - 0.08, -back)], DOWN, WHITE);
    }
  }
}

/** A brick chimney with a stepped head. */
function chimney(out, x0, z0, x1, z1, y, Y, detail) {
  block(out, 'brick', x0, z0, x1, z1, y, detail > 1 ? Y - 0.5 : Y, BRICK);
  if (detail < 2) return;
  block(out, 'brick', x0 - 0.07, z0 - 0.07, x1 + 0.07, z1 + 0.07, Y - 0.5, Y - 0.12, BRICK, { bottom: true });
  block(out, 'brick', x0, z0, x1, z1, Y - 0.12, Y, BRICK);
  if (detail > 2) quad4(out, 'trim', [x0 + 0.2, Y + 0.02, z1 - 0.2], [x1 - 0.2, Y + 0.02, z1 - 0.2], [x1 - 0.2, Y + 0.02, z0 + 0.2], [x0 + 0.2, Y + 0.02, z0 + 0.2], SHADE);
}

const SLOPE = (10.9 - EAVE) / 6.1;

/** The mansion: body, roof, fronts, piazza, cupola. */
function mansion(out, detail) {
  const box = rect(-HX, W0, HX, E0);
  extrude(out, 'boards', box, detail > 1 ? 0.45 : FOOT, 6.95, WALL, { top: false });
  if (detail > 1) sweep(out, 'brick', box, [[-0.02, FOOT], [0.04, FOOT], [0.04, 0.4], [-0.02, 0.45]], BRICK);
  // Roof: hips at both ends, the river slope running on, flatter, over the piazza.
  const ZR = -0.2,
    XR = 8.3,
    o = 0.55,
    [xw, zw, ze, yk, zk] = [HX + o, W0 - o, PZ + o, 8.05, 4.2];
  const xk = XR + ((10.9 - yk) / (10.9 - EAVE)) * (xw - XR);
  const put = (...p) => face(out, 'roof', p, UP, RED);
  put([-xw, EAVE, zw], [xw, EAVE, zw], [XR, 10.9, ZR], [-XR, 10.9, ZR]);
  put([-xk, yk, zk], [xk, yk, zk], [XR, 10.9, ZR], [-XR, 10.9, ZR]);
  put([-xw, EAVE, ze], [xw, EAVE, ze], [xk, yk, zk], [-xk, yk, zk]);
  for (const s of [-1, 1]) {
    put([s * xw, EAVE, zw], [s * xw, EAVE, zk], [s * XR, 10.9, ZR]);
    put([s * xw, EAVE, zk], [s * xk, yk, zk], [s * XR, 10.9, ZR]);
    put([s * xw, EAVE, zk], [s * xw, EAVE, ze], [s * xk, yk, zk]);
  }
  const eave = rect(-HX, W0, HX, PZ);
  if (detail < 2) sweep(out, 'trim', eave, [[-0.02, 6.55], [o, EAVE - 0.2], [o, EAVE]], WHITE);
  else {
    sweep(out, 'trim', eave, [[0.02, 6.35], [0.06, 6.4], [0.06, 6.62], [0.2, 6.7], [0.2, 6.74, SHADE], [o - 0.05, 6.78, SHADE], [o, 6.85], [o, EAVE]], WHITE);
    if (detail > 2) for (const i of range(4)) brackets(out, wallFace(eave[i], eave[(i + 1) % 4]), 6.8, 0.13, 0.06, 0.38, 0.42, 0.2, WHITE);
  }
  // Ceiling, beam and floor of the piazza.
  quad4(out, 'trim', [-HX, 6.5, E0], [HX, 6.5, E0], [HX, 6.5, PZ - 0.1], [-HX, 6.5, PZ - 0.1], WHITE);
  sweep(out, 'trim', [[-HX, E0], [-HX, PZ], [HX, PZ], [HX, E0]], [[-0.5, 6.5], [-0.5, 6.05], [0, 6.05], [0, 6.6]], WHITE, { closed: false });
  block(out, 'brick', -HX - 0.1, E0 - 0.1, HX + 0.1, PZ + 0.15, FOOT, 0.42, PAVE);
  // Eight square columns, engaged ones against the wall.
  for (const i of range(8)) {
    const x = -HX + 0.32 + ((2 * HX - 0.64) * i) / 7,
      z = PZ - 0.32;
    if (detail < 2) block(out, 'trim', x - 0.27, z - 0.27, x + 0.27, z + 0.27, 0.4, 6.1, WHITE, { top: false });
    else {
      const r = 0.28;
      block(out, 'trim', x - r - 0.09, z - r - 0.09, x + r + 0.09, z + r + 0.09, 0.4, 0.72, WHITE);
      loft(out, 'trim', [[0.72, r], [5.6, r * 0.88]].map(([y, h]) => [[x - h, y, z - h], [x - h, y, z + h], [x + h, y, z + h], [x + h, y, z - h]]), WHITE, { cap: false });
      block(out, 'trim', x - r, z - r, x + r, z + r, 5.6, 5.72, WHITE, { bottom: true });
      block(out, 'trim', x - r * 0.9, z - r * 0.9, x + r * 0.9, z + r * 0.9, 5.72, 5.88, WHITE, { top: false });
      block(out, 'trim', x - r - 0.09, z - r - 0.09, x + r + 0.09, z + r + 0.09, 5.88, 6.06, WHITE, { bottom: true });
      if (detail > 2) for (const F of sides(x, z, r * 0.95)) {
        for (const [a, b, y, Y] of [[-0.17, -0.13, 0.95, 5.3], [0.13, 0.17, 0.95, 5.3], [-0.13, 0.13, 0.95, 1], [-0.13, 0.13, 5.25, 5.3]]) flat(out, 'trim', F, a, b, y, Y, 0.03, SHADE);
      }
    }
  }
  if (detail > 1) for (const s of [-1, 1]) block(out, 'trim', s * (HX - 0.28) - 0.28, E0 - 0.02, s * (HX - 0.28) + 0.28, E0 + 0.26, 0.4, 6.1, WHITE, { top: false });

  // West front.
  const A = facade([0, W0], [-1, 0]),
    up = [-11.9, -8.9, -4.86, -2.3, 0, 3.42, 5.76, 8.85, 11.9];
  const B = facade([0, E0], [1, 0]);
  if (detail === 0) {
    for (const F of [A, B]) for (const [y, Y] of [[1.8, 3.8], [5.2, 6.4]]) flat(out, 'trim', F, -12.6, 12.6, y, Y, 0.06, SHADE);
  }
  for (const u of up) sash(out, A, u, 5.28, 6.38, 0.36, detail, { shutters: 0.32, lights: [2, 1] });
  for (const u of [-11.9, -4.8, -2.3, 3.46, 5.78, 11.95]) sash(out, A, u, 1.8, 3.72, 0.42, detail, { shutters: 0.38 });
  for (const u of [-8.9, 8.85]) door(out, A, u, 0.75, 2.75, 0.45, detail, { transom: 3.85 });
  door(out, A, 0, 0.72, 2.98, 0.52, detail, { pedimentTop: 4.05 });
  // Pediment over the middle with its oval window.
  const D = facade([0, W0 - 0.5], [-1, 0]),
    ph = 4.95;
  const pd = 5;
  for (const s of [-1, 1]) face(out, 'roof', [D.P(s * ph, 7.02, 0.12), D.P(0, 9.4, 0.12), D.P(0, 9.4, -pd), D.P(s * ph, 7.02, -pd)], UP, RED);
  tri(out, 'boards', D.P(-ph + 0.1, 6.95, -0.15), D.P(ph - 0.1, 6.95, -0.15), D.P(0, 9.28, -0.15), WALL);
  if (detail) for (const s of [-1, 1]) {
    face(out, 'trim', [D.P(s * ph, 6.98, 0.12), D.P(0, 9.38, 0.12), D.P(0, 9.08, 0.12), D.P(s * (ph - 0.62), 6.98, 0.12)], out3(D), WHITE);
    if (detail > 1) face(out, 'trim', [D.P(s * (ph - 0.62), 6.98, 0.12), D.P(0, 9.08, 0.12), D.P(0, 9.08, -0.15), D.P(s * (ph - 0.62), 6.98, -0.15)], DOWN, SHADE);
  }
  if (detail > 1) {
    oculus(out, D, 0, 7.95, 0.62, 0.44, detail, { rim: 0.14, color: WHITE, glass: GLASS, d: 0 });
    if (detail > 2) for (const i of range(16)) {
      const a = (i * Math.PI) / 8;
      const [c, s] = [Math.cos(a) * 0.92, Math.sin(a) * 0.74];
      flat(out, 'trim', D, c - 0.08, c + 0.08, 7.95 + s - 0.08, 7.95 + s + 0.08, -0.08, WHITE);
    }
  } else if (detail) flat(out, 'glass', D, -0.6, 0.6, 7.55, 8.35, -0.08, GLASS);

  // River front under the piazza.
  for (const u of up) sash(out, B, -u, 4.75, 5.85, 0.3, detail, { lights: [1, 1] });
  for (const u of [-12, -5.8, -3.4, 3.4, 5.8, 12]) sash(out, B, u, 1.35, 3.6, 0.42, detail, { shutters: 0.38 });
  for (const u of [-8.9, 8.9]) door(out, B, u, 0.45, 2.75, 0.45, detail);
  door(out, B, 0, 0.45, 2.98, 0.52, detail, { pedimentTop: 4.05 });

  // South end: two bays. North end: the Venetian window of the New Room.
  const S = south(-0.9),
    N = north(-0.9);
  for (const u of [-2.1, 1.55]) {
    sash(out, S, u, 5.1, 6.25, 0.38, detail, { lights: [2, 1] });
    sash(out, S, u, 1.7, 3.65, 0.42, detail, { shutters: 0.38 });
  }
  if (detail === 1) flat(out, 'glass', N, -1.4, 1.4, 1.5, 4.6, 0.08, GLASS);
  if (detail > 1) {
    const mid = arch(0, 0.6, 1.5, 4.1, 0.6, detail > 2 ? 5 : 2);
    pane(out, 'glass', N, mid, 0.05, GLASS);
    reveal(out, 'trim', N, arch(0, 0.78, 1.5, 4.1, 0.78, detail > 2 ? 5 : 2), mid, 0.22, 0.22, WHITE);
    for (const s of [-1, 1]) {
      flat(out, 'glass', N, s * 1.45 - 0.27, s * 1.45 + 0.27, 1.5, 3.55, 0.05, GLASS);
      for (const c of [0.96, 1.94]) stud(out, 'trim', N, s * c - 0.19, s * c + 0.19, 1.5, 3.65, 0, 0.26, WHITE, { top: false });
      stud(out, 'trim', N, s * 1.45 - 0.75, s * 1.45 + 0.75, 3.65, 4.05, 0, 0.34, WHITE, { bottom: true });
      const h = 0.86;
      const c = s * 1.45;
      tri(out, 'trim', N.P(c - h, 4.05, 0.38), N.P(c + h, 4.05, 0.38), N.P(c, 4.6, 0.38), WHITE);
      for (const k of [-1, 1]) face(out, 'trim', [N.P(c + k * h, 4.05, 0), N.P(c + k * h, 4.05, 0.38), N.P(c, 4.6, 0.38), N.P(c, 4.6, 0)], UP, WHITE);
      if (detail > 2) for (const y of [2, 2.5, 3]) flat(out, 'trim', N, c - 0.27, c + 0.27, y - 0.02, y + 0.02, 0.07, WHITE);
    }
    stud(out, 'trim', N, -2.3, 2.3, 1.2, 1.5, 0, 0.34, WHITE, { bottom: true });
    stud(out, 'trim', N, -0.14, 0.14, 4.6, 5.05, 0.1, 0.42, WHITE, { bottom: true });
    if (detail > 2) {
      for (const v of [-0.3, 0, 0.3]) flat(out, 'trim', N, v - 0.02, v + 0.02, 1.5, 4.1 + Math.sqrt(0.36 - v * v) * 0.95, 0.08, WHITE);
      for (const y of [2, 2.5, 3, 3.5, 4.1]) flat(out, 'trim', N, -0.6, 0.6, y - 0.02, y + 0.02, 0.09, WHITE);
    }
  }
  // Cellar entrances at both ends.
  for (const F of [south(3), north(3)]) {
    if (!detail) break;
    const e = 1.25;
    stud(out, 'boards', F, -e, e, FOOT, 1.95, 0, 1.6, WALL, { top: false });
    pane(out, 'boards', F, [[-e, 1.9], [0, 2.72], [e, 1.9]], 1.6, WALL);
    for (const s of [-1, 1]) face(out, 'roof', [F.P(s * (e + 0.15), 1.85, 1.75), F.P(0, 2.8, 1.75), F.P(0, 2.8, 0), F.P(s * (e + 0.15), 1.85, 0)], UP, RED);
    if (detail > 1) {
      flat(out, 'trim', F, -0.75, 0.75, 0, 1.72, 1.66, WHITE);
      if (detail > 2) flat(out, 'trim', F, -0.02, 0.02, 0, 1.72, 1.7, SHADE);
      if (detail > 2) for (const s of [-1, 1]) stud(out, 'trim', F, s * 0.95 - 0.12, s * 0.95 + 0.12, 0, 1.85, 1.6, 1.72, WHITE);
      stud(out, 'trim', F, -e - 0.12, e + 0.12, 1.8, 1.98, 1.6, 1.78, WHITE, { bottom: true });
    }
  }
  // Dormers, chimneys.
  const G = facade([0, -4.95], [-1, 0]);
  for (const u of [-7.05, 7.05]) dormer(out, G, u, 7.95, detail, { back: 2.6 });
  const R = facade([0, 3.75], [1, 0]);
  for (const u of [-6.9, 0, 6.9]) dormer(out, R, u, 8.2, detail, { eave: 1.3, rise: 0.55, back: 2.6 });
  for (const F of [south(-0.2, -13.2), north(-0.2, 13.2)]) dormer(out, F, 0, 8.05, detail, { half: 0.75, eave: 1.1, rise: 0.6, back: 3.2 });
  chimney(out, -8, -1.35, -6.95, 1.15, 9.4, 12.65, detail);
  chimney(out, 7.1, -1.35, 8.15, 1.15, 9.4, 12.65, detail);
  // Cupola.
  const C = [0, -0.25],
    oct = (r) => range(8).map((i) => [C[0] + r * Math.cos(((i + 0.5) * Math.PI) / 4), C[1] + r * Math.sin(((i + 0.5) * Math.PI) / 4)]);
  const ring8 = (list, slot, color) => {
    for (const i of range(list.length - 1)) {
      const [[y, r], [Y, q]] = [list[i], list[i + 1]],
        [a, b] = [oct(r), oct(q)];
      for (const k of range(8)) {
        const n = (k + 1) % 8,
          c = ((k + 1) * Math.PI) / 4;
        const p = q < 0.02 ? [[a[k][0], y, a[k][1]], [a[n][0], y, a[n][1]], [C[0], Y, C[1]]] : [[a[k][0], y, a[k][1]], [a[n][0], y, a[n][1]], [b[n][0], Y, b[n][1]], [b[k][0], Y, b[k][1]]];
        const flatish = Math.abs(Y - y) < 0.01;
        face(out, slot, p, flatish ? (q > r ? DOWN : UP) : [Math.cos(c), r > q ? 0.3 : 0, Math.sin(c)], color);
      }
    }
  };
  if (detail < 2) {
    ring8([[9.6, 1.25], [13.35, 1.25]], 'trim', WHITE);
    ring8(detail ? [[13.35, 1.5], [13.8, 0.7], [15.2, 0.01]] : [[13.35, 1.5], [15.4, 0.01]], 'roof', RED);
    if (detail) for (const F of faces(C, 1.25, 8, Math.PI / 8)) flat(out, 'glass', F, -0.33, 0.33, 11.4, 12.65, 0.05, GLASS);
  } else {
    ring8([[9.6, 1.3], [11.05, 1.24]], 'boards', WALL);
    ring8([[11.05, 1.32], [11.2, 1.32], [11.25, 1.18], [12.85, 1.18], [12.9, 1.24], [13.05, 1.28], [13.1, 1.45], [13.25, 1.52], [13.35, 1.52]], 'trim', WHITE);
    ring8([[13.35, 1.52], [13.55, 1.05], [13.85, 0.66], [14.3, 0.32]], 'roof', RED);
    turned(out, 'trim', C, [[14.25, 0.34], [14.4, 0.36], [14.55, 0.2], [15.2, 0.08], [15.35, 0.06]], detail > 2 ? 10 : 6, WHITE);
    turned(out, 'trim', C, [[15.3, 0.05], [15.42, 0.17], [15.58, 0.23], [15.74, 0.17], [15.85, 0.03]], detail > 2 ? 12 : 6, GOLD);
    for (const F of faces(C, 1.18, 8, Math.PI / 8)) {
      flat(out, 'glass', F, -0.32, 0.32, 11.4, 12.7, 0.02, GLASS);
      if (detail > 2) {
        for (const s of [-1, 1]) stud(out, 'trim', F, s * 0.38 - 0.05, s * 0.38 + 0.05, 11.25, 12.85, 0, 0.07, WHITE, { top: false });
        flat(out, 'trim', F, -0.02, 0.02, 11.4, 12.7, 0.04, WHITE);
        for (const y of [11.83, 12.05, 12.27]) flat(out, 'trim', F, -0.32, 0.32, y - 0.02, y + 0.02, 0.045, WHITE);
      }
    }
    // Weathervane: the dove of peace.
    strut(out, 'trim', [C[0], 15.8, C[1]], [C[0], 17, C[1]], 0.05, LEAD);
    if (detail > 2) {
      const V = facade([C[0], C[1]], [0.8, 0.6]);
      strut(out, 'trim', V.P(-0.35, 16.35, 0), V.P(0.35, 16.35, 0), 0.04, LEAD);
      for (const k of [0, 1]) {
        const T = k ? facade([C[0], C[1]], [-0.8, -0.6]) : V,
          m = k ? -1 : 1;
        pane(out, 'trim', T, [[-0.62, 17.05], [-0.1, 17.25], [0.5, 17.12], [0.62, 17], [0.1, 16.95]].map(([u, y]) => [u * m, y]).sort((a, b) => a[0] - b[0]), 0.02, GOLD);
        pane(out, 'trim', T, [[-0.15, 17.15], [-0.35, 17.55], [0.2, 17.18]].map(([u, y]) => [u * m, y]).sort((a, b) => a[0] - b[0]), 0.03, GOLD);
      }
    }
  }
  // Steps of the west doors.
  if (detail > 1) {
    stairs(out, 'trim', A, -1.3, 1.3, 0.1, 0.7, 0.45, 1.3, 3, PAVE);
    block(out, 'trim', -1.3, W0 - 0.46, 1.3, W0, FOOT, 0.7, PAVE);
    for (const u of [-8.9, 8.85]) block(out, 'trim', -u - 2.8, W0 - 1.3, -u + 2.8, W0, FOOT, 0.7, PAVE);
  } else if (detail) for (const x of [-8.85, 0, 8.9]) block(out, 'trim', x - 1.6, W0 - 1.3, x + 1.6, W0, FOOT, 0.7, PAVE);
}

/** Kitchen or servants' hall: `s` = -1 south, 1 north; the courtyard front looks toward the axis. */
function wing(out, s, detail) {
  const [x0, x1, z0, z1] = [s < 0 ? -25.3 : 18.9, s < 0 ? -17.6 : 26.5, -26.1, -13.4],
    mx = (x0 + x1) / 2,
    hx = (x1 - x0) / 2,
    y = 3.95,
    Y = 8.05;
  extrude(out, 'boards', rect(x0, z0, x1, z1), detail > 1 ? 0.15 : FOOT, y, WALL, { top: false });
  if (detail > 1) sweep(out, 'brick', rect(x0, z0, x1, z1), [[-0.02, FOOT], [0.04, FOOT], [0.04, 0.1], [-0.02, 0.15]], BRICK);
  const o = detail > 1 ? 0.3 : 0.15,
    k = (Y - y) / hx;
  for (const e of [-1, 1]) {
    face(out, 'roof', [[mx + e * (hx + o), y - o * k + 0.12, z0 - 0.12], [mx, Y + 0.12, z0 - 0.12], [mx, Y + 0.12, z1 + 0.12], [mx + e * (hx + o), y - o * k + 0.12, z1 + 0.12]], UP, RED);
    if (detail > 1) {
      const F = e > 0 ? facade([x1, (z0 + z1) / 2], [0, -1]) : facade([x0, (z0 + z1) / 2], [0, 1]);
      stud(out, 'trim', F, z0 - z1 + 6.35, z1 - z0 - 6.35, y - 0.42, y - 0.1, 0, 0.27, WHITE, { bottom: true });
      if (detail > 2) brackets(out, { ...F, length: z1 - z0, P: (u, h, d) => F.P(u - (z1 - z0) / 2, h, d) }, y - 0.42, 0.12, 0, 0.18, 0.42, 0.2, WHITE);
    }
  }
  const front = facade([mx, z1], [1, 0]),
    rear = facade([mx, z0], [-1, 0]);
  for (const F of [front, rear]) {
    tri(out, 'boards', F.P(-hx, y - 0.02, 0), F.P(hx, y - 0.02, 0), F.P(0, Y, 0), WALL);
    if (detail > 1) for (const e of [-1, 1]) face(out, 'trim', [F.P(e * (hx + o), y - o * k + 0.12, 0.12), F.P(0, Y + 0.12, 0.12), F.P(0, Y - 0.14, 0.12), F.P(e * (hx + o), y - o * k - 0.12, 0.12)], out3(F), WHITE);
  }
  chimney(out, mx - 0.85, z0 + 0.05, mx + 0.85, z0 + 1.2, 6.4, 9.4, detail);
  chimney(out, mx - 0.85, z1 - 1.5, mx + 0.85, z1 - 0.2, 6.4, 9.4, detail);
  // Courtyard front.
  const F = s < 0 ? facade([x1, (z0 + z1) / 2], [0, -1]) : facade([x0, (z0 + z1) / 2], [0, 1]);
  if (detail) {
    for (const u of [-3.7, 3.7]) sash(out, F, u, 1.35, 3.2, 0.38, detail, { lights: [2, 3] });
    door(out, F, -0.2, 0.15, 2.3, 0.48, detail);
    const G = { ...F, P: (u, h, d = 0) => F.P(u, h, d - 1.05) };
    for (const u of [-3.6, 0, 3.6]) dormer(out, G, u, 5.15, detail, { half: 0.62, eave: 1.5, rise: 0.5, back: 1.9 });
    const back = s < 0 ? facade([x0, (z0 + z1) / 2], [0, 1]) : facade([x1, (z0 + z1) / 2], [0, -1]);
    for (const u of [-3.7, 0, 3.7]) sash(out, back, u, 1.35, 3.2, 0.38, detail, { lights: [2, 3] });
  } else flat(out, 'trim', F, -4.6, 4.6, 1.3, 3.2, 0.06, SHADE);
}

/** A covered way, drawn south of the axis: arcades on both sides under a roof falling outward. */
function colonnade(out, detail) {
  const n = pick(detail, 2, 5, 5, 5);
  // Quarter ellipses fitted to the mapped edges, from the house to the dependency.
  const at = (list, t) => {
    const f = t * (list.length - 1),
      i = Math.min(list.length - 2, Math.floor(f));
    return [list[i][0] + (list[i + 1][0] - list[i][0]) * (f - i), list[i][1] + (list[i + 1][1] - list[i][1]) * (f - i)];
  };
  const outer = [[-14.45, -3.2], [-16.1, -4.5], [-17.7, -6.4], [-18.95, -8.45], [-19.95, -10.7], [-20.7, -13.4]],
    inner = [[-12.6, -5.85], [-14.1, -7.15], [-15.4, -8.95], [-16.5, -11.1], [-17.35, -13.4]];
  const A = range(n + 1).map((i) => at(outer, i / n)),
    B = range(n + 1).map((i) => at(inner, i / n));
  const top = 4.3,
    low = 3.45;
  const grow = (p, q, d) => {
    const l = Math.hypot(p[0] - q[0], p[1] - q[1]);
    return [p[0] + ((p[0] - q[0]) / l) * d, p[1] + ((p[1] - q[1]) / l) * d];
  };
  for (const i of range(n)) {
    const [a, b, c, e] = [grow(A[i], B[i], 0.3), grow(A[i + 1], B[i + 1], 0.3), grow(B[i + 1], A[i + 1], 0.25), grow(B[i], A[i], 0.25)];
    face(out, 'roof', [[a[0], low, a[1]], [b[0], low, b[1]], [c[0], top, c[1]]], UP, RED);
    face(out, 'roof', [[a[0], low, a[1]], [c[0], top, c[1]], [e[0], top, e[1]]], UP, RED);
    face(out, 'trim', [[a[0], low - 0.12, a[1]], [b[0], low - 0.12, b[1]], [c[0], low - 0.12, c[1]], [e[0], low - 0.12, e[1]]], DOWN, WHITE);
    face(out, 'brick', [[A[i][0], 0.3, A[i][1]], [A[i + 1][0], 0.3, A[i + 1][1]], [B[i + 1][0], 0.3, B[i + 1][1]], [B[i][0], 0.3, B[i][1]]], UP, PAVE);
    for (const [p, q, inward] of [[A[i], A[i + 1], false], [B[i], B[i + 1], true]]) {
      let F = wallFace(p, q);
      const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2],
        o = inward ? [(A[i][0] + A[i + 1][0]) / 2, (A[i][1] + A[i + 1][1]) / 2] : [(B[i][0] + B[i + 1][0]) / 2, (B[i][1] + B[i + 1][1]) / 2];
      if (F.normal[0] * (m[0] - o[0]) + F.normal[1] * (m[1] - o[1]) < 0) F = wallFace(q, p);
      const L = F.length,
        Y = inward ? top : low;
      stud(out, 'trim', F, -0.05, L + 0.05, Y - 0.14, Y + 0.02, -0.25, 0.28, WHITE, { bottom: true, ends: false });
      if (detail < 1) {
        flat(out, 'trim', F, 0, L, 2.4, Y - 0.1, 0, FRIEZE);
        continue;
      }
      const half = L / 2 - 0.16,
        o1 = arch(L / 2, half, 2.2, 2.2, 0.72, pick(detail, 1, 1, 3, 6));
      pierced(out, 'trim', F, 0, L, 2.2, Y - 0.1, o1, 0, FRIEZE);
      if (detail > 1) {
        pierced(out, 'trim', F, 0, L, 2.2, low - 0.12, o1, -0.25, FRIEZE, true);
        reveal(out, 'trim', F, o1.slice(1, -1), o1.slice(1, -1), 0, -0.25, WHITE);
        reveal(out, 'trim', F, arch(L / 2, half + 0.1, 2.2, 2.2, 0.82, pick(detail, 1, 1, 3, 6)).slice(1, -1), o1.slice(1, -1), 0.05, 0.05, WHITE);
        if (detail > 2) for (const y of [0.95, 1.25]) beam(out, 'trim', F.P(0.1, y, -0.12), F.P(L - 0.1, y, -0.12), 0.06, 0.1, SHADE);
      }
    }
  }
  for (const list of [A, B]) for (const [i, p] of list.entries()) {
    if (detail === 0 && i % 2) continue;
    const r = 0.14;
    block(out, 'trim', p[0] - r, p[1] - r, p[0] + r, p[1] + r, FOOT, detail > 1 ? 2.05 : 2.3, WHITE, { top: false });
    if (detail > 1) {
      block(out, 'trim', p[0] - r - 0.06, p[1] - r - 0.06, p[0] + r + 0.06, p[1] + r + 0.06, 2.02, 2.24, WHITE, { bottom: true });
      if (detail > 2) block(out, 'trim', p[0] - r - 0.05, p[1] - r - 0.05, p[0] + r + 0.05, p[1] + r + 0.05, 0.28, 0.55, WHITE);
    }
  }
  if (detail > 0) for (const list of [A, B]) wallRun(out, 'brick', list, FOOT, 0.3, BRICK);
}

function build(out, detail) {
  mansion(out, detail);
  wing(out, -1, detail);
  wing(out, 1, detail);
  both(out, (o) => colonnade(o, detail));
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['boards', 'trim', 'roof', 'brick', 'glass'] });
export const parts = { mansion, wing: (out, d) => wing(out, 1, d), colonnade };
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
