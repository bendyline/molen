/**
 * 16th Street Baptist Church in Birmingham, Alabama (Wallace Rayfield, 1911): the tan brick church on a dark rock-faced basement,
 * with two square belfry towers under red tiled domes, an arcaded porch between them over a broad flight of steps, tall traceried
 * windows and gabled bays on both sides, a white lantern on the flat roof, the blue neon sign at the corner of 16th Street and the
 * old brick parsonage beside it.
 *
 * Frame (footprint.json): +Z to the front, south-southeast on 6th Avenue North; +X toward 16th Street. The church is symmetric about
 * x = 0. Y 0 is the sidewalk at the steps, 179.5 m over the sea. Outlines and heights off the airborne laser survey of 2023, openings
 * and ornament off photographs of 1993 and later. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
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
/** Draws a half and its mirror image across x = 0. */
function both(out, draw) {
  draw(placed(out));
  draw(placed(out, { flip: true }));
}
/**
 * A window on a wall. `head`: flat, round, bow (segmental). `hood`: none, gable, bow, slab. Glass sits just
 * proud of the wall; from the street level up it gets a frame, a sill, bars.
 */
function win(out, F, u, low, width, height, detail, o = {}) {
  const { head = 'flat', frame = 0.24, color, glass, bar = color, bars = [1, 2], hood = 'none', slot = 'trim', sill = true, d = 0, depth = 0.16, glassSlot = 'glass', shadow = color } = o;
  const half = width / 2,
    rise = head === 'round' ? half : head === 'bow' ? half * 0.35 : 0;
  const spring = low + height - rise;
  if (detail < 2) return flat(out, glassSlot, F, u - half, u + half, low, low + height - rise * 0.4, d + 0.12, glass);
  const n = detail > 2 ? 5 : 2;
  const line = (e) =>
    head === 'flat'
      ? [[u - half - e, low], [u - half - e, spring + e], [u + half + e, spring + e], [u + half + e, low]]
      : arch(u, half + e, low, spring, head === 'round' ? half + e : rise + e, n);
  const inner = line(0),
    outer = line(frame);
  pane(out, glassSlot, F, inner, d + 0.05, glass);
  if (frame > 0) {
    reveal(out, slot, F, outer, inner, d + depth, d + depth, color);
    if (detail > 2) {
      reveal(out, slot, F, outer, outer, d, d + depth, color);
      reveal(out, slot, F, inner, inner, d + depth, d + 0.05, shadow);
    }
  }
  const w = half + frame + 0.12,
    top = low + height + frame;
  if (hood === 'slab') stud(out, slot, F, u - w - 0.1, u + w + 0.1, top + 0.15, top + 0.4, d, d + depth + 0.25, color, { bottom: detail > 2 });
  if (hood === 'gable') {
    const h = w * 0.42;
    stud(out, slot, F, u - w - 0.15, u + w + 0.15, top + 0.1, top + 0.3, d, d + depth + 0.25, color, { bottom: detail > 2, top: false });
    tri(out, slot, F.P(u - w - 0.15, top + 0.3, d + depth + 0.25), F.P(u + w + 0.15, top + 0.3, d + depth + 0.25), F.P(u, top + 0.3 + h, d + depth + 0.25), color);
    if (detail > 2)
      for (const s of [-1, 1])
        face(out, slot, [F.P(u + s * (w + 0.15), top + 0.3, d), F.P(u + s * (w + 0.15), top + 0.3, d + depth + 0.25), F.P(u, top + 0.3 + h, d + depth + 0.25), F.P(u, top + 0.3 + h, d)], UP, color);
  }
  if (hood === 'bow') {
    const b = [[u - w - 0.15, top + 0.1], ...bowed(w + 0.15, w * 0.4, detail > 2 ? 6 : 3).map(([a, y]) => [u + a, top + 0.3 + y]), [u + w + 0.15, top + 0.1]];
    pane(out, slot, F, b, d + depth + 0.2, color);
    if (detail > 2) reveal(out, slot, F, b, b, d, d + depth + 0.2, color);
  }
  if (detail < 3) return;
  if (sill) stud(out, slot, F, u - half - frame - 0.1, u + half + frame + 0.1, low - 0.24, low, d, d + depth + 0.12, color, { bottom: true });
  const [v, h] = bars;
  for (const i of range(v)) {
    const x = u - half + (width * (i + 1)) / (v + 1);
    flat(out, glassSlot, F, x - 0.05, x + 0.05, low, spring + (rise ? rise * 0.8 * (1 - Math.abs(x - u) / half) : 0), d + 0.1, bar);
  }
  for (const i of range(h)) {
    const y = low + ((spring - low) * (i + 1)) / (rise ? h : h + 1);
    flat(out, glassSlot, F, u - half, u + half, y - 0.05, y + 0.05, d + 0.11, bar);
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
/** The walls of a regular tower of `n` sides: face i as a facade, u = 0 at its middle. */
const faces = ([x, z], r, n, turn = 0) =>
  range(n).map((i) => {
    const a = turn + ((i + 0.5) / n) * 2 * Math.PI,
      d = r * Math.cos(Math.PI / n);
    return { ...facade([x + d * Math.cos(a), z + d * Math.sin(a)], [Math.sin(a), -Math.cos(a)]), half: r * Math.sin(Math.PI / n) };
  });
export const surfaces = {
  wall: { slot: 'wall', graph: 'brick', roughness: 0.92 },
  stone: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.85 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
};

const BRICK = rgb('b08a66'),
  DARK = rgb('97734f'),
  LINE = rgb('7b5d43'),
  ROCK = rgb('78665c'),
  JOINT = rgb('5f5049'),
  LIME = rgb('d2ccbe'),
  WHITE = rgb('ece9e2'),
  SHADE = rgb('b9b5aa'),
  TILE = rgb('a3614a'),
  RIDGE = rgb('8d503d'),
  FLAT = rgb('b4b3ae'),
  STEP = rgb('c3beb3'),
  WOOD = rgb('7a5136'),
  BROWN = rgb('55463c'),
  BLUE = rgb('2f4a86');
const PANE = rgb('54605f'),
  MAUVE = rgb('83737c'),
  GREEN = rgb('72806a'),
  NIGHT = rgb('2f2c2a');
const B = -1.3,
  FLOOR = 2.6,
  BAND = 2.95;
/** Towers: middle and half width. Side walls, bays, porch. */
const TX = 8.47,
  TZ = 7.02,
  TH = 2.38,
  SIDE = 10.1,
  BAY = 10.85,
  TOP = 13.75;

/** Four strips round a field. */
function frame(out, slot, F, a, b, y, Y, w, d, color) {
  for (const [p, q, r, s] of [[a, b, y, y + w], [a, b, Y - w, Y], [a, a + w, y + w, Y - w], [b - w, b, y + w, Y - w]]) flat(out, slot, F, p, q, r, s, d, color);
}

/** The closed upper half of a ring between two radii, standing d proud. */
function halo(out, slot, F, u, y, r, R, d, L, color, base = 0) {
  const n = pick(L, 2, 3, 4, 8);
  const line = (e) => range(n * 2 + 1).map((i) => [u - e * Math.cos((i * Math.PI) / (2 * n)), y + e * Math.sin((i * Math.PI) / (2 * n))]);
  reveal(out, slot, F, line(R), line(r), d, d, color);
  if (L > 2) reveal(out, slot, F, line(R), line(R), base, d, color);
}

/** Sash windows in the basement: `n` lights of width w between two ends under one lintel. */
function basement(out, F, u, L, { w = 0.72, gap = 0.42, y = 0.45, Y = 1.95 } = {}) {
  if (!L) return;
  const e = gap / 2 + w;
  if (L < 2) return flat(out, 'glass', F, u - e, u + e, y, Y, 0.2, PANE);
  stud(out, 'trim', F, u - e - 0.14, u + e + 0.14, Y, Y + 0.28, 0.05, 0.2, LIME, { bottom: true });
  stud(out, 'trim', F, u - e - 0.14, u + e + 0.14, y - 0.2, y, 0.05, 0.22, LIME);
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [u - e, u - gap / 2] : [u + gap / 2, u + e];
    flat(out, 'trim', F, a, b, y, Y, 0.16, WHITE);
    for (const [p, q] of L > 2 ? [[y + 0.07, (y + Y) / 2 - 0.03], [(y + Y) / 2 + 0.03, Y - 0.07]] : [[y + 0.07, Y - 0.07]]) flat(out, 'glass', F, a + 0.08, b - 0.08, p, q, 0.18, PANE);
  }
}

/** A tall round-headed window in white tracery: lights with round heads, a transom, an eye in the head. */
function tall(out, F, u, L, half, low, crown, lights) {
  const spring = crown - half;
  if (!L) return;
  if (L < 2) return pane(out, 'glass', F, arch(u, half, low, spring, half, 2), 0.12, PANE);
  const n = pick(L, 1, 1, 3, 6),
    line = (e) => arch(u, half + e, low, spring, half + e, n);
  halo(out, 'wall', F, u, spring, half + 0.1, half + 0.5, 0.06, L, DARK);
  halo(out, 'wall', F, u, spring, half + 0.5, half + 0.6, 0.12, L, LINE);
  pane(out, 'glass', F, line(0), 0.04, PANE);
  reveal(out, 'trim', F, line(0.12), line(0), 0.1, 0.1, WHITE);
  stud(out, 'trim', F, u - half - 0.3, u + half + 0.3, low - 0.22, low, 0, 0.18, LIME, { bottom: true });
  const mid = low + (spring - low) * 0.56,
    g = half / lights;
  for (const i of range(lights - 1)) flat(out, 'trim', F, u - half + 2 * g * (i + 1) - 0.06, u - half + 2 * g * (i + 1) + 0.06, low, spring + (L > 2 ? 0 : half * 0.5), 0.09, WHITE);
  for (const y of [mid, spring]) flat(out, 'trim', F, u - half, u + half, y - (y === mid ? 0.12 : 0.07), y + 0.08, 0.1, WHITE);
  if (L < 3) return;
  for (const i of range(lights)) {
    const c = u - half + g * (2 * i + 1);
    flat(out, 'glass', F, c - g * 0.55, c + g * 0.55, low + 0.25, mid - 0.35, 0.07, i % 2 ? GREEN : MAUVE);
    flat(out, 'trim', F, c - g, c + g, low + (mid - low) * 0.52 - 0.03, low + (mid - low) * 0.52 + 0.03, 0.1, WHITE);
    const y = spring - g;
    reveal(out, 'trim', F, [[c - g, spring], [c - g * 0.5, spring], [c, spring], [c + g * 0.5, spring], [c + g, spring]], arch(c, g * 0.94, y, y, g * 0.9, 2).slice(1, -1), 0.09, 0.09, WHITE);
  }
  hoop(out, 'trim', F, u, spring + half * 0.42, half * 0.3, half * 0.3, 0.07, 0.11, 10, WHITE, 0.04);
  pane(out, 'glass', F, ring(u, spring + half * 0.42, half * 0.27, half * 0.27, 10), 0.08, MAUVE);
  for (const s of [-1, 1]) {
    const [c, q] = [Math.cos(0.75), Math.sin(0.75)];
    face(out, 'trim', [[0.36 * half, 0.6 * half, -0.03], [0.98 * half * c, 0.98 * half * q, -0.03], [0.98 * half * c, 0.98 * half * q, 0.04], [0.36 * half, 0.6 * half, 0.04]].map(([a, h, t]) => F.P(u + s * a, spring + h + t, 0.09)), out3(F), WHITE);
  }
}

/** A raking gable molding of dark brick with its feet, over `u`, rising from y to Y. */
function rake2(out, F, u, half, y, Y, L, { t = 0.42, foot = 1.4, d = 0.16 } = {}) {
  if (!L) return;
  const at = (s, k, e) => [u + s * half * (1 - k), y + (Y - y) * k + e];
  for (const s of [-1, 1]) for (const [lo, hi, dd, tint] of L > 2 ? [[-t, -t * 0.55, d * 0.55, DARK], [-t * 0.55, 0, d, DARK], [0, 0.1, d + 0.05, LINE]] : L > 1 ? [[-t, 0.05, d, DARK]] : [[-t, 0.1, 0.1, DARK]]) {
    const q = [[0, lo], [1, lo], [1, hi], [0, hi]].map(([k, e]) => at(s, k, e));
    face(out, 'wall', q.map(([a, h]) => F.P(a, h, dd)), out3(F), tint);
    if (L > 2) {
      face(out, 'wall', [q[0], q[1]].flatMap(([a, h], i) => (i ? [F.P(a, h, dd), F.P(a, h, 0)] : [F.P(a, h, 0), F.P(a, h, dd)])), [0, -1, 0], tint);
      face(out, 'wall', [q[3], q[2]].flatMap(([a, h], i) => (i ? [F.P(a, h, dd), F.P(a, h, 0)] : [F.P(a, h, 0), F.P(a, h, dd)])), UP, tint);
    }
  }
  if (L > 1) for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [u - half, u - half + foot] : [u + half - foot, u + half];
    for (const i of range(L > 2 ? 3 : 1)) stud(out, 'wall', F, a, b, y - 0.62 + i * 0.16, L > 2 ? y - 0.48 + i * 0.16 : y - 0.12, 0, 0.1 + i * 0.05, i % 2 ? LINE : DARK, { bottom: true });
  }
}

