/**
 * Bagrati Cathedral in Kutaisi (finished 1003, rebuilt 2010-2012): a great cross-domed church of pale
 * limestone. Four gabled arms stand high over lean-to aisles; tall blind arches on clustered shafts cover the
 * fronts, with two deep niches in the flat east front; carved gabled porches stand on the west, south and
 * north, a ruined tower wing at the northwest with the dark museum box behind it. Over the crossing a drum of
 * sixteen windows under double arches carries a green domed metal roof. The bell tower stands apart, turned
 * 45 degrees: a rough square foot, an eight-sided arcaded belfry and a green tent roof.
 *
 * Frame (footprint.json): +X is east, +Z south. Plan from the map and a published plan of the excavated
 * cathedral; heights from a camera fit of four photographs (reference-observations.json).
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fan,
  lathe,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tower,
  tri,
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
/** An Orthodox cross standing on a ball, its arms along x. */
function orthodox(out, slot, [x, z], y, h, detail, color, { slant = false } = {}) {
  const t = Math.max(0.07, h * 0.028);
  if (detail < 2) {
    lathe(out, slot, [x, z], [[y - 0.3, t * 1.4, t * 1.4], [y + h, t, t]], 3, color);
    if (detail) abox(out, slot, [x - h * 0.24, y + h * 0.56, z - t], [x + h * 0.24, y + h * 0.56 + t * 2.4, z + t], color);
    return;
  }
  turned(out, slot, [x, z], [[y - 0.2, t], [y + h * 0.05, h * 0.07], [y + h * 0.12, h * 0.07], [y + h * 0.17, t]], detail === 3 ? 8 : 5, color, { capTop: true });
  abox(out, slot, [x - t, y + h * 0.12, z - t], [x + t, y + h, z + t], color);
  abox(out, slot, [x - h * 0.25, y + h * 0.58, z - t * 0.8], [x + h * 0.25, y + h * 0.58 + t * 2, z + t * 0.8], color);
  if (detail < 3) return;
  abox(out, slot, [x - h * 0.1, y + h * 0.78, z - t * 0.8], [x + h * 0.1, y + h * 0.78 + t * 2, z + t * 0.8], color);
  if (slant) beam(out, slot, [x - h * 0.13, y + h * 0.4, z], [x + h * 0.13, y + h * 0.31, z], t * 2, t * 1.6, color);
}
/** The walls of a regular tower of `n` sides: face i as a facade, u = 0 at its middle. */
const faces = ([x, z], r, n, turn = 0) =>
  range(n).map((i) => {
    const a = turn + ((i + 0.5) / n) * 2 * Math.PI,
      d = r * Math.cos(Math.PI / n);
    return { ...facade([x + d * Math.cos(a), z + d * Math.sin(a)], [Math.sin(a), -Math.cos(a)]), half: r * Math.sin(Math.PI / n) };
  });

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.55, metallic: 0.1 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.6 },
  rubble: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.97 },
};

const STONE = rgb('ddd0b8'),
  PALE = rgb('e8dfcc'),
  CARVE = rgb('bfae93'),
  OLD = rgb('c6b296'),
  SHADE = rgb('9b8b74'),
  ROUGH = rgb('b9ad99'),
  FLOOR = rgb('cfc7b8');
const TINTS = [OLD, rgb('cdbda2'), rgb('e3d9c5'), rgb('b9a88f'), rgb('d3c5ab')];
const ROOF = rgb('6fc4a8'),
  EDGE = rgb('4fa088');
const GLASS = rgb('3d4247'),
  DARK = rgb('2e2824'),
  IRON = rgb('3a3a3c'),
  CLAD = rgb('4d433d'),
  CLAD2 = rgb('5c5049');
const FOOT = -1.8,
  CZ = -0.8;

/** The coved band under a roof edge from (a, ya) to (b, yb), with its roll below. */
function cove(out, F, a, ya, b, yb, detail, { t = 0.62, d = 0.36 } = {}) {
  if (detail < 2) return;
  const P = F.P;
  quad4(out, 'stone', P(a, ya - t, 0.06), P(b, yb - t, 0.06), P(b, yb, d), P(a, ya, d), PALE);
  if (detail < 3) return;
  quad4(out, 'stone', P(a, ya - t - 0.16, 0.12), P(b, yb - t - 0.16, 0.12), P(b, yb - t, 0.12), P(a, ya - t, 0.12), CARVE);
  face(out, 'stone', [P(a, ya - t - 0.16, 0), P(b, yb - t - 0.16, 0), P(b, yb - t - 0.16, 0.12), P(a, ya - t - 0.16, 0.12)], DOWN, CARVE);
}

/** One roof plane over facade F's gable line, from its high edge (a, ya) to its eave (b, yb). */
function slope(out, F, a, ya, b, yb, back, detail, { over = 0.45, front = 0.45 } = {}) {
  const s = (yb - ya) / Math.abs(b - a),
    k = Math.sign(b - a),
    o = detail ? over : 0,
    f = detail ? front : 0,
    B = b + k * o,
    Y = yb + s * o,
    h = 0.16,
    P = F.P,
    side = [F.along[0] * k, 0, F.along[1] * k];
  face(out, 'roof', [P(a, ya, f), P(B, Y, f), P(B, Y, -back), P(a, ya, -back)], UP, ROOF);
  if (!detail) return;
  face(out, 'roof', [P(a, ya, f), P(B, Y, f), P(B, Y - h, f), P(a, ya - h, f)], out3(F), EDGE);
  face(out, 'roof', [P(B, Y, f), P(B, Y, -back), P(B, Y - h, -back), P(B, Y - h, f)], side, EDGE);
  if (detail < 2) return;
  face(out, 'roof', [P(a, ya - h, f), P(B, Y - h, f), P(B, Y - h, 0), P(a, ya - h, 0)], DOWN, EDGE);
  face(out, 'roof', [P(b, Y - h, 0), P(B, Y - h, 0), P(B, Y - h, -back), P(b, Y - h, -back)], DOWN, EDGE);
  if (detail < 3) return;
  const n = Math.round((back + f) / 1.9);
  for (const i of range(n)) {
    const d = f - ((i + 0.5) * (back + f)) / n;
    quad4(out, 'roof', ...(k > 0 ? [P(a, ya + 0.06, d + 0.05), P(B, Y + 0.06, d + 0.05), P(B, Y + 0.06, d - 0.05), P(a, ya + 0.06, d - 0.05)] : [P(B, Y + 0.06, d + 0.05), P(a, ya + 0.06, d + 0.05), P(a, ya + 0.06, d - 0.05), P(B, Y + 0.06, d - 0.05)]), EDGE);
  }
}

