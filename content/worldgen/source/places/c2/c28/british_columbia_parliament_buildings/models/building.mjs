/**
 * British Columbia Parliament Buildings, Victoria (Francis Rattenbury, 1893-1897, library 1915): a long symmetrical front
 * of grey-tan andesite looking over its lawn to the Inner Harbour. An octagonal drum and copper dome with a gilt Captain
 * Vancouver stand behind the arched entrance; lower ranges lead to two long side wings whose corners carry little domed
 * turrets, colonnades go on to two pavilions with four copper domes each, and the library with its mansard closes the rear.
 *
 * Frame (footprint.json): +Z to the lawn (north), +X west, Y = 0 the terrace. Plan from OpenStreetMap, every height from
 * the province's open lidar. `mass` makes a closed block with its parapet, `bays` one wall's windows, `turret` a square
 * turret with drum, dome and lantern. Everything but the statues is mirrored about x = 0 (s = 1 west, -1 east).
 * Levels: 0 skyline … 3 closeup.
 */
export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.9 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.75 },
  copper: { slot: 'roof', localRef: 'palette:#94c9b4', roughness: 0.7 },
  glass: { slot: 'window', localRef: 'palette:#2e3438', roughness: 0.25 },
};
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  lathe,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const STONE = rgb('bbb5a5'),
  PALE = rgb('cbc6b7'),
  DARK = rgb('a0968a'),
  STEP = rgb('c6c1b6'),
  SLATE = rgb('6d7378'),
  DECK = rgb('8e918f'),
  COPPER = rgb('93c8b2'),
  DEEP = rgb('6ea793'),
  GLASS = rgb('343b40'),
  SASH = rgb('4a4a46'),
  SHADE = rgb('26272a'),
  DOOR = rgb('7a4a32'),
  GOLD = rgb('dcb04c'),
  IRON = rgb('35403c'),
  LAMP = rgb('ecebe2'),
  GILT = GOLD;

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
function arch({ u = 0, half, low, spring, rise, round }, steps) {
  const head = round ? roundArch(half, steps * 2) : pointedArch(half, rise ?? half * 1.4, steps);
  const top = head.map(([a, y]) => [u + a, spring + y]);
  return spring - low < 1e-3 ? top : [[u - half, low], ...top, [u + half, low]];
}

/** The outline filled in: glass, or a door's darkness. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);

/** A bar standing out from a wall: its front and its two long sides. */
function rib(out, slot, F, u0, u1, y0, y1, d0, d1, color) {
  flat(out, slot, F, u0, u1, y0, y1, d1, color);
  quad4(out, slot, F.P(u0, y0, d0), F.P(u0, y0, d1), F.P(u0, y1, d1), F.P(u0, y1, d0), color);
  quad4(out, slot, F.P(u1, y0, d1), F.P(u1, y0, d0), F.P(u1, y1, d0), F.P(u1, y1, d1), color);
}

/** The band between two outlines of one arch, in a plane d out from the wall. */
function band(out, slot, F, inner, outer, d, color) {
  for (let i = 0; i + 1 < inner.length; i++)
    quad4(out, slot, F.P(...outer[i], d), F.P(...inner[i], d), F.P(...inner[i + 1], d), F.P(...outer[i + 1], d), color);
}

/** The faces joining two outlines of one arch at depths dA and dB. */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}

function ring(out, F, u, y, r, d, n, width, color = PALE, slot = 'trim') {
  const at = (i, rad) => {
    const a = (i / n) * 2 * Math.PI;
    return F.P(u + rad * Math.cos(a), y + rad * Math.sin(a), d);
  };
  for (let i = 0; i < n; i++)
    quad4(out, slot, at(i, r - width / 2), at(i, r + width / 2), at(i + 1, r + width / 2), at(i + 1, r - width / 2), color);
}

/** A mouldings run along a wall: a box standing out from it, open where it meets the wall. */
const course = (out, F, a, b, y, Y, d, color = PALE, slot = 'trim') => fbox(out, slot, F, a, b, y, Y, -0.05, d, color, { bottom: true });

/** A column with its base and capital: 'ionic', 'corinthian' or 'doric'. */
function column(out, [x, z], r, y0, y1, detail, { order = 'ionic', color = PALE, slot = 'trim', along = [1, 0], cap = color } = {}) {
  const sides = [6, 8, 12, 20][detail];
  const c = order === 'corinthian' ? r * 2.3 : r * 1.1;
  if (detail < 2) {
    lathe(out, slot, [x, z], [[y0, r, r], [y1, r * 0.88, r * 0.88]], sides, color);
    if (detail) abox(out, slot, [x - r * 1.25, y1 - c, z - r * 1.25], [x + r * 1.25, y1, z + r * 1.25], cap);
    return;
  }
  abox(out, slot, [x - r * 1.36, y0, z - r * 1.36], [x + r * 1.36, y0 + r * 0.4, z + r * 1.36], color, { bottom: false });
  lathe(out, slot, [x, z], [[y0 + r * 0.4, r * 1.3, r * 1.3], [y0 + r * 0.7, r * 1.3, r * 1.3], [y0 + r * 0.8, r * 1.04, r * 1.04], [y0 + (y1 - y0) * 0.35, r, r], [y1 - c, r * 0.86, r * 0.86]], sides, color, { capTop: false });
  if (order === 'corinthian') {
    lathe(out, slot, [x, z], [[y1 - c, r * 0.95, r * 0.95], [y1 - c * 0.62, r * 1.12, r * 1.12], [y1 - c * 0.6, r * 0.98, r * 0.98], [y1 - c * 0.3, r * 1.28, r * 1.28], [y1 - c * 0.14, r * 1.46, r * 1.46]], detail === 3 ? 12 : 8, cap, { capBottom: true });
    abox(out, slot, [x - r * 1.36, y1 - c * 0.14, z - r * 1.36], [x + r * 1.36, y1, z + r * 1.36], cap);
    if (detail === 3)
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) abox(out, slot, [x + sx * r * 1.08 - r * 0.2, y1 - c * 0.42, z + sz * r * 1.08 - r * 0.2], [x + sx * r * 1.08 + r * 0.2, y1 - c * 0.13, z + sz * r * 1.08 + r * 0.2], cap);
    return;
  }
  lathe(out, slot, [x, z], [[y1 - c, r * 0.86, r * 0.86], [y1 - c * 0.7, r * 1.2, r * 1.2], [y1 - c * 0.4, r * 1.2, r * 1.2]], sides, cap);
  abox(out, slot, [x - r * 1.22, y1 - c * 0.42, z - r * 1.22], [x + r * 1.22, y1, z + r * 1.22], cap);
  if (order !== 'ionic') return;
  // Volutes at the four corners, their scrolls seen from the front and the back.
  const [ax, az] = along;
  for (const s of [-1, 1]) {
    const cx = x + ax * s * r * 1.22,
      cz = z + az * s * r * 1.22;
    const f = facade([cx - az * r * 1.12, cz + ax * r * 1.12], [ax, az]);
    const n = detail === 3 ? 10 : 6,
      rr = r * 0.44,
      y = y1 - c * 0.62;
    const rim = (d) => Array.from({ length: n }, (_, i) => f.P(rr * Math.cos((i / n) * 6.28318), y + rr * Math.sin((i / n) * 6.28318), d));
    const a = rim(0),
      b = rim(-2.24 * r);
    fan(out, slot, a, cap);
    fan(out, slot, b.slice().reverse(), cap);
    for (let i = 0; i < n; i++) quad4(out, slot, b[i], b[(i + 1) % n], a[(i + 1) % n], a[i], cap);
  }
}

/** A balustrade: a solid band from afar; plinth, rail, piers and balusters from nearby. */
function balustrade(out, F, a, b, y, Y, d, detail, { pier = 5, color = PALE, slot = 'trim', step = 0.62, thick = 0.4 } = {}) {
  if (detail < 2) return fbox(out, slot, F, a, b, y, Y, d - thick, d, color);
  const h = Y - y;
  fbox(out, slot, F, a, b, y, y + h * 0.2, d - thick, d, color);
  fbox(out, slot, F, a, b, Y - h * 0.18, Y, d - thick, d + 0.06, color, { bottom: true });
  const n = Math.max(1, Math.round((b - a) / pier));
  for (let i = 0; i <= n; i++) {
    const u = a + 0.3 + ((b - a - 0.6) * i) / n;
    fbox(out, slot, F, u - 0.3, u + 0.3, y, Y + 0.06, d - thick - 0.04, d + 0.08, color);
    if (i === n) break;
    const run = (b - a - 0.6) / n - 0.6,
      m = detail === 3 ? Math.max(1, Math.round(run / step)) : Math.max(1, Math.round(run / 1.5));
    const w = (run / m) * (detail === 3 ? 0.27 : 0.3);
    for (let k = 0; k < m; k++) {
      const c = u + 0.3 + (run * (k + 0.5)) / m;
      flat(out, slot, F, c - w, c + w, y + h * 0.18, Y - h * 0.16, d - thick * 0.3, color);
      quad4(out, slot, F.P(c + w, y + h * 0.18, d - thick * 0.7), F.P(c - w, y + h * 0.18, d - thick * 0.7), F.P(c - w, Y - h * 0.16, d - thick * 0.7), F.P(c + w, Y - h * 0.16, d - thick * 0.7), color);
      if (detail === 3) {
        quad4(out, slot, F.P(c - w, y + h * 0.18, d - thick * 0.7), F.P(c - w, y + h * 0.18, d - thick * 0.3), F.P(c - w, Y - h * 0.16, d - thick * 0.3), F.P(c - w, Y - h * 0.16, d - thick * 0.7), color);
        quad4(out, slot, F.P(c + w, y + h * 0.18, d - thick * 0.3), F.P(c + w, y + h * 0.18, d - thick * 0.7), F.P(c + w, Y - h * 0.16, d - thick * 0.7), F.P(c + w, Y - h * 0.16, d - thick * 0.3), color);
      }
    }
  }
}

