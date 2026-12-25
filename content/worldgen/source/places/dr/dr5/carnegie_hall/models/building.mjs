/**
 * Carnegie Hall in New York (William B. Tuthill, 1891): the music hall on the corner of 57th Street and Seventh Avenue,
 * narrow brown Roman brick with terracotta bands, five great arches over the entrance loggia, blind arches and the slanting
 * iron fire stair on the avenue; the studio story of 1894-96 with its rows of arched lights over the main cornice; and the two studio
 * towers, the slim one with its open loggia on 57th Street and the broad block with a corner tower on 56th Street.
 * The Carnegie Hall Tower of 1990 next door is another building and stays the map's.
 *
 * Frame (footprint.json): +Z looks across 57th Street, +X across Seventh Avenue; the lot is 46 by 61 m. Masses and roof heights
 * are those of the city's 3-D building model, storeys and openings are read off photographs fitted to it. One recipe draws four
 * levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  facade,
  fan,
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
  brick: { slot: 'wall', graph: 'brick', roughness: 0.93 },
  terra: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'gravel', roughness: 0.95 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};

const BRICK = rgb('aa866d'),
  BRICK2 = rgb('a17e66');
const TERRA = rgb('9f765c'),
  LIGHT = rgb('b18a6a'),
  DEEP = rgb('86603f'),
  SHADE = rgb('6e5040'),
  GRANITE = rgb('957a6e');
const GLASS = rgb('56656f'),
  DARK = rgb('2c3034'),
  IRON = rgb('5a4334'),
  BLACK = rgb('24272a'),
  LAMP = rgb('b9bdb4'),
  DOOR = rgb('7a5433');
const ROOF = rgb('8d877c'),
  DECK = rgb('a69c8c'),
  LAWN = rgb('6c7f4c');
const RED = rgb('a8202e'),
  WHITE = rgb('e4e2dc'),
  BLUE = rgb('2f3c66');

const L = -18.1,
  R = 27.8,
  N = 33.7,
  S = -27.6;
const LOT = [[R, N], [R, S], [-11.7, S], [-11.7, -22], [L, -22], [L, -18.7], [-12.5, -18.7], [-12.5, 4.3], [L, 4.3], [L, N]];
const F57 = facade([0, N], [1, 0]); // u = x
const F7 = facade([R, N], [0, -1]); // u = 33.7 - z
const F56 = facade([0, S], [-1, 0]); // u = -x
const U7 = N - S;

/** An arched light (glazed or blind) under a round archivolt with its impost band. */
function light(out, F, u, low, half, spring, detail, { glass = GLASS, blind = false, w = 0.42, d = 0, bars = [0, 2], slot = 'terra', color = TERRA } = {}) {
  if (detail < 2) {
    if (!blind) flat(out, 'glass', F, u - half, u + half, low, spring + half * 0.6, d + 0.12, glass);
    return;
  }
  const n = detail === 3 ? 5 : 3;
  const a = arch(u, half, low, spring, half, n),
    b = arch(u, half + w, spring, spring, half + w, n),
    c = arch(u, half, spring, spring, half, n);
  pane(out, blind ? 'brick' : 'glass', F, a, d + 0.05, blind ? BRICK2 : glass);
  reveal(out, slot, F, b.slice(1, -1), c.slice(1, -1), d + 0.24, d + 0.24, color);
  if (detail < 3) return;
  reveal(out, slot, F, b.slice(1, -1), b.slice(1, -1), d, d + 0.24, color);
  reveal(out, slot, F, c.slice(1, -1), c.slice(1, -1), d + 0.24, d + 0.05, SHADE);
  stud(out, slot, F, u - half - 0.12, u + half + 0.12, low - 0.25, low, d, d + 0.25, color, { bottom: true });
  if (blind) return;
  flat(out, slot, F, u - half, u - half + 0.1, low, spring, d + 0.12, color);
  flat(out, slot, F, u + half - 0.1, u + half, low, spring, d + 0.12, color);
  for (const i of range(bars[1])) flat(out, 'glass', F, u - half, u + half, low + ((spring - low) * (i + 1)) / bars[1] - 0.06, low + ((spring - low) * (i + 1)) / bars[1] + 0.06, d + 0.11, IRON);
  if (bars[0]) flat(out, 'glass', F, u - 0.05, u + 0.05, low, spring + half * 0.9, d + 0.1, IRON);
}

/** A plain oblong window with sill and bars. */
const sash = (out, F, u, y, w, h, detail, o = {}) =>
  win(out, F, u, y, w, h, detail, { color: TERRA, glass: GLASS, bar: IRON, slot: 'terra', frame: 0.2, bars: [1, 1], shadow: SHADE, ...o });

/** A cornice on brackets, swept along a run: foot y, top Y, overhang o. */
function cornice(out, path, y, Y, o, detail, { closed = false, step = 0.95, color = TERRA, dark = DEEP, topIn = 0.4 } = {}) {
  const h = Y - y;
  if (detail === 0) return sweep(out, 'terra', path, [[0, y], [o, y + h * 0.5], [o, Y], [-topIn, Y]], color, { closed });
  if (detail === 1) return sweep(out, 'terra', path, [[0, y, dark], [o, y + h * 0.5, dark], [o, Y, color], [-topIn, Y, color]], color, { closed });
  sweep(out, 'terra', path, [[0, y], [0.25, y + h * 0.12, color], [0.25, y + h * 0.3, color], [0.25, y + h * 0.5, dark], [o * 0.86, y + h * 0.5, dark], [o * 0.86, y + h * 0.72, color], [o, y + h * 0.88, color], [o, Y, color], [-topIn, Y, color]], color, { closed });
  if (detail < 3) return;
  const n = closed ? path.length : path.length - 1;
  for (const i of range(n)) brackets(out, wallFace(path[i], path[(i + 1) % path.length]), y + h * 0.5, h * 0.3, 0.25, o * 0.8, step, 0.32, color, 'terra');
}

/** A thin molding round an open run. */
const string = (out, path, y, h, d, color = TERRA, closed = false) => sweep(out, 'terra', path, [[0, y - 0.05], [d, y], [d, y + h], [0, y + h + 0.05]], color, { closed });