/** A row of little blind arches of dark brick. */
function corbels(out, F, a, b, y, n, L) {
  if (L < 2) return;
  const g = (b - a) / n / 2;
  for (const i of range(n)) {
    const c = a + g * (2 * i + 1);
    if (L > 2) halo(out, 'wall', F, c, y, g * 0.62, g, 0.07, 2, LINE);
    flat(out, 'wall', F, c - g, c - g * 0.62, y - (i % 2 ? 0.35 : 0.8), y, 0.07, LINE);
  }
}

/** A tiled dome over a plan ring: courses of tiles lapping one another; `line` holds [inset, y]. */
function dome(out, plan, line, L) {
  if (L < 2) return sweep(out, 'roof', plan, line.filter((_, i) => i % (L ? 1 : 2) === 0 || i === line.length - 1), TILE);
  const rows = L > 2 ? 11 : 6;
  const run = [0];
  for (let i = 1; i < line.length; i++) run.push(run[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  const at = (s) => {
    const j = Math.max(1, run.findIndex((v) => v >= s - 1e-6)),
      t = (s - run[j - 1]) / (run[j] - run[j - 1]);
    return [0, 1].map((k) => line[j - 1][k] + (line[j][k] - line[j - 1][k]) * t);
  };
  const prof = [];
  for (const i of range(rows)) {
    const [a, y] = at((run.at(-1) * i) / rows),
      [b, Y] = at((run.at(-1) * (i + 1)) / rows);
    prof.push([a + 0.07, y - 0.01, i ? RIDGE : TILE], [b, Y, TILE]);
  }
  sweep(out, 'roof', plan, prof, TILE);
  if (L > 2) for (const i of range(plan.length)) for (const k of range(rows)) {
    const p = [k, k + 1].map((v) => {
      const [d, y] = at((run.at(-1) * v) / rows);
      return [...offset(plan, d + 0.03)[i], y + 0.03];
    });
    strut(out, 'roof', [p[0][0], p[0][2], p[0][1]], [p[1][0], p[1][2], p[1][1]], 0.17, RIDGE);
  }
}

/** One belfry tower, drawn for the right side: its outer face looks to +X. */
function tower(out, L) {
  const [x0, x1, z0, z1] = [TX - TH, TX + TH, TZ - TH, TZ + TH],
    plan = rect(x0, z0, x1, z1);
  if (!L) {
    sweep(out, 'stone', plan, [[0.1, B], [0.1, 2.8]], ROCK);
    sweep(out, 'wall', plan, [[0.05, 2.8], [0.05, 15]], BRICK);
    sweep(out, 'trim', plan, [[0.05, 15], [0.6, 15.4], [0.6, 15.7]], WHITE);
  } else {
    sweep(out, 'stone', plan, [[0.14, B], [0.14, FLOOR]], ROCK);
    sweep(out, 'trim', plan, L > 1 ? [[0.14, FLOOR], [0.2, FLOOR + 0.02], [0.2, BAND - 0.08], [0.1, BAND]] : [[0.18, FLOOR], [0.18, BAND]], LIME);
    sweep(out, 'wall', plan, [[0, BAND], [0, 14.6], [0.1, 14.62], [0.1, 15]], BRICK);
    sweep(out, 'trim', plan, L > 2 ? [[0.1, 14.86], [0.16, 14.9], [0.16, 15.0], [0.22, 15.02], [0.22, 15.14], [0.45, 15.24], [0.45, 15.42], [0.52, 15.44], [0.62, 15.62], [0.62, 15.72]] : [[0.1, 14.9], [0.45, 15.2], [0.45, 15.4], [0.62, 15.6], [0.62, 15.72]], WHITE);
  }
  cap(out, 'trim', offset(plan, 0.62), 15.72, WHITE);
  dome(out, plan, [[0.45, 15.72], [0.42, 16.05], [0.28, 16.5], [0.03, 16.95], [-0.35, 17.42], [-0.85, 17.86], [-1.5, 18.22], [-2.2, 18.42]], L);
  if (L) lathe(out, 'roof', [TX, TZ], [[18.35, 0.26, 0.26], [18.62, 0.09, 0.09], ...(L > 2 ? [[18.68, 0.15, 0.15], [18.8, 0.15, 0.15]] : []), [18.92, 0, 0]], pick(L, 3, 4, 4, 8), RIDGE);
  if (!L) return;
  const [S, E, N, W] = sides(TX, TZ, TH, TH);
  for (const [i, F] of [S, E, N, W].entries()) {
    const seen = i < 2;
    if (L > 1) {
      // Corner piers and foot stand a brick proud of the field.
      for (const s of [-1, 1]) flat(out, 'wall', F, s < 0 ? -TH - 0.1 : 1.52, s < 0 ? -1.52 : TH + 0.1, BAND, 14.65, 0.1, BRICK);
      if (L > 2) for (const s of [-1, 1]) face(out, 'wall', [F.P(s * 1.52, 7, 0), F.P(s * 1.52, 7, 0.1), F.P(s * 1.52, 14.6, 0.1), F.P(s * 1.52, 14.6, 0)], [-F.along[0] * s, 0, -F.along[1] * s], LINE);
      flat(out, 'wall', F, -1.52, 1.52, BAND, 7.05, 0.1, BRICK);
      flat(out, 'wall', F, -1.52, 1.52, 14.5, 14.62, 0.06, LINE);
      stud(out, 'trim', F, -1.6, 1.6, 10.8, 11.04, 0, 0.16, LIME, { bottom: true });
      if (L > 2) brackets(out, { ...F, P: (u, y, d) => F.P(u - TH, y, d) }, 14.88, 0.16, 0.08, 0.2, 0.29, 0.14, WHITE);
    }
    if (!seen) {
      // Toward the porch: a door to the balcony under the blank belfry panel.
      if (i === 3 && L > 1) {
        win(out, F, 0.1, 7.95, 0.95, 2.3, L, { head: 'round', frame: 0.12, color: WHITE, glass: PANE, bars: [1, 1], depth: 0.13, d: 0.02 });
        halo(out, 'wall', F, 0.1, 9.77, 0.62, 0.9, 0.06, L, DARK);
      }
      continue;
    }
    // Belfry: twin louvred arches.
    for (const s of [-1, 1]) {
      const u = s * 0.66,
        h = 0.45,
        spring = 13.42;
      if (L < 2) {
        pane(out, 'trim', F, arch(u, h, 11.05, spring, h, 2), 0.1, SHADE);
        continue;
      }
      pane(out, 'trim', F, arch(u, h, 11.04, spring, h, L > 2 ? 5 : 3), 0.03, WHITE);
      halo(out, 'wall', F, u, spring, h, 0.66, 0.09, L, DARK);
      if (L > 2) halo(out, 'wall', F, u, spring, 0.66, 0.74, 0.12, L, LINE);
      if (L > 2) for (const k of range(17)) {
        const y = 11.12 + k * 0.158,
          w = y > spring ? Math.sqrt(Math.max(0, h * h - (y - spring) ** 2)) : h;
        if (w > 0.15) flat(out, 'trim', F, u - w * 0.94, u + w * 0.94, y, y + 0.055, 0.05, SHADE);
      }
      // White terracotta drops at the corners.
      const v = s * 1.95;
      stud(out, 'trim', F, v - 0.26, v + 0.26, 12.95, 13.45, 0.1, 0.2, WHITE, { bottom: true });
      stud(out, 'trim', F, v - 0.15, v + 0.15, 12.1, 12.95, 0.1, 0.18, WHITE, { bottom: true, top: false });
      if (L > 2) {
        hoop(out, 'trim', F, v, 13.2, 0.1, 0.1, 0.06, 0.24, 8, SHADE, 0.2);
        for (const k of range(5)) flat(out, 'trim', F, v - 0.06, v + 0.06, 12.18 + k * 0.15, 12.27 + k * 0.15, 0.2, SHADE);
      }
      for (const [a, b] of [[1.52, 2.48]]) flat(out, 'wall', F, s < 0 ? -b : a, s < 0 ? -a : b, 13.47, 13.55, 0.12, LINE);
    }
    if (L > 1) {
      stud(out, 'trim', F, -0.21, 0.21, 13.28, 13.44, 0, 0.17, LIME, { bottom: true });
      stud(out, 'trim', F, -0.22, 0.22, 11.04, 11.2, 0, 0.2, LIME);
      stud(out, 'wall', F, -0.15, 0.15, 11.2, 13.28, 0, 0.1, BRICK, { top: false });
    }
    // A stained window in the middle story.
    if (L < 2) flat(out, 'glass', F, -0.48, 0.48, 7.9, 9.8, 0.1, MAUVE);
    else {
      flat(out, 'trim', F, -0.62, 0.62, 7.86, 9.85, 0.06, WHITE);
      flat(out, 'glass', F, -0.45, 0.45, 8, 9.75, 0.09, L > 2 ? GREEN : MAUVE);
      if (L > 2) {
        pane(out, 'glass', F, arch(0, 0.36, 8.08, 9.25, 0.36, 3), 0.11, MAUVE);
        pane(out, 'glass', F, [[-0.17, 8.2], [-0.12, 9.05], [0, 9.2], [0.12, 9.05], [0.17, 8.2]], 0.13, rgb('a99aa0'));
      }
      stud(out, 'trim', F, -0.72, 0.72, 9.82, 10.12, 0, 0.14, LIME, { bottom: true });
      stud(out, 'trim', F, -0.68, 0.68, 7.64, 7.88, 0, 0.16, LIME, { bottom: true });
    }
    // Twin round-headed windows under one blind arch, bands of set-back brick beside them.
    for (const s of [-1, 1]) {
      if (L < 2) {
        pane(out, 'glass', F, arch(s * 0.66, 0.42, 3.65, 5.05, 0.42, 2), 0.1, PANE);
        continue;
      }
      win(out, F, s * 0.66, 3.62, 0.84, 1.85, L, { head: 'round', frame: 0.12, color: WHITE, glass: PANE, bars: [0, 1], sill: false, depth: 0.12, d: 0.1 });
      if (L > 2) {
        flat(out, 'glass', F, s * 0.66 - 0.28, s * 0.66 + 0.28, 3.75, 4.35, 0.18, MAUVE);
        flat(out, 'glass', F, s * 0.66 - 0.28, s * 0.66 + 0.28, 4.52, 5.05, 0.18, GREEN);
        halo(out, 'wall', F, s * 0.66, 5.05, 0.56, 0.72, 0.13, L, DARK, 0.1);
      }
    }
    if (L > 1) {
      stud(out, 'trim', F, -1.3, 1.3, 3.38, 3.62, 0.1, 0.26, LIME, { bottom: true });
      halo(out, 'wall', F, 0, 5.12, 1.46, 1.6, 0.17, L, LINE, 0.1);
      const step = L > 2 ? 1 : 2;
      for (let k = 0; k < 6; k += step) for (const [a, b] of [[-TH - 0.1, -1.28], [1.28, TH + 0.1]]) flat(out, 'wall', F, a, b, 3.2 + k * 0.4, 3.26 + k * 0.4, 0.12, LINE);
    }
    basement(out, F, 0, L);
    if (L > 2) courses(out, F, -TH - 0.14, TH + 0.14, -0.3, 2.6, L, { slot: 'stone', color: JOINT, h: 0.4, w: 0.85, t: 0.035, d: 0.155, seed: i, gaps: [[0, 1.12, 0.2, 1.15]] });
  }
}

/** The hall: basement, brick walls with corbelled parapets, gabled side bays, the flat roof and its white lantern. */
function hall(out, L) {
  const [z0, z1, b0, b1] = [-25.5, 5, -11, -2.4];
  const plan = [[-SIDE, z0], [-SIDE, b0], [-BAY, b0], [-BAY, b1], [-SIDE, b1], [-SIDE, z1], [SIDE, z1], [SIDE, b1], [BAY, b1], [BAY, b0], [SIDE, b0], [SIDE, z0]];
  const main = rect(-SIDE, z0, SIDE, z1);
  sweep(out, 'stone', plan, [[0.12, B], [0.12, FLOOR]], ROCK);
  sweep(out, 'trim', plan, L > 1 ? [[0.12, FLOOR], [0.18, FLOOR + 0.02], [0.18, BAND - 0.08], [0, BAND]] : [[0.12, FLOOR], [0.12, BAND], [0, BAND]], LIME);
  sweep(out, 'wall', main, [[0, BAND], [0, TOP]], BRICK);
  if (L) sweep(out, 'trim', main, [[0, TOP], [0.06, TOP], [0.06, TOP + 0.12], [-0.4, TOP + 0.12], [-0.4, 12.95]], LIME);
  else sweep(out, 'wall', main, [[0, TOP], [-0.4, TOP], [-0.4, 12.95]], BRICK);
  // A low hipped deck inside the parapets.
  const [a, b, c] = [SIDE - 0.4, z0 + 0.4, z1 - 0.4];
  for (const s of [-1, 1]) face(out, 'trim', [[s * a, 13, b], [s * a, 13, c], [0, 13.85, -5], [0, 13.85, -17]], UP, FLAT);
  for (const [z, q] of [[b, -17], [c, -5]]) face(out, 'trim', [[-a, 13, z], [a, 13, z], [0, 13.85, q]], UP, FLAT);
  both(out, (o) => {
    // The bay: a block with its own higher parapet.
    const [d0, d1] = [SIDE - 0.25, BAY];
    const G = facade([BAY, (b0 + b1) / 2], [0, -1]),
      h = (b1 - b0) / 2;
    sweep(o, 'wall', rect(d0, b0, d1, b1), [[0, BAND], [0, 14.35], [-0.3, 14.35], [-0.3, 13.8]], BRICK);
    cap(o, 'trim', offset(rect(d0, b0, d1, b1), -0.3), 13.8, FLAT);
    if (L > 1) sweep(o, 'trim', rect(d0, b0, d1, b1), [[-0.32, 14.34], [0.06, 14.36], [0.06, 14.47], [-0.32, 14.47], [-0.32, 14.34]], LIME);
    rake2(o, G, 0, h, 11.75, 14.15, L, { foot: 1.2 });
    tall(o, G, 0, L, 1.4, 3.3, 10.15, 3);
    if (L) for (const u of [-0.73, 0, 0.73]) {
      const y = u ? 11.45 : 11.45;
      if (L < 2) flat(o, 'trim', G, u - 0.2, u + 0.2, y, 12.5 + (u ? 0 : 0.15), 0.1, SHADE);
      else win(o, G, u, y, 0.4, 1.05 + (u ? 0 : 0.18), L, { head: 'round', frame: 0.05, color: LINE, glass: WHITE, glassSlot: 'trim', bars: [0, 0], sill: false, depth: 0.08 });
    }
    if (L > 1) stud(o, 'trim', G, -1.15, 1.15, 11.28, 11.44, 0, 0.14, LIME, { bottom: true });
    for (const s of [-1, 1]) corbels(o, G, s < 0 ? -3.9 : 2.2, s < 0 ? -2.2 : 3.9, 13.7, 4, L);
    for (const u of [-1.9, 1.9]) basement(o, G, u, L);
    // The walls beside the bay.
    const E = facade([SIDE, 0], [0, -1]);
    const bays = [[2.95, 1.4, 4.6], [-0.55, -2.4, 1.4], [-12.8, -14.65, -11], [-16.45, -18.25, -14.65], [-20.05, -21.85, -18.25], [-23.65, -25.4, -21.85]];
    for (const [i, [z, p, q]] of bays.entries()) {
      tall(o, E, -z, L, 0.85, 3.3, 9.3, 2);
      basement(o, E, -z, L, { w: 0.78 });
      if (L < 2) continue;
      frame(o, 'wall', E, -q + 0.55, -p - 0.55, 12.15, 12.95, 0.08, 0.04, LINE);
      if (p !== -2.4 && p !== -25.4) {
        flat(o, 'wall', E, -p - 0.28, -p + 0.28, 11.55, TOP, 0.1, BRICK);
        if (L > 2) for (const s of [-1, 1]) flat(o, 'wall', E, -p + s * 0.3 - 0.03, -p + s * 0.3 + 0.03, 11.55, TOP, 0.11, LINE);
        stud(o, 'wall', E, -p - 0.24, -p + 0.24, 11, 11.2, 0, 0.14, DARK, { bottom: true });
      }
    }
    if (L) for (const [p, q] of [[2.4, -4.6], [25.5, 11]]) {
      const [u, v] = [Math.min(p, q), Math.max(p, q)];
      if (L < 2) flat(o, 'wall', E, u, v, 11.2, 11.5, 0.08, DARK);
      else for (const k of range(L > 2 ? 3 : 1)) stud(o, 'wall', E, u, v, 11.18 + k * 0.13, L > 2 ? 11.3 + k * 0.13 : 11.55, 0, 0.07 + k * 0.05, k % 2 ? LINE : DARK, { bottom: true, ends: false });
    }
    if (L > 2) {
      courses(o, G, -h, h, -0.3, 2.6, L, { slot: 'stone', color: JOINT, h: 0.4, w: 0.95, t: 0.035, d: 0.135, gaps: [[-1.9, 1.12, 0.2, 1.15], [1.9, 1.12, 0.2, 1.15]] });
      courses(o, E, 11, 25.5, 0.3, 2.6, L, { slot: 'stone', color: JOINT, h: 0.4, w: 0.95, t: 0.035, d: 0.135, seed: 2, gaps: bays.slice(2).map(([z]) => [-z, 1.15, 0.2, 1.15]) });
      courses(o, E, -4.6, 2.4, -0.3, 2.6, L, { slot: 'stone', color: JOINT, h: 0.4, w: 0.95, t: 0.035, d: 0.135, seed: 4, gaps: bays.slice(0, 2).map(([z]) => [-z, 1.15, 0.2, 1.15]) });
    }
  });
  // The back wall, plain between piers.
  if (L > 1) {
    const N = facade([0, z0], [-1, 0]);
    for (const k of range(L > 2 ? 3 : 1)) stud(out, 'wall', N, -SIDE, SIDE, 11.18 + k * 0.13, L > 2 ? 11.3 + k * 0.13 : 11.55, 0, 0.07 + k * 0.05, k % 2 ? LINE : DARK, { bottom: true, ends: false });
    for (const i of range(5)) frame(out, 'wall', N, -9.4 + i * 3.84, -6.0 + i * 3.84, 12.15, 12.95, 0.08, 0.04, LINE);
    for (const i of range(6)) stud(out, 'wall', N, -10 + i * 3.94, -9.7 + i * 3.94, BAND, 11.18, 0, 0.12, BRICK, { top: false });
  }
  gable(out, L);
  lantern(out, L);
}

/** The wall behind the porch: the corbelled gable, the blind arch over the window, panels. */
function gable(out, L) {
  if (!L) return;
  const F = facade([0, 5], [1, 0]);
  rake2(out, F, 0, 6.05, 11.45, 13.65, L, { foot: 1.6, t: 0.5 });
  if (L < 2) {
    flat(out, 'glass', F, -1.12, 1.12, 8, 10.3, 0.1, PANE);
    return;
  }
  halo(out, 'wall', F, 0, 10.45, 1.25, 1.6, 0.05, L, DARK);
  halo(out, 'wall', F, 0, 10.45, 1.6, 1.76, 0.14, L, LINE);
  hoop(out, 'wall', F, 0, 11.15, 0.42, 0.42, 0.1, 0.08, L > 2 ? 16 : 8, LINE);
  stud(out, 'trim', F, -1.14, 1.14, 10.28, 10.54, 0, 0.12, LIME, { bottom: true });
  flat(out, 'glass', F, -1.12, 1.12, 7.9, 10.28, 0.05, PANE);
  for (const u of [-0.38, 0.38]) flat(out, 'trim', F, u - 0.035, u + 0.035, 7.9, 10.28, 0.09, WHITE);
  if (L > 2) for (const y of [8.7, 9.5]) flat(out, 'trim', F, -1.12, 1.12, y - 0.02, y + 0.02, 0.08, WHITE);
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-1.86, -1.14] : [1.14, 1.86];
    stud(out, 'wall', F, a, b, 7.7, 10.32, 0, 0.09, BRICK);
    if (L > 2) for (const k of range(6)) flat(out, 'wall', F, a, b, 8.1 + k * 0.36, 8.15 + k * 0.36, 0.1, LINE);
    stud(out, 'wall', F, a - 0.04, b + 0.04, 10.32, 10.5, 0, 0.18, LINE, { bottom: true });
    frame(out, 'wall', F, s < 0 ? -5.3 : 2.6, s < 0 ? -2.6 : 5.3, 8.15, 9.65, 0.09, 0.05, LINE);
    pane(out, 'wall', F, [[s * 3.55 - 0.24, 11.02], [s * 3.55, 11.26], [s * 3.55 + 0.24, 11.02], [s * 3.55, 10.78]], 0.06, LINE);
    corbels(out, F, s < 0 ? -5.7 : 3, s < 0 ? -3 : 5.7, 13.15, 5, L);
  }
}