/** A roof (or any hipped block) from one rectangle at y to a smaller one at Y; either may shrink to a ridge line. */
function hip(out, slot, [x0, z0, x1, z1], y, [a0, b0, a1, b1], Y, color, { top = true, topColor = color, sides = 'nesw' } = {}) {
  const lo = [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]],
    hi = [[a0, Y, b0], [a1, Y, b0], [a1, Y, b1], [a0, Y, b1]];
  'nesw'.split('').forEach((s, i) => {
    if (!sides.includes(s)) return;
    const j = (i + 1) % 4,
      p = [lo[j], lo[i], hi[i]];
    if (Math.hypot(hi[i][0] - hi[j][0], hi[i][2] - hi[j][2]) > 1e-3) p.push(hi[j]);
    fan(out, slot, p, color);
  });
  if (top && a1 - a0 > 1e-3 && b1 - b0 > 1e-3) quad4(out, slot, hi[3], hi[2], hi[1], hi[0], topColor);
}

/** A wall with round-headed openings through it: its face, the soffits, and nothing behind. */
function arcade(out, slot, F, u0, u1, y0, y1, arches, d, depth, steps, color, inside = color) {
  let at = u0;
  for (const { u, half, spring } of arches) {
    flat(out, slot, F, at, u - half, y0, y1, d, color);
    const p = arch({ u, half, low: y0, spring, round: true }, steps);
    for (let i = 0; i + 1 < p.length; i++) if (p[i + 1][0] - p[i][0] > 1e-6) quad4(out, slot, F.P(...p[i], d), F.P(...p[i + 1], d), F.P(p[i + 1][0], y1, d), F.P(p[i][0], y1, d), color);
    reveal(out, slot, F, p, p, d, d - depth, inside);
    at = u + half;
  }
  flat(out, slot, F, at, u1, y0, y1, d, color);
}

/** A standing figure of stone, h high. */
function figure(out, slot, [x, z], y, h, color, detail) {
  if (detail < 2) return lathe(out, slot, [x, z], [[y, h * 0.2, h * 0.2], [y + h * 0.78, h * 0.17, h * 0.17], [y + h, h * 0.06, h * 0.06]], 4, color);
  if (detail < 3) return lathe(out, slot, [x, z], [[y, h * 0.23, h * 0.2], [y + h * 0.5, h * 0.17, h * 0.15], [y + h * 0.74, h * 0.2, h * 0.15], [y + h * 0.84, h * 0.06, h * 0.06], [y + h * 0.92, h * 0.09, h * 0.09], [y + h, h * 0.04, h * 0.04]], 6, color);
  lathe(out, slot, [x, z], [[y, h * 0.24, h * 0.2], [y + h * 0.1, h * 0.22, h * 0.18], [y + h * 0.38, h * 0.18, h * 0.16], [y + h * 0.56, h * 0.15, h * 0.13], [y + h * 0.7, h * 0.2, h * 0.14], [y + h * 0.8, h * 0.18, h * 0.12], [y + h * 0.84, h * 0.06, h * 0.06]], 10, color);
  // A fold of the cloak and the bent arm.
  lathe(out, slot, [x + h * 0.08, z + h * 0.07], [[y + h * 0.05, h * 0.1, h * 0.1], [y + h * 0.62, h * 0.08, h * 0.08], [y + h * 0.7, h * 0.02, h * 0.02]], 6, color);
  lathe(out, slot, [x, z], [[y + h * 0.83, h * 0.045, h * 0.045], [y + h * 0.89, h * 0.08, h * 0.08], [y + h * 0.95, h * 0.08, h * 0.08], [y + h, h * 0.03, h * 0.03]], 8, color, { capBottom: true });
}

/** An ellipsoid: heads, haunches, balls. */
function ball(out, slot, [x, y, z], [rx, ry, rz], n, m, color) {
  const layers = Array.from({ length: m }, (_, i) => {
    const t = -Math.PI / 2 + (Math.PI * i) / (m - 1);
    return [y + ry * Math.sin(t), Math.max(0, rx * Math.cos(t)), Math.max(0, rz * Math.cos(t))];
  });
  layers[0][1] = layers[0][2] = layers[m - 1][1] = layers[m - 1][2] = 0;
  lathe(out, slot, [x, z], layers, n, color, { capTop: false });
}

const pick = (d, ...values) => values[d];
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const minus = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mean = (points) => [0, 1, 2].map((i) => points.reduce((s, p) => s + p[i], 0) / points.length);

/** A convex polygon turned so that it faces `want`; a slightly bent one keeps a normal for each of its triangles. */
function face(out, slot, points, want, color) {
  let n = [0, 0, 0];
  for (let i = 1; i + 1 < points.length; i++) n = n.map((v, k) => v + cross(minus(points[i], points[0]), minus(points[i + 1], points[0]))[k]);
  const p = dot(n, want) < 0 ? points.toReversed() : points;
  for (let i = 1; i + 1 < p.length; i++) if (Math.hypot(...cross(minus(p[i], p[0]), minus(p[i + 1], p[0]))) > 1e-4) tri(out, slot, p[0], p[i], p[i + 1], color);
}

/** Rings of equal length joined into a convex tube whose faces look away from its axis. A function gives each side its color (-1 = the ends). */
function tube(out, slot, rings, color, { a = true, b = true } = {}) {
  const tint = typeof color === 'function' ? color : () => color;
  for (let j = 0; j + 1 < rings.length; j++) {
    const c = mean([...rings[j], ...rings[j + 1]]),
      axis = minus(mean(rings[j + 1]), mean(rings[j])),
      l = dot(axis, axis) || 1;
    rings[j].forEach((_, i) => {
      const k = (i + 1) % rings[j].length,
        q = [rings[j][i], rings[j][k], rings[j + 1][k], rings[j + 1][i]];
      const w = minus(mean(q), c),
        t = dot(w, axis) / l;
      face(out, slot, q, w.map((v, m) => v - axis[m] * t), tint(i));
    });
  }
  const along = minus(mean(rings.at(-1)), mean(rings[0]));
  if (a) face(out, slot, rings[0], along.map((v) => -v), tint(-1));
  if (b) face(out, slot, rings.at(-1), along, tint(-1));
}

/** A straight bar of square section between two points; its ends stay open unless asked for. */
function rod(out, slot, p, q, w, color, { h = w, caps = false } = {}) {
  const axis = minus(q, p),
    l = Math.hypot(...axis),
    e = axis.map((v) => v / l);
  let u = Math.abs(e[1]) > 0.95 ? [1, 0, 0] : cross(e, [0, 1, 0]);
  const m = Math.hypot(...u);
  u = u.map((v) => v / m);
  const v = cross(u, e);
  const ring = (c) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, t]) => c.map((x, i) => x + (u[i] * s * w) / 2 + (v[i] * t * h) / 2));
  tube(out, slot, [ring(p), ring(q)], color, { a: caps, b: caps });
}

const box = (out, slot, x0, x1, y0, y1, z0, z1, color, bottom = true) => abox(out, slot, [x0, y0, z0], [x1, y1, z1], color, { bottom });