const FRONT = [[L, N], [R, N], [R, S], [19.8, S]]; // 57th Street, Seventh Avenue, the corner tower's end

/** The body of the hall up to the main cornice. */
function hall(out, detail) {
  extrude(out, 'brick', LOT, -2.2, 27.2, BRICK, { top: false });
  cornice(out, FRONT, 26.9, 28.3, 1.35, detail, { topIn: 0.6 });
  if (detail === 0) {
    for (const i of range(5)) flat(out, 'glass', F57, 7 + 4.5 * (i - 2) - 1.5, 7 + 4.5 * (i - 2) + 1.5, 11.6, 19.4, 0.12, GLASS);
    flat(out, 'glass', F57, -4.4, 18.2, 0, 5, 0.15, DARK);
    return;
  }
  const flatBand = (y, Y, color, d = 0.12) => {
    flat(out, 'terra', F57, L, R, y, Y, d, color);
    flat(out, 'terra', F7, 0, U7, y, Y, d, color);
  };
  if (detail === 1) {
    flatBand(10.3, 10.9, DEEP);
    flat(out, 'terra', F57, L, -4.6, 17.4, 18.5, 0.12, DEEP);
    flat(out, 'terra', F57, 18.4, R, 17.4, 18.5, 0.12, DEEP);
    flat(out, 'terra', F7, 0, 14.4, 17.4, 18.5, 0.12, DEEP);
    flatBand(26, 26.9, DEEP);
    flatBand(6.2, 6.6, TERRA);
  } else {
    sweep(out, 'terra', FRONT, [[0, 6.1], [0.22, 6.2], [0.22, 6.5], [0, 6.6]], TERRA, { closed: false });
    sweep(out, 'terra', FRONT, [[0, 10.1], [0.15, 10.15], [0.15, 10.4, DEEP], [0.5, 10.65, DEEP], [0.5, 10.9, TERRA], [0, 11]], TERRA, { closed: false });
    string(out, FRONT, 21.3, 0.25, 0.18);
    sweep(out, 'terra', FRONT, [[0, 25.95], [0.12, 26], [0.12, 26.95]], LIGHT, { closed: false });
    for (const [F, a, b] of [[F57, L, -4.7], [F57, 18.5, R], [F7, 0, 14.4]]) {
      stud(out, 'terra', F, a, b, 17.4, 18.5, 0, 0.18, DEEP, { bottom: detail > 2 });
      if (detail > 2) for (let u = a + 0.8; u < b; u += 1.55) pane(out, 'terra', F, ring(u, 17.95, 0.36, 0.36, 8), 0.25, LIGHT);
    }
    if (detail > 2) for (const [F, a, b] of [[F57, L, -7], [F57, 19.5, R], [F7, 0, 13]]) for (let u = a + 1; u < b; u += 1.6) hoop(out, 'terra', F, u, 26.45, 0.22, 0.22, 0.14, 0.22, 8, DEEP, 0.12);
  }
  // Panels over the ground storey.
  const panels = (F, list) => {
    if (detail < 2) return;
    for (const [a, b] of list) {
      const f = [[a, 7.2], [a, 9.5], [b, 9.5], [b, 7.2]];
      for (const [u0, u1, y, Y] of [[a, b, 9.4, 9.55], [a, b, 7.15, 7.3], [a, a + 0.15, 7.3, 9.4], [b - 0.15, b, 7.3, 9.4]]) flat(out, 'terra', F, u0, u1, y, Y, 0.09, DEEP);
      void f;
    }
  };
  panels(F57, [[-16.9, -13.4], [-12.6, -9.2], [-8.4, -5.6], [19.3, 22.6], [23.2, 26.8]]);
  panels(F7, [[1.3, 6.2], [7.6, 10.4], [11.2, 14.2], [15.6, 20.6], [22, 24.8], [25.6, 28.4], [29.8, 34.8], [36.2, 39], [39.8, 42.6], [44, 48.6]]);
  pavilions(out, detail);
  arches(out, detail);
  avenue(out, detail);
  entrance(out, detail);
}

/** Both ends of the 57th Street front, with their arched lights and pairs of pilasters. */
function pavilions(out, detail) {
  for (const [u, blind] of [[20.7, false], [22.95, true], [25.2, false]]) {
    light(out, F57, u, 11.8, 0.66, 14.3, detail, { blind });
    light(out, F57, u, 22, 0.62, 24.1, detail, { blind });
  }
  for (const i of range(3)) {
    light(out, F57, -11.4 + (i - 1) * 2.05, 11.8, 0.6, 14.3, detail);
    light(out, F57, -11.4 + (i - 1) * 1.95, 22, 0.6, 24.1, detail);
  }
  if (detail < 2) return;
  const pair = (F, u) => {
    for (const s of [-1, 1]) stud(out, 'terra', F, u + s * 0.42 - 0.24, u + s * 0.42 + 0.24, 18.5, 21.3, 0, 0.16, LIGHT, { top: false, ends: detail > 2 });
    if (detail > 2) stud(out, 'terra', F, u - 0.78, u + 0.78, 20.7, 21.3, 0, 0.26, DEEP, { bottom: true, top: false });
  };
  for (const u of [19.4, 23, 26.6, -16.8, -13.2, -9.6, -6]) pair(F57, u);
  for (const u of [1.6, 5.4, 9.2, 13]) pair(F7, u);
  // Blank fields framed under the ornate band.
  for (const [F, a, b] of [[F57, 19.2, 27], [F57, -17, -5.7], [F7, 0.9, 13.6]])
    for (const y of [15.75, 16.9]) flat(out, 'terra', F, a, b, y, y + 0.16, 0.1, TERRA);
}