/** The lantern: a square white drum with sashes, an eight-sided stage, a red dome. */
function lantern(out, L) {
  const [x, z] = [0.1, -6.9],
    oct = (r) => range(8).map((i) => [x + (r / Math.cos(Math.PI / 8)) * Math.cos(-((i + 0.5) * Math.PI) / 4), z + (r / Math.cos(Math.PI / 8)) * Math.sin(-((i + 0.5) * Math.PI) / 4)]),
    box = rect(x - 3.1, z - 3.1, x + 3.1, z + 3.1);
  sweep(out, 'trim', box, L > 1 ? [[0, 13.2], [0, 14.2], [0.1, 14.22], [0.1, 14.36], [0, 14.4], [0, 16.5], [0.12, 16.55], [0.12, 16.7], [0.36, 16.85], [0.36, 17]] : [[0, 13.2], [0, 16.6], [0.35, 16.85], [0.35, 17]], WHITE);
  cap(out, 'trim', offset(box, L ? 0.36 : 0.35), 17, SHADE);
  sweep(out, 'trim', oct(2.42), L > 1 ? [[0.1, 17], [0.1, 17.15], [0, 17.2], [0, 18.5], [0.12, 18.55], [0.12, 18.7], [0.26, 18.85], [0.26, 19]] : [[0, 17], [0, 18.6], [0.25, 19]], WHITE);
  cap(out, 'trim', oct(2.68), 19, WHITE);
  dome(out, oct(2.42), [[0.2, 19], [0.12, 19.4], [-0.2, 19.85], [-0.75, 20.3], [-1.5, 20.65], [-2.25, 20.82]], L);
  if (L > 1) lathe(out, 'roof', [x, z], [[20.78, 0.2, 0.2], [20.95, 0.07, 0.07], [21.05, 0.12, 0.12], [21.2, 0, 0]], L > 2 ? 6 : 4, RIDGE);
  if (!L) return;
  for (const F of sides(x, z, 3.1, 3.1)) for (const i of range(4)) {
    const u = -2.1 + i * 1.4;
    if (L < 2) flat(out, 'glass', F, u - 0.34, u + 0.34, 14.75, 16.2, 0.08, PANE);
    else {
      frame(out, 'trim', F, u - 0.45, u + 0.45, 14.62, 16.32, 0.1, 0.07, WHITE);
      flat(out, 'glass', F, u - 0.35, u + 0.35, 14.72, 16.22, 0.04, PANE);
      if (L > 2) {
        flat(out, 'trim', F, u - 0.02, u + 0.02, 14.72, 16.22, 0.07, WHITE);
        for (const y of [15.1, 15.47, 15.85]) flat(out, 'trim', F, u - 0.35, u + 0.35, y - 0.02, y + 0.02, 0.07, WHITE);
        if (i < 3) frame(out, 'trim', F, u + 0.55, u + 0.85, 14.62, 16.32, 0.03, 0.03, SHADE);
      }
    }
  }
  for (const F of faces([x, z], 2.42 / Math.cos(Math.PI / 8), 8, Math.PI / 8)) {
    if (L < 2) {
      flat(out, 'glass', F, -0.6, 0.6, 17.6, 18.25, 0.08, PANE);
      continue;
    }
    flat(out, 'glass', F, -0.62, 0.62, 17.62, 18.28, 0.05, PANE);
    frame(out, 'trim', F, -0.72, 0.72, 17.52, 18.38, 0.1, 0.08, WHITE);
    if (L > 2) {
      for (const k of range(5)) flat(out, 'trim', F, -0.415 + k * 0.207 - 0.015, -0.415 + k * 0.207 + 0.015, 17.62, 18.28, 0.08, WHITE);
      for (const y of [17.84, 18.06]) flat(out, 'trim', F, -0.62, 0.62, y - 0.015, y + 0.015, 0.08, WHITE);
    }
    for (const s of [-1, 1]) stud(out, 'trim', F, s > 0 ? 0.8 : -1, s > 0 ? 1 : -0.8, 17, 18.6, 0, 0.12, WHITE, { top: false });
  }
}