/** Weathered blocks of other tints scattered over a wall. */
function blocks(out, F, a, b, y, Y, detail, seed) {
  if (detail < 2) return;
  const n = Math.round(((b - a) * (Y - y)) / (detail > 2 ? 1.5 : 7));
  for (const i of range(n)) {
    const q = (k) => ((Math.sin((i + 1) * k + seed * 3.7) * 43758.5) % 1 + 1) % 1;
    const w = 0.35 + q(3.1) * 0.55,
      h = detail > 2 ? 0.42 : 0.84,
      u = a + 0.05 + q(12.9) * (b - a - w - 0.1),
      v = y + Math.floor(q(78.2) * ((Y - y) / h)) * h;
    if (v + h > Y) continue;
    flat(out, 'stone', F, u, u + (detail > 2 ? w : w * 2 > b - u ? b - u : w * 2), v, v + h - 0.04, 0.02, TINTS[i % TINTS.length]);
  }
}

/** A raised blind arch on legs: moulded in two steps up close, a flat strip from the street. */
function band(out, F, u, low, spring, r, w, detail, { d = 0.28, field = null, color = PALE } = {}) {
  if (detail < 1 || (detail < 2 && r < 1.15)) return;
  const n = pick(detail, 1, 2, 4, r > 2.6 ? 9 : 6),
    line = (e) => arch(u, r + e, low, spring, r + e, n);
  if (field) pane(out, 'stone', F, line(0), 0.03, field);
  if (detail < 3) return reveal(out, 'stone', F, line(w), line(0), detail < 2 ? 0.16 : d, detail < 2 ? 0.16 : d, color);
  const [a, b, c] = [line(w), line(w * 0.45), line(0)];
  reveal(out, 'stone', F, a, a, 0, d, color);
  reveal(out, 'stone', F, a, b, d, d, color);
  reveal(out, 'stone', F, b, b, d, d * 0.45, CARVE);
  reveal(out, 'stone', F, b, c, d * 0.45, d * 0.45, PALE);
  reveal(out, 'stone', F, c, c, d * 0.45, 0, CARVE);
  for (const s of [-1, 1]) stud(out, 'stone', F, u + s * (r + w / 2) - w * 0.75, u + s * (r + w / 2) + w * 0.75, spring - 0.45, spring - 0.05, 0, d + 0.12, color, { bottom: true });
  if (low > 0) for (const s of [-1, 1]) face(out, 'stone', [F.P(u + s * r, low, 0), F.P(u + s * (r + w), low, 0), F.P(u + s * (r + w), low, d), F.P(u + s * r, low, d)], DOWN, CARVE);
}

/** Half-octagon shafts side by side on a wall, on grey bases. */
function shafts(out, F, list, r, y, Y, detail, { base = false } = {}) {
  if (detail < 2) return;
  if (detail < 3) {
    const a = Math.min(...list) - r,
      b = Math.max(...list) + r;
    stud(out, 'stone', F, a, b, y, Y, 0, r * 0.7, PALE, { top: false });
    if (base) stud(out, 'stone', F, a - 0.2, b + 0.2, y, 1.5, 0, r + 0.2, CARVE);
    return;
  }
  for (const u of list) {
    const p = [[u - r, 0], [u - r * 0.55, r * 0.8], [u + r * 0.55, r * 0.8], [u + r, 0]];
    for (const i of range(3)) quad4(out, 'stone', F.P(p[i][0], y, p[i][1]), F.P(p[i + 1][0], y, p[i + 1][1]), F.P(p[i + 1][0], Y, p[i + 1][1]), F.P(p[i][0], Y, p[i][1]), i === 1 ? PALE : PALE);
    stud(out, 'stone', F, u - r * 1.08, u + r * 1.08, Y - 0.5, Y, 0, r * 1.15, CARVE, { bottom: true });
    if (base) {
      stud(out, 'stone', F, u - r * 1.25, u + r * 1.25, y, 0.9, 0, r * 1.7, CARVE);
      stud(out, 'stone', F, u - r * 1.05, u + r * 1.05, 0.9, 1.7, 0, r * 1.2, CARVE);
    }
  }
}

/** A dark round-headed window in a thin carved frame. */
function light(out, F, u, low, half, top, detail, { frame = 0.2 } = {}) {
  if (detail < 1 || (detail < 2 && half < 0.3)) return;
  const n = pick(detail, 1, 1, 2, 5),
    line = (e) => arch(u, half + e, low, top - half, half + e, n);
  pane(out, 'dark', F, line(0), detail < 2 ? 0.14 : 0.05, GLASS);
  if (detail < 2) return;
  reveal(out, 'stone', F, line(frame), line(0), 0.14, 0.14, PALE);
  if (detail < 3) return;
  reveal(out, 'stone', F, line(frame), line(frame), 0, 0.14, PALE);
  reveal(out, 'stone', F, line(0), line(0), 0.14, 0.05, CARVE);
  for (const i of range(Math.max(1, Math.round((top - low) / 1.2)))) flat(out, 'dark', F, u - half, u + half, low + 0.5 + i * 1.2, low + 0.57 + i * 1.2, 0.09, IRON);
}

