/**
 * Gergeti Trinity Church under Mount Kazbek (14th century): a cross-domed church of grey-brown ashlar with
 * gabled arms, lean-to aisles and carved crosses, a twelve-sided drum of windows and blind niches under a
 * metal tent roof; beside it the separate bell tower, a square gate house with an eight-sided belfry and
 * stone tent roof; and the drystone wall round the hilltop yard.
 *
 * Frame (footprint.json): the dome is the origin, +Z is the west front, +X the south. Plan from the map,
 * heights scaled from the photographs in reference-observations.json by the mapped 13 m of the west front.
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
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.6, metallic: 0.15 },
  rubble: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.97 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.7 },
};

const STONE = rgb('bcaf99'),
  PALE = rgb('cabda6'),
  CARVE = rgb('9c8a71'),
  RUST = rgb('b08c70'),
  BROWN = rgb('a5917d'),
  SMOKE = rgb('a7a297');
const TINTS = [RUST, BROWN, SMOKE, PALE, rgb('b19b7f'), rgb('b0a28d')];
const ROOF = rgb('82888e'),
  EDGE = rgb('4a4f54'),
  SLAB = rgb('aea58f');
const SLATE = rgb('8f8a80'),
  SLATE2 = rgb('968c7a'),
  DARK = rgb('2c2b2b'),
  GLASS = rgb('48525c'),
  GOLD = rgb('b59554'),
  IRON = rgb('3a3a3c');
const FOOT = -2.5;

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

/** A carved boss: a ring and a round knob. */
function boss(out, F, u, y, r, detail) {
  if (detail < 2) return;
  pane(out, 'stone', F, ring(u, y, r, r, detail > 2 ? 12 : 6), 0.06, CARVE);
  if (detail > 2) {
    hoop(out, 'stone', F, u, y, r * 0.8, r * 0.8, r * 0.2, 0.1, 12, PALE);
    pane(out, 'stone', F, ring(u, y, r * 0.38, r * 0.38, 8), 0.15, PALE);
  }
}

/** A slit window in a tall carved frame with a round head. */
function slit(out, F, u, low, h, detail) {
  if (detail < 1) return;
  if (detail < 2) return flat(out, 'dark', F, u - 0.12, u + 0.12, low, low + h, 0.12, GLASS);
  const n = detail > 2 ? 5 : 2,
    line = (e, g) => arch(u, 0.2 + e, low - g, low + h - 0.2, 0.2 + e, n);
  flat(out, 'dark', F, u - 0.09, u + 0.09, low, low + h, 0.1, GLASS);
  reveal(out, 'stone', F, line(0.36, 0.5), line(0, 0), 0.09, 0.07, CARVE);
  if (detail < 3) return;
  reveal(out, 'stone', F, line(0.36, 0.5), line(0.24, 0.5), 0.14, 0.14, PALE);
  reveal(out, 'stone', F, line(0.36, 0.5), line(0.36, 0.5), 0, 0.14, PALE);
  reveal(out, 'stone', F, line(0.06, 0), line(0, 0), 0.13, 0.13, PALE);
  stud(out, 'stone', F, u - 0.56, u + 0.56, low - 0.62, low - 0.5, 0, 0.14, PALE, { bottom: true });
}

/** A carved cross in a raised frame. */
function reliefCross(out, F, u, y, h, detail) {
  if (detail < 2) return;
  const w = h * 0.48,
    t = 0.2,
    m = y + h * 0.55;
  flat(out, 'stone', F, u - t, u + t, y, y + h, 0.08, CARVE);
  flat(out, 'stone', F, u - w, u - t, m - t, m + t, 0.08, CARVE);
  flat(out, 'stone', F, u + t, u + w, m - t, m + t, 0.08, CARVE);
  if (detail < 3) return;
  const e = 0.07,
    bars = [[-t - e, -t, y, m - t], [t, t + e, y, m - t], [-t - e, -t, m + t, y + h], [t, t + e, m + t, y + h], [-w, -t, m + t, m + t + e], [t, w, m + t, m + t + e], [-w, -t, m - t - e, m - t], [t, w, m - t - e, m - t], [-w - e, -w, m - t - e, m + t + e], [w, w + e, m - t - e, m + t + e], [-t - e, t + e, y + h, y + h + e], [-t - e, t + e, y - e, y]];
  for (const [a, b, p, q] of bars) stud(out, 'stone', F, u + a, u + b, p, q, 0, 0.13, PALE, { bottom: true });
  for (const i of range(5)) pane(out, 'stone', F, ring(u, y + (h * (i + 0.5)) / 5, 0.13, 0.13, 4), 0.11, PALE);
}