/** The five great arches over the balcony and the row of paired lights above them. */
function arches(out, detail) {
  for (const i of range(5)) {
    const c = 7 + 4.5 * (i - 2),
      r = 1.62;
    if (detail === 1) {
      flat(out, 'glass', F57, c - r, c + r, 11.6, 14.3, 0.12, GLASS);
      const a = arch(c, r, 14.8, 17.9, r, 3);
      pane(out, 'glass', F57, a, 0.12, GLASS);
      for (const s of [-1, 1]) flat(out, 'glass', F57, c + s * 0.62 - 0.45, c + s * 0.62 + 0.45, 21.9, 24.4, 0.12, GLASS);
      continue;
    }
    const n = pick(detail, 0, 0, 4, 8);
    const a = arch(c, r, 11.2, 17.9, r, n),
      o = arch(c, r + 0.5, 17.9, 17.9, r + 0.5, n).slice(1, -1),
      m = arch(c, r, 17.9, 17.9, r, n).slice(1, -1);
    pane(out, 'glass', F57, a, 0.05, GLASS);
    reveal(out, 'terra', F57, o, m, 0.34, 0.34, TERRA);
    if (detail > 2) {
      reveal(out, 'terra', F57, o, o, 0, 0.34, TERRA);
      reveal(out, 'terra', F57, m, m, 0.34, 0.05, SHADE);
      stud(out, 'terra', F57, c - 0.25, c + 0.25, 19.4, 20.25, 0, 0.6, LIGHT, { bottom: true });
    }
    // Piers between the arches with leafy capitals, spandrels and lintels inside them.
    stud(out, 'brick', F57, c - 2.25, c - r, 11, 17.2, 0, 0.3, BRICK, { top: false });
    stud(out, 'brick', F57, c + r, c + 2.25, 11, 17.2, 0, 0.3, BRICK, { top: false });
    stud(out, 'terra', F57, c - 2.25, c - r + 0.06, 17.1, 17.95, 0, 0.42, DEEP, { bottom: detail > 2 });
    stud(out, 'terra', F57, c + r - 0.06, c + 2.25, 17.1, 17.95, 0, 0.42, DEEP, { bottom: detail > 2 });
    flat(out, 'terra', F57, c - r, c + r, 14, 14.85, 0.14, LIGHT);
    flat(out, 'terra', F57, c - r, c + r, 17.35, 17.8, 0.14, LIGHT);
    for (const s of detail > 2 ? [-0.96, 0, 0.96] : [0]) stud(out, 'terra', F57, c + s * r - 0.14, c + s * r + 0.14, 11.2, 17.4, 0.05, s ? 0.16 : 0.26, TERRA, { top: false, ends: detail > 2 });
    if (detail > 2) {
      for (const y of [12.7, 16.1]) flat(out, 'glass', F57, c - r + 0.2, c + r - 0.2, y - 0.06, y + 0.06, 0.12, IRON);
      for (const s of [-0.5, 0.5]) flat(out, 'glass', F57, c + s * r - 0.05, c + s * r + 0.05, 17.8, 19.2, 0.1, IRON);
    }
    for (const s of [-1, 1]) light(out, F57, c + s * 0.72, 21.8, 0.5, 24, detail, { w: 0.22 });
    stud(out, 'brick', F57, c - 2.25 - 0.5, c - 1.62, 21.55, 25.2, 0, 0.35, BRICK, { ends: true });
    if (detail > 2) pane(out, 'terra', F57, ring(c - 2.2, 25.5, 0.3, 0.3, 8), 0.22, LIGHT);
  }
  if (detail < 2) return;
  stud(out, 'brick', F57, 17.6, 18.5, 21.55, 25.2, 0, 0.35, BRICK);
}