/** A wall between a top line and the ground with arched holes in it, cut into upright strips. */
function screen(out, F, a, b, foot, top, holes, d, color, detail, { back = false } = {}) {
  const n = detail > 2 ? 8 : 4,
    xs = [a, b, 0];
  for (const h of holes) for (const i of range(n * 2 + 1)) xs.push(h.u - h.half * Math.cos((i * Math.PI) / (n * 2)));
  const cut = [...new Set(xs.filter((v) => v >= a - 1e-6 && v <= b + 1e-6).map((v) => Math.round(v * 1e4) / 1e4))].sort((p, q) => p - q);
  for (const i of range(cut.length - 1)) {
    const [p, q] = [cut[i], cut[i + 1]],
      m = (p + q) / 2,
      h = holes.find((o) => Math.abs(m - o.u) < o.half);
    const low = (v) => (h ? h.spring + h.rise * Math.sqrt(Math.max(0, 1 - ((v - h.u) / h.half) * ((v - h.u) / h.half))) : foot);
    const pts = [[p, low(p)], [q, low(q)], [q, top(q)], [p, top(p)]];
    if (pts[3][1] - pts[0][1] < 0.02 && pts[2][1] - pts[1][1] < 0.02) continue;
    const keep = pts.filter(([u, y], k) => !(k === 3 && Math.abs(y - pts[0][1]) < 0.02) && !(k === 2 && Math.abs(y - pts[1][1]) < 0.02));
    face(out, 'stone', keep.map(([u, y]) => F.P(u, y, d)), out3(F, back ? -1 : 1), color);
  }
}
/** The outline of a hole of `screen`, `e` wider. */
const edge = ({ u, half, spring, rise }, low, detail, e = 0) => {
  const n = detail > 2 ? 8 : 4;
  return [[u - half - e, low], ...range(n * 2 + 1).map((i) => {
    const a = (i * Math.PI) / (n * 2);
    return [u - (half + e) * Math.cos(a), spring + (rise + e) * Math.sin(a)];
  }), [u + half + e, low]];
};

/** A carved gabled porch toward +Z: a great moulded arch with a screen of three arches on two columns in it. */
function porch(out, detail, { z1, z0, hw, apex, eave, big, mid, small, sideArch, blind }) {
  const F = facade([0, z1], [1, 0]),
    L = z1 - z0,
    top = (u) => apex - ((apex - eave) * Math.abs(u)) / hw;
  const S = [facade([hw, z1], [0, -1]), facade([-hw, z0], [0, 1])];
  for (const s of [-1, 1]) slope(out, F, 0, apex, s * hw, eave, L, detail, { over: 0.45, front: 0.45 });
  if (detail < 2) {
    face(out, 'stone', [[-hw, FOOT], [hw, FOOT], [hw, eave], [0, apex], [-hw, eave]].map(([u, y]) => F.P(u, y, 0)), out3(F), STONE);
    for (const W of S) flat(out, 'stone', W, 0, L, FOOT, eave, 0, STONE);
    if (detail && big) {
      reveal(out, 'stone', F, arch(0, big.half + 0.9, 0, big.spring, big.rise + 0.9, 3), arch(0, big.half, 0, big.spring, big.rise, 3), 0.14, 0.14, PALE);
      pane(out, 'stone', F, arch(0, big.half, 0, big.spring, big.rise, 3), 0.12, CARVE);
    }
    if (detail) pane(out, 'dark', F, arch(0, mid.half, 0, mid.spring, mid.rise, 2), 0.26, DARK);
    return;
  }
  const deep = big ? 1 : 0,
    first = big ?? mid;
  screen(out, F, -hw, hw, FOOT, top, [first], 0, STONE, detail);
  for (const [e0, e1, d0, d1, c] of [[1.15, 0.75, 0.16, 0.2, PALE], [0.75, 0.5, 0.06, 0.06, CARVE], [0.5, 0.22, 0.14, 0.14, PALE], [0.22, 0, 0.02, 0.02, CARVE]]) {
    const k = big ? 1 : 0.55;
    reveal(out, 'stone', F, edge(first, 0.1, detail, e0 * k), edge(first, 0.1, detail, e1 * k), d0, d1, c);
    if (detail > 2) reveal(out, 'stone', F, edge(first, 0.1, detail, e0 * k), edge(first, 0.1, detail, e0 * k), 0, d0, c);
  }
  reveal(out, 'stone', F, edge(first, 0, detail), edge(first, 0, detail), 0.02, big ? -deep : -0.8, CARVE);
  for (const s of [-1, 1]) {
    cove(out, F, s < 0 ? -hw : 0, s < 0 ? eave - 0.12 : apex - 0.12, s < 0 ? 0 : hw, s < 0 ? apex - 0.12 : eave - 0.12, detail, { t: 0.4, d: 0.32 });
    if (detail > 2 && big) for (const e of [0.35, 0.95]) stud(out, 'stone', F, s * (first.half + e) - 0.28, s * (first.half + e) + 0.28, big.spring - 0.5, big.spring - 0.1, 0, 0.32, CARVE, { bottom: true });
  }
  let inner = -0.8;
  if (big) {
    const up = (u) => big.spring + big.rise * Math.sqrt(Math.max(0, 1 - (u / big.half) * (u / big.half)));
    const holes = [mid, ...[-1, 1].map((s) => ({ ...small, u: s * small.u }))];
    screen(out, F, -big.half, big.half, FOOT, up, holes, -deep, STONE, detail);
    inner = -deep - 0.7;
    const head = (h, e) => edge(h, h.spring, detail, e).slice(1, -1);
    for (const h of holes) {
      reveal(out, 'stone', F, edge(h, 0, detail), edge(h, 0, detail), -deep + 0.1, inner, CARVE);
      reveal(out, 'stone', F, head(h, h === mid ? 0.42 : 0.24), head(h, 0), -deep + 0.1, -deep + 0.1, PALE);
      if (detail > 2) reveal(out, 'stone', F, head(h, h === mid ? 0.42 : 0.24), head(h, h === mid ? 0.42 : 0.24), -deep, -deep + 0.1, PALE);
    }
    for (const s of [-1, 1]) {
      const u = s * (mid.half + small.u - small.half) * 0.5,
        [x, , z] = F.P(u, 0, -deep + 0.18);
      column(out, [x, z], 0.36, 0, mid.spring, detail, { color: PALE, tip: CARVE, slot: 'stone', cap: 0.7, base: 0.5 });
      // the relief crosses over the columns
      const v = s * (mid.half + 0.62),
        y = mid.spring + 2.05,
        k = 0.52;
      stud(out, 'stone', F, v - 0.13, v + 0.13, y - k * 1.5, y + k * 1.5, -deep, -deep + 0.12, CARVE, { bottom: true });
      stud(out, 'stone', F, v - k, v + k, y - 0.13, y + 0.13, -deep, -deep + 0.13, CARVE, { bottom: true });
      if (detail > 2) for (const [a, b] of [[-k, 0], [k, 0], [0, k * 1.5], [0, -k * 1.5]]) pane(out, 'stone', F, ring(v + a, y + b, 0.22, 0.22, 8), -deep + 0.16, PALE);
    }
  }
  // inside: floor, ceiling, walls and the door
  const t = 0.7;
  flat(out, 'stone', F, -hw + t, hw - t, FOOT, eave, -L + 0.05, SHADE);
  const g = { u: 0, half: Math.min(1.5, mid.half * 0.65), spring: mid.spring * 0.7, rise: Math.min(1.5, mid.half * 0.65) };
  pane(out, 'dark', F, edge(g, 0.1, 2), -L + 0.15, DARK);
  reveal(out, 'stone', F, edge(g, 0.1, 2, 0.4), edge(g, 0.1, 2), -L + 0.3, -L + 0.2, CARVE);
  face(out, 'stone', [F.P(-hw + t, eave - 0.2, inner), F.P(hw - t, eave - 0.2, inner), F.P(hw - t, eave - 0.2, -L), F.P(-hw + t, eave - 0.2, -L)], DOWN, SHADE);
  quad4(out, 'stone', F.P(-hw - 0.2, 0.1, 0.5), F.P(hw + 0.2, 0.1, 0.5), F.P(hw + 0.2, 0.1, -L), F.P(-hw - 0.2, 0.1, -L), FLOOR);
  flat(out, 'stone', F, -hw - 0.2, hw + 0.2, FOOT, 0.1, 0.5, CARVE);
  screen(out, F, -hw + t, hw - t, 0, () => eave - 0.2, big ? [mid, ...[-1, 1].map((s) => ({ ...small, u: s * small.u }))] : [mid], inner, SHADE, 2, { back: true });
  for (const [k, W] of S.entries()) {
    if (sideArch) {
      const h = { u: L * 0.5, ...sideArch };
      screen(out, W, 0, L, FOOT, () => eave, [h], 0, STONE, detail);
      screen(out, W, 0, L, 0, () => eave, [h], -t, SHADE, detail, { back: true });
      reveal(out, 'stone', W, edge(h, 0, detail), edge(h, 0, detail), 0, -t, CARVE);
      reveal(out, 'stone', W, edge(h, 0.1, detail, 0.45), edge(h, 0.1, detail), 0.12, 0.12, PALE);
      if (detail > 2) reveal(out, 'stone', W, edge(h, 0.1, detail, 0.45), edge(h, 0.1, detail, 0.45), 0, 0.12, PALE);
    } else {
      flat(out, 'stone', W, 0, L, FOOT, eave, 0, STONE);
      face(out, 'stone', [W.P(0, 0, -t), W.P(L, 0, -t), W.P(L, eave, -t), W.P(0, eave, -t)], out3(W, -1), SHADE);
      const n = blind ?? 2;
      for (const i of range(n)) {
        const u = 0.45 + ((L - 0.7) * (i + 0.5)) / n,
          r = (L - 0.9) / n / 2 - 0.35;
        band(out, W, u, 0.2, eave - 1.6 - r, r, 0.32, detail, { d: 0.2, field: PALE });
        if (detail > 2) band(out, W, u, 0.9, eave - 2.2 - r, r * 0.34, 0.12, 2, { d: 0.12, field: CARVE });
      }
    }
    cove(out, W, 0, eave - 0.15, L, eave - 0.15, detail, { t: 0.4, d: 0.28 });
    if (k > 1) return;
  }
}