/** One gabled arm toward +Z: nave half width `hw`, end at `z1`, aisles out to `w` from the wall `z0`. */
function arm(out, detail, { hw = 3.1, z1, eave = 9.9, top = 12.2, w = 0, door = false, seed = 1, foot = FOOT }) {
  const F = facade([0, z1], [1, 0]),
    back = z1 - 2.9;
  face(out, 'stone', [[-hw, foot], [hw, foot], [hw, eave], [0, top], [-hw, eave]].map(([u, y]) => F.P(u, y, 0)), out3(F), STONE);
  for (const s of [-1, 1]) {
    slope(out, F, 0, top, s * hw, eave, back, detail);
    const S = s > 0 ? facade([hw, z1], [0, -1]) : facade([-hw, z1 - back], [0, 1]);
    flat(out, 'stone', S, 0, back, w ? 5.5 : foot, eave, 0, STONE);
    cove(out, F, s < 0 ? -hw : 0, s < 0 ? eave - 0.12 : top - 0.12, s < 0 ? 0 : hw, s < 0 ? top - 0.12 : eave - 0.12, detail);
    cove(out, S, 0, eave - 0.2, back, eave - 0.2, detail);
    blocks(out, S, 0.1, back - 0.1, w ? 8.8 : 0.2, eave - 1.1, detail, seed + s);
    if (!w) continue;
    const wall = s > 0 ? facade([w, z1], [0, -1]) : facade([-w, 3], [0, 1]),
      L = z1 - 3;
    face(out, 'stone', [[s * hw, foot], [s * w, foot], [s * w, 6.3], [s * hw, 8.9]].map(([u, y]) => F.P(u, y, 0)), out3(F), STONE);
    flat(out, 'stone', wall, 0, L, foot, 6.3, 0, STONE);
    slope(out, F, s * hw, 8.9, s * w, 6.3, L, detail);
    cove(out, F, s < 0 ? -w : hw, s < 0 ? 6.18 : 8.78, s < 0 ? -hw : w, s < 0 ? 8.78 : 6.18, detail);
    cove(out, wall, 0, 6.1, L, 6.1, detail);
    blocks(out, wall, 0.1, L - 0.1, 0.2, 5.2, detail, seed + s * 2);
    blocks(out, F, s < 0 ? -w + 0.1 : hw, s < 0 ? -hw : w - 0.1, 0.2, 5.3, detail, seed + s * 3);
    if (detail > 1) stud(out, 'stone', F, s < 0 ? -w - 0.12 : door ? 0.9 : 0, s < 0 ? (door ? -0.9 : 0) : w + 0.12, foot, 0.22, 0, 0.14, CARVE);
  }
  blocks(out, F, -hw + 0.1, hw - 0.1, 0.2, 9, detail, seed);
  reliefCross(out, F, 0, 8, 2.3, detail);
  slit(out, F, 0, 5.4, 1.7, detail);
  for (const s of [-1, 1]) boss(out, F, s * 0.95, 5, 0.26, detail);
  if (!door) return;
  boss(out, F, 0, 3.3, 0.32, detail);
  for (const s of [-1, 1]) {
    boss(out, F, s * 1.45, 2.1, 0.26, detail);
    if (detail > 2) boss(out, F, s * 1.25, 1, 0.33, detail);
  }
  const n = pick(detail, 1, 2, 3, 7),
    a = arch(0, 0.62, 0, 1.75, 0.62, n);
  if (!detail) return;
  pane(out, 'dark', F, a, detail < 2 ? 0.12 : 0.05, DARK);
  if (detail < 2) return;
  const b = arch(0, 0.86, 0, 1.75, 0.86, n),
    c = arch(0, 1.08, 0, 1.75, 1.08, n);
  reveal(out, 'stone', F, b, a, 0.1, 0.06, CARVE);
  reveal(out, 'stone', F, c, b, 0.2, 0.2, PALE);
  if (detail > 2) {
    reveal(out, 'stone', F, c, c, 0, 0.2, PALE);
    reveal(out, 'stone', F, b, b, 0.2, 0.1, CARVE);
  }
}