/** Seventh Avenue: blind arches, portals with round lights, and the iron stair of the balconies. */
function avenue(out, detail) {
  for (const u of [3.9, 6.6, 9.3]) {
    light(out, F7, u, 11.8, 0.66, 14.3, detail, { blind: true });
    light(out, F7, u, 22, 0.62, 24.1, detail, { blind: true });
  }
  for (const u of [16.9, 24, 28.4, 32.8]) light(out, F7, u, 14.4, 1.25, u < 20 ? 17.5 : 18.6, Math.min(detail, 2), { blind: u < 20, w: 0.5 });
  for (const u of [41.4, 43.6, 45.8]) light(out, F7, u, 21.9, 0.62, 24.3, detail);
  for (const u of [39.5, 41.6, 43.7]) light(out, F7, u, 11.7, 0.6, 13.7, detail);
  // Portals: a door under a shell with a round light.
  for (const [F, u] of [[F57, 24.2], [F57, -14.6], [F7, 3.6], [F7, 18.6], [F7, 24.8], [F7, 31.2], [F7, 37.6], [F7, 44], [F7, 50.4]]) {
    const deep = F === F57 || u < 20;
    if (detail === 1) {
      flat(out, 'glass', F, u - 0.95, u + 0.95, 0, 3.4, 0.12, DOOR);
      continue;
    }
    const n = detail > 2 ? 7 : 3,
      half = 1.05,
      w = 0.6;
    const o = arch(u, half + w, 3.7, 3.9, half + w, n),
      m = arch(u, half, 3.7, 3.9, half, n);
    pane(out, 'terra', F, m, 0.06, LIGHT);
    reveal(out, 'terra', F, o, m, 0.26, 0.26, LIGHT);
    if (detail > 2) {
      reveal(out, 'terra', F, o, o, 0, 0.26, TERRA);
      reveal(out, 'terra', F, m, m, 0.26, 0.06, SHADE);
      hoop(out, 'terra', F, u, 4.35, 0.32, 0.32, 0.14, 0.18, 10, TERRA, 0.06);
    }
    pane(out, 'glass', F, ring(u, 4.35, 0.32, 0.32, detail > 2 ? 10 : 6), 0.12, DARK);
    flat(out, 'glass', F, u - 1, u + 1, -1.2, 3.3, 0.06, deep ? DOOR : DARK);
    stud(out, 'terra', F, u - 1.75, u + 1.75, 3.3, 3.7, 0, 0.36, TERRA, { bottom: detail > 2 });
    if (deep) for (const s of [-1, 1]) stud(out, 'terra', F, u + s * 1.35 - 0.25, u + s * 1.35 + 0.25, -1.2, 3.3, 0, 0.26, LIGHT, { top: false });
  }
  if (detail === 1) {
    face(out, 'terra', [F7.P(13.4, 22.4, 0.9), F7.P(24, 13.2, 0.9), F7.P(24, 14.4, 0.9), F7.P(13.4, 23.6, 0.9)], out3(F7), IRON);
    flat(out, 'terra', F7, 24, 43.5, 13.2, 14.4, 0.9, IRON);
    return;
  }
  // The stair: landing, flight, long gallery on brackets, last flight.
  const slab = (a, ya, b, yb, d = 1.5) => {
    const t = 0.35,
      h = 1.05;
    const P = F7.P;
    const q = (u, y, e) => P(u, y, e);
    face(out, 'terra', [q(a, ya, 0.05), q(b, yb, 0.05), q(b, yb, d), q(a, ya, d)], UP, IRON);
    face(out, 'terra', [q(a, ya - t, 0.05), q(b, yb - t, 0.05), q(b, yb - t, d), q(a, ya - t, d)], DOWN, IRON);
    face(out, 'terra', [q(a, ya - t, d), q(b, yb - t, d), q(b, yb + 0.12, d), q(a, ya + 0.12, d)], out3(F7), IRON);
    if (detail > 2) {
      strut(out, 'terra', q(a, ya + h, d - 0.05), q(b, yb + h, d - 0.05), 0.12, IRON);
      strut(out, 'terra', q(a, ya + h * 0.55, d - 0.05), q(b, yb + h * 0.55, d - 0.05), 0.08, IRON);
      const n = Math.max(1, Math.round(Math.abs(b - a) / 1.15));
      for (const i of range(n + 1)) {
        const k = i / n,
          u = a + (b - a) * k,
          y = ya + (yb - ya) * k;
        strut(out, 'terra', q(u, y, d - 0.05), q(u, y + h, d - 0.05), 0.09, IRON);
      }
      const m = Math.max(1, Math.round(Math.abs(b - a) / 2.4));
      for (const i of range(m)) {
        const k = (i + 0.5) / m,
          u = a + (b - a) * k,
          y = ya + (yb - ya) * k;
        strut(out, 'terra', q(u, y - 1.5, 0.02), q(u, y - 0.3, d - 0.15), 0.16, IRON);
      }
    } else face(out, 'terra', [q(a, ya + 0.6, d), q(b, yb + 0.6, d), q(b, yb + 1.05, d), q(a, ya + 1.05, d)], out3(F7), IRON);
  };
  flat(out, 'glass', F7, 12.6, 13.6, 22.6, 24.4, 0.06, DARK);
  slab(12.4, 22.5, 14.9, 22.5);
  slab(14.9, 22.5, 24.4, 13.5);
  slab(24.4, 13.5, 43.4, 13.5);
  slab(43.4, 13.5, 48.2, 10.8);
}

/** The entrance: granite piers, the name band, five lunettes, the balcony and the iron canopy. */
function entrance(out, detail) {
  const a = -4.7,
    b = 18.5;
  if (detail === 1) {
    flat(out, 'glass', F57, a + 0.4, b - 0.4, 0, 5.1, 0.12, DARK);
    for (const i of range(5)) flat(out, 'glass', F57, 7 + 4.5 * (i - 2) - 1.2, 7 + 4.5 * (i - 2) + 1.2, 6.8, 9, 0.12, DARK);
    block(out, 'glass', -7, N, b, N + 3.6, 3.7, 4.6, BLACK, { bottom: true });
    block(out, 'terra', a, N, b, N + 1.2, 10.7, 12, TERRA, { bottom: true });
    return;
  }
  flat(out, 'glass', F57, a + 0.3, b - 0.3, -1.6, 5.1, 0.05, DARK);
  flat(out, 'terra', F57, a, b, 6.3, 10.6, 0.1, LIGHT);
  stud(out, 'terra', F57, a, b, 5.05, 6.35, 0, 0.55, GRANITE, { bottom: true });
  for (const i of range(6)) {
    const u = 7 + 4.5 * (i - 2.5);
    for (const s of detail > 2 ? [-1, 1] : [0]) {
      const h = detail > 2 ? 0.34 : 0.75;
      stud(out, 'terra', F57, u + s * 0.42 - h, u + s * 0.42 + h, -1.8, 5.05, 0.04, 0.48, GRANITE, { top: false });
    }
    if (detail > 2) {
      stud(out, 'terra', F57, u - 0.9, u + 0.9, -1.8, 1.1, 0, 0.6, GRANITE);
      stud(out, 'terra', F57, u - 0.88, u + 0.88, 4.5, 5.05, 0, 0.6, LIGHT, { bottom: true, top: false });
    }
  }
  for (const i of range(5)) {
    const c = 7 + 4.5 * (i - 2),
      n = detail > 2 ? 8 : 4;
    const inn = arch(c, 1.25, 6.4, 7.7, 1.25, n),
      mid = arch(c, 1.65, 6.4, 7.7, 1.65, n),
      ext = arch(c, 2.15, 6.4, 7.7, 2.15, n);
    pane(out, 'glass', F57, inn, 0.14, DARK);
    reveal(out, 'terra', F57, ext, mid, 0.5, 0.5, LIGHT);
    reveal(out, 'terra', F57, mid, inn, 0.5, 0.14, TERRA);
    if (detail > 2) {
      reveal(out, 'terra', F57, ext, ext, 0.1, 0.5, TERRA);
      for (const k of [-0.6, 0, 0.6]) flat(out, 'glass', F57, c + k - 0.04, c + k + 0.04, 6.4, 8.4, 0.2, IRON);
      stud(out, 'terra', F57, c - 0.22, c + 0.22, 9.2, 10.1, 0.1, 0.75, TERRA, { bottom: true });
    }
  }
  // Balcony on brackets.
  block(out, 'terra', a - 0.1, N, b + 0.1, N + 1.25, 10.35, 10.95, TERRA, { bottom: true });
  if (detail > 2) brackets(out, wallFace([a, N], [b, N]), 10.35, 0.75, 0.1, 1.05, 1.13, 0.36, DEEP, 'terra');
  balustrade(out, [[a - 0.1, N], [a - 0.1, N + 1.25], [b + 0.1, N + 1.25], [b + 0.1, N]], 10.95, 1.05, detail, { color: TERRA, dark: SHADE, thick: 0.3, slot: 'terra' });
  // Canopy.
  block(out, 'glass', -7.2, N + 0.02, b + 0.3, N + 3.7, 3.75, 4.75, BLACK, { bottom: true });
  const C = facade([0, N + 3.7], [1, 0]);
  flat(out, 'glass', C, -7, b + 0.1, 3.95, 4.5, 0.06, LAMP);
  if (detail > 2) {
    for (let u = -7; u < b + 0.2; u += 0.62) flat(out, 'glass', C, u - 0.09, u + 0.09, 3.95, 4.5, 0.1, BLACK);
    flat(out, 'glass', C, -7, b + 0.1, 4.19, 4.25, 0.11, BLACK);
    for (const i of range(5)) strut(out, 'glass', F57.P(7 + 4.5 * (i - 2), 10, 0.6), F57.P(7 + 4.5 * (i - 2), 4.75, 3.5), 0.09, BLACK);
    // The flags on their leaning poles; plain fields.
    for (const [u, c] of [[2.5, RED], [7, BLUE], [11.5, RED]]) {
      const p = F57.P(u, 13.4, 1.1),
        q = F57.P(u, 16.8, 4.6);
      strut(out, 'glass', p, q, 0.12, WHITE);
      const at = (k, y) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k - y, p[2] + (q[2] - p[2]) * k];
      const field = [at(0.98, 0), at(0.45, 0), at(0.45, 3.4), at(0.98, 3.4)];
      for (const s of [-1, 1]) face(out, 'glass', field, [s, 0, 0], c);
      if (c === BLUE) for (const s of [-1, 1]) for (const k of range(5)) face(out, 'glass', [at(0.98, 0.9 + k * 0.5), at(0.45, 0.9 + k * 0.5), at(0.45, 1.15 + k * 0.5), at(0.98, 1.15 + k * 0.5)].map((v) => [v[0] + s * 0.05, v[1], v[2]]), [s, 0, 0], k % 2 ? WHITE : RED);
    }
  }
}