/** An aisle along one side of the nave (drawn on +Z, mirrored for the north): lean-to roofs and walls. */
function aisle(out, detail, z, [w0, w1], north) {
  const zi = 4.8 - CZ,
    flatWall = (a, b, y, Y, s = 0) => flat(out, 'stone', facade([a, z - s], [1, 0]), 0, b - a, y, Y, 0, STONE);
  const S = facade([0, z], [1, 0]);
  const parts = [[-21.1, -8.2, 13.4, 16.3], [-8.2, w0, 15.3, 18.6], [w1, 12.3, 15.3, 18.6], [12.3, 20.9, 13.4, 16.3]];
  for (const [a, b, e, t] of parts) {
    if (!detail && e > 14) continue;
    const E = facade([b, 0], [0, -1]);
    const west = !north && a < -21 && detail ? 0.45 : 0;
    slope(out, E, -zi, t, -z, e, b - a + west, detail, { over: 0.4, front: e < 14 && b > 20 ? 0.4 : 0 });
    if (west) {
      const [x, k, Z] = [a - west, (t - e) / (z - zi), z + 0.4];
      face(out, 'roof', [[x, t, zi], [x, e - 0.4 * k, Z], [x, e - 0.4 * k - 0.16, Z], [x, t - 0.16, zi]], [-1, 0, 0], EDGE);
    }
    flatWall(a, b, FOOT, e);
    if (e > 14)
      {
        const [x, dir] = a < 0 ? [a, -1] : [b, 1];
        face(out, 'stone', [[x, 12.8, z], [x, e, z], [x, t, zi], [x, 12.8, zi]], [dir, 0, 0], STONE);
      }
    cove(out, S, a, e - 0.12, b, e - 0.12, detail, { t: 0.45, d: 0.34 });
    blocks(out, S, a + 0.1, b - 0.1, 0.4, e - 1, detail, a);
  }
  // the west part: five blind arches high on the wall, two with windows; a side door
  for (const [i, u] of [-19.4, -16.4, -13.1, -9.8, -6.2 - (north ? 1 : 0)].entries()) {
    band(out, S, u, 8.3, 9.9, 1.15, 0.32, detail, { d: 0.24, field: i % 2 ? OLD : null });
    if (i === 2 || i === 3) light(out, S, u, 8.8, 0.36, 10.6, detail);
  }
  light(out, S, -5.9 - (north ? 1 : 0), 3.7, 0.3, 7.4, detail);
  if (detail > 1) {
    const a = arch(-16.4, 1.05, 0, 3.4, 1.05, detail > 2 ? 6 : 3);
    pane(out, 'dark', S, a, 0.05, DARK);
    reveal(out, 'stone', S, arch(-16.4, 1.3, 0, 3.4, 1.3, detail > 2 ? 6 : 3), a, 0.12, 0.12, PALE);
  }
  // the east part: three tall arches on clustered shafts
  for (const [u, r] of [[12.7, 1.2], [15.9, 1.25], [19.2, 1.2]]) band(out, S, u, 0.5, 9.7, r, 0.34, detail, { d: 0.26, field: u > 13 && u < 17 ? null : OLD });
  shafts(out, S, [14.15, 14.45], 0.17, 0, 9.6, detail, { base: true });
  shafts(out, S, [17.4, 17.7], 0.17, 0, 9.6, detail, { base: true });
  light(out, S, 12.7, 3.3, 0.3, 6.7, detail);
  light(out, S, 15.9, 3.2, 0.17, 4.9, detail);
  light(out, S, w1 + 1.6, 3.4, 0.2, 6.6, detail);
  if (detail > 2) {
    stud(out, 'stone', S, 7.4, 20.9, 0.1, 0.4, 0, 0.35, CARVE);
    stud(out, 'stone', S, -20.8, -17.8, 0.1, 0.4, 0, 0.25, CARVE);
  }
}