/** The arcaded porch between the towers, its balcony, the steps with their cheek walls and the two glazed basement doors. */
function porch(out, L) {
  const F = facade([0, 8.9], [1, 0]),
    X = TX - TH + 0.06,
    top = 8.12;
  const arches = [-2.72, 0, 2.72],
    half = 1.2,
    spring = 5.28,
    n = pick(L, 1, 2, 3, 7);
  if (!L) {
    flat(out, 'wall', F, -X, X, B, 8.25, 0, BRICK);
    for (const u of arches) pane(out, 'glass', F, arch(u, half, FLOOR, spring, half, 1), 0.1, NIGHT);
    face(out, 'trim', [[-X, 8.25, 8.9], [X, 8.25, 8.9], [X, 8.25, 5], [-X, 8.25, 5]], UP, FLAT);
  } else {
    // Front wall with its three arches, the piers' faces between.
    flat(out, 'wall', F, -X, -4.08, B, 6.9, 0, BRICK);
    flat(out, 'wall', F, 4.08, X, B, 6.9, 0, BRICK);
    flat(out, 'wall', F, -4.08, 4.08, B, FLOOR, 0, ROCK);
    flat(out, 'wall', F, -X, X, 6.9, top, 0, BRICK);
    for (const u of arches) {
      const hole = arch(u, half, FLOOR, spring, half, n);
      pierced(out, 'wall', F, u - 1.36, u + 1.36, FLOOR, 6.9, hole, 0, BRICK);
      if (L < 2) {
        pane(out, 'glass', F, hole, -0.4, NIGHT);
        continue;
      }
      reveal(out, 'wall', F, hole, hole, 0, -0.5, DARK);
      pierced(out, 'wall', F, u - 1.36, u + 1.36, FLOOR, 6.9, hole, -0.5, DARK, true);
      halo(out, 'wall', F, u, spring, half, 1.36, 0.06, L, DARK);
    }
    if (L > 1) {
      for (const s of [-1, 1]) halo(out, 'wall', F, s * 2.72, spring, 1.5, 1.6, 0.05, L, LINE);
      halo(out, 'wall', F, 0, spring, 1.5, 1.6, 0.06, L, LINE);
      for (const u of [-4.08, -1.36, 1.36, 4.08]) stud(out, 'wall', F, u - 0.2, u + 0.2, spring - 0.12, spring + 0.08, -0.5, 0.08, LINE, { bottom: true });
      // Inside: floor, ceiling, the ends, doors and small windows in the back wall.
      face(out, 'trim', [[-X, FLOOR, 5], [X, FLOOR, 5], [X, FLOOR, 8.9], [-X, FLOOR, 8.9]], UP, STEP);
      face(out, 'trim', [[-X, 6.88, 5], [X, 6.88, 5], [X, 6.88, 8.4], [-X, 6.88, 8.4]], DOWN, SHADE);
      const K = facade([0, 5], [1, 0]);
      for (const s of [-1, 1]) for (const u of [2.25, 3.65]) {
        win(out, K, s * u, 3.75, 0.86, 1.75, L, { head: 'round', frame: 0.12, color: WHITE, glass: PANE, bars: [0, 1], depth: 0.12, sill: false });
        if (L > 2) flat(out, 'glass', K, s * u - 0.3, s * u + 0.3, 3.85, 4.4, 0.08, MAUVE);
      }
      stud(out, 'trim', K, -1.35, 1.35, FLOOR, 5.1, 0, 0.1, WHITE);
      for (const s of [-1, 1]) flat(out, 'trim', K, s < 0 ? -1.2 : 0.03, s < 0 ? -0.03 : 1.2, FLOOR, 4.95, 0.13, WOOD);
      pane(out, 'glass', K, arch(0, 1.15, 5.12, 5.15, 1.15, L > 2 ? 5 : 3), 0.08, PANE);
      // Bands of set-back brick at the ends, the balcony's panels and coping.
      for (let k = 0; k < 6; k += L > 2 ? 1 : 2) for (const s of [-1, 1]) flat(out, 'wall', F, s < 0 ? -X : 4.4, s < 0 ? -4.4 : X, 3.2 + k * 0.4, 3.26 + k * 0.4, 0.03, LINE);
      stud(out, 'wall', F, -X, X, 7.02, 7.12, 0, 0.1, LINE, { bottom: true });
      for (const i of range(7)) frame(out, 'wall', F, -5 + i * 1.5 - 0.0, -4 + i * 1.5, 7.36, 7.92, 0.08, 0.05, LINE);
      stud(out, 'trim', F, -X, X, top, 8.3, -0.45, 0.12, LIME, { bottom: true });
      flat(out, 'wall', { ...facade([0, 8.45], [-1, 0]) }, -X, X, 7.4, top, 0, BRICK);
      for (const s of [-1, 1]) stud(out, 'trim', F, s * 4.72 - 0.11, s * 4.72 + 0.11, 4.95, 5.75, 0, 0.18, BROWN, { bottom: true });
      if (L > 2) for (const s of [-1, 1]) {
        flat(out, 'trim', F, s * 4.72 - 0.05, s * 4.72 + 0.05, 5.02, 5.68, 0.2, WHITE);
        // Rain pipes at the towers.
        strut(out, 'trim', F.P(s * (X - 0.15), 7, 0.1), F.P(s * (X - 0.15), 2.7, 0.1), 0.12, BROWN);
        stud(out, 'trim', F, s * (X - 0.15) - 0.14, s * (X - 0.15) + 0.14, 6.85, 7.2, 0, 0.24, BROWN, { bottom: true });
      }
    } else stud(out, 'trim', F, -X, X, top, 8.3, -0.4, 0.12, LIME);
    face(out, 'trim', [[-X, 7.4, 8.45], [X, 7.4, 8.45], [X, 7.4, 5], [-X, 7.4, 5]], UP, FLAT);
  }
  // Steps between cheek walls.
  const G = facade([0, 9.9], [1, 0]),
    W = 4.5;
  face(out, 'trim', [[-W, FLOOR, 8.9], [W, FLOOR, 8.9], [W, FLOOR, 9.9], [-W, FLOOR, 9.9]], UP, STEP);
  if (L < 2) face(out, 'trim', [[-W, FLOOR, 9.9], [W, FLOOR, 9.9], [W, 0, 14.3], [-W, 0, 14.3]], [0, 1, 1], STEP);
  else {
    const m = L > 2 ? 16 : 8;
    for (const i of range(m)) {
      const [y, Y, a, b] = [(FLOOR * (m - 1 - i)) / m, (FLOOR * (m - i)) / m, (4.4 * i) / m, (4.4 * (i + 1)) / m];
      flat(out, 'trim', G, -W, W, i === m - 1 ? B : y, Y, a, i % 2 ? STEP : SHADE);
      if (i < m - 1) face(out, 'trim', [G.P(-W, y, a), G.P(W, y, a), G.P(W, y, b), G.P(-W, y, b)], UP, STEP);
    }
  }
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-W - 0.55, -W] : [W, W + 0.55];
    const line = [[8.9, 2.85], [9.95, 2.85], [14.35, 0.62], [14.45, 0.62]];
    for (const [x, d] of [[a, -1], [b, 1]]) for (const i of range(3)) face(out, 'stone', [[x, B, line[i][0]], [x, B, line[i + 1][0]], [x, line[i + 1][1], line[i + 1][0]], [x, line[i][1], line[i][0]]], [d, 0, 0], ROCK);
    face(out, 'stone', [[a, B, 14.45], [b, B, 14.45], [b, 0.62, 14.45], [a, 0.62, 14.45]], [0, 0, 1], ROCK);
    const e = L > 1 ? 0.07 : 0,
      t = L > 1 ? 0.16 : 0.05;
    for (const i of range(3)) {
      const [[z, y], [Z, Y]] = [line[i], [line[i + 1][0] + (i === 2 ? e : 0), line[i + 1][1]]];
      face(out, 'trim', [[a - e, y + t, z], [b + e, y + t, z], [b + e, Y + t, Z], [a - e, Y + t, Z]], UP, LIME);
      if (L > 1) for (const [x, d] of [[a - e, -1], [b + e, 1]]) {
        face(out, 'trim', [[x, y, z], [x, Y, Z], [x, Y + t, Z], [x, y + t, z]], [d, 0, 0], LIME);
        face(out, 'trim', [[x, y, z], [x, Y, Z], [x - d * e, Y, Z], [x - d * e, y, z]], DOWN, LIME);
      }
      if (L > 1 && i === 2) face(out, 'trim', [[a - e, Y, Z], [b + e, Y, Z], [b + e, Y + t, Z], [a - e, Y + t, Z]], [0, 0, 1], LIME);
    }
    if (!L) continue;
    // A glazed lobby at the basement door.
    const [p, q] = s < 0 ? [-6.75, a] : [b, 6.75];
    block(out, 'trim', p, 8.9, q, 10.45, B, 2.02, L > 1 ? BROWN : PANE);
    if (L > 1) {
      block(out, 'trim', p - 0.12, 8.9, q + (s < 0 ? 0 : 0.12), 10.62, 2.02, 2.2, BROWN, { bottom: true });
      const D = facade([(p + q) / 2, 10.45], [1, 0]),
        h = (q - p) / 2;
      flat(out, 'trim', D, -h, h, 0, 2.02, 0.02, SHADE);
      for (const [u, v] of [[-h + 0.1, -0.05], [0.05, h - 0.1]]) flat(out, 'glass', D, u, v, 0.18, 1.88, 0.04, PANE);
      const O = facade([s * 6.75, 9.9], [0, -s]);
      flat(out, 'trim', O, -0.5, 0.6, 0, 2.02, 0.02, SHADE);
      flat(out, 'glass', O, -0.42, 0.52, 0.18, 1.88, 0.04, PANE);
    }
  }
  if (L > 1) for (const x of [-1.6, 1.6]) {
    const P = (k, h) => [x, FLOOR * (1 - k) + h, 9.9 + 4.4 * k];
    strut(out, 'trim', P(-0.12, 0.62), P(1.02, 0.95), 0.07, BROWN);
    if (L > 2) {
      strut(out, 'trim', P(-0.12, 0.12), P(1.02, 0.5), 0.05, BROWN);
      for (const k of [0, 0.25, 0.5, 0.75, 1]) strut(out, 'trim', P(k, -0.1), P(k, 0.92), 0.06, BROWN);
    }
  }
}