const FLOOR = -2;
/** The level being built, for the helpers that take no detail argument. */
let level = 3;
/** The four walls of a block as frames, each with its length. */
const walls = (x0, x1, z0, z1) => ({
  s: [wallFace([x0, z1], [x1, z1]), x1 - x0],
  n: [wallFace([x1, z0], [x0, z0]), x1 - x0],
  e: [wallFace([x1, z1], [x1, z0]), z1 - z0],
  w: [wallFace([x0, z0], [x0, z1]), z1 - z0],
});
/** A block with a flat roof at `roof` and a parapet up to `top` along the named sides, all of one closed skin. */
function mass(out, [x0, x1, z0, z1], roof, top, sides = 'nesw', { foot = FLOOR, color = STONE, deck = DECK, slot = 'wall' } = {}) {
  if (level < 2) [roof, sides] = [top, ''];
  const W = walls(x0, x1, z0, z1), t = 0.45, has = (k) => (sides.includes(k) ? t : 0);
  const [a, b, c, e] = [x0 + has('w'), x1 - has('e'), z0 + has('n'), z1 - has('s')];
  const corner = { s: [[x0, z1], [x1, z1], [b, e], [a, e]], n: [[x1, z0], [x0, z0], [a, c], [b, c]], e: [[x1, z1], [x1, z0], [b, c], [b, e]], w: [[x0, z0], [x0, z1], [a, e], [a, c]] };
  quad4(out, 'slate', [a, roof, e], [b, roof, e], [b, roof, c], [a, roof, c], deck);
  if (foot > 0) quad4(out, slot, [x0, foot, z0], [x1, foot, z0], [x1, foot, z1], [x0, foot, z1], color);
  const at = ([x, z], y) => [x, y, z];
  for (const k of 'nesw') {
    const [p, q, r, s] = corner[k], h = sides.includes(k) ? top : roof;
    quad4(out, slot, at(p, foot), at(q, foot), at(q, h), at(p, h), color);
    if (!sides.includes(k)) continue;
    quad4(out, slot, at(p, top), at(q, top), at(r, top), at(s, top), PALE);
    quad4(out, slot, at(r, roof), at(s, roof), at(s, top), at(r, top), color);
    // The parapet's ends, where it stops against a side without one.
    for (const [v, w, key] of [[p, s, { s: 'w', n: 'e', e: 's', w: 'n' }[k]], [q, r, { s: 'e', n: 'w', e: 'n', w: 's' }[k]]])
      if (!sides.includes(key)) face(out, slot, [at(v, roof), at(w, roof), at(w, top), at(v, top)], [v[0] - (p[0] + q[0]) / 2, 0, v[1] - (p[1] + q[1]) / 2], color);
  }
  return W;
}
/** String courses along a wall: [y, height, how far out]. */
function lines(out, F, a, b, list, d) {
  if (!d) return;
  for (const [y, h, e] of d > 2 ? list : d > 1 ? list.filter(([y]) => y > 3) : list.slice(-1)) {
    if (d > 2) { course(out, F, a, b, y, y + h, e); continue; }
    const o = Math.max(e, 0.14);
    flat(out, 'trim', F, a, b, y, y + h, o, PALE);
    quad4(out, 'trim', F.P(a, y + h, o), F.P(b, y + h, o), F.P(b, y + h, 0), F.P(a, y + h, 0), PALE);
    if (d > 1) quad4(out, 'trim', F.P(a, y, 0), F.P(b, y, 0), F.P(b, y, o), F.P(a, y, o), PALE);
  }
}
/** A round-headed window with its ring of voussoirs. */
function arched(out, F, u, low, top, half, d, { ring: r = 0.3, bars = true } = {}) {
  const at = (h) => arch({ u, half: h, low, spring: top - half, round: true }, pick(d, 1, 1, 2, 3));
  pane(out, 'glass', F, at(half), 0.05, GLASS);
  if (d < 2) return;
  band(out, 'trim', F, at(half), at(half + r), 0.12, PALE);
  if (d < 3) return;
  reveal(out, 'trim', F, at(half + r), at(half + r), 0, 0.12, PALE);
  course(out, F, u - half - r, u + half + r, low - 0.2, low, 0.2);
  if (!bars) return;
  flat(out, 'trim', F, u - 0.05, u + 0.05, low, top - half, 0.1, SASH);
  flat(out, 'trim', F, u - half, u + half, top - half - 0.06, top - half + 0.05, 0.11, SASH);
}
/** A square-headed window between stone jambs. */
function square(out, F, u, low, top, half, d, { frame = 0.2, bar = 0.7 } = {}) {
  flat(out, 'glass', F, u - half, u + half, low, top, 0.05, GLASS);
  if (d < 2) return;
  if (d < 3) return flat(out, 'trim', F, u - half - frame, u + half + frame, top, top + 0.35, 0.12, PALE);
  course(out, F, u - half - frame, u + half + frame, low - 0.2, low, 0.18);
  for (const s of [-1, 1]) flat(out, 'trim', F, u + s * (half + frame / 2) - frame / 2, u + s * (half + frame / 2) + frame / 2, low, top, 0.1, PALE);
  course(out, F, u - half - frame, u + half + frame, top, top + 0.3, 0.14);
  if (bar) flat(out, 'trim', F, u - half, u + half, low + (top - low) * bar - 0.05, low + (top - low) * bar + 0.05, 0.09, SASH);
  if (half > 0.6) flat(out, 'trim', F, u - 0.04, u + 0.04, low, top, 0.09, SASH);
}
/** A run of bays: square windows below, round-headed ones above, in line. */
function bays(out, F, a, b, d, { n = Math.round((b - a) / 3), y = 0, half = 0.8, attic = 0, pair = true } = {}) {
  if (!d) return;
  if (d === 1) n = Math.max(1, Math.round(n * 0.6));
  const step = (b - a) / n, h = d === 1 ? half * 1.35 : Math.min(half, step * 0.34);
  for (let i = 0; i < n; i++) {
    const u = a + step * (i + 0.5);
    square(out, F, u, y + 3.2, y + 5.9, h, d);
    arched(out, F, u, y + 7.6, y + 10.4, h, d);
    if (attic && d > 1) square(out, F, u, attic, attic + 1.3, h * 0.7, d, { bar: 0 });
    if (d > 2 && pair && i) rib(out, 'trim', F, a + step * i - 0.16, a + step * i + 0.16, y + 7.6, y + 9.7, 0, 0.16, PALE);
  }
}
/** A ring of n points round an axis, flats turned to the front. */
const eight = (x, z, r, y, n = 8) => Array.from({ length: n }, (_, i) => { const q = ((i + 0.5) / n) * 2 * Math.PI, c = r / Math.cos(Math.PI / n); return [x + c * Math.cos(q), y, z + c * Math.sin(q)]; });
const round = (out, slot, x, z, prof, n, color, o) => tube(out, slot, prof.map(([y, r]) => eight(x, z, r, y, n)), color, o);
/** A copper dome of radius r and height h from y, seams over it, a lantern `up` high and a finial. */
function dome(out, x, z, y, r, h, d, { n = pick(d, 4, 5, 6, 8), up = 1.2, ribs = false } = {}) {
  const k = pick(d, [0], [0, 0.7], [0, 0.62], [0, 0.25, 0.5, 0.74, 0.94]);
  const prof = k.map((t) => [y + h * t, r * Math.sqrt(1 - t * t)]);
  prof.push([y + h * (d ? 1 : 1.15), d > 0 ? r * 0.14 : 0.05]);
  round(out, 'copper', x, z, prof, n, COPPER, { a: d > 0 });
  if (ribs && d > 2) for (let i = 0; i < n; i++) for (let j = 0; j + 1 < k.length; j++) {
    // a seam: two faces meeting in a low edge
    const at = (q, e) => { const c = eight(x, z, prof[q][1], prof[q][0], n)[i], o = minus(c, [x, prof[q][0] - 0.6 * h * k[q], z]), l = Math.hypot(...o); return [c.map((g, f) => g + (o[f] / l) * 0.07), [c[0] + (o[2] / l) * e, c[1], c[2] - (o[0] / l) * e]]; };
    for (const e of [-0.09, 0.09]) { const [t0, s0] = at(j, e), [t1, s1] = at(j + 1, e); face(out, 'copper', [s0, t0, t1, s1], minus(mean([s0, t0]), [x, y - 1, z]), DEEP); }
  }
  if (!d) return;
  const w = r * 0.2, t = y + h * 0.97;
  if (d < 3) return round(out, 'copper', x, z, [[t, w], [t + up, w], [t + up * 1.9, 0.03]], 4, DEEP, { a: false });
  round(out, 'copper', x, z, [[t - 0.05, w * 1.25], [t + up * 0.25, w * 1.1]], 6, DEEP, { a: false });
  round(out, 'copper', x, z, [[t + up * 0.2, w * 0.45], [t + up * 0.85, w * 0.45]], 4, SHADE, { a: false, b: false });
  for (const p of eight(x, z, w * 0.85, 0, 4)) rod(out, 'copper', [p[0], t + up * 0.2, p[2]], [p[0], t + up * 0.85, p[2]], 0.08 + r * 0.02, DEEP);
  round(out, 'copper', x, z, [[t + up * 0.82, w * 1.35], [t + up * 0.95, w * 1.35], [t + up * 1.3, w * 0.7], [t + up * 1.45, w * 0.15], [t + up * 1.9, 0.03]], 6, DEEP);
}
/** The little domed turret: a drum with slots on the square's cornice, scrolls at its corners. */
function turret(out, x, z, y, r, d, { drum = 1.9, h = 1.95, up = 0.8, w = r + 0.35 } = {}) {
  if (d < 2) return round(out, 'copper', x, z, d ? [[y - 0.1, r], [y + drum, r * 1.1], [y + drum + h * 0.75, r * 0.7], [y + drum + h * 1.35, 0]] : [[y - 4, r * 1.1], [y + drum, r * 1.1], [y + drum + h * 1.3, 0]], d ? 6 : 4, COPPER, { a: false });
  const n = pick(d, 4, 5, 6, 8);
  round(out, 'trim', x, z, [[y - 0.1, r], [y + drum - 0.2, r]], n, STONE, { a: false, b: d < 2 });
  if (d > 2) round(out, 'trim', x, z, [[y + drum - 0.3, r + 0.2], [y + drum, r + 0.24]], n, PALE);
  dome(out, x, z, y + drum - (d > 1 ? 0.02 : 0.2), r + 0.1, h, d, { n, up });
  if (d < 2) return;
  for (let i = 0; i < n; i++) {
    const q = (i * 2 * Math.PI) / n, F = facade([x + r * Math.sin(q), z + r * Math.cos(q)], [Math.cos(q), -Math.sin(q)]);
    for (const u of d > 2 ? [-0.22, 0.22] : [0]) flat(out, 'glass', F, u - (d > 2 ? 0.11 : 0.3), u + (d > 2 ? 0.11 : 0.3), y + 0.45, y + drum - 0.5, 0.04, SHADE);
  }
  if (d > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) lathe(out, 'trim', [x + a * w * 0.86, z + b * w * 0.86], [[y - 0.05, 0.36, 0.36], [y + 0.42, 0.42, 0.42], [y + 0.72, 0.16, 0.16]], 5, STONE);
}
/** The square top storey of a turret, slots between little pilasters on the sides that show. */
function slots(out, r, y0, y1, d, { sides = 'nesw', cap = 0.75, n = 3 } = {}) {
  const W = walls(...r), hoop = (a, b, e) => box(out, 'trim', r[0] - e, r[1] + e, a, b, r[2] - e, r[3] + e, PALE);
  if (d < 2) return;
  hoop(y1 - 0.35, y1, 0.32);
  if (d > 1) hoop(y0 - 0.35, y0, 0.2);
  if (d > 2) hoop(y1 - cap, y1 - cap + 0.25, 0.14);
  if (d < 3) n = 2;
  for (const k of sides) {
    const [F, l] = W[k];
    const s = (l - 0.9) / n;
    for (let i = 0; i < n; i++) flat(out, 'glass', F, 0.45 + s * (i + 0.5) - 0.24, 0.45 + s * (i + 0.5) + 0.24, y0 + 0.35, y1 - cap - 0.35, 0.05, GLASS);
    if (d > 2) for (let i = 0; i <= n; i++) rib(out, 'trim', F, 0.45 + s * i - 0.17, 0.45 + s * i + 0.17, y0, y1 - cap, 0, 0.14, PALE);
  }
}
/** A scrolled crest on a parapet: a low curved gable with a lump at its middle. */
function crest(out, F, u, w, y, h, d, back = -0.45) {
  if (d < 2) return;
  const n = d > 2 ? 8 : 4, at = (i) => [u - w + (2 * w * i) / n, y + h * Math.sin((i / n) * Math.PI) ** 2];
  for (let i = 0; i < n; i++) {
    const [a, b] = [at(i), at(i + 1)];
    quad4(out, 'trim', F.P(a[0], y - 0.05, 0.06), F.P(b[0], y - 0.05, 0.06), F.P(...b, 0.06), F.P(...a, 0.06), PALE);
    if (d > 2) quad4(out, 'trim', F.P(b[0], y - 0.05, back), F.P(a[0], y - 0.05, back), F.P(...a, back), F.P(...b, back), PALE);
    quad4(out, 'trim', F.P(...a, 0.06), F.P(...b, 0.06), F.P(...b, back), F.P(...a, back), PALE);
  }
}
const roundel = (out, F, u, y, r, d) => {
  if (d < 2) return;
  const n = d > 2 ? 12 : 8;
  fan(out, 'glass', Array.from({ length: n }, (_, i) => F.P(u + r * Math.cos((i / n) * 6.28318), y + r * Math.sin((i / n) * 6.28318), 0.05)), GLASS);
  ring(out, F, u, y, r + 0.17, 0.12, n, 0.34, PALE);
};
const m = (s, a, b) => (s > 0 ? [a, b] : [-b, -a]);
const PLINTH = [[2.1, 0.35, 0.22]], STRINGS = [[7, 0.3, 0.16], [11.7, 0.35, 0.2]];