/** A gable end of the nave with its two half gables: `at` puts u = 0 on the ridge line, facing out. */
function gableEnd(out, F, zs, zn, detail, east) {
  const k = east ? -1 : 1; // sign of the south side along u
  const wall = (pts, c = STONE) => face(out, 'stone', pts.map(([u, y]) => F.P(u, y, 0)), out3(F), c);
  wall([[-5.6, 15], [5.6, 15], [5.6, 20.6], [0, 24], [-5.6, 20.6]]);
  const niche = { half: 1.08, spring: 13.1, rise: 1.2 };
  if (east && detail > 1) {
    flat(out, 'stone', F, -3.2, 3.2, FOOT, 15, 0, STONE);
    for (const s of [-1, 1]) {
      const h = { u: s * 4.45, ...niche },
        o = edge(h, FOOT, detail);
      screen(out, F, Math.min(s * 3.2, s * 5.6), Math.max(s * 3.2, s * 5.6), FOOT, () => 15, [h], 0, STONE, detail);
      // the niche is three-sided, closing over in a conch
      const back = o.map(([u, y]) => [h.u + (u - h.u) * 0.42, y > 13.1 ? 13.1 + (y - 13.1) * 0.55 : y]);
      reveal(out, 'stone', F, o, back, 0, -1.7, OLD);
      pane(out, 'stone', F, back, -1.7, SHADE);
    }
  } else {
    flat(out, 'stone', F, -5.6, 5.6, FOOT, 15, 0, STONE);
    if (east && detail) for (const s of [-1, 1]) pane(out, 'stone', F, arch(s * 4.45, 1.08, 0, 13.1, 1.2, 2), 0.13, SHADE);
  }
  for (const [s, z] of [[k, zs], [-k, zn]]) {
    if (!east && s < 0) continue; // the tower wing stands there
    const w = Math.abs(z);
    wall([[s * 5.6, FOOT], [s * w, FOOT], [s * w, 13.4], [s * 5.6, 16.3]]);
    cove(out, F, s < 0 ? -w : 5.6, s < 0 ? 13.28 : 16.18, s < 0 ? -5.6 : w, s < 0 ? 16.18 : 13.28, detail, { t: 0.45, d: 0.34 });
    band(out, F, s * 8.6, 0.4, 11.2, 1.65, 0.42, detail, { d: 0.3, field: s > 0 ? null : OLD });
    light(out, F, s * 8.6, east ? 9.4 : 9.6, east ? 0.2 : 0.38, east ? 10.8 : 11.3, detail);
    if (east) light(out, F, s * 8.6, 3, 0.17, 4.7, detail);
    shafts(out, F, [s * (w - 0.75), s * (w - 0.42), s * (w - 0.16)], 0.16, 0, 11.1, detail, { base: true });
    shafts(out, F, [s * 6.3, s * 6.6], 0.16, 0, 11.1, detail, { base: true });
  }
  for (const s of [-1, 1]) cove(out, F, s < 0 ? -5.6 : 0, s < 0 ? 20.48 : 23.88, s < 0 ? 0 : 5.6, s < 0 ? 23.88 : 20.48, detail, { t: 0.5, d: 0.36 });
  band(out, F, 0, east ? 0.4 : 12.6, 18.4, 2, 0.5, detail, { d: 0.32, field: east ? OLD : null });
  if (east) {
    for (const s of [-1, 1]) {
      band(out, F, s * 4.45, 0.4, 13.1, 1.12, 0.4, detail, { d: 0.28 });
      shafts(out, F, [s * 2.75, s * 3.05], 0.16, 0, 13, detail, { base: true });
      light(out, F, s * 0.6, 4.9, 0.3, 8.2, detail);
    }
    if (detail > 1) flat(out, 'stone', F, -1.9, 1.9, 0.4, 11, 0.045, PALE);
    band(out, F, 0, 10.7, 10.9, 1.5, 0.35, detail, { d: 0.2 });
    if (detail > 1) hoop(out, 'stone', F, 0, 9.4, 0.22, 0.22, 0.16, 0.12, detail > 2 ? 10 : 6, PALE);
    if (detail > 1) pane(out, 'dark', F, ring(0, 9.4, 0.22, 0.22, detail > 2 ? 10 : 6), 0.07, GLASS);
  } else {
    light(out, F, 0.05, 14.8, 0.3, 18, detail);
    for (const s of [-1, 1]) band(out, F, s * 3.9, 12, 15.2, 1.2, 0.3, detail, { d: 0.26, field: OLD });
  }
  blocks(out, F, -5.4, 5.4, east ? 15 : 12, 20, detail, east ? 3 : 4);
}