/** Twelve-sided drum: rolls at the foot, windows and blind niches in turn under double arches. */
function drum(out, detail) {
  const at = [0, 0],
    n = pick(detail, 6, 12, 12, 12),
    turn = Math.PI / 12,
    r = 3.05;
  if (detail) {
    for (const [i, S] of sides(0, 0, 3.1).entries()) {
      flat(out, 'stone', S, -3.1, 3.1, 9.5, 11.7, 0, STONE);
      for (const s of [-1, 1]) face(out, 'roof', [S.P(s * 3.1, 11.7, 0.15), S.P(s * 3.1, 11.7, -1), S.P(0, 12.5, -0.6), S.P(0, 11.7, 0.15)], UP, i % 2 ? ROOF : ROOF);
    }
    cap(out, 'roof', rect(-3.2, -3.2, 3.2, 3.2), 11.72, ROOF);
  }
  tower(out, 'stone', at, r, n, detail ? 11.5 : 9, 16, STONE, { rotation: detail ? turn : 0, top: false });
  if (detail > 1) turned(out, 'stone', at, detail > 2 ? [[11.7, 3.3], [12.05, 3.3], [12.2, 3.18], [12.35, 3.34], [12.55, 3.34], [12.7, 3.2], [12.85, 3.28], [13, 3.05]] : [[11.7, 3.3], [12.7, 3.32], [13, 3.05]], 24, RUST);
  if (detail) turned(out, 'stone', at, detail > 1 ? [[15.45, 3.04], [15.55, 3.16], [15.7, 3.16], [15.75, 3.08], [16.25, 3.45]] : [[15.6, 3.04], [16.25, 3.45]], 12, PALE, { rotation: turn });
  if (detail) turned(out, 'roof', at, [[16.15, 3.5], [16.32, 3.5], [19.3, 0.1]], 12, ROOF, { rotation: turn });
  else turned(out, 'roof', at, [[15.9, 3.4], [19.3, 0]], 6, ROOF);
  if (detail > 2)
    for (const i of range(12)) {
      const a = turn + (i * Math.PI) / 6,
        p = (q, y) => [q * Math.cos(a), y, q * Math.sin(a)];
      strut(out, 'roof', p(3.5, 16.34), p(0.1, 19.32), 0.12, EDGE);
      const b = a + Math.PI / 6;
      strut(out, 'roof', p(1.75, 17.9), [1.75 * Math.cos(b), 17.9, 1.75 * Math.sin(b)], 0.08, EDGE);
    }
  if (detail)
    for (const [i, F] of faces(at, r, 12, turn).entries()) {
      const open = i % 2 === 0;
      if (detail < 2) {
        if (open) flat(out, 'dark', F, -0.16, 0.16, 13.3, 14.7, 0.12, GLASS);
        continue;
      }
      const m = detail > 2 ? 5 : 2,
        line = (e, low = 13.05) => arch(0, 0.22 + e, low, 14.62, 0.22 + e, m);
      if (open) flat(out, 'dark', F, -0.11, 0.11, 13.3, 14.7, 0.06, GLASS);
      else pane(out, 'stone', F, line(0, 13.3), 0.05, BROWN);
      if (detail > 2) {
        reveal(out, 'stone', F, line(0.2), line(open ? -0.1 : 0), 0.05, 0.05, CARVE);
        reveal(out, 'stone', F, line(0.3), line(0.2), 0.16, 0.16, PALE);
        reveal(out, 'stone', F, line(0.44), line(0.3), 0.09, 0.09, CARVE);
        reveal(out, 'stone', F, line(0.54), line(0.44), 0.18, 0.18, STONE);
        reveal(out, 'stone', F, line(0.54), line(0.54), 0, 0.18, STONE);
        stud(out, 'stone', F, -0.76, 0.76, 12.95, 13.08, 0, 0.18, CARVE, { bottom: true });
        abox(out, 'stone', F.P(-F.half - 0.09, 15.05, -0.05).map((v, j) => Math.min(v, F.P(-F.half + 0.09, 15.25, 0.35)[j])), F.P(-F.half - 0.09, 15.25, -0.05).map((v, j) => Math.max(v, F.P(-F.half + 0.09, 15.25, 0.35)[j])), RUST);
      } else reveal(out, 'stone', F, line(0.54), line(0.3), 0.14, 0.14, PALE);
    }
  if (detail > 1) orthodox(out, 'roof', at, 19.25, 1.5, detail, GOLD, {});
}