/** The studio storey over the cornice, its balustrade, and the roof garden behind it. */
function studios(out, detail) {
  const x0 = -5.8,
    y = 28.2,
    Y = 33.7,
    z0 = -19.6;
  const p = [[R - 0.35, N - 0.35], [R - 0.35, z0 - 0.4], [18, z0 - 0.4], [18, -9.9], [x0 - 0.4, -9.9], [x0 - 0.4, N - 0.35]];
  extrude(out, 'brick', p, 27, 34.9, BRICK, { topSlot: 'roof', topColor: ROOF });
  const run = [[x0 - 0.4, N - 0.35], [R - 0.35, N - 0.35], [R - 0.35, z0 - 0.4]];
  cornice(out, run, Y, 34.6, 0.7, detail, { step: 0.7 });
  // Lead-covered top of the main cornice.
  balustrade(out, run, 34.6, 1.45, detail, { color: TERRA, dark: SHADE, thick: 0.35, slot: 'terra', step: 0.5, every: 8 });
  const G = facade([0, N - 0.35], [1, 0]),
    A = facade([R - 0.35, N - 0.35], [0, -1]);
  const group = (F, a, b, n) => {
    const w = (b - a) / n,
      half = w / 2 - 0.16,
      spring = 31.6;
    if (detail < 2) return flat(out, 'glass', F, a, b, y + 0.6, 32.7, 0.12, GLASS);
    for (const i of range(n)) light(out, F, a + w * (i + 0.5), y + 0.6, half, spring, detail, { w: 0.13, bars: [1, 2] });
  };
  const piers = (F, list) => {
    if (detail < 2) return;
    for (const u of list) for (const s of detail > 2 ? [-0.4, 0.4] : [0]) stud(out, 'terra', F, u + s - (detail > 2 ? 0.26 : 0.6), u + s + (detail > 2 ? 0.26 : 0.6), y + 0.1, Y, 0, 0.24, LIGHT, { top: false });
  };
  const niche = (F, u) => {
    if (detail < 2) return;
    flat(out, 'glass', F, u - 0.35, u + 0.35, 29.6, 31, 0.1, DARK);
    stud(out, 'terra', F, u - 0.75, u + 0.75, 29.1, 29.5, 0, 0.35, LIGHT, { bottom: true });
    if (detail > 2) {
      hoop(out, 'terra', F, u, 32, 0.32, 0.32, 0.22, 0.25, 8, LIGHT);
      for (const s of [-1, 1]) stud(out, 'terra', F, u + s * 0.55 - 0.16, u + s * 0.55 + 0.16, 29.5, 31.4, 0, 0.26, LIGHT);
    }
  };
  group(G, -4.3, -0.6, 2);
  group(G, 3.2, 8.6, 3);
  group(G, 12.6, 18, 3);
  group(G, 20.2, 25.6, 3);
  piers(G, [-5.2, 0.3, 2.4, 9.4, 11.8, 19.1, 26.6]);
  niche(G, 1.35);
  niche(G, 10.6);
  for (const [a, b, n] of [[1.6, 5.2, 2], [7.4, 11, 2], [13.1, 18.4, 3], [20.1, 25.4, 3], [27.1, 32.4, 3], [34.1, 39.4, 3], [41.4, 45, 2], [47.6, 51.2, 2]]) group(A, a, b, n);
  piers(A, [0.8, 12, 19.25, 26.25, 33.25, 40.4, 51.9]);
  niche(A, 6.3);
  niche(A, 46.3);
  // Roof garden of the education wing: decks and grass.
  if (detail > 0) {
    face(out, 'roof', [[-5, 34.96, 31.8], [26, 34.96, 31.8], [26, 34.96, 9], [-5, 34.96, 9]], UP, DECK);
    face(out, 'roof', [[-2.5, 35.05, 29.5], [23.5, 35.05, 29.5], [23.5, 35.05, 24], [-2.5, 35.05, 24]], UP, LAWN);
    face(out, 'roof', [[4, 35.05, 21], [23.5, 35.05, 21], [23.5, 35.05, 15], [4, 35.05, 15]], UP, LAWN);
  }
  if (detail > 1) block(out, 'brick', 2, -8.6, 10, -2, 34.8, 37.6, BRICK2, { topSlot: 'roof', topColor: ROOF });
  // The upper block with ball finials beside the corner tower.
  const q = [[R - 0.35, -8.2], [R - 0.35, -20], [21, -20], [21, -8.2]];
  extrude(out, 'brick', q, 34.6, 40, BRICK, { topSlot: 'roof', topColor: ROOF });
  cornice(out, [[21, -8.2], [R - 0.35, -8.2], [R - 0.35, -19.6]], 39.2, 40, 0.5, detail, { step: 0.7 });
  balustrade(out, [[21, -8.2], [R - 0.35, -8.2], [R - 0.35, -19.6]], 40, 1.1, detail, { color: TERRA, dark: SHADE, thick: 0.3, slot: 'terra' });
  for (const u of [44, 47, 50]) light(out, A, u, 36.6, 0.8, 38.1, detail, { w: 0.3 });
  if (detail > 1) {
    for (const u of [42.6, 45.5, 48.5]) stud(out, 'terra', A, u - 0.35, u + 0.35, 36.2, 39.2, 0, 0.24, LIGHT, { top: false });
    for (const z of [-8.4, -12.4, -16.4]) sphere(out, 'terra', [R - 0.6, 41.5, z], [0.42, 0.42, 0.42], LIGHT, detail > 2 ? 10 : 6, detail > 2 ? 6 : 4);
  }
}