/** Strokes of the sign's letters on a grid 2 wide and 4 tall. */
const LETTERS = {
  1: [[1, 0, 1, 4]],
  6: [[0, 0, 0, 4], [0, 4, 2, 4], [0, 2, 2, 2], [2, 0, 2, 2], [0, 0, 2, 0]],
  T: [[0, 4, 2, 4], [1, 0, 1, 4]],
  H: [[0, 0, 0, 4], [2, 0, 2, 4], [0, 2, 2, 2]],
  S: [[0, 4, 2, 4], [0, 2, 0, 4], [0, 2, 2, 2], [2, 0, 2, 2], [0, 0, 2, 0]],
  B: [[0, 0, 0, 4], [0, 4, 1.7, 4], [0, 2, 2, 2], [0, 0, 2, 0], [1.7, 2, 1.7, 4], [2, 0, 2, 2]],
  A: [[0, 0, 1, 4], [2, 0, 1, 4], [0.45, 1.5, 1.55, 1.5]],
  P: [[0, 0, 0, 4], [0, 4, 2, 4], [2, 2, 2, 4], [0, 2, 2, 2]],
  I: [[1, 0, 1, 4]],
  C: [[0, 0, 0, 4], [0, 4, 2, 4], [0, 0, 2, 0]],
  U: [[0, 0, 0, 4], [2, 0, 2, 4], [0, 0, 2, 0]],
  R: [[0, 0, 0, 4], [0, 4, 2, 4], [2, 2, 2, 4], [0, 2, 2, 2], [0.9, 2, 2, 0]],
};