/** The bell tower: square gate house with its passage, eight-sided open belfry, stone tent roof. */
function belfry(out, detail) {
  const at = [19.5, 1.2],
    [x0, z0, x1, z1] = [15.75, -2.2, 23.25, 4.6],
    H = 6.2,
    path = [1.2, 0.95, 1.9];
  const S = facade([x1, at[1]], [0, -1]),
    N = facade([x0, at[1]], [0, 1]),
    W = facade([at[0], z1], [1, 0]),
    E = facade([at[0], z0], [-1, 0]);
  for (const [F, h] of [[W, 3.75], [E, 3.75]]) {
    flat(out, 'stone', F, -h, h, FOOT, H, 0, STONE);
    blocks(out, F, -h + 0.1, h - 0.1, 0.2, H - 0.7, detail, h + F.normal[1]);
  }
  boss(out, W, -1.1, 2.6, 0.42, detail);
  for (const F of [S, N]) {
    if (detail < 2) {
      flat(out, 'stone', F, -3.4, 3.4, FOOT, H, 0, STONE);
      if (detail) pane(out, 'dark', F, arch(0, path[1], 0, path[2], path[1], 2), 0.12, DARK);
      continue;
    }
    const hole = arch(0, path[1], 0, path[2], path[1], detail > 2 ? 6 : 3);
    pierced(out, 'stone', F, -3.4, 3.4, FOOT, H, hole, 0, STONE);
    const inner = hole.map(([u, y]) => [-u, y]).reverse();
    if (F === S) for (let i = 0; i + 1 < hole.length; i++) quad4(out, 'stone', S.P(...hole[i], 0), N.P(...inner[hole.length - 1 - i].map((v, j) => (j ? v : -hole[i][0])), 0), N.P(-hole[i + 1][0], hole[i + 1][1], 0), S.P(...hole[i + 1], 0), BROWN);
    const o = arch(0, path[1] + 0.25, 0, path[2], path[1] + 0.25, detail > 2 ? 6 : 3);
    reveal(out, 'stone', F, o, hole, 0.1, 0.1, CARVE);
    reveal(out, 'stone', F, o, o, 0, 0.1, CARVE);
    blocks(out, F, -3.3, -1.4, 0.2, H - 0.7, detail, 5);
    blocks(out, F, 1.4, 3.3, 0.2, H - 0.7, detail, 7);
  }
  if (detail > 1) quad4(out, 'stone', [x0, 0.02, at[1] + path[1]], [x1, 0.02, at[1] + path[1]], [x1, 0.02, at[1] - path[1]], [x0, 0.02, at[1] - path[1]], SMOKE);
  const top = rect(x0, z0, x1, z1);
  if (detail > 1) sweep(out, 'stone', top, [[0, H - 0.55], [0.14, H - 0.42], [0.14, H], [0, H + 0.02]], PALE);
  cap(out, 'stone', top, H, SMOKE);
  if (detail > 1) sweep(out, 'stone', top, [[0, FOOT], [0.18, FOOT], [0.18, 0.28], [0, 0.36]], CARVE);

  const r = 2.75,
    turn = Math.PI / 8,
    y0 = H,
    y1 = 8.85,
    y2 = 11;
  if (detail < 2) {
    tower(out, 'stone', at, r, 8, y0, y2, STONE, { rotation: turn, top: false });
    if (detail) for (const F of faces(at, r, 8, turn)) flat(out, 'dark', F, -0.5, 0.5, 6.5, 8.3, 0.12, DARK);
  } else {
    const m = detail > 2 ? 4 : 2,
      outer = faces(at, r, 8, turn),
      inside = faces(at, r - 0.6, 8, turn);
    const hole = arch(0, 0.6, y0 + 0.15, 7.55, 0.78, m);
    for (const i of range(8)) {
      pierced(out, 'stone', outer[i], -outer[i].half, outer[i].half, y0, y1, hole, 0, i % 3 ? STONE : RUST);
      pierced(out, 'stone', inside[i], -inside[i].half, inside[i].half, y0, y1, hole, 0, BROWN, true);
      reveal(out, 'stone', outer[i], hole, hole, 0, -0.553, CARVE);
      if (detail < 3) continue;
      const c = arch(0, 0.76, y0 + 0.15, 7.55, 0.98, m);
      reveal(out, 'stone', outer[i], c, hole, 0.1, 0.1, RUST);
      reveal(out, 'stone', outer[i], c, c, 0, 0.1, RUST);
    }
    cap(out, 'stone', outwardRing(range(8).map((i) => [at[0] + 2.2 * Math.cos(turn + (i * Math.PI) / 4), at[1] + 2.2 * Math.sin(turn + (i * Math.PI) / 4)])), y1 - 0.02, BROWN, { down: true });
    tower(out, 'stone', at, r, 8, y1, y2, RUST, { rotation: turn, top: false });
    turned(out, 'stone', at, [[y1 - 0.12, r + 0.02], [y1, r + 0.16], [y1 + 0.12, r + 0.16], [y1 + 0.24, r]], 8, PALE, { rotation: turn });
    turned(out, 'stone', at, [[y2 - 0.8, r], [y2 - 0.7, r + 0.12], [y2 - 0.55, r + 0.12], [y2 - 0.5, r + 0.04], [y2, r + 0.36]], 8, PALE, { rotation: turn });
    for (const [i, F] of outer.entries()) {
      blocks(out, F, -F.half + 0.05, F.half - 0.05, y1 + 0.2, y2 - 0.85, detail, i);
      if (detail > 2) boss(out, F, F.half * 0.7, y1 + 1, 0.12, 2);
    }
    if (detail > 2) {
      beam(out, 'dark', [at[0] - 2.1, 8.2, at[1]], [at[0] + 2.1, 8.2, at[1]], 0.14, 0.14, rgb('5a4634'));
      for (const [q, k] of [[-0.9, 0.3], [0, 0.42], [0.95, 0.34]]) turned(out, 'dark', [at[0] + q, at[1]], [[8.15 - k * 2.1, k], [8.15 - k * 1.5, k * 0.72], [8.15 - k * 0.4, k * 0.55], [8.15, 0.05]], 8, IRON);
    }
  }
  turned(out, 'stone', at, detail ? [[y2 - 0.02, r + 0.42], [y2 + 0.12, r + 0.42], [14.4, 0.2]] : [[y2, r + 0.3], [14.4, 0]], 8, SLAB, { rotation: turn });
  if (detail > 2) for (const i of range(8)) {
    const a = turn + (i * Math.PI) / 4;
    strut(out, 'stone', [at[0] + 3.17 * Math.cos(a), y2 + 0.13, at[1] + 3.17 * Math.sin(a)], [at[0] + 0.2 * Math.cos(a), 14.42, at[1] + 0.2 * Math.sin(a)], 0.16, RUST);
  }
  if (detail > 1) {
    turned(out, 'stone', at, [[14.3, 0.18], [14.5, 0.28], [14.7, 0.2], [14.8, 0]], 8, SMOKE);
    orthodox(out, 'dark', at, 14.6, 0.95, detail, IRON);
  }
}