/** The steps, spreading at both ends, from the landing down to the terrace. */
function steps(out, d) {
  const n = pick(d, 1, 3, 8, 16);
  for (let i = 0; i < n; i++) {
    const y = 2.6 * (1 - i / n), e = (5.2 * i) / (n - 1 || 1);
    if (!d) return hip(out, 'trim', [-15, 30, 15, 41], 0, [-11, 31, 11, 36], 2.6, STEP, { sides: 'esw' });
    box(out, 'trim', -10.9 - e * 0.55, 10.9 + e * 0.55, i === n - 1 ? FLOOR : y - 2.6 / n - 0.5, y, 31, 36 + e, STEP, false);
  }
  if (d < 3) return;
  for (const s of [-1, 1]) {
    rod(out, 'copper', [s * 7.2, 3.5, 36.3], [s * 7.2, 0.9, 41.4], 0.09, IRON);
    for (const k of [0, 0.5, 1]) rod(out, 'copper', [s * 7.2, 2.5 - 2.4 * k, 36.3 + 5.1 * k], [s * 7.2, 3.5 - 2.6 * k, 36.3 + 5.1 * k], 0.09, IRON);
    for (const x of [5.8, 10]) {
      box(out, 'trim', s * x - 0.45, s * x + 0.45, 2.55, 3.5, 35.4, 36.3, PALE);
      round(out, 'copper', s * x, 35.85, [[3.5, 0.22], [4.1, 0.1], [5.8, 0.07]], 6, IRON);
      ball(out, 'trim', [s * x, 6.05, 35.85], [0.26, 0.26, 0.26], 8, 6, LAMP);
    }
  }
}
/** The portal: rings of arches stepping back to the doors, statues either side. */
function portal(out, F, c, d) {
  const w = 5.4, n = pick(d, 2, 2, 4, 8), at = (h) => arch({ u: c, half: h, low: 2.6, spring: 7.2, round: true }, n);
  if (d < 2) {
    flat(out, 'wall', F, c - w, c + w, 2, 12, 0, STONE);
    if (d) { band(out, 'trim', F, at(1.8), at(3), 0.06, PALE); pane(out, 'glass', F, at(1.8), 0.05, SHADE); }
    return;
  }
  arcade(out, 'trim', F, c - w, c + w, 2.6, 12, [{ u: c, half: 3, spring: 7.2 }], 0, 0.5, n, PALE, STONE);
  flat(out, 'wall', F, c - w, c + w, FLOOR, 2.6, 0, STONE);
  const r = [3, 2.6, 2.2, 1.8];
  for (let i = 0; i < 3; i++) {
    band(out, 'trim', F, at(r[i + 1]), at(r[i]), -0.5 - i * 0.45, i % 2 ? STONE : PALE);
    reveal(out, 'trim', F, at(r[i + 1]), at(r[i + 1]), -0.5 - i * 0.45, i === 2 ? -2.1 : -0.95 - i * 0.45, STONE);
  }
  pane(out, 'glass', F, at(1.8), -2.05, SHADE);
  quad4(out, 'trim', F.P(c - 3, 2.6, 0), F.P(c + 3, 2.6, 0), F.P(c + 3, 2.6, -2.1), F.P(c - 3, 2.6, -2.1), STEP);
  course(out, F, c - w, c - 2.95, 6.9, 7.25, 0.14);
  course(out, F, c + 2.95, c + w, 6.9, 7.25, 0.14);
  ring2(out, F, c, 7.2, 3.12, d);
  if (d < 3) return;
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) { const [x, , z] = F.P(c + s * (2.78 - i * 0.4), 0, -0.3 - i * 0.45); lathe(out, 'trim', [x, z], [[2.6, 0.24, 0.24], [3, 0.17, 0.17], [6.4, 0.16, 0.16], [6.9, 0.26, 0.26]], 8, PALE); }
    // niche and statue
    const u = c + s * 4.45;
    pane(out, 'wall', F, arch({ u, half: 0.5, low: 7.9, spring: 9.7, round: true }, 4), 0.04, DARK);
    band(out, 'trim', F, arch({ u, half: 0.5, low: 7.9, spring: 9.7, round: true }, 4), arch({ u, half: 0.72, low: 7.9, spring: 9.7, round: true }, 4), 0.1, PALE);
    course(out, F, u - 0.7, u + 0.7, 7.55, 7.9, 0.45);
    const [x, , z] = F.P(u, 0, 0.28);
    figure(out, 'trim', [x, z], 7.9, 1.95, PALE, 2);
    square(out, F, c + s * 4.45, 3.2, 6, 0.4, 2);
  }
  // Main doors
  flat(out, 'trim', F, c - 1.5, c + 1.5, 2.6, 6.6, -1.95, DOOR);
  for (const u of [-0.75, 0, 0.75]) flat(out, 'glass', F, c + u - 0.04, c + u + 0.04, 2.6, 6.6, -1.9, SHADE);
}
/** The arch's hood mould. */
const ring2 = (out, F, u, y, r, d) => {
  const n = d > 2 ? 16 : 8, at = (h) => arch({ u, half: h, low: y, spring: y, round: true }, n / 2);
  band(out, 'trim', F, at(r - 0.1), at(r + 0.22), 0.14, STONE);
  if (d > 2) reveal(out, 'trim', F, at(r + 0.22), at(r + 0.22), 0, 0.14, STONE);
};