/** The blue neon sign, a cross of steel boxes hung from the corner of the right tower. */
function sign(out, L) {
  if (!L) return;
  const k = Math.SQRT1_2,
    r = 1.42,
    at = [BAY + r * k, TZ + TH + r * k];
  const t = 0.17;
  for (const s of [1, -1]) {
    const F = facade(at, [s * k, s * k]);
    for (const [w, y, Y] of [[0.55, 7.25, 7.6], [1.06, 6.62, 7.25], [0.42, 4.95, 6.62]]) stud(out, 'trim', F, -w, w, y, Y, 0, t, BLUE, { bottom: true });
    pane(out, 'trim', F, [[-0.42, 4.95], [0.42, 4.95], [0.3, 4.72], [0, 4.62], [-0.3, 4.72]].reverse(), t, BLUE);
    reveal(out, 'trim', F, [[-0.42, 4.95], [-0.3, 4.72], [0, 4.62], [0.3, 4.72], [0.42, 4.95]], [[-0.42, 4.95], [-0.3, 4.72], [0, 4.62], [0.3, 4.72], [0.42, 4.95]], 0, t, BLUE);
    if (L < 2) continue;
    const write = (c, u, y, w, h) => {
      for (const [a, b, A, B2] of LETTERS[c]) {
        const p = [u + (a / 2 - 0.5) * w, y + (b / 4) * h],
          q = [u + (A / 2 - 0.5) * w, y + (B2 / 4) * h],
          l = Math.hypot(q[0] - p[0], q[1] - p[1]),
          n = [(-(q[1] - p[1]) / l) * 0.025, ((q[0] - p[0]) / l) * 0.025];
        face(out, 'trim', [[p[0] - n[0], p[1] - n[1]], [q[0] - n[0], q[1] - n[1]], [q[0] + n[0], q[1] + n[1]], [p[0] + n[0], p[1] + n[1]]].map(([e, g]) => F.P(e, g, t + 0.03)), out3(F), WHITE);
      }
    };
    if (L > 2) {
      [...'16TH'].forEach((c, i) => write(c, -0.42 + i * 0.165, 7.33, 0.11, 0.2));
      [...'ST'].forEach((c, i) => write(c, 0.27 + i * 0.165, 7.33, 0.11, 0.2));
      [...'BAPTIST'].forEach((c, i) => write(c, -0.84 + i * 0.28, 6.78, 0.19, 0.31));
      [...'CHURCH'].forEach((c, i) => write(c, 0, 6.22 - i * 0.265, 0.2, 0.2));
    } else {
      flat(out, 'trim', F, -0.9, 0.9, 6.82, 7.05, t + 0.03, SHADE);
      flat(out, 'trim', F, -0.1, 0.1, 5, 6.4, t + 0.03, SHADE);
    }
    if (s > 0) for (const y of [5.4, 7]) strut(out, 'trim', F.P(-r - 0.1, y, 0), F.P(-0.4, y, 0), 0.08, BROWN);
  }
}