/** The ragged drystone wall round the yard, open where the bell tower stands. */
function yardWall(out, detail) {
  const line = [[18.5, -2], [18.3, -13.1], [16.9, -15.3], [7.8, -16.4], [1.9, -16.7], [-8.1, -14.7], [-13.1, -13.5], [-18.2, -10.9], [-12.3, 15.2], [-10.9, 18.5], [-8.4, 21.4], [-6.3, 21.2], [18.2, 10.6], [22.4, 4.6]].reverse();
  const step = pick(detail, 60, 12, 4, 1.7),
    pts = [];
  line.forEach((p, i) => {
    if (!i) return pts.push(p);
    const q = line[i - 1],
      n = Math.max(1, Math.round(Math.hypot(p[0] - q[0], p[1] - q[1]) / step));
    for (const k of range(n)) pts.push([q[0] + ((p[0] - q[0]) * (k + 1)) / n, q[1] + ((p[1] - q[1]) * (k + 1)) / n]);
  });
  const a = offset(pts, 0.42, false),
    b = offset(pts, -0.42, false),
    top = pts.map((_, i) => 1.15 + (detail > 1 ? 0.32 * Math.sin(i * 2.4) + 0.2 * Math.sin(i * 5.3) : 0));
  const foot = -6;
  for (const i of range(pts.length - 1)) {
    const c = [SLATE, SLATE2, SLATE, rgb('878279')][i % 4];
    const [p, q, s, t] = [a[i], a[i + 1], b[i + 1], b[i]];
    const mid = -0.5;
    quad4(out, 'rubble', [p[0], foot, p[1]], [q[0], foot, q[1]], [q[0], mid, q[1]], [p[0], mid, p[1]], SLATE);
    quad4(out, 'rubble', [p[0], mid, p[1]], [q[0], mid, q[1]], [q[0], top[i + 1], q[1]], [p[0], top[i], p[1]], c);
    quad4(out, 'rubble', [s[0], foot / 3, s[1]], [t[0], foot / 3, t[1]], [t[0], top[i], t[1]], [s[0], top[i + 1], s[1]], c);
    quad4(out, 'rubble', [p[0], top[i], p[1]], [q[0], top[i + 1], q[1]], [s[0], top[i + 1], s[1]], [t[0], top[i], t[1]], SLATE2);
    if (detail < 3) continue;
    const F = wallFace(p, q),
      B = wallFace(s, t);
    for (const [G, k] of [[F, 0], [B, 1]])
      for (const j of range(5)) {
        const y = -0.4 + j * 0.26 + ((i * 7 + j * 3 + k) % 5) * 0.03,
          u = ((i * 5 + j * 4 + k * 3) % 7) / 7;
        flat(out, 'rubble', G, u * G.length * 0.35, G.length * (0.62 + u * 0.35), y, y + 0.12, 0.03, [SLATE2, rgb('7d6a50'), rgb('484643')][(i + j) % 3]);
      }
  }
  for (const [p, q, h, dir] of [[a[0], b[0], top[0], [1, 0, -1]], [a.at(-1), b.at(-1), top.at(-1), [0, 0, 1]]]) face(out, 'rubble', [[p[0], foot, p[1]], [q[0], foot, q[1]], [q[0], h, q[1]], [p[0], h, p[1]]], dir, SLATE);
}