/** The entrance block: towers with domed turrets, portal, balcony, attic with roundels, the royal arms, lower blocks beside. */
function front(out, d) {
  const W = mass(out, [-16.2, 16.2, 11.5, 31.5], 17, 17.6, 'nesw');
  for (const s of [-1, 1]) {
    const F = W.s[0], u = 16.2 + s * 13.1, o = 16.2 + s * 16.2;
    if (d) {
      square(out, F, u, 3.3, 5.9, 0.8, d);
      arched(out, F, u, 7.75, 10.4, 0.8, d);
      for (const k of d > 1 ? [-1.15, 1.15] : [0]) arched(out, F, u + k, 13.2, 15.4, d > 1 ? 0.68 : 1.2, d);
      lines(out, F, ...(s > 0 ? [26.1, 32.6] : [-0.2, 6.3]), [...PLINTH, ...STRINGS, [16.1, 0.4, 0.25]], d);
      // the horned corner of the parapet
      if (d > 1) { const p = [o, 17.55], q = [o - s * 1.6, 17.55], r = [o, 18.6]; for (const [e, w] of [[0.02, 1], [-0.45, -1]]) face(out, 'trim', [F.P(...p, e), F.P(...q, e), F.P(...r, e)], minus(F.P(0, 0, w), F.P(0, 0, 0)), PALE); quad4(out, 'trim', F.P(...(s > 0 ? q : r), 0.02), F.P(...(s > 0 ? r : q), 0.02), F.P(...(s > 0 ? r : q), -0.45), F.P(...(s > 0 ? q : r), -0.45), PALE); face(out, 'trim', [F.P(...p, 0.02), F.P(...p, -0.45), F.P(...r, -0.45), F.P(...r, 0.02)], [s, 0, 0], PALE); }
      const [G, l] = s > 0 ? W.e : W.w;
      lines(out, G, -0.2, l + 0.2, [[11.7, 0.35, 0.2], [16.1, 0.4, 0.25]], d);
      const g = s > 0 ? [0.6, 4.4] : [l - 4.4, l - 0.6];
      bays(out, G, ...g, d, { n: 1 });
      if (d > 1) for (const k of [0.17, 0.5, 0.83]) arched(out, G, l * k, 13.2, 15.4, 0.68, d);
    }
    const T = [...m(s, 5.4, 9.9), 29.5, 34.9], t = mass(out, T, 20, 20.3, '');
    if (d) slots(out, T, 16.9, 20.3, d, { cap: 1.1 });
    if (d) {
      const [G, l] = t.s;
      lines(out, G, -0.2, l + 0.2, [[7, 0.3, 0.16], [11.7, 0.35, 0.2]], d);
      if (d > 1) for (const k of 'ew') lines(out, t[k][0], 0, 5.4, [[7, 0.3, 0.16], [11.7, 0.35, 0.2]], d);
      flat(out, 'trim', G, l / 2 - 0.88, l / 2 + 0.88, 2.6, 6.1, 0.05, DOOR);
      if (d > 1) { flat(out, 'glass', G, l / 2 - 0.8, l / 2 + 0.8, 5, 6, 0.09, GLASS); flat(out, 'glass', G, l / 2 - 0.04, l / 2 + 0.04, 2.6, 5, 0.09, SHADE); course(out, G, l / 2 - 1.3, l / 2 + 1.3, 6.1, 6.6, 0.18); }
      if (d > 2) for (const k of [-0.42, 0.42]) flat(out, 'glass', G, l / 2 + k - 0.22, l / 2 + k + 0.22, 3.6, 4.7, 0.09, GLASS);
      square(out, G, l / 2, 7.6, 10.5, 0.45, d);
      square(out, G, l / 2, 13.4, 14.9, 0.36, d, { bar: 0 });
    }
    turret(out, s * 7.65, 32.4, 20.3, 1.65, d, { drum: 2.6, up: 0.95, w: 2.1 });
    // the tower behind the drum
    const R = [...m(s, 5.2, 9.9), 2.7, 7.2];
    if (d) mass(out, R, 20, 20.3, '', { foot: 9 });
    if (d) slots(out, R, 16.9, 20.3, d, { cap: 1.1 });
    turret(out, s * 7.55, 4.95, 20.3, 1.65, d, { drum: 2.6, up: 0.95, w: 2.1 });
  }
  mass(out, [-9.8, 9.8, 4, 11.6], 16.1, 16.6, 'ew');
  // between the towers
  const F = wallFace([-5.4, 33.7], [5.4, 33.7]);
  portal(out, F, 5.4, d);
  quad4(out, 'trim', F.P(0, 12, 0), F.P(10.8, 12, 0), F.P(10.8, 12, -1.2), F.P(0, 12, -1.2), PALE);
  box(out, 'wall', -5.4, 5.4, d > 1 ? 12 : 11, 19.2, 29, 32.5, STONE, false);
  const B = wallFace([-5.4, 32.5], [5.4, 32.5]);
  if (d) {
    for (let i = 0; i < 5; i++) {
      const u = 5.4 + (i - 2) * 2.12;
      arched(out, B, u, 13.3, 15.4, 0.66, d);
      roundel(out, B, u, 17.4, 0.42, d);
      if (d > 2) rib(out, 'trim', B, u + 0.94, u + 1.18, 16.5, 18.5, 0, 0.14, PALE);
    }
    lines(out, B, 0, 10.8, [[16.1, 0.3, 0.16], [18.6, 0.6, 0.3]], d);
    lines(out, F, 0, 10.8, [[11.5, 0.5, 0.3]], d);
    balustrade(out, F, 0, 10.8, 12, 13.15, 0.12, d < 3 ? 1 : 3, { pier: 3.6, step: 0.36, thick: 0.35 });
    if (d > 2) flat(out, 'trim', F, 3.9, 6.9, 12.2, 12.95, 0.16, STONE);
    crest(out, B, 5.4, 4, 19.15, 1.1, d, -0.6);
    if (d > 1) {
      // the arms between lion and horse, and the flagstaff
      const [x, , z] = B.P(5.4, 0, -0.25);
      lathe(out, 'trim', [x, z], [[20.1, 0.75, 0.2], [20.9, 0.7, 0.2], [21.3, 0.3, 0.2], [22.1, 0.32, 0.2]], 6, PALE);
      for (const s of [-1, 1]) { ball(out, 'trim', [x + s * 1.35, 20.75, z], [0.34, 0.75, 0.25], 6, 5, STONE); ball(out, 'trim', [x + s * 1.1, 21.55, z], [0.3, 0.26, 0.22], 5, 4, STONE); }
      rod(out, 'trim', [0, 19, 31.2], [0, 25.6, 31.2], 0.12, LAMP, { caps: true });
    }
  }
}
/** The octagonal drum, the great dome, its lantern and Captain Vancouver in gilt. */
function crown(out, d) {
  const x = 0.4, z = 17.7, n = 8, o = (list, slot, color, e) => tube(out, slot, list.map(([y, r]) => eight(x, z, r, y)), color, e);
  if (d) mass(out, [-6.8, 6.8, 24, 29.6], 18.2, 19.4, d > 1 ? 's' : '', { foot: 16.5 });
  if (d) o([[16.9, 7], [25, 7]], 'wall', STONE, { a: false, b: false });
  if (d < 1) o([[16.9, 7], [26.5, 7.4], [29.5, 6.3]], 'wall', STONE, { a: false, b: false });
  else {
    o([[24.9, 7.1], [25.4, 7.2], [25.5, 7.6], [26.1, 7.7], [26.1, 7.35]], 'trim', PALE, { b: false });
    o(d > 1 ? [[26.1, 7.35], [26.3, 7.35], [26.3, 6.35]] : [[26.1, 7.35], [27, 7.35], [27, 6.35]], 'trim', PALE, { a: false, b: false });
    o([[26.1, 6.35], [28.8, 6.35]], 'wall', STONE, { a: false, b: false });
    o([[28.7, 6.4], [29, 6.75], [29.5, 6.8], [29.5, 6]], 'trim', PALE, { b: false });
  }
  const prof = pick(d, [[29.5, 6.2], [32.6, 5.5], [35, 3.1], [36.2, 1.4]], [[29.5, 6.2], [31.6, 5.9], [33.6, 4.8], [35.1, 3], [36.3, 1.4]], [[29.5, 6.2], [30.9, 6.05], [32.4, 5.55], [33.7, 4.7], [34.8, 3.45], [35.7, 2.1], [36.3, 1.3]], [[29.5, 6.2], [30.4, 6.13], [31.3, 5.95], [32.2, 5.62], [33.1, 5.12], [33.9, 4.5], [34.6, 3.72], [35.2, 2.85], [35.8, 1.95], [36.3, 1.3]]);
  o(prof, 'copper', COPPER, { a: false });
  // lantern and statue
  if (d < 2) round(out, 'copper', x, z, [[36, 1.3], [40.4, 1.3], [d ? 42.6 : 44.5, 0]], 4, DEEP, { a: false });
  else {
    o([[36.2, 1.45], [37.4, 1.3], [37.4, 0]], 'copper', DEEP, { a: false, b: false });
    round(out, 'glass', x, z, [[37.4, 0.6], [39.9, 0.6]], 6, SHADE);
    for (const p of eight(x, z, 1.05, 0)) rod(out, 'copper', [p[0], 37.4, p[2]], [p[0], 39.9, p[2]], 0.22, DEEP);
    o([[39.8, 1.3], [40.2, 1.55], [40.5, 1.55], [41.4, 1.15], [42.1, 0.45], [42.4, 0.35]], 'copper', DEEP);
  }
  if (d) {
    figure(out, 'copper', [x, z], 42.3, 1.9, GOLD, d);
    if (d > 1) { rod(out, 'copper', [x - 0.42, 42.4, z + 0.1], [x - 0.36, 44.9, z + 0.1], 0.08, GOLD); if (d > 2) face(out, 'copper', [[x - 0.4, 44.5, z + 0.1], [x - 0.36, 43.6, z + 0.1], [x - 0.75, 43.4, z + 0.12]], [0, 0, 1], GOLD); }
  }
  if (d < 1) return;
  for (let i = 0; i < n; i++) {
    const q = (i * Math.PI) / 4, G = (r) => facade([x + r * Math.sin(q), z + r * Math.cos(q)], [Math.cos(q), -Math.sin(q)]);
    const F = G(7), w = 7 * Math.tan(Math.PI / 8);
    if (d === 1) flat(out, 'glass', F, -1.7, 1.7, 21.9, 23.6, 0.06, GLASS);
    else {
      for (const u of [-1.25, 0, 1.25]) arched(out, F, u, 21.7, 23.9, 0.38, d, { ring: 0.18, bars: false });
      if (d > 2) for (const u of [-0.63, 0.63]) rib(out, 'trim', F, u - 0.15, u + 0.15, 21.4, 24.6, 0, 0.18, PALE);
      course(out, F, -w, w, 21.1, 21.4, 0.14);
      balustrade(out, G(7.35), -w - 0.1, w + 0.1, 26.25, 27.15, 0.1, d < 3 ? 1 : 3, { pier: 6, step: 0.38, thick: 0.3 });
      const E = G(6.35);
      if (d > 2) for (const u of [-1.7, -0.57, 0.57, 1.7]) flat(out, 'trim', E, u - 0.4, u + 0.4, 27.3, 28.4, 0.07, PALE);
      if (d > 2) crest(out, G(6.8), 0, 1.5, 29.45, 0.95, d);
      // round piers at the corners and scrolls against the attic
      const c = eight(x, z, 7.05, 0)[i], e = eight(x, z, 6.75, 0)[i];
      lathe(out, 'wall', [c[0], c[2]], [[17, 0.55, 0.55], [24.9, 0.55, 0.55]], pick(d, 4, 5, 6, 8), STONE);
      if (d > 2) lathe(out, 'trim', [e[0], e[2]], [[26.2, 0.6, 0.6], [27.2, 0.62, 0.62], [28.7, 0.3, 0.3]], 6, STONE);
    }
    if (d < 2) continue;
    // ribs over the hips, seams and diamonds on the faces
    for (let j = 0; j + 1 < prof.length; j++) {
      const [p, r] = [eight(x, z, prof[j][1], prof[j][0]), eight(x, z, prof[j + 1][1], prof[j + 1][0])], k = (i + 1) % n;
      rod(out, 'copper', p[i], r[i], d > 2 ? 0.3 : 0.36, DEEP);
      if (d > 2 && j < 7) for (const t of [1 / 3, 2 / 3]) rod(out, 'copper', mix(p[i], p[k], t), mix(r[i], r[k], t), 0.13, DEEP);
      if (d > 2 && (j === 3 || j === 6)) rod(out, 'copper', p[i], p[k], 0.13, DEEP);
    }
    if (d > 2) for (const [j, h] of [[1, 1.15], [4, 0.95]]) for (const t of [1 / 6, 1 / 2, 5 / 6]) {
      const p = eight(x, z, prof[j][1], prof[j][0]), r = eight(x, z, prof[j + 1][1], prof[j + 1][0]), k = (i + 1) % n, v = [Math.sin(q), 0.4, Math.cos(q)];
      const c = mix(mix(p[i], p[k], t), mix(r[i], r[k], t), 0.5).map((a, b) => a + v[b] * 0.12), up = minus(mix(r[i], r[k], 0.5), mix(p[i], p[k], 0.5)), l = Math.hypot(...up), a = up.map((b) => (b / l) * h * 0.62), b = [Math.cos(q) * 0.34, 0, -Math.sin(q) * 0.34];
      face(out, 'copper', [c.map((g, f) => g + a[f]), c.map((g, f) => g + b[f]), c.map((g, f) => g - a[f]), c.map((g, f) => g - b[f])], v, DEEP);
    }
  }
}
/** The legislative chamber, the cross block behind it with its two copper vents, and the low ranges to the side wings. */
function middle(out, d) {
  if (d) mass(out, [-9.7, 9.7, -19.6, 3], 17.4, 17.6, '');
  else for (const s of [-1, 1]) flat(out, 'wall', s > 0 ? wallFace([9.7, 3], [9.7, -19.6]) : wallFace([-9.7, -19.6], [-9.7, 3]), 0, 22.6, 9, 17.6, 0, STONE);
  hip(out, 'slate', [-9.9, -19.6, 9.9, 3.2], 17.5, [0, -15, 0, 3.2], 23, SLATE, { top: false });
  mass(out, [-10, 10, -28.3, -19.5], 17, 17.3, '');
  hip(out, 'slate', [-10.3, -28.6, 10.3, -18], 17.2, [-6, -24, 6, -24], 22.2, SLATE, { top: false });
  for (const [z, y, h] of [[-6, 22.4, 2.4], [-24, 21.6, 3]]) if (d) { round(out, 'copper', 0.2, z, [[y - 0.6, 1.15], [y + h, 1.15]], pick(d, 0, 4, 6, 8), DEEP); dome(out, 0.2, z, y + h, 1.35, 1.5, d, { up: 0.7 }); }
  if (d > 1) for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
    const z = -14.9 + i * 3.9;
    box(out, 'wall', ...m(s, 7.4, 9.85), 17, 19.2, z - 0.85, z + 0.85, STONE, false);
    hip(out, 'copper', [m(s, 6.6, 10.1)[0], z - 1, m(s, 6.6, 10.1)[1], z + 1], 19.15, [s > 0 ? 6.7 : -9.3, z, s > 0 ? 9.3 : -6.7, z], 20, COPPER, { top: false });
    const F = s > 0 ? wallFace([9.85, z + 0.85], [9.85, z - 0.85]) : wallFace([-9.85, z - 0.85], [-9.85, z + 0.85]);
    square(out, F, 0.85, 17.5, 18.9, 0.5, d, { bar: 0 });
  }
  for (const s of [-1, 1]) {
    const L = d && mass(out, [...m(s, 9.6, 16.4), -14.6, 4.9], 11.4, 12.7, s > 0 ? 'nes' : 'nws', { deck: COPPER });
    if (d) bays(out, ...((s > 0 ? L.e : L.w).map((v, i) => (i ? 1 : v))), 18.5, d > 2 ? 2 : d && 1, { n: 5, pair: false });
    // the cross range and the hip where it meets the side wing
    const R = mass(out, [...m(s, 9.9, 28.2), -25, -14.5], 12.5, 12.8, '');
    hip(out, 'slate', [m(s, 9.9, 30)[0], -25.3, m(s, 9.9, 30)[1], -14.2], 12.7, [m(s, 9.9, 24.5)[0], -19.7, m(s, 9.9, 24.5)[1], -19.7], 15.9, SLATE, { top: false });
    bays(out, R.n[0], ...(s > 0 ? [0.5, 17.8] : [0.5, 17.8]), d, { n: 6, pair: false });
    bays(out, R.s[0], ...(s > 0 ? [7, 14.6] : [3.7, 11.3]), d > 2 ? 2 : d && 1, { n: 2, pair: false });
    lines(out, R.n[0], 0, 18.3, [[7, 0.3, 0.16], [11.9, 0.6, 0.25]], d);
    if (d) { mass(out, [...m(s, 24.8, 30.6), -14.8, -8.2], 16, 16.3, ''); mass(out, [...m(s, 25.1, 30.6), 11.3, 18], 16, 16.3, ''); mass(out, [...m(s, 20.1, 25.3), 11.4, 17.3], 13.2, 14.2, d > 1 ? 'ns' : ''); }
    // the front range
    const A = mass(out, [...m(s, 16, 30.6), 16.2, 26.9], 12.4, 13.2, 's');
    hip(out, 'slate', [m(s, 16, 31)[0], 17.2, m(s, 16, 31)[1], 26.4], 12.6, [m(s, 16, 31)[0], 21.8, m(s, 16, 31)[1], 23.4], 15.3, SLATE, { top: true, topColor: COPPER });
    const [F] = A.s, [a, b] = s > 0 ? [0.4, 14.1] : [0.5, 14.2];
    bays(out, F, a + 0.7, b - 0.3, d, { n: 5 });
    lines(out, F, a - 0.4, b + 0.4, [...PLINTH, ...STRINGS, [12.9, 0.3, 0.16]], d);
  }
  if (d) mass(out, [-17.8, -15.2, 1, 4.5], 14.6, 14.9, '', { foot: 10 });
}
/** One long side wing: three hipped roofs, seven domed turrets, the gabled front with roundels and a statue. */
function wing(out, s, d) {
  const r = [...m(s, 30.4, 43.2), -42.6, 28.7], W = mass(out, r, 15, 15.8, 'nesw');
  for (const [z0, z1, Y] of [[-42, -23, 18.8], [-23, 8.6, 21.3], [8.6, 28.1, 18.8]]) hip(out, 'slate', [r[0] + 0.4, z0, r[1] - 0.4, z1], 15.3, [(r[0] + r[1]) / 2, z0 + 5.5, (r[0] + r[1]) / 2, z1 - 5.5], Y, SLATE, { top: false });
  const T = [[31.5, 27.6], [42.2, 27.6], [42.2, 9], [42.2, -22.8], [30.4, -22.8], [31.6, -41.6], [42.2, -41.6]];
  T.forEach(([x, z], i) => {
    const q = [...m(s, x - 2.15, x + 2.15), z - 2.15, z + 2.15];
    if (d) mass(out, q, 15.9, 16.1, '');
    if (d) slots(out, q, 13.3, 16.1, d, { sides: d < 2 ? 's' : 'nesw' });
    turret(out, s * x, z, 16.1, 1.6, d, { up: 0.8, w: 1.95 });
    if (d > 1) for (const [k, [F, l]] of Object.entries(walls(...q))) {
      if (i < 2 && k === 'n') continue;
      lines(out, F, 0, l, [[2.1, 0.35, 0.2], ...STRINGS], d);
      if (d < 3 && k !== 's' && k !== (s > 0 ? 'e' : 'w')) continue;
      if (k === 's' ? i > 1 : k === 'n' && i < 5) continue;
      square(out, F, l / 2, 3, 5.9, 0.36, d);
      square(out, F, l / 2, 7.8, 9.5, 0.33, d, { bar: 0 });
    }
  });
  if (!d) return;
  // the front between its turrets
  const [F, l] = W.s, u = l / 2;
  bays(out, F, u - 3.1, u + 3.1, d, { n: 3 });
  for (const k of [-2.05, 0, 2.05]) roundel(out, F, u + k, 14.2, 0.42, d);
  lines(out, F, 4, l - 4, [...PLINTH, ...STRINGS, [15.4, 0.4, 0.25]], d);
  crest(out, F, u, 2.4, 15.75, 1.2, d);
  if (d > 1) { const [x, , z] = F.P(u, 0, -0.2); box(out, 'trim', x - 0.35, x + 0.35, 16.6, 17.3, z - 0.3, z + 0.3, PALE); figure(out, 'trim', [x, z], 17.3, 2.1, DARK, d); }
  const [N, w] = W.n;
  bays(out, N, w / 2 - 3.1, w / 2 + 3.1, d, { n: 3, attic: 13.2 });
  lines(out, N, 4, w - 4, [...PLINTH, ...STRINGS, [15.4, 0.4, 0.25]], d);
  // the long outer side, z rising towards the front
  const [O, len] = s > 0 ? W.e : W.w, at = (z) => (s > 0 ? 28.7 - z : z + 42.6);
  const run = (G, z0, z1, n, o = {}) => { const [a, b] = [at(z0), at(z1)].sort((p, q) => p - q); bays(out, G, a, b, d, { n, ...o }); };
  run(O, 11.6, 25.2, 4, { attic: 13.2 });
  run(O, -20, 6.4, 8, { attic: 13.2 });
  run(O, -39, -25.4, 4, { attic: 13.2 });
  lines(out, O, 0, len, [...PLINTH, ...STRINGS, [15.4, 0.4, 0.25]], d);
  // the court side, plainer
  const [I] = s > 0 ? W.w : W.e, bt = (z) => (s > 0 ? z + 42.6 : 28.7 - z);
  for (const [z0, z1, n] of [[-7.6, 10.8, 6], [-39, -25.6, 4]]) { const [a, b] = [bt(z0), bt(z1)].sort((p, q) => p - q); bays(out, I, a, b, d > 2 ? 2 : 1, { n, pair: false, attic: 13.2 }); }
  lines(out, I, 0, len, [[7, 0.3, 0.16], [15.4, 0.4, 0.25]], d);
}
/** An outer pavilion with a copper dome at every corner, and the colonnade leading to it. */
function pavilion(out, s, d) {
  const r = [...m(s, 56.1, 75.2), 14.8, 40.9], W = mass(out, r, 12.4, 13.1, 'nesw'), c = s * 65.65;
  hip(out, 'slate', [r[0] + 0.5, r[2] + 0.5, r[1] - 0.5, r[3] - 0.5], 12.5, [c, 21, c, 35], 16.9, SLATE, { top: false });
  for (const x of [59.5, 71.8]) for (const z of [18.4, 37.3]) {
    if (d) round(out, 'trim', s * x, z, [[12.2, 3.05], [13.9, 3.05], [13.9, 2.7]], pick(d, 4, 6, 8, 16), PALE, { a: false, b: false });
    dome(out, s * x, z, 13.85, 3, 3.05, d, { n: pick(d, 4, 6, 8, 16), up: 1.6, ribs: true });
  }
  if (d) for (const [k, [F, l]] of Object.entries(W)) {
    // corner bays stand forward a little, with one window to each floor
    const e = 6.9, n = l > 20 ? 5 : 2;
    lines(out, F, -0.15, l + 0.15, [...PLINTH, ...STRINGS, [12.7, 0.4, 0.26]], d);
    if (d > 1) for (const [a, b] of [[0, e], [l - e, l]]) {
      fbox(out, 'wall', F, a, b, FLOOR, 13.1, -0.02, 0.22, STONE);
      const G = { P: (u, y, q) => F.P(u, y, q + 0.22), u: F.u };
      square(out, G, (a + b) / 2, 3.2, 5.9, 0.75, d);
      arched(out, G, (a + b) / 2, 7.6, 10.4, 0.75, d);
      course(out, G, a - 0.1, b + 0.1, 12.7, 13.1, 0.26);
      course(out, G, a - 0.1, b + 0.1, 7, 7.3, 0.16);
      crest(out, G, (a + b) / 2, 2.6, 13.05, 1, d);
    }
    const [a, b] = d > 1 ? [e + 0.2, l - e - 0.2] : [1, l - 1];
    bays(out, F, a, b, d, { n: d > 1 ? n : l > 20 ? 7 : 4, half: n > 2 ? 0.72 : 0.8 });
  }
  // the colonnade
  const q = m(s, 43, 56.3), top = 8.5;
  if (d < 2) { box(out, 'wall', ...q, d ? 6 : FLOOR, top, 17, 20.5, STONE, d > 0); if (d) for (const x of [46, 49.6, 53]) box(out, 'trim', s * x - 0.4, s * x + 0.4, FLOOR, 6, 17.2, 20.3, PALE, false); return; }
  box(out, 'trim', ...q, 6.1, 7.55, 17, 20.5, PALE);
  for (const [z0, z1] of [[17, 17.4], [20.1, 20.5]]) box(out, 'trim', ...q, 7.5, top, z0, z1, PALE, false);
  box(out, 'trim', ...q, FLOOR, 1.3, 16.9, 20.6, STONE, false);
  for (let i = 0; i < 6; i++) for (const z of [17.35, 20.15]) { const x = s * (44.4 + i * 2.1); round(out, 'trim', x, z, [[1.3, 0.3], [6.1, 0.26]], d > 2 ? 8 : 4, PALE, { a: false, b: false }); if (d > 2) for (const [a, b] of [[1.3, 1.55], [5.85, 6.1]]) box(out, 'trim', x - 0.4, x + 0.4, a, b, z - 0.4, z + 0.4, PALE);; }
}
/** The library: a tall centre with a mansard and four turrets, three arms with corner pylons, a columned porch on the south. */
function library(out, d) {
  const N = mass(out, [-10.3, 10.3, -61.9, -40.8], 21.1, 22, 'nesw');
  mass(out, [-6.9, 6.9, -58.4, -44.6], 24.4, 24.6, '', { foot: 21 });
  hip(out, 'slate', [-7.1, -58.6, 7.1, -44.4], 24.5, [-4, -55, 4, -48], 28.7, SLATE, { topColor: DEEP });
  for (const x of [-8.2, 8.2]) for (const z of [-59.8, -43]) {
    const q = [x - 2, x + 2, z - 1.95, z + 1.95];
    if (d) mass(out, q, 22, 22.2, '', { foot: d > 1 ? 14 : 18 });
    if (d) slots(out, q, 19, 22.2, d, { n: 2 });
    turret(out, x, z, 22.2, 1.6, d, { drum: 2, up: 0.8, w: 1.85 });
  }
  // the arms east and west, with niches in their corner pylons
  for (const s of [-1, 1]) {
    const W = mass(out, [...m(s, 10.2, 16.4), -57.8, -44.7], 18.4, 19, s > 0 ? 'nes' : 'nws');
    const [F, l] = s > 0 ? W.e : W.w;
    if (d) { for (let i = 0; i < 3; i++) { const u = l / 2 + (i - 1) * 2.4; square(out, F, u, 3.2, 5.9, 0.7, d); arched(out, F, u, 7.6, 10.4, 0.7, d); square(out, F, u, 12.6, 16.6, 0.7, d); } lines(out, F, 0, l, [...PLINTH, ...STRINGS, [17.6, 0.5, 0.3]], d); }
    for (const z of [-56.8, -45.6]) pylon(out, s * 15.4, z, s > 0 ? 'e' : 'w', d);
    if (d > 1) { const [G, g] = W.n; for (const k of [0.3, 0.62]) square(out, G, g * k + (s > 0 ? 1.4 : -0.8), 13, 15.4, 0.45, d, { bar: 0 }); lines(out, G, 0, g, [[7, 0.3, 0.16], [11.7, 0.35, 0.2], [17.6, 0.5, 0.3]], d); lines(out, W.s[0], 0, g, [[7, 0.3, 0.16], [11.7, 0.35, 0.2], [17.6, 0.5, 0.3]], d); }
  }
  // the arm to the main building and the link
  const A = mass(out, [-6.7, 6.7, -42, -34.4], 18.4, 19, 'nesw');
  if (d) { for (const k of 'ew') { for (const u of [2.4, 5.2]) square(out, A[k][0], u, 12.6, 16.2, 0.6, d); lines(out, A[k][0], 0, 7.6, [[11.7, 0.35, 0.2], [17.6, 0.5, 0.3]], d); } for (const s of [-1, 1]) pylon(out, s * 5.7, -35.4, 's', d); lines(out, A.s[0], 0, 13.4, [[17.6, 0.5, 0.3]], d); }
  mass(out, [-3.9, 3.9, -34.5, -28.2], 13.6, 14.4, 'ew');
  if (d) dome(out, 0, -31.3, 13.7, 2.3, 1.7, d, { up: 0.01, n: pick(d, 0, 6, 8, 12) });
  if (d) mass(out, [...m(-1, 3.8, 7.2), -34.4, -28.2], 8.5, 8.8, '');
  // the south arm and its porch
  const B = mass(out, [-6.7, 6.7, -67.7, -61.8], 18.4, 19.2, 'news'), [F] = B.n;
  if (!d) return box(out, 'trim', -10.3, 10.3, FLOOR, 9.3, -70.2, -61.8, PALE, false);
  for (let i = 0; i < 4; i++) {
    const u = 6.7 + (i - 1.5) * 1.75;
    if (d > 1 || i % 2) { square(out, F, u, 12.5, 16.4, d > 1 ? 0.55 : 1, d); arched(out, F, u, 9.6, 11.4, d > 1 ? 0.5 : 0.9, d); }
    if (d > 2) for (const k of [-0.88, 0.88]) lathe(out, 'trim', [F.P(u + k, 0, 0.12)[0], F.P(u + k, 0, 0.12)[2]], [[12.3, 0.17, 0.17], [16.5, 0.15, 0.15]], 6, PALE);
  }
  lines(out, F, 0, 13.4, [[11.7, 0.35, 0.2], [16.9, 0.9, 0.35]], d);
  for (const s of [-1, 1]) pylon(out, s * 5.6, -66.7, 'n', d, 19.9);
  crest(out, F, 6.7, 1.6, 19.15, 1.7, d);
  if (d > 1) roundel(out, F, 6.7, 19.9, 0.5, d);
  if (d > 1) for (const [k, l] of [['n', 20.6]]) for (const u of [1.9, l - 1.9]) { square(out, N[k][0], u, 13, 15.4, 0.45, d, { bar: 0 }); square(out, N[k][0], u, 3.4, 6, 0.6, d); }
  lines(out, N.n[0], 0, 20.6, [[11.7, 0.35, 0.2], [21.1, 0.4, 0.28]], d);
  // porch: floor, back wall in shade, columns, entablature, parapet
  box(out, 'trim', -10.3, 10.3, FLOOR, 2.1, -70.2, -61.8, STEP, false);
  box(out, 'trim', -10.4, 10.4, 7, 8.3, -70.3, -61.8, PALE);
  const P = wallFace([10.4, -70.3], [-10.4, -70.3]);
  balustrade(out, P, 0, 20.8, 8.3, 9.3, 0, d < 3 ? 1 : 2, { pier: 4.1, thick: 0.4 });
  for (const s of [-1, 1]) {
    fbox(out, 'trim', s > 0 ? wallFace([10.4, -61.8], [10.4, -70.3]) : wallFace([-10.4, -70.3], [-10.4, -61.8]), 0, 8.5, 8.3, 9.3, -0.4, 0, PALE);
    box(out, 'trim', s * 9.4 - 0.95, s * 9.4 + 0.95, 2.1, 7, -70.2, -68.4, STONE, false);
    for (const x of [2.1, 6.1]) if (d > 2) column(out, [s * x, -69.4], 0.42, 2.1, 7, 2, { order: 'doric' }); else box(out, 'trim', s * x - 0.45, s * x + 0.45, 2.1, 7, -69.85, -68.95, PALE, false);
  }
  if (d > 1) { flat(out, 'trim', wallFace([6.7, -67.72], [-6.7, -67.72]), 5.6, 7.8, 2.1, 5.8, 0.03, DOOR); for (const u of [2.6, 10.8]) square(out, wallFace([6.7, -67.7], [-6.7, -67.7]), u, 3, 5.6, 0.7, d); }
  for (let i = 0; i < pick(d, 0, 1, 4, 7); i++) { const n = pick(d, 0, 1, 4, 7); box(out, 'trim', -8.4, 8.4, FLOOR, 2.1 * (1 - (i + 1) / (n + 1)), -70.2 - ((i + 1) * 2.9) / n, -70.1 - (i * 2.9) / n, STEP, false); }
}
/** A corner pylon with a segmental cap; the statue stands in its niche on the named side. */
function pylon(out, x, z, side, d, top = 19.5) {
  if (!d) return;
  const q = [x - 1.35, x + 1.35, z - 1.35, z + 1.35], [F] = mass(out, q, top - 0.1, top, '')[side];
  if (d < 2) return;
  crest(out, F, 1.35, 1.4, top - 0.02, 0.9, d, -2.6);
  course(out, F, -0.15, 2.85, top - 0.7, top - 0.3, 0.24);
  pane(out, 'wall', F, arch({ u: 1.35, half: 0.62, low: top - 5, spring: top - 2.4, round: true }, d > 2 ? 4 : 2), 0.04, DARK);
  if (d < 3) return;
  band(out, 'trim', F, arch({ u: 1.35, half: 0.62, low: top - 5, spring: top - 2.4, round: true }, 4), arch({ u: 1.35, half: 0.85, low: top - 5, spring: top - 2.4, round: true }, 4), 0.12, PALE);
  course(out, F, 0.5, 2.2, top - 5.5, top - 5, 0.65);
  const [a, , b] = F.P(1.35, 0, 0.36);
  figure(out, 'trim', [a, b], top - 5, 2.5, PALE, 2);
}
/** The balustrade between terrace and lawn, open at the middle. */
function terrace(out, d) {
  for (const s of [-1, 1]) {
    const [a, b] = m(s, 13.6, 42.4), F = wallFace([a, 50.4], [b, 50.4]), l = b - a;
    if (d < 2) { box(out, 'trim', a, b, FLOOR, 0.75, 50, 50.4, STEP, false); continue; }
    fbox(out, 'trim', F, 0, l, FLOOR, -0.1, -0.5, 0.05, STEP);
    balustrade(out, F, 0, l, -0.1, 0.8, 0, d < 3 ? 1 : 3, { pier: 7.2, step: 0.5, color: STEP, thick: 0.4 });
    if (d > 2) for (let i = 0; i <= 4; i++) { const [x, , z] = F.P(0.3 + ((l - 0.6) * i) / 4, 0, -0.2); lathe(out, 'trim', [x, z], [[0.8, 0.35, 0.35], [1.5, 0.52, 0.52]], 4, STEP); ball(out, 'copper', [x, 1.75, z], [0.42, 0.4, 0.42], 7, 5, rgb('5d7a3e')); }
  }
}

function build(out, d) {
  level = d;
  steps(out, d);
  front(out, d);
  crown(out, d);
  middle(out, d);
  library(out, d);
  for (const s of [-1, 1]) { wing(out, s, d); pavilion(out, s, d); }
  if (d) terrace(out, d);
}
const skyline = (out) => build(out, 0);
const OVER = undefined;

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: OVER });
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

