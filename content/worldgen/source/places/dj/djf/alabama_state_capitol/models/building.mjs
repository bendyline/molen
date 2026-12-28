/**
 * Alabama State Capitol in Montgomery (1851, wings 1885-1912, east wing 1992): the white Greek Revival block on Goat Hill with its
 * portico of six giant columns under a clock, the twelve-sided dome on a drum of twelve columns, the south and north wings with
 * Ionic columns set between solid ends, the long east wing on its terrace, and the marble steps down to Dexter Avenue.
 *
 * Frame (footprint.json): +Z to the front, west by 3.4 degrees south; +X along the front to the south; Y 0 is the top of the hill,
 * 84.4 m over the sea. The building is symmetric about x = -0.5. Outlines and heights off the airborne laser survey of 2020,
 * columns, windows and the drum off photographs. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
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
/** Draws a half and its mirror image across x = 0. */
function both(out, draw) {
  draw(placed(out));
  draw(placed(out, { flip: true }));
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
/** Brackets under a cornice, along one wall. */
function brackets(out, F, y, h, d0, d1, step, width, color, slot = 'trim') {
  const n = Math.max(1, Math.round(F.length / step));
  for (const k of range(n)) {
    const u = ((k + 0.5) * F.length) / n;
    stud(out, slot, F, u - width / 2, u + width / 2, y - h, y, d0, d1, color, { bottom: true, top: false });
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
export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.95 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
  turf: { slot: 'foundation', graph: 'stucco', roughness: 1 },
};

const WHITE = rgb('ebe8df'),
  TRIM = rgb('efece4'),
  SHADE = rgb('dcd8ce'),
  DOME = rgb('eeece6'),
  MARBLE = rgb('d3d2cd'),
  TREAD = rgb('c4c4c0'),
  PAVE = rgb('cbc7bc'),
  ROOF = rgb('6f6e72'),
  HEDGE = rgb('545f3f');
const PANE = rgb('4a555d'),
  MIST = rgb('a9aaa8'),
  DARK = rgb('33302f'),
  IRON = rgb('2f3133'),
  DOOR = rgb('4a3028');
const B = -1.3;

/** Even stations between two ends, in the middle of their bays. */
const steps = (a, b, n) => range(n).map((i) => a + ((b - a) * (i + 0.5)) / n);

/** An entablature round a plan: architrave with two fasciae, frieze, cornice, blocking course; roof behind it. */
function entablature(out, ring, y, Y, L, { attic = 0.45, deep = 0.95, under = 1.6 } = {}) {
  const h = Y - y;
  if (L < 1) {
    sweep(out, 'trim', ring, [[0, y], [deep * 0.6, Y - 0.5], [deep * 0.6, Y]], TRIM);
    return cap(out, 'roof', offset(ring, deep * 0.6), Y, ROOF);
  }
  const f = y + h * 0.26,
    c = y + h * 0.66;
  const prof = L > 1
    ? [[0, y], [0, y + h * 0.12], [0.07, y + h * 0.13], [0.07, f - 0.15], [0.2, f - 0.08], [0.2, f], [0.02, f + 0.03], [0.02, c], [0.28, c + 0.08], [0.28, c + 0.42], [deep * 0.75, c + 0.5], [deep * 0.75, Y - 0.35], [deep, Y - 0.12], [deep, Y], [-0.35, Y + 0.12], [-0.35, Y + attic], [-0.7, Y + attic], [-0.7, Y - under * 0.4]]
    : [[0, y], [0.05, c], [0.3, c + 0.3], [deep * 0.75, c + 0.5], [deep, Y], [-0.35, Y], [-0.35, Y + attic], [-0.7, Y + attic], [-0.7, Y - under * 0.4]];
  sweep(out, 'trim', ring, prof, TRIM);
  cap(out, 'roof', offset(ring, -0.7), Y - under * 0.4, ROOF);
  if (L > 2) for (const i of range(ring.length)) {
    const F = wallFace(ring[i], ring[(i + 1) % ring.length]);
    if (F.length > 1) brackets(out, F, c + 0.4, 0.26, 0.28, 0.45, 0.62, 0.32, TRIM);
  }
}

/** A sash window in a flat white frame. */
function sash(out, F, u, y, Y, w, L) {
  if (!L) return;
  if (L < 2) return flat(out, 'glass', F, u - w / 2, u + w / 2, y, Y, 0.08, MIST);
  if (L > 2) stud(out, 'trim', F, u - w / 2 - 0.2, u + w / 2 + 0.2, y - 0.2, y, 0, 0.16, TRIM, { bottom: true });
  flat(out, 'glass', F, u - w / 2, u + w / 2, y, Y, 0.06, PANE);
  if (L < 3) return;
  const n = Math.max(2, Math.round((Y - y) / 0.55));
  for (const k of [-1, 1]) flat(out, 'trim', F, u + (k * w) / 6 - 0.025, u + (k * w) / 6 + 0.025, y, Y, 0.11, TRIM);
  for (const i of range(n - 1)) flat(out, 'trim', F, u - w / 2, u + w / 2, y + ((Y - y) * (i + 1)) / n - 0.025, y + ((Y - y) * (i + 1)) / n + 0.025, 0.11, TRIM);
  for (const k of [-1, 1]) flat(out, 'trim', F, u + (k * w) / 2 - 0.06, u + (k * w) / 2 + 0.06, y, Y, 0.11, TRIM);
}

/** A flat pilaster with a simple molded head. */
function pier(out, F, u, half, y, Y, L, d = 0.3) {
  if (!L) return;
  stud(out, 'wall', F, u - half, u + half, y, Y, 0, d, WHITE, { top: false });
  if (L > 1) stud(out, 'trim', F, u - half - 0.12, u + half + 0.12, Y - 0.55, Y, 0, d + 0.14, TRIM, { bottom: true, top: false });
  if (L > 2) stud(out, 'trim', F, u - half - 0.06, u + half + 0.06, Y - 0.85, Y - 0.7, 0, d + 0.07, TRIM, { bottom: true });
}

/** A giant leaf-capped column of the main porticoes. */
function giant(out, at, r, y, Y, L) {
  if (L < 2) return lathe(out, 'trim', at, L ? [[y, r, r], [Y - 1.1, r * 0.86, r * 0.86], [Y, r * 1.35, r * 1.35]] : [[y, r, r], [Y, r, r]], pick(L, 4, 7), TRIM, { capTop: false });
  const n = L > 2 ? 18 : 10;
  lathe(out, 'trim', at, [[y, r * 1.35, r * 1.35], [y + 0.22, r * 1.35, r * 1.35], [y + 0.32, r * 1.16, r * 1.16], [y + 0.45, r * 1.2, r * 1.2], [y + 0.55, r, r], [y + (Y - y) * 0.4, r * 0.98, r * 0.98], [Y - 1.35, r * 0.85, r * 0.85], [Y - 1.3, r * 0.96, r * 0.96], [Y - 1.2, r * 0.86, r * 0.86], [Y - 0.85, r * 1.0, r * 1.0], [Y - 0.8, r * 0.92, r * 0.92], [Y - 0.35, r * 1.3, r * 1.3], [Y - 0.3, r * 1.1, r * 1.1]], n, TRIM, { capTop: false });
  const k = r * 1.38;
  block(out, 'trim', at[0] - k, at[1] - k, at[0] + k, at[1] + k, Y - 0.32, Y, TRIM, { bottom: true, top: false });
  if (L > 2) for (const F of sides(at[0], at[1], r * 0.92)) for (const s of [-1, 0, 1]) stud(out, 'trim', F, s * r * 0.55 - 0.13, s * r * 0.55 + 0.13, Y - 1.05, Y - 0.62, 0, 0.2, SHADE, { bottom: true });
}

/** An Ionic column of the wings: `along` is the plan direction of its front. */
function ionic(out, at, r, y, Y, L, along) {
  if (!L) return;
  if (L < 2) return lathe(out, 'trim', at, [[y, r, r], [Y, r * 0.95, r * 0.95]], 5, TRIM, { capTop: false });
  lathe(out, 'trim', at, L > 2 ? [[y, r * 1.35, r * 1.35], [y + 0.2, r * 1.35, r * 1.35], [y + 0.3, r * 1.12, r * 1.12], [y + 0.5, r, r], [y + (Y - y) * 0.45, r * 0.97, r * 0.97], [Y - 0.95, r * 0.84, r * 0.84], [Y - 0.9, r * 0.92, r * 0.92], [Y - 0.55, r * 0.95, r * 0.95]] : [[y, r * 1.25, r * 1.25], [y + 0.45, r, r], [Y - 0.55, r * 0.86, r * 0.86]], L > 2 ? 16 : 8, TRIM, { capTop: false });
  const F = { ...facade(at, along) };
  for (const k of [1, -1]) {
    const G = k > 0 ? F : facade(at, along.map((v) => -v));
    stud(out, 'trim', G, -r * 1.5, r * 1.5, Y - 0.62, Y - 0.18, 0, r * 0.98, TRIM, { bottom: true });
    if (L > 2) for (const s of [-1, 1]) {
      pane(out, 'trim', G, ring(s * r * 1.12, Y - 0.62, 0.34, 0.34, 10), r * 1.02, TRIM);
      pane(out, 'trim', G, ring(s * r * 1.12, Y - 0.62, 0.17, 0.17, 6), r * 1.06, SHADE);
      reveal(out, 'trim', G, ring(s * r * 1.12, Y - 0.62, 0.34, 0.34, 10), ring(s * r * 1.12, Y - 0.62, 0.34, 0.34, 10), r * 1.02, 0, TRIM);
    }
  }
  const k = r * 1.3;
  block(out, 'trim', at[0] - k, at[1] - k, at[0] + k, at[1] + k, Y - 0.18, Y, TRIM, { bottom: true, top: false });
}

const ROWS = [[1.5, 4.3], [5.7, 8.8], [10.5, 12.6]];

/** The central block with its portico, and the east wing behind it. */
function centre(out, L) {
  const T = 14.5,
    Y = 18.5;
  const plan = [[-8.7, -74], [-8.7, -24.1], [-23.6, -24.1], [-23.6, -1.2], [-10.1, -1.2], [-10.1, 6.9], [10.1, 6.9], [10.1, -1.2], [23.6, -1.2], [23.6, -24.1], [8.7, -24.1], [8.7, -74]];
  entablature(out, plan, T, Y, L);
  block(out, 'wall', -23.6, -24.1, 23.6, -1.2, B, T + 0.1, WHITE, { top: false });
  block(out, 'wall', -9.6, -1.5, 9.6, 2.4, B, T + 0.1, WHITE, { top: false });
  block(out, 'wall', -8.5, -69.6, 8.5, -24, B, T + 0.1, WHITE, { top: false });
  for (const [z0, z1] of [[2.4, 6.9], [-74, -69.6]]) face(out, 'trim', [[-8.7, T, z0], [8.7, T, z0], [8.7, T, z1], [-8.7, T, z1]], DOWN, SHADE);
  for (const s of [-1, 1]) face(out, 'trim', [[s * 8.7, T, 2.4], [s * 10.1, T, 2.4], [s * 10.1, T, 6.9], [s * 8.7, T, 6.9]], DOWN, SHADE);
  // Low roofs behind the blocking course, the lift house on the east wing.
  if (L) hipRoof(out, 'roof', -22.6, -23, 22.6, -2.4, 18, 18.75, ROOF, { over: 0, thick: 0 });
  block(out, 'roof', -8, -69, 7, -56, 17.8, 19.8, ROOF);
  if (L > 1) hipRoof(out, 'roof', -7.6, -56, 7.6, -23, 18, 18.6, ROOF, { over: 0, thick: 0 });
  // Porticoes: floor, steps, columns, dark doors and balconies between them.
  const cols = [-9, -5.4, -1.8, 1.8, 5.4, 9];
  for (const x of cols) giant(out, [x, 6], 0.78, 1.1, T, L);
  if (L) for (const x of cols) giant(out, [x * 0.86, -73.2], 0.72, 1.1, T, Math.min(L, 2));
  block(out, 'wall', -10.2, 2, 10.2, 7.2, B, 1.1, WHITE, { topSlot: 'trim', topColor: MARBLE });
  block(out, 'wall', -9.4, -74.4, 9.4, -69, B, 1.1, WHITE, { topSlot: 'trim', topColor: MARBLE });
  const F = facade([0, 2.4], [1, 0]),
    E = facade([0, -69.6], [-1, 0]);
  if (L > 1) {
    stairs(out, 'trim', facade([0, 7.2], [1, 0]), -8.6, 8.6, 0, 1.1, 0, 2.6, 7, MARBLE);
    for (const s of [-1, 1]) block(out, 'wall', s > 0 ? 8.6 : -10.2, 7, s > 0 ? 10.2 : -8.6, 9.9, B, 1.1, WHITE);
  } else if (L) block(out, 'trim', -8.6, 7, 8.6, 9.2, B, 0.6, MARBLE);
  if (!L) return;
  for (const [G, k] of [[F, 1], [E, 0.86]]) {
    for (const u of [-7.2, -3.6, 3.6, 7.2]) for (const [y, Yt] of ROWS) sash(out, G, u * k, y, Yt, 1.45, L);
    for (const [y, Yt] of [[1.12, 4.4], [5.35, 8.9], [10.2, 12.7]]) flat(out, 'glass', G, -0.95, 0.95, y, Yt, 0.08, L > 1 ? DOOR : DARK);
    if (L > 1) for (const [y, h, half] of [[5.05, 1.1, 5.3], [9.9, 1, 1.5]]) {
      stud(out, 'trim', G, -half, half, y - 0.18, y, 0, 1.25, IRON, { bottom: true });
      const at = (u, d) => { const p = G.P(u, 0, d); return [p[0], p[2]]; };
      for (const [a, b] of [[at(-half, 1.2), at(half, 1.2)], [at(half, 1.2), at(half, 0)], [at(-half, 0), at(-half, 1.2)]]) grille(out, a, b, y, h, L);
    }
  }
  for (const s of [-1, 1]) {
    // Front flanks: three bays between pilasters.
    const G = facade([s * 17, -1.2], [1, 0]);
    for (const u of [-4.7, -0.9, 2.9]) for (const [y, Yt] of ROWS) sash(out, G, s * u, y, Yt, 1.35, L);
    for (const [u, w] of [[-6.6, 0.5], [-2.8, 0.55], [1, 0.55], [5.6, 1.05]]) pier(out, G, s * u, w, 1.1, T, L);
    // Outer end, seen past the link to the wing.
    const H = facade([s * 23.6, -12.6], [0, -s]);
    for (const u of [-9.4, 9.4]) for (const [y, Yt] of ROWS) sash(out, H, u, y, Yt, 1.35, L);
    for (const u of [-10.9, -7.4, 7.4, 10.9]) pier(out, H, u, 0.55, 1.1, T, L);
    // Back flanks.
    const K = facade([s * 16.1, -24.1], [-1, 0]);
    for (const u of [-4.6, 0, 4.6]) for (const [y, Yt] of ROWS) sash(out, K, u, y, Yt, 1.35, L);
    for (const u of [-6.8, -2.3, 2.3, 6.6]) pier(out, K, u, 0.55, 1.1, T, L);
    // East wing: eleven bays between pilasters over a basement.
    const M = facade([s * 8.5, -46.8], [0, -s]);
    for (const u of steps(-22.4, 22.4, 11)) {
      for (const [y, Yt] of ROWS) sash(out, M, u, y, Yt, 1.35, L);
      if (L > 2 && u * s < -2.5) flat(out, 'glass', M, u - 0.6, u + 0.6, -0.1, 0.6, 0.08, DARK);
    }
    for (const i of range(12)) pier(out, M, -22.4 + (44.8 * i) / 11, i % 11 ? 0.5 : 0.9, 1.1, T, L, 0.24);
    // Side of the portico: solid with an anta at its edge.
    const N = facade([s * 9.6, 0.6], [0, -s]);
    pier(out, N, -s * 1.1, 0.68, 1.1, T, L);
  }
  if (L > 1) {
    const plinth = [[-8.5, -69], [-8.5, -24.1], [-23.6, -24.1], [-23.6, -1.2], [-9.6, -1.2], [-9.6, 2.2], [9.6, 2.2], [9.6, -1.2], [23.6, -1.2], [23.6, -24.1], [8.5, -24.1], [8.5, -69]];
    sweep(out, 'wall', plinth, [[0.42, B], [0.42, 0.95], [0.3, 1.1], [0, 1.12]], SHADE);
  }
}

/** An iron railing between two plan points, seen from both sides. */
function grille(out, a, b, y, h, L) {
  const F = wallFace(a, b),
    n = F.length;
  const bar = (u0, u1, v0, v1) => { for (const k of [1, -1]) face(out, 'trim', [F.P(u0, v0, k * 0.02), F.P(u1, v0, k * 0.02), F.P(u1, v1, k * 0.02), F.P(u0, v1, k * 0.02)], out3(F, k), IRON); };
  bar(0, n, y + h - 0.08, y + h);
  bar(0, n, y + 0.05, y + 0.12);
  const m = Math.max(1, Math.round(n / (L > 2 ? 0.28 : 0.8)));
  for (const i of range(m)) bar(((i + 0.5) * n) / m - 0.025, ((i + 0.5) * n) / m + 0.025, y, y + h);
}

/** The clock over the portico in its little temple front. */
function clock(out, L) {
  const F = facade([0, 5.6], [1, 0]);
  block(out, 'wall', -2.2, 0.4, 2.2, 5.6, 17.6, 22.5, WHITE, { top: false });
  if (!L) return hipRoof(out, 'trim', -2.5, 0.2, 2.5, 5.9, 22.4, 23.6, TRIM, { over: 0.2, thick: 0.4, gables: true });
  hipRoof(out, 'trim', -2.5, 0.2, 2.5, 5.8, 22.75, 23.7, TRIM, { over: 0.35, thick: 0.35, gables: true });
  if (L > 1) {
    for (const s of [-1, 1]) stud(out, 'trim', F, s * 1.95 - 0.3, s * 1.95 + 0.3, 18.6, 22.4, 0, 0.25, TRIM);
    stud(out, 'trim', F, -2.45, 2.45, 22.05, 22.45, 0, 0.35, TRIM, { bottom: true });
    stud(out, 'trim', F, -3.1, 3.1, 18.3, 18.75, 0, 0.6, TRIM);
  }
  const n = pick(L, 8, 12, 20, 32);
  for (const G of [F, facade([2.2, 3], [0, -1]), facade([-2.2, 3], [0, 1])]) {
    const c = 20.5;
    pane(out, 'trim', G, ring(0, c, 1.62, 1.62, n), 0.06, TRIM);
    pane(out, 'glass', G, ring(0, c, 1.52, 1.52, n), 0.1, DARK);
    if (L < 2) continue;
    const hand = (a, len, w, d) => {
      const [s, k] = [Math.sin(a), Math.cos(a)],
        at = (r, o) => [r * s + o * k, c + r * k - o * s];
      pane(out, 'trim', G, [at(-0.2, -w), at(len, -w * 0.4), at(len, w * 0.4), at(-0.2, w)], d, TRIM);
    };
    hand(1.03, 1.05, 0.07, 0.17);
    hand(4.65, 1.4, 0.05, 0.19);
    if (L > 2) {
      for (const i of range(12)) {
        const a = (i * Math.PI) / 6,
          [s, k] = [Math.sin(a), Math.cos(a)],
          at = (r, o) => [r * s + o * k, c + r * k - o * s];
        for (const o of i % 3 ? [-0.06, 0.06] : [-0.12, 0, 0.12]) pane(out, 'trim', G, [at(1.08, o - 0.025), at(1.4, o - 0.025), at(1.4, o + 0.025), at(1.08, o + 0.025)], 0.14, TRIM);
      }
      reveal(out, 'trim', G, ring(0, c, 1.0, 1.0, 32), ring(0, c, 1.05, 1.05, 32), 0.14, 0.14, TRIM);
    }
  }
}

/** Drum, colonnade, dome of twelve panels, lantern and pole. */
function dome(out, L) {
  const T = [0, -12.6],
    n = pick(L, 8, 12, 24, 48);
  lathe(out, 'wall', T, L > 1 ? [[17.4, 8.35, 8.35], [22.3, 8.35, 8.35], [22.5, 8.6, 8.6], [22.8, 8.6, 8.6], [22.95, 8.45, 8.45], [23.4, 8.45, 8.45], [23.6, 8.65, 8.65]] : [[17.4, 8.4, 8.4], [23.6, 8.5, 8.5]], n, WHITE, { capTop: false });
  lathe(out, 'trim', T, [[23.59, L ? 8.65 : 8.5, L ? 8.65 : 8.5], [23.6, 6, 6]], n, SHADE, { capTop: false });
  lathe(out, 'wall', T, [[23.5, L ? 6.05 : 6.8, L ? 6.05 : 6.8], [28.9, L ? 6.05 : 6.8, L ? 6.05 : 6.8]], n, SHADE, { capTop: false });
  lathe(out, 'trim', T, L > 1 ? [[28.6, 6, 6], [28.6, 7.45, 7.45], [29, 7.5, 7.5], [29.1, 7.75, 7.75], [29.35, 7.85, 7.85], [29.45, 8.05, 8.05], [29.75, 8.05, 8.05], [30, 7.3, 7.3]] : [[28.6, 6, 6], [28.7, 7.6, 7.6], [29.7, 7.9, 7.9], [30, 7.2, 7.2]], n, TRIM, { capTop: false });
  // Twelve ribs lie over the columns, one of them on the axis.
  const curve12 = [[29.9, 7.25], [30.7, 7.02], [32.1, 6.5], [33, 6], [33.8, 5.42], [34.45, 4.8], [35, 4.1], [35.55, 3.3], [36, 2.5], [36.3, 2]];
  const prof = L > 2 ? curve12 : L ? curve12.filter((_, i) => i % 2 === 0 || i === 9) : [curve12[0], curve12[4], curve12[9]];
  lathe(out, 'trim', T, prof.map(([y, r]) => [y, r, r]), L ? 12 : 8, DOME, { rotation: 0, capTop: false });
  lathe(out, 'trim', T, L > 1 ? [[36.2, 2.15, 2.15], [36.5, 2.15, 2.15], [36.55, 1.75, 1.75]]   : [[36.2, 2, 2], [36.5, 1.8, 1.8]], L ? 12 : 6, TRIM, { capTop: false });
  lathe(out, 'glass', T, [[36.5, 1.62, 1.62], [38.6, 1.62, 1.62]], L ? 12 : 6, L > 1 ? rgb('8d9aa0') : MIST, { capTop: false });
  lathe(out, 'trim', T, L > 1 ? [[38.5, 1.62, 1.62], [38.5, 1.8, 1.8], [38.8, 2.15, 2.15], [39.05, 2.15, 2.15], [39.15, 1.6, 1.6], [39.5, 1.5, 1.5], [40.1, 0.35, 0.35], [40.35, 0.4, 0.4], [40.6, 0.1, 0.1]] : [[38.4, 1.7, 1.7], [38.9, 2.1, 2.1], [40.1, 0.3, 0.3]], L ? 12 : 6, TRIM);
  if (L) for (const s of [0, Math.PI / 2]) {
    const [c, d] = [Math.cos(s) * 0.07, Math.sin(s) * 0.07];
    for (const k of [1, -1]) face(out, 'trim', [[-c, 40, T[1] - d], [c, 40, T[1] + d], [c * 0.6, 48.8, T[1] + d * 0.6], [-c * 0.6, 48.8, T[1] - d * 0.6]], [d * k, 0, -c * k], TRIM);
  }
  if (!L) return;
  if (L > 1) for (const i of range(12)) {
    const F = tangent(T, 1.62, i * 30 + 15);
    stud(out, 'trim', F, -0.09, 0.09, 36.5, 38.6, -0.05, 0.1, TRIM);
    const G = tangent(T, 1.6, i * 30);
    flat(out, 'trim', G, -0.4, 0.4, 37.5, 37.57, 0.07, TRIM);
  }
  for (const i of range(12)) {
    const a = i * 30,
      F = tangent(T, 7.02, a),
      p = F.P(0, 0, 0);
    column(out, [p[0], p[2]], 0.27, 23.6, 28.65, L > 1 ? L : 1, { sides: pick(L, 4, 4, 6, 10), color: TRIM, cap: 0.65 });
    sash(out, tangent(T, 6.02, a + 15), 0, 24.1, 27.4, 1.15, L);
  }
  if (L > 1) {
    const m = L > 2 ? 36 : 24,
      line = range(m).map((i) => [T[0] + 8.45 * Math.sin((2 * Math.PI * i) / m), T[1] + 8.45 * Math.cos((2 * Math.PI * i) / m)]);
    for (const i of range(m)) grille(out, line[i], line[(i + 1) % m], 23.6, 1.1, L);
  }
}

/** One wing with its link, drawn on the +X side. */
function wing(out, L) {
  const T = 11.3,
    Y = 15,
    F0 = 1.7;
  const plan = [[23, -19.2], [23, -6], [30.2, -6], [30.2, 2.1], [53, 2.1], [53, -4.3], [56, -4.3], [56, -20.9], [53, -20.9], [53, -27.3], [30.2, -27.3], [30.2, -19.2]];
  entablature(out, plan, T, Y, L, { under: 0.8 });
  if (L) hipRoof(out, 'roof', 31.4, -26.1, 52, 0.9, 14.9, 15.9, ROOF, { over: 0, thick: 0 });
  block(out, 'wall', 23.4, -18.6, 30.6, -6.6, B, T + 0.1, WHITE, { top: false });
  // Body with solid corners standing before the colonnades.
  block(out, 'wall', 30.2, -25.4, 53, 0.2, B, T + 0.1, WHITE, { top: false });
  for (const [z0, z1] of [[0, 2.1], [-27.3, -25.2]]) {
    for (const [a, b] of [[30.2, 33.8], [49.4, 53]]) block(out, 'wall', a, z0, b, z1, B, T + 0.1, WHITE, { top: false });
    block(out, 'wall', 33.6, z0 + 0.05, 49.6, z1 - 0.05, B, F0, WHITE, { topSlot: 'trim', topColor: SHADE });
    face(out, 'trim', [[33.8, T, z0], [49.4, T, z0], [49.4, T, z1], [33.8, T, z1]], DOWN, SHADE);
  }
  for (const [z, dir, wall] of [[1.3, 1, 0.2], [-26.5, -1, -25.4]]) {
    const F = facade([41.6, wall], [dir, 0]),
      us = range(6).map((i) => -6.2 + i * 2.48);
    for (const u of us) ionic(out, [41.6 + u, z], 0.55, F0, T, L, [dir, 0]);
    for (const u of range(7).map((i) => -7.44 + i * 2.48)) {
      if (Math.abs(u) > 7) continue;
      sash(out, F, u, 2, 5.5, 1.05, L);
      sash(out, F, u, 7.3, 10.6, 1.05, L);
      if (L > 1) flat(out, 'glass', facade([41.6, dir > 0 ? 2.05 : -27.25], [dir, 0]), u - 0.5, u + 0.5, 0.45, 1.2, 0.08, DARK);
    }
  }
  // End portico with its six columns and steps.
  block(out, 'wall', 52.8, -20.8, 56.2, -4.4, B, F0, WHITE, { topSlot: 'trim', topColor: MARBLE });
  face(out, 'trim', [[53, T, -20.9], [56, T, -20.9], [56, T, -4.3], [53, T, -4.3]], DOWN, SHADE);
  for (const i of range(6)) ionic(out, [55.2, -12.6 + (i - 2.5) * 3], 0.62, F0, T, L, [0, -1]);
  const E = facade([53, -12.6], [0, -1]);
  if (!L) return;
  if (L > 1) stairs(out, 'trim', facade([56.2, -12.6], [0, -1]), -6, 6, 0, F0, 0, 3.4, 10, MARBLE);
  else block(out, 'trim', 56, -18.6, 58, -6.6, B, 0.9, MARBLE);
  for (const u of [-10.6, 10.6, -7.5, 7.5, -4.5, 4.5, -1.5, 1.5]) {
    if (Math.abs(u) > 2) sash(out, E, u, 2.2, 5.4, 1.2, L);
    sash(out, E, u, 7.3, 10.6, 1.2, L);
  }
  if (L > 1) flat(out, 'glass', E, -1.1, 1.1, F0, 5.4, 0.08, DOOR);
  for (const u of [-8.4, 8.4]) pier(out, E, u, 0.55, F0, T, L);
  // Link: two rows of windows and a column before each corner.
  for (const [z, dir] of [[-6.6, 1], [-18.6, -1]]) {
    const F = facade([27, z], [dir, 0]);
    for (const u of [-1.6, 1.6]) {
      sash(out, F, u, 2, 5.4, 1.1, L);
      sash(out, F, u, 7.3, 10.5, 1.1, L);
    }
  }
  if (L > 1) {
    const plinth = [[23.8, -18.6], [30.2, -18.6], [30.2, -27.3], [53, -27.3], [53, -20.9], [56.1, -20.9], [56.1, -4.3], [53, -4.3], [53, 2.1], [30.2, 2.1], [30.2, -6.6], [23.8, -6.6]].reverse();
    sweep(out, 'trim', plinth, [[0, F0 - 0.35], [0.18, F0 - 0.25], [0.18, F0 - 0.05], [0, F0 + 0.02]], TRIM);
    sweep(out, 'wall', plinth, [[0.12, B], [0.12, 0.1], [0, 0.16]], SHADE);
  }
}

/** The terrace the east wing stands on, over the street behind. */
function terrace(out, L) {
  const low = -8.5,
    half = [[8, -78.6], [10.4, -78.6], [10.4, -73.6], [39.9, -73.6], [39.9, -69.3], [43.2, -69.3], [43.2, -60.6], [38.6, -60.6], [38.6, -49.8], [8, -49.8]];
  for (const s of [1, -1]) {
    const ring = half.map(([x, z]) => [x * s, z]),
      p = s > 0 ? [...ring].reverse() : ring;
    if (L > 1) {
      sweep(out, 'wall', p, [[0, low], [0, 0.1], [0.15, 0.2], [0.15, 0.55], [-0.35, 0.55], [-0.35, 0.3]], WHITE);
      cap(out, 'trim', offset(p, -0.35), 0.3, PAVE);
    } else extrude(out, 'wall', p, low, 0.5, WHITE, { topSlot: 'trim', topColor: PAVE });
    if (!L) continue;
    const F = facade([s * 25.2, -73.6], [-1, 0]);
    for (const u of steps(-13.8, 13.8, 6)) {
      if (L > 1) stud(out, 'wall', F, u - 2.35, u - 1.85, low, 0, 0, 0.18, SHADE);
      flat(out, 'glass', F, u - 1.3, u + 1.3, -4.6, -2.2, 0.08, L > 1 ? DARK : MIST);
    }
  }
  block(out, 'trim', -8.2, -78.4, 8.2, -69, low, 0.6, MARBLE);
  if (L) for (const u of [-5, 0, 5]) flat(out, 'glass', facade([0, -78.6], [-1, 0]), u - 1.2, u + 1.2, -5, -2, 0.05, L > 1 ? DARK : MIST);
}

/** The plaza before the portico and the marble flights down to the street, with their planters. */
export const flights = [[22, 0], [24.8, -1.3], [28.2, -1.3], [31, -2.6], [34.2, -2.6], [37, -3.85], [40.2, -3.85], [43, -5.1], [46.2, -5.1], [49, -6.1]];
function steps5(out, L) {
  const half = 7.4,
    F = facade([0, 0], [1, 0]);
  block(out, 'trim', -9.4, 7, 9.4, 22, B, 0, PAVE);
  for (const i of range(flights.length - 1)) {
    const [[z, y], [Z, Yn]] = [flights[i], flights[i + 1]];
    if (y === Yn) {
      face(out, 'trim', [[-half, y, z], [half, y, z], [half, y, Z], [-half, y, Z]], UP, MARBLE);
      continue;
    }
    const n = pick(L, 1, 2, 4, 8);
    if (L < 2) {
      face(out, 'trim', [[-half, y, z], [half, y, z], [half, Yn, Z], [-half, Yn, Z]], [0, 1, 0.4], TREAD);
      continue;
    }
    for (const k of range(n)) {
      const [a, b] = [z + ((Z - z) * k) / n, z + ((Z - z) * (k + 1)) / n],
        [ya, yb] = [y + ((Yn - y) * k) / n, y + ((Yn - y) * (k + 1)) / n];
      flat(out, 'trim', F, -half, half, yb, ya, a, TREAD);
      face(out, 'trim', [[-half, yb, a], [half, yb, a], [half, yb, b], [-half, yb, b]], UP, MARBLE);
    }
  }
  // Planters stepping down at both sides.
  if (L) for (const s of [-1, 1]) for (const i of range(5)) {
    const [z0, z1] = [22 + i * 5.45, 22 + (i + 1) * 5.45],
      top = -0.1 - i * 1.28,
      [a, b] = s > 0 ? [half, half + 3.4] : [-half - 3.4, -half];
    block(out, 'trim', a, z0, b, z1, top - 3.6, top, MARBLE);
    if (L) block(out, 'turf', a + 0.35, z0 + (i ? 0.35 : 0.35), b - 0.35, z1 - 0.35, top, top + 0.55, HEDGE);
  }
  for (const s of [-1, 1]) block(out, 'trim', s > 0 ? half + 3.4 : -half - 9.4, 46.4, s > 0 ? half + 9.4 : -half - 3.4, 47.4, -9, -5, MARBLE);
}

function build(out0, L) {
  const out = placed(out0, { x: -0.5 });
  centre(out, L);
  clock(out, L);
  dome(out, L);
  both(out, (o) => wing(o, L));
  terrace(out, L);
  steps5(out, L);
}

const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['wall', 'trim', 'roof', 'glass', 'turf'] });
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