/** A transept arm toward +Z with its gable, centered on x = 0 of its own frame. */
function transept(out, detail, { z1, hw, z0, porchTop }) {
  const F = facade([0, z1], [1, 0]);
  face(out, 'stone', [[-hw, FOOT], [hw, FOOT], [hw, 20.3], [0, 24], [-hw, 20.3]].map(([u, y]) => F.P(u, y, 0)), out3(F), STONE);
  for (const s of [-1, 1]) {
    slope(out, F, 0, 24, s * hw, 20.3, z1, detail);
    const L = z1 - 4,
      S = s > 0 ? facade([hw, z1], [0, -1]) : facade([-hw, z1 - L], [0, 1]),
      m = s > 0 ? (z1 - z0) / 2 : L - (z1 - z0) / 2;
    flat(out, 'stone', S, 0, L, FOOT, 20.3, 0, STONE);
    cove(out, F, s < 0 ? -hw : 0, s < 0 ? 20.18 : 23.88, s < 0 ? 0 : hw, s < 0 ? 23.88 : 20.18, detail, { t: 0.5, d: 0.36 });
    cove(out, S, 0, 20.1, L, 20.1, detail, { t: 0.5, d: 0.36 });
    band(out, S, m, 7, 15.4, 1.65, 0.4, detail, { field: OLD });
    blocks(out, S, s > 0 ? 0.1 : L - (z1 - z0), s > 0 ? z1 - z0 : L - 0.1, 0.4, 19, detail, 8 + s);
    // side arches of the front
    band(out, F, s * 3.55, porchTop - 2.6, 16.9, 1.2, 0.34, detail, { d: 0.3, field: s > 0 ? OLD : null });
    light(out, F, s * 0.62, 10.7, 0.34, 14.5, detail);
    shafts(out, F, [s * (hw - 0.42), s * (hw - 0.16)], 0.15, porchTop - 4, 16.9, detail);
    if (detail > 2) flat(out, 'stone', S, s > 0 ? 0 : L - (z1 - z0), s > 0 ? z1 - z0 : L, 6.6, 6.8, 0.12, CARVE);
  }
  band(out, F, 0, porchTop - 1.4, 19, 1.6, 0.42, detail, { d: 0.34 });
  if (detail > 1) {
    pane(out, 'dark', F, ring(0, 15.9, 0.26, 0.26, detail > 2 ? 10 : 6), 0.07, GLASS);
    hoop(out, 'stone', F, 0, 15.9, 0.26, 0.26, 0.16, 0.12, detail > 2 ? 10 : 6, PALE);
  }
}

/** The drum of sixteen windows and its domed metal roof with a cross. */
function drum(out, detail) {
  const at = [0.45, CZ],
    n = pick(detail, 8, 16, 16, 16),
    turn = -Math.PI / 16,
    r = 5.75;
  if (detail) turned(out, 'roof', at, [[21.2, 8.4], [24.75, 5.6]], detail > 1 ? 16 : 8, ROOF, { rotation: Math.PI / 8 });
  turned(out, 'stone', at, [[21, r], [32.1, r]], n, STONE, { rotation: turn });
  if (detail) turned(out, 'stone', at, detail > 1 ? [[24.6, r], [24.7, r + 0.22], [25.05, r + 0.22], [25.15, r]] : [[31.4, r], [32.7, r + 0.2]], 16, PALE, { rotation: turn });
  if (detail > 1) turned(out, 'stone', at, [[31.55, r], [31.7, r + 0.14], [31.95, r + 0.14], [32.05, r + 0.05], [32.75, r + 0.3]], 16, PALE, { rotation: turn });
  const dome = [[32.72, 6.2], [32.9, 6.2], [34.3, 5.45], [35.8, 4.6], [37.3, 3.5], [38.7, 2.3], [39.8, 1.1], [40.4, 0.12]];
  turned(out, 'roof', at, pick(detail, [[32, 5.9], [36, 4.45], [40.4, 0]], [[32.7, 6.1], [35.8, 4.6], [38.7, 2.3], [40.4, 0]], dome.filter((_, i) => i !== 5), dome), pick(detail, 8, 12, 16, 32), ROOF, { rotation: turn });
  if (detail > 2) for (const i of range(32)) {
    const a = turn + (i * Math.PI) / 16;
    for (const j of range(i % 2 ? 4 : 6)) {
      const [y, q] = dome[j + 1],
        [Y, Q] = dome[j + 2];
      strut(out, 'roof', [at[0] + q * Math.cos(a), y, at[1] + q * Math.sin(a)], [at[0] + Q * Math.cos(a), Y, at[1] + Q * Math.sin(a)], 0.11, EDGE);
    }
  }
  if (detail) for (const F of faces(at, r, 16, turn)) {
    if (detail < 2) {
      flat(out, 'dark', F, -0.38, 0.38, 25.6, 30.5, 0.14, GLASS);
      continue;
    }
    const m = detail > 2 ? 5 : 2,
      line = (e, low = 25.15) => arch(0, 0.36 + e, low, 30.2, 0.36 + e, m);
    pane(out, 'dark', F, line(0, 25.55), 0.05, GLASS);
    if (detail < 3) {
      reveal(out, 'stone', F, line(0.62), line(0.24), 0.18, 0.18, PALE);
      continue;
    }
    reveal(out, 'stone', F, line(0.18), line(0, 25.15), 0.06, 0.06, CARVE);
    reveal(out, 'stone', F, line(0.34), line(0.18), 0.17, 0.17, PALE);
    reveal(out, 'stone', F, line(0.18), line(0.18), 0.17, 0.06, CARVE);
    reveal(out, 'stone', F, line(0.44), line(0.34), 0.09, 0.09, CARVE);
    reveal(out, 'stone', F, line(0.7), line(0.44), 0.21, 0.21, PALE);
    reveal(out, 'stone', F, line(0.7), line(0.7), 0, 0.21, CARVE);
    flat(out, 'stone', F, -0.36, 0.36, 25.15, 25.55, 0.08, CARVE);
    stud(out, 'stone', F, -F.half + 0.02, -F.half + 0.36, 25.05, 25.4, 0, 0.34, CARVE);
    stud(out, 'stone', F, F.half - 0.36, F.half - 0.02, 25.05, 25.4, 0, 0.34, CARVE);
    for (const i of range(4)) flat(out, 'dark', F, -0.36, 0.36, 26.4 + i, 26.47 + i, 0.09, IRON);
  }
  if (detail) orthodox(out, 'dark', at, 40.4, 2.2, detail, IRON);
}