function build(out, detail) {
  yardWall(out, detail);
  arm(out, detail, { z1: 7.65, w: 6.5, door: true, seed: 1 });
  arm(placed(out, { turn: 180 }), detail, { z1: 9.2, w: 5.9, seed: 5 });
  arm(placed(out, { turn: 90 }), detail, { z1: 7.4, hw: 3.4, seed: 9 });
  arm(placed(out, { turn: -90 }), detail, { z1: 8.1, hw: 3.4, seed: 13 });
  // the low chapel on the south side
  const A = facade([9.6, 2.5], [0, -1]);
  block(out, 'stone', 7.3, -3.1, 9.6, 2.5, FOOT, 2.4, STONE, { top: false });
  for (const [z, s] of [[2.5, 1], [-3.1, -1]]) face(out, 'stone', [[7.3, 2.4, z], [9.6, 2.4, z], [7.3, 3.3, z]], [0, 0, s], STONE);
  slope(out, facade([0, 2.5], [1, 0]), 7.3, 3.35, 9.6, 2.4, 5.6, detail, { over: 0.3, front: 0.25 });
  if (detail > 1) flat(out, 'dark', A, 2.4, 3.2, 0, 1.8, 0.05, DARK);
  blocks(out, A, 0.1, 2.2, 0.2, 2, detail, 3);
  drum(out, detail);
  belfry(out, detail);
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