/** The studio tower on 57th Street with its loggia, and the lower wing behind it. */
function northTower(out, detail) {
  const x0 = L,
    x1 = -5.8,
    zb = 22.7,
    y = 27,
    c = (x0 + x1) / 2;
  const p = [[x1, N - 0.1], [x1, zb], [x0, zb], [x0, N - 0.1]];
  extrude(out, 'brick', p, y, 55.7, BRICK, { top: false });
  const run = outwardRing(p);
  cornice(out, run, 55.4, 56.9, 1.25, detail, { closed: true, step: 0.95, topIn: 2 });
  cap(out, 'roof', offset(run, -2), 56.9, ROOF);
  if (detail > 0) sweep(out, 'terra', offset(run, -0.4), [[0, 56.8], [0, 57.5], [-0.3, 57.5], [-0.3, 56.8]], TERRA);
  const Q = [facade([c, N - 0.1], [1, 0]), facade([x1, (N - 0.1 + zb) / 2], [0, -1]), facade([c, zb], [-1, 0]), facade([x0, (N - 0.1 + zb) / 2], [0, 1])];
  const half = [6.15, 5.45, 6.15, 5.45];
  if (detail > 0) sweep(out, 'terra', run, detail > 1 ? [[0, 50.1], [0.18, 50.2], [0.18, 50.6, DEEP], [0.6, 50.9, DEEP], [0.6, 51.2, TERRA], [0, 51.3, TERRA]] : [[0, 50.3], [0.3, 50.5], [0.3, 51.2], [0, 51.3]], TERRA);
  // 57th Street: the great window of each studio floor.
  const F = Q[0];
  const rows = [29.2, 33.9, 39.4, 45];
  for (const [i, low] of rows.entries()) {
    const h = i === 0 ? 2.6 : 3.5;
    if (detail === 0) {
      if (i) flat(out, 'glass', F, -1.4, 1.4, low, low + h, 0.12, GLASS);
      continue;
    }
    sash(out, F, 0, low, 2.7, h, detail, { bars: [2, 2] });
    for (const s of [-1, 1]) sash(out, F, s * 3.7, low + 0.6, 0.75, 1.9, detail, { bars: [0, 1], frame: 0.12 });
    if (detail < 2) continue;
    if (i > 1) {
      block(out, 'terra', c - 1.9, N - 0.1, c + 1.9, N + 0.75, low - 0.55, low - 0.3, IRON, { bottom: true });
      if (detail > 2) balustrade(out, [[c - 1.9, N - 0.1], [c - 1.9, N + 0.75], [c + 1.9, N + 0.75], [c + 1.9, N - 0.1]], low - 0.3, 0.85, 2, { color: IRON, dark: SHADE, thick: 0.1, slot: 'terra' });
    }
    if (i === 0) for (const s of [-1, 1]) stud(out, 'terra', F, s * 1.75 - 0.22, s * 1.75 + 0.22, 28.6, 32, 0, 0.35, LIGHT, { top: false });
    if (i === 0) stud(out, 'terra', F, -2.3, 2.3, 32, 32.7, 0, 0.75, TERRA, { bottom: true });
  }
  // The other faces have small windows.
  for (const [G, us] of [[Q[1], [2.4, -2]], [Q[3], [2, -2.4]]])
    for (const low of [40.2, 46.4]) for (const u of us) sash(out, G, u, low, 1.15, 2.2, detail, { bars: [0, 1], frame: 0.14 });
  // Loggia and frieze under the great cornice.
  for (const [k, G] of Q.entries()) {
    const w = half[k];
    if (detail === 0) {
      if (k !== 2) flat(out, 'glass', G, -w + 1, w - 1, 51.8, 53.6, 0.12, DARK);
      continue;
    }
    const at = k % 2 ? [-3.1, -1.75, 1.75, 3.1] : [-4.2, -1.35, 0, 1.35, 4.2];
    for (const u of at) light(out, G, u, 51.6, 0.45, 53, detail, { w: 0.18, glass: DARK, bars: [0, 1] });
    if (detail < 2) continue;
    flat(out, 'terra', G, -w, w, 53.95, 55.45, 0.1, LIGHT);
    stud(out, 'terra', G, -w - 0.12, w + 0.12, 53.75, 54, 0, 0.3, TERRA, { bottom: true });
    for (const u of k % 2 ? [-2.4, 2.4] : [-4.2, 0, 4.2]) flat(out, 'glass', G, u - 0.8, u + 0.8, 54.35, 55.05, 0.16, DARK);
    for (const u of k % 2 ? [-4.7, -0.4, 0.4, 4.7] : [-5.4, -2.7, 2.7, 5.4]) {
      stud(out, 'terra', G, u - 0.32, u + 0.32, 51.3, 53.75, 0, 0.22, LIGHT, { top: false, ends: detail > 2 });
      if (detail > 2) hoop(out, 'terra', G, u, 54.7, 0.26, 0.26, 0.16, 0.2, 8, TERRA, 0.1);
    }
  }
  // The link to the south block over the hall's east wall.
  extrude(out, 'brick', [[-5.9, 4.4], [-5.9, -9.9], [-12.5, -9.9], [-12.5, 4.4]], y, 51.2, BRICK, { topSlot: 'roof', topColor: ROOF });
  // Lower wing with skylit studios.
  const z0 = 4.3;
  extrude(out, 'brick', [[x1, zb + 0.1], [x1, z0], [x0, z0], [x0, zb + 0.1]], y, 51, BRICK, { topSlot: 'roof', topColor: ROOF });
  const wr = [[x1, zb], [x1, z0], [x0, z0], [x0, zb]];
  cornice(out, wr, 50.2, 51.1, 0.5, detail, { step: 0.8 });
  sweep(out, 'terra', wr, [[0, 51], [0, 52.3], [-0.35, 52.3], [-0.35, 51]], TERRA, { closed: false });
  const E = facade([x1, zb], [0, -1]),
    Wf = facade([x0, z0], [0, 1]),
    B = facade([c, z0], [-1, 0]);
  if (detail === 0) return;
  const K = facade([-5.9, 4.3], [0, -1]);
  for (const low of [36.8, 41.4, 46]) {
    for (const u of [3.2, 7.2, 11.2]) sash(out, K, u, low, 2, 2.4, detail);
    for (const u of [2.4, 7.6, 12.8]) {
      if (low > 37 || u > 0) sash(out, E, u, low, 3, 2.7, detail, { bars: [2, 1] });
      sash(out, Wf, u + 2.4, low, 2, 2.4, detail);
    }
    sash(out, B, 3.6, low, 1.6, 2.5, detail);
  }
  for (const z of [18.5, 13, 7.5]) {
    // Glazed lanterns with a sloped north light.
    const a = x1 - 1.2,
      b = x0 + 1.2;
    const s = [[z + 1.9, 51], [z + 0.6, 53.9], [z - 1.9, 51]];
    face(out, 'glass', [[a, s[0][1], s[0][0]], [b, s[0][1], s[0][0]], [b, s[1][1], s[1][0]], [a, s[1][1], s[1][0]]], [0, 0.4, 1], rgb('8fa3ab'));
    face(out, 'roof', [[a, s[1][1], s[1][0]], [b, s[1][1], s[1][0]], [b, s[2][1], s[2][0]], [a, s[2][1], s[2][0]]], [0, 1, -0.5], ROOF);
    for (const [x, k] of [[a, 1], [b, -1]]) face(out, 'glass', s.map(([zz, yy]) => [x, yy, zz]), [k, 0, 0], rgb('8fa3ab'));
  }
}