/** The ruined tower wing at the northwest: stepped wall, lean-to roof, windows; the museum box behind. */
function wing(out, detail) {
  const [x0, x1, z0, z1] = [-26.9, -21.1, -15.4, -5.7],
    W = facade([x0, z1], [0, 1]), // u = 0 at the south corner, negative northward
    h0 = 13.9,
    h1 = 17.6;
  const put = (pts, dir, c = STONE, slot = 'stone') => face(out, slot, pts, dir, c);
  put([[x0, FOOT, z0], [x0, FOOT, z1], [x0, h1, z1], [x0, h0, z0]], [-1, 0, 0]);
  put([[x0, FOOT, z1], [x1, FOOT, z1], [x1, h1, z1], [x0, h1, z1]], [0, 0, 1], OLD);
  put([[x0, FOOT, z0], [x1, FOOT, z0], [x1, h0, z0], [x0, h0, z0]], [0, 0, -1]);
  put([[x1, 11, z0], [x1, 11, z1], [x1, h1, z1], [x1, h0, z0]], [1, 0, 0]);
  slope(out, W, 0, h1, z0 - z1, h0, x1 - x0 + 0.3, detail, { over: 0.4, front: 0.4 });
  cove(out, W, z0 - z1, h0 - 0.12, 0, h1 - 0.12, detail, { t: 0.45, d: 0.34 });
  blocks(out, W, z0 - z1 + 0.1, -0.1, 0.4, 13, detail, 21);
  light(out, W, -4.5, 9.2, 1, 12.1, detail);
  if (detail > 2) for (const i of range(3)) flat(out, 'dark', W, -5 + i * 0.5 - 0.05, -5 + i * 0.5 + 0.05, 9.2, 11.8, 0.1, CARVE);
  if (detail > 1) flat(out, 'dark', W, -5, -4.3, 5.1, 7.1, 0.06, rgb('5d3a34'));
  for (const u of [-5.5, -4]) light(out, W, u, 1.5, 0.32, 3.4, detail);
  // the broken wall going down in steps to the north
  const n = pick(detail, 1, 2, 4, 9),
    end = -21.6;
  for (const i of range(n)) {
    const a = z0 + ((end - z0) * i) / n,
      b = z0 + ((end - z0) * (i + 1)) / n,
      y = 7.6 - (4.8 * (i + (n < 3 ? 0.5 : 0.2))) / n;
    block(out, 'stone', x0, b, x0 + 1.3, a, FOOT, y, i % 3 ? STONE : OLD);
  }
  // the museum: a dark metal box with a glazed corner
  const B = [-25.4, -18.6, -9.5, -12],
    H = 13.4;
  block(out, 'dark', B[0], B[1], B[2], B[3], detail > 1 ? 2.8 : FOOT, H, CLAD, { bottom: detail > 1 });
  if (detail > 1) {
    block(out, 'stone', B[0] + 1.6, B[1] + 1.2, B[2] - 0.6, B[3], FOOT, 2.8, SHADE, { top: false });
    const M = facade([B[0], B[1]], [0, 1]),
      N = facade([B[2], B[1]], [-1, 0]);
    pane(out, 'dark', M, [[0.5, 9.2], [0.5, 12.6], [3.1, 12.6], [3.1, 11.6]], 0.06, rgb('8798a0'));
    pane(out, 'dark', N, [[8, 11.6], [8, 12.6], [15.4, 12.6], [15.4, 8.6]], 0.06, rgb('8798a0'));
    for (const i of range(detail > 2 ? 9 : 4)) {
      const y = 3.6 + (i * 8) / (detail > 2 ? 9 : 4);
      flat(out, 'dark', N, 0.2, 7 - (i % 3), y, y + 0.35, 0.05, CLAD2);
      if (y < 8) flat(out, 'dark', M, 0.2, 3.1, y, y + 0.35, 0.05, CLAD2);
    }
    for (const i of range(5)) column(out, [B[0] + 0.9 + i * 3.4, B[1] + 0.5], 0.22, FOOT, 2.8, 2, { color: CARVE, tip: CARVE, slot: 'stone' });
  }
}

/** The bell tower, turned 45 degrees, and the stub of old wall beside it. */
function bellTower(out0, detail) {
  const out = placed(out0, { x: -21.3, z: 28.9, turn: 45 }),
    at = [0, 0],
    low = -6;
  const base = (h, y, Y, holes) => {
    for (const [i, F] of sides(0, 0, h).entries()) {
      const hole = holes && detail > 1 && i % 2 === 0;
      flat(out, 'rubble', F, -h, h, y, Y, 0, ROUGH);
      if (hole) {
        const a = arch(0.1, 1, -1.9, 0.7, 1, detail > 2 ? 5 : 2);
        pane(out, 'dark', F, a, 0.05, DARK);
        reveal(out, 'rubble', F, arch(0.1, 1.3, -1.9, 0.7, 1.3, detail > 2 ? 5 : 2), a, 0.1, 0.1, CARVE);
      }
      if (detail > 2) for (const j of range(16)) {
        const q = (k) => (((Math.sin((j + 1) * k + i * 5.1 + h) * 43758.5) % 1) + 1) % 1,
          u = -h + 0.1 + q(12.9) * (h * 2 - 1.1),
          v = Math.max(y, -2.4) + q(78.2) * (Y - Math.max(y, -2.4) - 0.6);
        if (hole && u > -2.1 && u < 1.3 && v < 1.9) continue;
        flat(out, 'rubble', F, u, u + 0.5 + q(3.3) * 0.45, v, v + 0.42, 0.03, TINTS[j % 5]);
      }
    }
    cap(out, 'rubble', rect(-h, -h, h, h), Y, CARVE);
  };
  base(2.75, low, 3.8, true);
  base(2.45, 3.8, 7.2, false);
  if (detail > 1) flat(out, 'dark', facade([0, 2.45], [1, 0]), -0.3, 0.3, 4.6, 5.8, 0.05, DARK);
  const r = 2.45,
    turn = Math.PI / 8;
  if (detail < 2) {
    tower(out, 'stone', at, r, 8, 7.2, 11.3, STONE, { rotation: turn, top: false });
    if (detail) for (const F of faces(at, r, 8, turn)) flat(out, 'dark', F, -0.42, 0.42, 7.6, 10, 0.12, DARK);
  } else {
    const m = detail > 2 ? 4 : 2,
      hole = arch(0, 0.5, 7.5, 9.5, 0.5, m),
      outer = faces(at, r, 8, turn),
      inside = faces(at, r - 0.5, 8, turn);
    for (const i of range(8)) {
      pierced(out, 'stone', outer[i], -outer[i].half, outer[i].half, 7.2, 11.3, hole, 0, STONE);
      pierced(out, 'stone', inside[i], -inside[i].half, inside[i].half, 7.2, 10.8, hole, 0, SHADE, true);
      reveal(out, 'stone', outer[i], hole, hole, 0, -0.46, CARVE);
      if (detail > 2) reveal(out, 'stone', outer[i], arch(0, 0.68, 9.3, 9.5, 0.68, m).slice(1, -1), arch(0, 0.5, 9.3, 9.5, 0.5, m).slice(1, -1), 0.08, 0.08, PALE);
    }
    cap(out, 'stone', outwardRing(range(8).map((i) => [2 * Math.cos(turn + (i * Math.PI) / 4), 2 * Math.sin(turn + (i * Math.PI) / 4)])), 10.7, SHADE, { down: true });
    turned(out, 'stone', at, [[10.9, r], [11.05, r + 0.14], [11.4, r + 0.2]], 8, PALE, { rotation: turn });
    if (detail > 2) {
      beam(out, 'dark', [-1.9, 9.9, 0], [1.9, 9.9, 0], 0.14, 0.14, rgb('5a4634'));
      for (const [q, k] of [[-0.7, 0.32], [0.45, 0.44]]) turned(out, 'dark', [q, 0], [[9.8 - k * 2.1, k], [9.8 - k * 1.5, k * 0.72], [9.8 - k * 0.4, k * 0.55], [9.8, 0.05]], 8, IRON);
    }
  }
  turned(out, 'roof', at, [[11.3, r + 0.45], [11.45, r + 0.45], [14.9, 0.08]], detail ? 16 : 8, ROOF, { rotation: turn });
  if (detail > 2) for (const i of range(16)) {
    const a = turn + (i * Math.PI) / 8;
    strut(out, 'roof', [2.9 * Math.cos(a), 11.47, 2.9 * Math.sin(a)], [0.1 * Math.cos(a), 14.93, 0.1 * Math.sin(a)], 0.09, EDGE);
  }
  if (detail > 1) orthodox(out, 'dark', at, 14.9, 0.9, detail, IRON);
  // the old wall running off to the west, broken down in steps
  const n = pick(detail, 1, 2, 4, 7);
  for (const i of range(n)) {
    const x = (k) => -2.7 - (8.2 * k) / n;
    block(out, 'rubble', x(i + 1), -1.6, x(i), -0.4, low, 2.6 - (4 * (i + 0.5)) / n + (i % 2) * 0.35, i % 2 ? ROUGH : CARVE);
  }
}