/** The parsonage: two brick stories under a stepped parapet, a columned porch in front. */
function parsonage(out, L) {
  const [x0, x1, z0, z1] = [-19.55, -12.05, -11.3, 7.35],
    mid = (x0 + x1) / 2,
    roof = (z) => 8.05 + (0.75 * (z - z0)) / (z1 - z0);
  const F = facade([mid, z1], [1, 0]);
  sweep(out, 'stone', rect(x0, z0, x1, z1), [[0.08, B], [0.08, 0.9]], ROCK);
  for (const [x, d] of [[x0, -1], [x1, 1]]) face(out, 'wall', [[x, 0.9, z0], [x, 0.9, z1], [x, roof(z1) + 0.15, z1], [x, roof(z0) + 0.15, z0]], [d, 0, 0], BRICK);
  for (const [z, d] of [[z0, -1], [z1, 1]]) face(out, 'wall', [[x0, 0.9, z], [x1, 0.9, z], [x1, roof(z) + 0.15, z], [x0, roof(z) + 0.15, z]], [0, 0, d], BRICK);
  face(out, 'trim', [[x0, roof(z0), z0], [x1, roof(z0), z0], [x1, roof(z1), z1], [x0, roof(z1), z1]], UP, FLAT);
  // Porch on a brick base.
  const p1 = 10;
  block(out, 'wall', x0 + 0.6, z1, x1 - 0.1, p1, B, 0.95, BRICK, { topSlot: 'trim', topColor: STEP });
  const eave = [x0 + 0.2, z1, x1 + 0.1, p1 + 0.3];
  block(out, 'trim', ...eave, 4.05, 4.42, WHITE, { bottom: true, top: false });
  face(out, 'roof', [[eave[0], 4.42, eave[3]], [eave[2], 4.42, eave[3]], [eave[2] - 0.8, 4.95, z1], [eave[0] + 0.8, 4.95, z1]], [0, 1, 0.3], rgb('6e6760'));
  for (const s of [0, 2]) face(out, 'roof', [[eave[s], 4.42, eave[3]], [eave[s], 4.42, z1], [eave[s] + (s ? -0.8 : 0.8), 4.95, z1]], [s ? 1 : -1, 0.4, 0], rgb('6e6760'));
  if (!L) return;
  for (const [i, u] of [-3, -1.15, 0.9, 3.25].entries()) {
    const [x, z] = [mid + u, p1 - 0.3];
    if (L > 1) lathe(out, 'trim', [x, z], [[0.95, 0.2, 0.2], [1.05, 0.2, 0.2], [1.1, 0.16, 0.16], [3.9, 0.13, 0.13], [3.95, 0.2, 0.2], [4.05, 0.2, 0.2]], L > 2 ? 10 : 6, WHITE, { capTop: false });
    else block(out, 'trim', x - 0.15, z - 0.15, x + 0.15, z + 0.15, 0.95, 4.05, WHITE, { top: false });
    if (L > 1 && i < 3 && i !== 1) {
      const n = [-1.15, 0.9, 3.25][i];
      for (const k of [1, -1]) for (const [y, t] of [[1.75, 0.05], [1.15, 0.04]]) face(out, 'trim', [[x + 0.15, y - t, z + k * 0.03], [mid + n - 0.15, y - t, z + k * 0.03], [mid + n - 0.15, y + t, z + k * 0.03], [x + 0.15, y + t, z + k * 0.03]], [0, 0, k], WHITE);
      if (L > 2) for (const j of range(9)) flat(out, 'trim', facade([x, z], [1, 0]), 0.35 + j * 0.18, 0.4 + j * 0.18, 1.15, 1.75, 0, WHITE);
    }
  }
  if (L > 1) stairs(out, 'trim', facade([mid - 0.12, p1], [1, 0]), -0.9, 0.9, 0, 0.95, 0, 1.5, 5, STEP);
  const sash = (G, u, y, Y, w) => {
    if (L < 2) return flat(out, 'glass', G, u - w / 2, u + w / 2, y, Y, 0.06, PANE);
    flat(out, 'trim', G, u - w / 2 - 0.1, u + w / 2 + 0.1, y - 0.05, Y + 0.1, 0.05, WHITE);
    flat(out, 'glass', G, u - w / 2, u + w / 2, y + 0.04, (y + Y) / 2 - 0.03, 0.08, PANE);
    flat(out, 'glass', G, u - w / 2, u + w / 2, (y + Y) / 2 + 0.03, Y, 0.08, PANE);
    stud(out, 'trim', G, u - w / 2 - 0.2, u + w / 2 + 0.2, y - 0.24, y - 0.05, 0, 0.14, LIME, { bottom: true });
    stud(out, 'trim', G, u - w / 2 - 0.2, u + w / 2 + 0.2, Y + 0.08, Y + 0.32, 0, 0.1, LIME, { bottom: true });
  };
  for (const u of [-2.5, 0, 2.5]) sash(F, u, 5.35, 6.95, 0.95);
  if (L > 1) {
    sash(F, -2.4, 1.75, 3.5, 0.95);
    sash(F, 2.4, 1.75, 3.5, 0.95);
    stud(out, 'trim', F, -0.75, 0.75, 0.95, 3.6, 0, 0.1, WHITE);
    flat(out, 'trim', F, -0.5, 0.5, 0.98, 3.15, 0.13, BROWN);
    stud(out, 'trim', F, -3.4, 3.4, 7.42, 7.92, 0, 0.12, WHITE, { bottom: true });
    stud(out, 'wall', F, -3.8, 3.8, 8.3, 8.42, 0, 0.1, LINE, { bottom: true });
    stud(out, 'trim', F, -3.85, 3.85, 8.93, 9.06, -0.3, 0.1, LIME, { bottom: true });
    for (const [x, d] of [[x0, -1], [x1, 1]]) {
      const [a, b] = [x - (d > 0 ? 0.25 : 0.06), x + (d > 0 ? 0.06 : 0.25)];
      const q = (z, h) => [[a, roof(z) + h, z], [b, roof(z) + h, z]];
      face(out, 'trim', [...q(z0, 0.27), ...q(z1, 0.27).reverse()], UP, LIME);
      face(out, 'trim', [[d > 0 ? b : a, roof(z0) + 0.13, z0], [d > 0 ? b : a, roof(z1) + 0.13, z1], [d > 0 ? b : a, roof(z1) + 0.27, z1], [d > 0 ? b : a, roof(z0) + 0.27, z0]], [d, 0, 0], LIME);
      face(out, 'trim', [[d > 0 ? a : b, roof(z0), z0], [d > 0 ? a : b, roof(z1), z1], [d > 0 ? a : b, roof(z1) + 0.27, z1], [d > 0 ? a : b, roof(z0) + 0.27, z0]], [-d, 0, 0], LIME);
    }
  }
  const W = facade([x0, (z0 + z1) / 2], [0, 1]),
    N = facade([mid, z0], [-1, 0]);
  for (const u of [-6.8, -2.9, 1.4, 5.7]) for (const [y, Y] of [[1.75, 3.5], [5.35, 6.95]]) sash(W, u, y, Y, 0.95);
  for (const u of [-1.9, 1.9]) for (const [y, Y] of [[1.75, 3.5], [5.35, 6.95]]) sash(N, u, y, Y, 0.95);
  for (const [z, h] of [[-2, 9.7]]) block(out, 'wall', x1 - 1.1, z - 0.45, x1 - 0.35, z + 0.45, 7.9, h, DARK, { topSlot: 'trim', topColor: LIME });
}

function build(out, L) {
  hall(out, L);
  both(out, (o) => tower(o, L));
  porch(out, L);
  sign(out, L);
  parsonage(out, L);
}

const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['wall', 'stone', 'trim', 'roof', 'glass'] });
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