/** The studio block on 56th Street with the corner tower. */
function southBlock(out, detail) {
  const x1 = 22,
    z1 = -9.8,
    y = 27;
  const p = [[x1, z1], [x1, S], [-11.7, S], [-11.7, -22], [L, -22], [L, -18.7], [-12.5, -18.7], [-12.5, z1]];
  extrude(out, 'brick', p, y, 55.2, BRICK, { topSlot: 'roof', topColor: ROOF });
  const run = [[19.8, S], [-11.7, S], [-11.7, -22]];
  cornice(out, run, 54.6, 55.6, 0.6, detail, { step: 0.9 });
  cornice(out, [[-12.5, z1], [x1, z1], [x1, -20]], 54.6, 55.6, 0.6, detail, { step: 0.9 });
  sweep(out, 'terra', [[-11.7, -22], [L, -22], [L, -18.7], [-12.5, -18.7], [-12.5, z1]], [[0, 55], [0, 55.6], [-0.4, 55.6], [-0.4, 55]], TERRA, { closed: false });
  const M = facade([0, z1], [1, 0]),
    A = facade([x1, z1], [0, -1]);
  // Studios to the north: broad windows, five floors above the hall's roof.
  const cols = range(8).map((i) => 20 - i * 4.15);
  for (const low of detail === 0 ? [37, 47.6] : [36.4, 41.6, 46.4, 51])
    for (const u of detail === 0 ? [15.9, 7.6, -0.7] : cols) {
      if (u < -5.8 && low < 51) continue;
      if (detail === 0) flat(out, 'glass', M, u - 3.4, u + 3.4, low, low + 6.6, 0.12, GLASS);
      else sash(out, M, u, low, 3.1, 3.1, detail, { bars: [1, 1] });
    }
  if (detail > 1) for (const y0 of [40.4, 45.4, 50.2]) flat(out, 'terra', M, -12.4, x1, y0, y0 + 0.3, 0.1, DEEP);
  if (detail > 0)
    for (const low of [42, 46.6, 51.4]) {
      for (const u of [2.2, 4.1]) light(out, A, u, low, 0.6, low + 1.8, detail, { w: 0.2 });
      if (detail > 2) block(out, 'terra', x1, z1 - 5.2, x1 + 0.7, z1 - 1.1, low - 0.7, low - 0.2, IRON, { bottom: true });
    }
  // Stair turret between block and tower.
  if (detail > 0) block(out, 'brick', 21.9, -20, 23.6, -16, 39.8, 54.3, BRICK2, { topSlot: 'roof', topColor: ROOF });
  // 56th Street: a bay of studio windows to every storey.
  const bays = 6,
    w = 31.5 / bays,
    levels = [[1.2, 2.9, 2], [6.9, 2.2, 2], [11.6, 2.2, 2], [15.2, 2.2, 2], [18.7, 2.2, 0], [22.4, 2.4, 1], [25.6, 2.3, 1], [29.3, 2.6, 1], [32.6, 2.2, 3], [37.4, 2.9, 1], [42, 2.9, 1], [46.4, 2.9, 1], [50.9, 2.9, 1]];
  for (const i of range(bays)) {
    const u = -19.8 + w * (i + 0.5);
    if (detail === 0) {
      if (i % 2 === 0) for (const [a, b] of [[7, 26], [30, 53]]) flat(out, 'glass', F56, u - 1, u + w + 1, a, b, 0.12, i ? GLASS : GLASS);
      continue;
    }
    for (const [low, h, kind] of levels) {
      if (detail === 1) {
        flat(out, 'glass', F56, u - 1.45, u + 1.45, low, low + h, 0.12, GLASS);
        continue;
      }
      if (kind === 1) sash(out, F56, u, low, 3, h, detail, { bars: [2, 1], sill: detail > 2 });
      else if (kind === 2) for (const s of [-1, 1]) sash(out, F56, u + s * 0.95, low, 1.2, h, detail, { bars: [0, 1], frame: 0.16 });
      else if (kind === 0) for (const s of [-1, 1]) light(out, F56, u + s * 0.95, low, 0.6, low + 1.6, detail, { w: 0.2 });
      else light(out, F56, u, low, 1.5, low + 0.7, detail, { w: 0.35, bars: [1, 1] });
    }
    if (detail > 1) stud(out, 'brick', F56, u + w / 2 - 0.35, u + w / 2 + 0.35, 11, 54.6, 0, 0.25, BRICK2, { top: false });
  }
  if (detail > 1) for (const [a, b, d] of [[6.1, 6.6, 0.2], [10.3, 10.9, 0.4], [28, 28.4, 0.3], [35.8, 36.5, 0.4], [49.9, 50.4, 0.3]]) stud(out, 'terra', F56, -19.8, 11.7, a, b, 0, d, TERRA, { bottom: true });
  if (detail > 1) block(out, 'brick', 6, -25, 14, -17, 55.1, 58.4, BRICK2, { topSlot: 'roof', topColor: ROOF });
  if (detail > 1) block(out, 'brick', -10.2, -13.9, -6.5, -11, 55.1, 58.4, BRICK2, { topSlot: 'roof', topColor: ROOF });
  // Corner tower.
  const t0 = 19.8,
    tz = -19.6,
    [cx, cz] = [(t0 + R - 0.1) / 2, (S + 0.1 + tz) / 2];
  const t = outwardRing([[R - 0.1, S + 0.1], [t0, S + 0.1], [t0, tz], [R - 0.1, tz]]);
  extrude(out, 'brick', t, y, 54.6, BRICK, { top: false });
  cornice(out, t, 54, 55.7, 1.05, detail, { closed: true, step: 0.85, topIn: 2.2 });
  cap(out, 'roof', offset(t, -2.2), 55.7, ROOF);
  const [Sf, Wt] = [facade([cx, S + 0.1], [-1, 0]), facade([R - 0.1, cz], [0, -1])];
  const Nt = facade([cx, tz], [1, 0]);
  if (detail === 0) {
    for (const G of [Sf, Wt]) flat(out, 'glass', G, -1.8, 1.8, 37.6, 53.4, 0.12, GLASS);
    return;
  }
  for (const [y0, Y0, d] of [[35.4, 36.7, 0.8], [49.9, 50.5, 0.3]])
    if (detail > 1) sweep(out, 'terra', t, [[0, y0], [d * 0.4, y0 + 0.1], [d * 0.4, y0 + 0.4, DEEP], [d, y0 + 0.6, DEEP], [d, Y0 - 0.05, TERRA], [0, Y0, TERRA]], TERRA);
    else sweep(out, 'terra', t, [[0, y0], [d, y0 + 0.4], [d, Y0], [0, Y0]], TERRA);
  if (detail > 1) balustrade(out, [[23, tz], [R + 0.3, tz], [R + 0.3, S - 0.3], [t0 - 0.1, S - 0.3]], 36.7, 0.9, detail, { color: TERRA, dark: SHADE, thick: 0.25, slot: 'terra' });
  for (const G of [Sf, Wt]) {
    for (const low of [37.8, 42, 46.2]) {
      for (const u of [-1.4, 0, 1.4]) light(out, G, u, low, 0.52, low + 1.9, detail, { w: 0.16 });
      if (detail > 1 && low > 38) flat(out, 'terra', G, -2.2, 2.2, low - 1.5, low - 0.35, 0.1, DEEP);
    }
    for (const u of [-1.65, -0.55, 0.55, 1.65]) light(out, G, u, 50.9, 0.38, 52.9, detail, { w: 0.15, bars: [0, 1] });
    // The great window under its gabled arch at the studio storey.
    light(out, G, 0, 29.3, 1.05, 32.1, detail, { w: 0.4, bars: [1, 2] });
    if (detail > 1) for (const s of [-1, 1]) stud(out, 'terra', G, s * 1.75 - 0.25, s * 1.75 + 0.25, 28.6, 32.2, 0, 0.4, LIGHT);
  }
  for (const u of [-1.4, 0, 1.4]) light(out, Nt, u - 1.8, 50.9, 0.4, 52.9, detail, { w: 0.15 });
  for (const low of [12.4, 16.3, 20.2, 23.9]) for (const s of [-0.75, 0.75]) flat(out, 'glass', F56, -23.8 + s - 0.24, -23.8 + s + 0.24, low, low + 1.9, detail > 1 ? 0.06 : 0.12, DARK);
  if (detail > 1) {
    for (const u of [-25.9, -23.8, -21.7]) light(out, F56, u, 1.4, 0.65, 3.4, detail, { w: 0.3 });
    for (const low of [16.3, 21.9]) for (const s of [-0.7, 0.7]) flat(out, 'glass', F7, 57.4 + s - 0.24, 57.4 + s + 0.24, low, low + 1.9, 0.06, DARK);
  }
}

function build(out, detail) {
  hall(out, detail);
  studios(out, detail);
  northTower(out, detail);
  southBlock(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['brick', 'roof', 'terra', 'glass'] });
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