function build(out, detail) {
  const nave = placed(out, { z: CZ });
  // the nave's long roof and its upper walls
  const E = facade([20.9, CZ], [0, -1]),
    W = facade([-21.1, CZ], [0, 1]);
  for (const s of [-1, 1]) {
    const F = facade([20.9, CZ], [0, -1]);
    slope(out, F, 0, 24, s * 5.6, 20.6, 42, detail);
    const U = s < 0 ? facade([-21.1, CZ + 5.6], [1, 0]) : facade([20.9, CZ - 5.6], [-1, 0]);
    for (const [a, b] of s < 0 ? [[0, 16.6], [28.2, 42]] : [[0, 15.4], [27.4, 42]]) {
      flat(out, 'stone', U, a, b, 13, 20.6, 0, STONE);
      cove(out, U, a, 20.4, b, 20.4, detail, { t: 0.5, d: 0.36 });
    }
  }
  // the west edge of the nave roof
  if (detail) for (const s of [-1, 1]) {
    const o = 0.45,
      S2 = 3.4 / 5.6;
    face(out, 'roof', [W.P(0, 24, o), W.P(s * 6.05, 20.6 - 0.45 * S2, o), W.P(s * 6.05, 20.6 - 0.45 * S2, 0), W.P(0, 24, 0)], UP, ROOF);
    face(out, 'roof', [W.P(0, 24, o), W.P(s * 6.05, 20.6 - 0.45 * S2, o), W.P(s * 6.05, 20.44 - 0.45 * S2, o), W.P(0, 23.84, o)], [-1, 0, 0], EDGE);
  }
  gableEnd(out, E, 10.4 - CZ, -12 - CZ, detail, true);
  gableEnd(out, W, 10.4 - CZ, -12 - CZ, detail, false);
  aisle(nave, detail, 10.4 - CZ, [-4.55, 6.95], false);
  aisle(placed(out, { z: CZ, turn: 180, flip: true }), detail, 12 + CZ, [-6.4, 5.4], true);
  // west edge of the south aisle roof
  transept(placed(out, { x: 1.2 }), detail, { z1: 15.8, hw: 5.75, z0: 10.4, porchTop: 10.9 });
  transept(placed(out, { x: -0.5, turn: 180 }), detail, { z1: 17.8, hw: 5.9, z0: 12, porchTop: 7.6 });
  porch(placed(out, { z: 0.8, turn: -90 }), detail, { z1: 28.4, z0: 21.1, hw: 6.4, apex: 12.6, eave: 8.6, big: { u: 0, half: 4.1, spring: 4.5, rise: 4.75 }, mid: { u: 0, half: 2.2, spring: 3.9, rise: 2.9 }, small: { u: 3.42, half: 0.55, spring: 3.7, rise: 0.6 }, sideArch: { half: 1.5, spring: 2.9, rise: 1.7 } });
  porch(placed(out, { x: 1.6 }), detail, { z1: 23, z0: 15.8, hw: 5.7, apex: 11, eave: 6.8, big: { u: 0, half: 4.2, spring: 3.4, rise: 4.35 }, mid: { u: 0, half: 2.25, spring: 3.4, rise: 2.65 }, small: { u: 3.5, half: 0.58, spring: 3, rise: 0.6 }, blind: 2 });
  porch(placed(out, { x: 0.2, turn: 180 }), detail, { z1: 22.2, z0: 17.8, hw: 3.95, apex: 7.4, eave: 4, mid: { u: 0, half: 1.6, spring: 2.1, rise: 1.62 }, blind: 3 });
  drum(out, detail);
  wing(out, detail);
  bellTower(out, detail);
}

const wrap = (draw, max) => layered(outward(draw, { maxTriangles: max }), { over: ['roof', 'stone', 'dark'] });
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
