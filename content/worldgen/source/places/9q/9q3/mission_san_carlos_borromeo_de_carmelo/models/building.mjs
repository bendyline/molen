/**
 * Mission San Carlos Borromeo de Carmelo, Carmel-by-the-Sea (founded 1770; stone church 1793-1797, restored from
 * 1931): a cream sandstone front between two unequal bell towers, the larger under an egg-shaped dome, with a
 * star-shaped window over the door, and the low tiled ranges of the mission round their court.
 *
 * Frame: +Z is where the church front looks, east-north-east, and +X runs along the front to the right; the origin
 * lies in the plane of the front. Y = 0 is the forecourt, 12.95 m above sea level; the ground falls up to 3 m to
 * the western ranges. Plan from OpenStreetMap, heights from USGS lidar (2018).
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  lathe,
  spire,
  tower,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.95 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.85 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};
const OVER = ['glass'];

const WALL = rgb('d8c8a6'),
  PALE = rgb('cdb385'),
  EDGE = rgb('bda479'),
  SHADE = rgb('b3a07c'),
  LIME = rgb('cdc3ad'),
  WHITE = rgb('e2dacb');
const TILE = rgb('9f6a4f'),
  RIDGE = rgb('ae7a5d'),
  WOOD = rgb('4b382c'),
  DOOR = rgb('63392a'),
  BRICK = rgb('8f7763'),
  GLASS = rgb('343a3c'),
  DARK = rgb('2a2a28'),
  BRONZE = rgb('46513f');

const south = (z) => facade([0, z], [1, 0]),
  north = (z) => facade([0, z], [-1, 0]),
  east = (x) => facade([x, 0], [0, -1]),
  west = (x) => facade([x, 0], [0, 1]);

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

/** A mouldings run along a wall: a box standing out from it, open where it meets the wall. */
const course = (out, F, a, b, y, Y, d, color = PALE, slot = 'trim') => fbox(out, slot, F, a, b, y, Y, -0.05, d, color, { bottom: true });

/** A window or door: flat- or round-headed, framed, with a sash of glazing bars and an optional cornice or pediment over it. */
function light(out, F, { u, low, half, top, round, frame = 0.24, bars = [1, 2], head, glass = GLASS, trim = PALE, bar = SASH, sill = true, d = 0.05, key }, detail) {
  const steps = [1, 2, 3, 6][detail];
  const at = (h, extra, foot = 0) => (round ? arch({ u, half: h, low: low - foot, spring: top - half, round }, steps) : [[u - h, low - foot], [u - h, top + extra], [u + h, top + extra], [u + h, low - foot]]);
  const o = at(half, 0);
  pane(out, 'glass', F, o, d, glass);
  if (detail < 2) return;
  if (frame) {
    const w = at(half + frame, frame);
    band(out, 'trim', F, o, w, d + 0.14, trim);
    if (detail === 3) {
      reveal(out, 'trim', F, w, w, 0, d + 0.14, trim);
      reveal(out, 'trim', F, o, o, d + 0.14, d, trim);
    }
  }
  if (sill) course(out, F, u - half - frame - 0.06, u + half + frame + 0.06, low - 0.24, low, d + 0.24, trim);
  const [nx, ny] = bars,
    t = detail === 3 ? 0.07 : 0.09;
  const crown = round ? top - half : top;
  for (let i = 1; i <= nx; i++) {
    const m = u - half + (2 * half * i) / (nx + 1);
    const rise = round ? Math.sqrt(Math.max(0, half * half - (m - u) * (m - u))) : 0;
    flat(out, 'trim', F, m - t / 2, m + t / 2, low, crown + rise * 0.97, d + 0.04, bar);
  }
  for (let i = 1; i <= ny; i++) {
    const y = low + ((crown - low) * i) / (ny + (round ? 0 : 1));
    flat(out, 'trim', F, u - half, u + half, y - t / 2, y + t / 2, d + 0.06, bar);
  }
  if (key) fbox(out, 'trim', F, u - 0.17, u + 0.17, top - 0.05, top + frame + 0.22, 0, d + 0.28, trim, { bottom: true });
  if (!head) return;
  const w = half + frame + 0.18,
    y = top + frame + 0.12;
  course(out, F, u - w, u + w, y, y + 0.2, 0.42, trim);
  if (head === 'pediment') gable(out, F, u, w, y + 0.2, w * 0.42, 0.42, trim);
  if (head === 'curve') {
    const p = Array.from({ length: 7 }, (_, i) => [u - w + (2 * w * i) / 6, y + 0.2 + w * 0.36 * Math.sin((i / 6) * Math.PI)]);
    for (let i = 0; i < 6; i++) {
      quad4(out, 'trim', F.P(p[i][0], y + 0.19, 0.36), F.P(p[i + 1][0], y + 0.19, 0.36), F.P(...p[i + 1], 0.36), F.P(...p[i], 0.36), trim);
      quad4(out, 'trim', F.P(...p[i], 0.36), F.P(...p[i + 1], 0.36), F.P(...p[i + 1], 0), F.P(...p[i], 0), trim);
    }
  }
}

/** A solid gable prism on a wall (a small pediment). */
function gable(out, F, u, w, y, rise, d, color = PALE, slot = 'trim', back = -0.05) {
  const a = [u - w, y],
    b = [u + w, y],
    c = [u, y + rise];
  tri(out, slot, F.P(...a, d), F.P(...b, d), F.P(...c, d), color);
  quad4(out, slot, F.P(...b, d), F.P(...b, back), F.P(...c, back), F.P(...c, d), color);
  quad4(out, slot, F.P(...a, back), F.P(...a, d), F.P(...c, d), F.P(...c, back), color);
  quad4(out, slot, F.P(...a, back), F.P(...b, back), F.P(...b, d), F.P(...a, d), color);
}

/** A bar h high laid from a to b ([u, y] of its lower edge) on a wall, between depths d0 and d1: a raking cornice. */
function rake(out, slot, F, a, b, h, d0, d1, color) {
  const [p, q] = a[0] < b[0] ? [a, b] : [b, a];
  const v = (c, up, d) => F.P(c[0], c[1] + up, d);
  quad4(out, slot, v(p, 0, d1), v(q, 0, d1), v(q, h, d1), v(p, h, d1), color);
  quad4(out, slot, v(p, h, d1), v(q, h, d1), v(q, h, d0), v(p, h, d0), color);
  quad4(out, slot, v(p, 0, d0), v(q, 0, d0), v(q, 0, d1), v(p, 0, d1), color);
  quad4(out, slot, v(p, 0, d0), v(p, 0, d1), v(p, h, d1), v(p, h, d0), color);
  quad4(out, slot, v(q, 0, d1), v(q, 0, d0), v(q, h, d0), v(q, h, d1), color);
}

/** A pediment standing on a cornice: a tympanum set back and two raking cornices with blocks under them. */
function pediment(out, F, u, w, y, rise, { d = 0, out: o = 1, back = -1, h = 0.8, color = PALE, field = color, blocks = 0, slot = 'trim' }, detail) {
  gable(out, F, u, w - o * 0.4, y, rise * (1 - (o * 0.4) / w), d, field, slot, back);
  for (const s of [-1, 1]) {
    const k = rise / w;
    rake(out, slot, F, [u + s * w, y], [u, y + rise], h, back, d + o, color);
    if (detail > 1) rake(out, slot, F, [u + s * (w - h / k * 0.6), y], [u, y + rise - h * 0.6], h * 0.62, d - 0.05, d + o * 0.45, color);
    if (detail < 3 || !blocks) continue;
    const n = Math.round(w / blocks);
    for (let i = 1; i < n; i++) {
      const c = w - ((w - 0.2) * (i + 0.3)) / n;
      rake(out, slot, F, [u + s * (c + blocks * 0.2), y + rise - k * (c + blocks * 0.2) - 0.26], [u + s * (c - blocks * 0.2), y + rise - k * (c - blocks * 0.2) - 0.26], 0.3, d, d + o * 0.85, color);
    }
  }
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

/** A run of points [u, y] from left to right as a slab standing on height `low`, between depths d0 and d1: a shaped gable or parapet. */
function shaped(out, slot, F, points, low, d0, d1, color, coping, detail, copeSlot = 'trim') {
  for (let i = 0; i + 1 < points.length; i++) {
    const [a, p] = points[i],
      [b, q] = points[i + 1];
    if (b - a < 1e-3) {
      const [k, y, Y] = p < q ? [1, p, q] : [-1, q, p];
      const e = k > 0 ? [d0, d1] : [d1, d0];
      quad4(out, copeSlot, F.P(a, y, e[0]), F.P(a, y, e[1]), F.P(a, Y, e[1]), F.P(a, Y, e[0]), coping);
      continue;
    }
    quad4(out, slot, F.P(a, low, d1), F.P(b, low, d1), F.P(b, q, d1), F.P(a, p, d1), color);
    quad4(out, slot, F.P(b, low, d0), F.P(a, low, d0), F.P(a, p, d0), F.P(b, q, d0), color);
    quad4(out, copeSlot, F.P(a, p, d1), F.P(b, q, d1), F.P(b, q, d0), F.P(a, p, d0), coping);
    if (detail > 1) for (const [d, s] of [[d1 + 0.05, 1], [d0 - 0.05, -1]]) {
      const v = [F.P(a, p - 0.34, d), F.P(b, q - 0.34, d), F.P(b, q, d), F.P(a, p, d)];
      quad4(out, copeSlot, ...(s > 0 ? v : v.reverse()), coping);
    }
  }
  const [a, p] = points[0],
    [b, q] = points.at(-1);
  if (p > low) quad4(out, slot, F.P(a, low, d0), F.P(a, low, d1), F.P(a, p, d1), F.P(a, p, d0), color);
  if (q > low) quad4(out, slot, F.P(b, low, d1), F.P(b, low, d0), F.P(b, q, d0), F.P(b, q, d1), color);
}

/** A tiled slope from its eave (d0, y0) to its upper edge (d1, y1) before a wall line, with its wooden eave and rafters. */
function slope(out, F, u0, u1, [d0, y0], [d1, y1], detail, rafters = true) {
  quad4(out, 'tile', F.P(u0, y0, d0), F.P(u1, y0, d0), F.P(u1, y1, d1), F.P(u0, y1, d1), TILE);
  if (detail < 1) return;
  quad4(out, 'wood', F.P(u1, y0 - 0.2, d0), F.P(u0, y0 - 0.2, d0), F.P(u0, y1 - 0.2, d1), F.P(u1, y1 - 0.2, d1), WOOD);
  quad4(out, 'tile', F.P(u0, y0 - 0.2, d0), F.P(u1, y0 - 0.2, d0), F.P(u1, y0, d0), F.P(u0, y0, d0), TILE);
  for (const [u, s] of [[u0, -1], [u1, 1]]) {
    const p = [F.P(u, y0 - 0.2, d0), F.P(u, y0, d0), F.P(u, y1, d1), F.P(u, y1 - 0.2, d1)];
    fan(out, 'tile', s < 0 ? p.reverse() : p, TILE);
  }
  if (detail < 3 || !rafters) return;
  const n = Math.round((u1 - u0) / 1.1),
    k = (y1 - y0) / (d1 - d0);
  for (let i = 0; i <= n; i++) {
    const u = u0 + 0.1 + ((u1 - u0 - 0.2) * i) / n;
    const y = (d, dy) => y0 + (d - d0) * k - 0.2 + dy;
    const [a, b] = [d0 - 0.08, d0 - 0.62];
    for (const s of [-0.07, 0.07]) {
      const p = [F.P(u + s, y(a, -0.16), a), F.P(u + s, y(a, 0), a), F.P(u + s, y(b, 0), b), F.P(u + s, y(b, -0.16), b)];
      fan(out, 'wood', s < 0 ? p.reverse() : p, WOOD);
    }
    quad4(out, 'wood', F.P(u - 0.07, y(b, -0.16), b), F.P(u + 0.07, y(b, -0.16), b), F.P(u + 0.07, y(a, -0.16), a), F.P(u - 0.07, y(a, -0.16), a), WOOD);
  }
}
/** A block with a gabled roof, its ridge along 'x' or 'z' at m; the walls stand on y0. */
function house(out, [x0, z0, x1, z1], y0, axis, m, [low, top, high], detail, { over = 0.55, ends = 0.25 } = {}) {
  const [A, B, u0, u1, a, b] = axis === 'z' ? [west(m), east(m), z0, z1, m - x0, x1 - m] : [north(m), south(m), x0, x1, m - z0, z1 - m];
  const e = (w, y) => [w + over, y - (over * (top - y)) / w];
  const [p, q] = axis === 'z' ? [[u0 - ends, u1 + ends], [-u1 - ends, -u0 + ends]] : [[-u1 - ends, -u0 + ends], [u0 - ends, u1 + ends]];
  slope(out, A, p[0], p[1], e(a, low), [0, top], detail);
  slope(out, B, q[0], q[1], e(b, high), [0, top], detail);
  if (detail > 1) {
    const R = axis === 'z' ? facade([m, u0 - ends], [0, 1]) : facade([u0 - ends, m], [1, 0]);
    fbox(out, 'tile', R, 0, u1 - u0 + 2 * ends, top - 0.12, top + 0.13, -0.17, 0.17, RIDGE);
  }
  const t = detail < 1 ? 0.02 : 0.17;
  const sides = axis === 'z' ? [[west(x0), z0, z1, low], [east(x1), -z1, -z0, high]] : [[north(z0), -x1, -x0, low], [south(z1), x0, x1, high]];
  for (const [F, u, v, y] of sides) quad4(out, 'wall', F.P(u, y0, 0), F.P(v, y0, 0), F.P(v, y - t, 0), F.P(u, y - t, 0), WALL);
  const gables = axis === 'z' ? [[south(z1), x0, x1, m, low, high], [north(z0), -x1, -x0, -m, high, low]] : [[east(x1), -z1, -z0, -m, high, low], [west(x0), z0, z1, m, low, high]];
  for (const [F, u, v, r, yl, yr] of gables) fan(out, 'wall', [F.P(u, y0, 0), F.P(v, y0, 0), F.P(v, yr - t, 0), F.P(r, top - t, 0), F.P(u, yl - t, 0)], WALL);
}
/** A lean-to roof on posts against a wall: from its eave (d0, y0) in to the wall (0, y1). */
function veranda(out, F, u0, u1, [d0, y0], y1, floor, detail, { step = 3.6 } = {}) {
  slope(out, F, u0, u1, [d0, y0], [0, y1], detail);
  if (detail < 1) return;
  const d = d0 - 0.55;
  fbox(out, 'tile', F, u0 + 0.2, u1 - 0.2, floor - 2, floor, 0, d + 0.35, BRICK);
  const n = Math.max(1, Math.round((u1 - u0) / step)),
    top = y0 - 0.32;
  fbox(out, 'wood', F, u0 + 0.1, u1 - 0.1, top - 0.28, top, d - 0.16, d + 0.16, WOOD, { bottom: true });
  for (let i = 0; i <= n; i++) {
    const u = u0 + 0.4 + ((u1 - u0 - 0.8) * i) / n;
    fbox(out, 'wall', F, u - 0.27, u + 0.27, floor, top - 0.25, d - 0.27, d + 0.27, PALE);
    if (detail < 3 || i === n) continue;
    const v = u0 + 0.4 + ((u1 - u0 - 0.8) * (i + 1)) / n;
    for (const y of [0.45, 0.85]) fbox(out, 'wood', F, u + 0.27, v - 0.27, floor + y, floor + y + 0.13, d - 0.06, d + 0.06, WOOD, { bottom: true });
  }
}
const spread = (a, b, n) => Array.from({ length: n }, (_, i) => a + ((b - a) * (i + 0.5)) / n);
/** Plain openings in a thick wall: windows with wooden bars and plank doors. */
function openings(out, F, us, floor, detail, { door = 3 } = {}) {
  if (detail < 1) return;
  us.forEach((u, i) => {
    const isDoor = i % door === 1;
    light(out, F, { u, low: floor + (isDoor ? 0.03 : 1), half: isDoor ? 0.55 : 0.45, top: floor + 2.15, frame: 0, bars: isDoor ? [0, 0] : [2, 0], sill: !isDoor && detail === 3, glass: isDoor ? DOOR : GLASS, bar: WOOD, trim: PALE }, detail);
  });
}

function bell(out, x, y, z, r, detail) {
  const n = [4, 5, 8, 14][detail];
  lathe(out, 'wood', [x, z], [[y, r, r], [y + r * 0.35, r * 0.78, r * 0.78], [y + r * 1.1, r * 0.56, r * 0.56], [y + r * 1.5, r * 0.3, r * 0.3]], n, BRONZE, { capBottom: true });
}

/** A long range on any axis from A to B: walls half-widths apart, a gabled tile roof. */
function long(out, A, B, [left, right], y0, [low, top, high], detail, { over = 0.6, ends = 0.3 } = {}) {
  const len = Math.hypot(B[0] - A[0], B[1] - A[1]),
    dir = [(B[0] - A[0]) / len, (B[1] - A[1]) / len];
  const F = facade(A, dir),
    G = facade(B, [-dir[0], -dir[1]]),
    t = detail < 1 ? 0.02 : 0.17;
  for (const [E, w, y] of [[F, right, high], [G, left, low]]) {
    slope(out, E, -ends, len + ends, [w + over, y - (over * (top - y)) / w], [0, top], detail);
    quad4(out, 'wall', E.P(0, y0, w), E.P(len, y0, w), E.P(len, y - t, w), E.P(0, y - t, w), WHITE);
  }
  if (detail > 1) fbox(out, 'tile', F, -ends, len + ends, top - 0.12, top + 0.13, -0.17, 0.17, RIDGE);
  for (const u of [0, len]) {
    const p = [F.P(u, y0, right), F.P(u, y0, -left), F.P(u, low - t, -left), F.P(u, top - t, 0), F.P(u, high - t, right)];
    fan(out, 'wall', u ? p : p.reverse(), WHITE);
  }
  const at = (P, k, w) => [P[0] - dir[1] * w * k, P[1] + dir[0] * w * k];
  return [facade(at(A, 1, right), dir), facade(at(B, -1, left), [-dir[0], -dir[1]]), len];
}

const M = 0.95;
/** The star-shaped window's outline: four sharp points with a lobe between each pair. */
function star(scale, steps) {
  const q = [[1.72, 0], [1.2, 0.27]];
  for (let i = 0; i <= steps; i++) {
    const a = -0.62 + (2.81 * i) / steps;
    q.push([0.67 + 0.46 * Math.cos(a), 0.67 + 0.46 * Math.sin(a)]);
  }
  q.push([0.27, 1.2]);
  const all = [];
  for (let k = 0; k < 4; k++) for (const [x, y] of q) all.push([[x, y], [-y, x], [-x, -y], [y, -x]][k]);
  all.push(all[0]);
  return all.reverse().map(([x, y]) => [M - 0.1 + x * scale, 7.9 + y * scale * 0.95]);
}
/** The dark rose in the star: eight petals round the middle. */
function rose(r, steps) {
  const n = 8 * steps;
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = (-2 * Math.PI * i) / n,
      R = r * (0.7 + 0.3 * Math.abs(Math.cos(4 * a)));
    return [M - 0.1 + R * Math.cos(a), 7.9 + R * Math.sin(a)];
  });
}
function front(out, detail) {
  const F = south(0),
    steps = [1, 3, 6, 12][detail];
  const top = detail > 1 ? [[-0.35, 10.75], [0, 10.98], [0.45, 11.14], [M, 11.2], [1.45, 11.14], [1.9, 10.98], [2.25, 10.75]] : detail ? [[-0.35, 10.75], [M, 11.2], [2.25, 10.75]] : [];
  shaped(out, 'wall', F, [[-2.95, 10.75], ...top, [4.7, 10.75]], -1.2, -1.1, 0, WALL, PALE, 0);
  // The great round arch over the middle and its crown.
  const bow = (a, b) => Array.from({ length: steps * 2 + 1 }, (_, i) => [M + a * Math.cos(Math.PI - (Math.PI * i) / (steps * 2)), 8.1 + b * Math.sin((Math.PI * i) / (steps * 2))]);
  if (detail) {
    band(out, 'trim', F, bow(3.05, 2.72), bow(3.5, 3.12), 0.24, PALE);
    reveal(out, 'trim', F, bow(3.5, 3.12), bow(3.5, 3.12), 0, 0.24, EDGE);
    reveal(out, 'trim', F, bow(3.05, 2.72), bow(3.05, 2.72), 0.24, 0, EDGE);
  }
  for (const [h, y, Y, d] of [[0.95, 11.05, 11.5, 0.26], [0.68, 11.5, 12.15, 0.18], [0.82, 12.15, 12.35, 0.24]]) fbox(out, 'trim', F, M - h, M + h, y, Y, -0.75, d, PALE, { bottom: true });
  shaped(out, 'trim', F, [[M - 0.52, 12.35], [M - 0.45, 12.7], [M - 0.2, 12.98], [M + 0.2, 12.98], [M + 0.45, 12.7], [M + 0.52, 12.35]], 12.3, -0.6, 0.12, PALE, PALE, 0);
  const door = (half, low = 0.02) => arch({ u: M, half, low, spring: 2.85, round: true }, steps);
  pane(out, 'wood', F, door(1.25), 0.05, DOOR);
  if (detail < 1) return;
  const petals = rose(0.92, detail > 1 ? 4 : 2);
  for (let i = 0; i + 1 < petals.length; i++) fan(out, 'glass', [F.P(M - 0.1, 7.9, 0.05), F.P(...petals[i + 1], 0.05), F.P(...petals[i], 0.05)], DARK);
  for (const [a, b] of [[-8, -2.95], [4.7, 7.8]]) course(out, F, a - 0.15, b + 0.15, 7.95, 8.25, 0.18, PALE);
  course(out, F, M - 2.45, M + 2.45, 5.35, 5.62, 0.42, PALE);
  if (detail < 2) return;
  // The portal: a moulded arch between pilasters under an entablature with two little pyramids.
  band(out, 'trim', F, door(1.25), door(1.62), 0.16, PALE);
  reveal(out, 'trim', F, door(1.62), door(1.62), 0, 0.16, PALE);
  reveal(out, 'trim', F, door(1.25), door(1.25), 0.16, 0.05, EDGE);
  for (const s of [-1, 1]) {
    const u = M + s * 1.9;
    rib(out, 'trim', F, u - 0.25, u + 0.25, 0, 4.5, 0, 0.22, PALE);
    course(out, F, u - 0.32, u + 0.32, 4.4, 4.62, 0.32, PALE);
    course(out, F, u - 0.36, u + 0.36, 4.78, 4.95, 0.36, PALE);
    course(out, F, M + s * 1.43 - 0.24, M + s * 1.43 + 0.24, 2.78, 2.96, 0.24, PALE);
    fbox(out, 'trim', F, u - 0.3, u + 0.3, 6.05, 6.35, -0.05, 0.3, PALE);
    const [x, , z] = F.P(u, 0, 0.12);
    spire(out, 'trim', [x, z], 0.36, 4, 6.35, 0.75, PALE, { rotation: Math.PI / 4 });
  }
  rib(out, 'trim', F, M - 2.15, M + 2.15, 4.95, 5.35, 0, 0.24, PALE);
  course(out, F, M - 2.62, M + 2.62, 5.55, 5.7, 0.54, PALE);
  rib(out, 'trim', F, M - 2.15, M + 2.15, 5.7, 6.08, 0, 0.16, WALL);
  // The star window: a deep moulded frame, a sunk field and a dark rose.
  const n = detail === 3 ? 8 : 4;
  band(out, 'trim', F, star(0.86, n), star(1, n), 0.17, PALE);
  reveal(out, 'trim', F, star(1, n), star(1, n), 0, 0.17, PALE);
  reveal(out, 'trim', F, star(0.86, n), star(0.86, n), 0.17, 0.04, EDGE);
  band(out, 'trim', F, petals, rose(1.06, 4), 0.12, PALE);
  reveal(out, 'trim', F, rose(1.06, 4), rose(1.06, 4), 0, 0.12, PALE);
  reveal(out, 'trim', F, petals, petals, 0.12, 0.05, EDGE);
  // Thin strips where the middle meets the towers.
  for (const u of [-2.95, 4.7]) rib(out, 'trim', F, u - 0.1, u + 0.1, 0, 7.95, 0, 0.09, PALE);
  if (detail < 3) return;
  for (const u of [M - 0.62, M + 0.62]) for (const y of [0.35, 1.5]) for (const k of [-0.24, 0.24]) fbox(out, 'wood', F, u + k - 0.17, u + k + 0.17, y, y + 0.9, 0.05, 0.11, WOOD, { bottom: true });
  flat(out, 'wood', F, M - 0.03, M + 0.03, 0.03, 4.05, 0.12, WOOD);
  course(out, F, M - 1.25, M + 1.25, 2.72, 2.86, 0.12, WOOD, 'wood');
}

/** An iron cross with leafy ends. */
function cross(out, [x, z], y, h) {
  abox(out, 'wood', [x - 0.05, y, z - 0.05], [x + 0.05, y + h, z + 0.05], DARK);
  abox(out, 'wood', [x - h * 0.26, y + h * 0.62, z - 0.045], [x + h * 0.26, y + h * 0.62 + 0.1, z + 0.045], DARK);
}
/** The bell stage of a tower: four walls with arched openings, an impost band and a cornice. */
function belfry(out, [x0, z0, x1, z1], y0, y1, holes, detail, thick) {
  if (detail < 1) return abox(out, 'wall', [x0, y0, z0], [x1, y1, z1], WALL);
  const steps = [1, 3, 5, 10][detail];
  const walls = [[south(z1), x0, x1], [north(z0), -x1, -x0], [east(x1), -z1, -z0], [west(x0), z0, z1]];
  walls.forEach(([F, a, b], i) => {
    const m = (a + b) / 2,
      arches = holes[i].map(([u, half, spring]) => ({ u: m + u, half, spring }));
    fbox(out, 'wall', F, a, b, y0, y0 + 1, -thick, 0, WALL);
    arcade(out, 'wall', F, a, b, y0 + 1, y1, arches, 0, thick, steps, WALL, SHADE);
    const B = { P: (u, y, d) => F.P(-u, y, -d) };
    arcade(out, 'wall', B, -b, -a, y0 + 1, y1, arches.map((h) => ({ ...h, u: -h.u })).reverse(), thick, 0.01, steps, SHADE);
    if (detail > 1) for (const h of arches) for (const s of [-1, 1]) course(out, F, h.u + s * h.half - (s > 0 ? 0.02 : 0.34), h.u + s * h.half + (s > 0 ? 0.34 : 0.02), h.spring - 0.12, h.spring + 0.05, 0.1, PALE);
  });
  quad4(out, 'wall', [x0, y0 + 1, z1], [x1, y0 + 1, z1], [x1, y0 + 1, z0], [x0, y0 + 1, z0], SHADE);
  quad4(out, 'wall', [x0, y1 - 0.02, z0], [x1, y1 - 0.02, z0], [x1, y1 - 0.02, z1], [x0, y1 - 0.02, z1], SHADE);
}
function towers(out, detail) {
  const T = [-8, -6.6, -2.95, 0],
    [cx, cz] = [-5.48, -3.3],
    n = [8, 8, 16, 32][detail];
  abox(out, 'wall', [T[0], -1.2, T[1]], [T[2], 8.1, T[3]], WALL, { bottom: false });
  belfry(out, T, 8.1, 12.05, [[[-0.95, 0.5, 10.85], [0.95, 0.5, 10.85]], [[0, 0.7, 10.7]], [[0, 0.9, 10.6]], [[0, 0.9, 10.6]]], detail, 0.75);
  abox(out, 'trim', [T[0] - 0.24, 12.05, T[1] - 0.24], [T[2] + 0.24, 12.35, T[3] + 0.24], PALE);
  if (detail) abox(out, 'trim', [T[0] - 0.12, 7.95, T[1] - 0.05], [T[0] + 0.02, 8.25, T[3] + 0.15], PALE);
  tower(out, 'wall', [cx, cz], 2.15, 8, 12.3, 13.4, LIME, { rotation: Math.PI / 8, top: true });
  lathe(out, 'wall', [cx, cz], [[13.35, 1.9, 1.9], [14.3, 1.84, 1.84], [15.2, 1.62, 1.62], [15.95, 1.14, 1.14], [16.6, 0.6, 0.6]], n, LIME, { capTop: true });
  lathe(out, 'wall', [cx, cz], detail > 1 ? [[16.55, 0.72, 0.72], [16.72, 0.72, 0.72], [16.74, 0.5, 0.5], [17.08, 0.44, 0.44], [17.1, 0.52, 0.52], [17.22, 0.5, 0.5], [17.24, 0.26, 0.26], [17.5, 0.3, 0.3], [17.75, 0.12, 0.12]] : [[16.55, 0.68, 0.68], [17.1, 0.42, 0.42], [17.75, 0.15, 0.15]], Math.max(6, n / 2), LIME, { capTop: true });
  cross(out, [cx, cz], 17.7, 1.35);
  if (detail) {
    for (const x of [T[0] + 0.12, T[2] - 0.12]) for (const z of [T[1] + 0.12, T[3] - 0.12]) {
      abox(out, 'trim', [x - 0.27, 12.3, z - 0.27], [x + 0.27, 12.95, z + 0.27], PALE);
      spire(out, 'trim', [x, z], 0.34, 4, 12.95, 0.85, PALE, { rotation: Math.PI / 4 });
    }
    if (detail > 1) for (let i = 0; i < 8; i++) {
      const a = (Math.PI / 4) * i + Math.PI / 8;
      spire(out, 'trim', [cx + 2 * Math.cos(a), cz + 2 * Math.sin(a)], 0.24, 4, 13.3, 0.95, PALE, { rotation: a });
    }
  }
  const R = [4.7, -2.9, 7.8, 0];
  abox(out, 'wall', [R[0], -1.2, R[1]], [R[2], 8.1, R[3]], WALL, { bottom: false });
  belfry(out, R, 8.1, 12, [[[0, 0.56, 10.75]], [[0, 0.56, 10.75]], [[0, 0.5, 10.75]], [[0, 0.5, 10.75]]], detail, 0.55);
  abox(out, 'trim', [R[0] - 0.16, 12, R[1] - 0.16], [R[2] + 0.16, 12.22, R[3] + 0.16], PALE);
  if (detail) abox(out, 'trim', [R[2] - 0.02, 7.95, R[1]], [R[2] + 0.15, 8.25, R[3] + 0.15], PALE);
  abox(out, 'wall', [5.15, 12.2, -2.45], [7.35, 12.95, -0.42], WALL);
  if (detail > 1) abox(out, 'trim', [5.05, 12.82, -2.55], [7.45, 13, -0.32], PALE);
  tower(out, 'trim', [6.25, -1.4], 0.5, 4, 12.95, 13.15, PALE, { rotation: Math.PI / 4, top: true });
  if (detail) {
    tower(out, 'trim', [6.25, -1.4], 0.36, 4, 13.1, 13.65, PALE, { rotation: Math.PI / 4 });
    spire(out, 'trim', [6.25, -1.4], 0.36, 4, 13.65, 0.42, PALE, { rotation: Math.PI / 4 });
  }
  cross(out, [6.25, -1.4], 13.95, 1);
  if (detail > 1) for (const [x, y, z, r] of [[-6.43, 9.75, -0.55, 0.4], [-4.53, 9.75, -0.55, 0.4], [-7.4, 9.5, -3.3, 0.6], [6.25, 9.75, -0.5, 0.38]]) {
    bell(out, x, y, z, r, detail);
    abox(out, 'wood', [x - (x === -7.4 ? 0.1 : r * 1.5), y + r * 1.45, z - (x === -7.4 ? 1 : 0.1)], [x + (x === -7.4 ? 0.1 : r * 1.5), y + r * 1.45 + 0.18, z + (x === -7.4 ? 1 : 0.1)], WOOD);
  }
}

/** The nave under one long tiled roof, with the lean-to chapels that carry its slopes down. */
function nave(out, detail) {
  house(out, [-6.4, -49.9, 7.8, -0.9], -1.4, 'z', 0.8, [7.7, 10.8, 7.75], detail, { ends: 0.15, over: 0.35 });
  abox(out, 'wall', [7.7, -1.4, -49.3], [15.2, 4.1, -31.2], SHADE, { bottom: false });
  const E = east(7.8),
    W = west(-6.4);
  slope(out, E, 31, 49.6, [7.95, 4.28], [0, 7.85], detail);
  slope(out, W, -22.9, -11.3, [4.75, 5.62], [0, 7.8], detail);
  for (const [u, s] of [[31.2, -1], [49.3, 1]]) {
    const p = [E.P(u, 4, 0), E.P(u, 4, 7.4), E.P(u, 4.3, 7.4), E.P(u, 7.6, 0)];
    fan(out, 'wall', s > 0 ? p : p.reverse(), SHADE);
  }
  abox(out, 'wall', [-10.8, -1.4, -22.7], [-6.3, 5.55, -11.5], WALL, { bottom: false });
  for (const [u, s] of [[-22.7, -1], [-11.5, 1]]) {
    const p = [W.P(u, 5.5, 0), W.P(u, 5.5, 4.4), W.P(u, 5.65, 4.4), W.P(u, 7.6, 0)];
    fan(out, 'wall', s > 0 ? p : p.reverse(), WALL);
  }
  if (detail < 1) return;
  // Broad pilasters on the flank toward the graveyard, their feet spread out, small windows high between them.
  for (let i = 0; i < 7; i++) {
    const u = 4.2 + i * 4.1;
    if (detail === 1) {
      rib(out, 'wall', E, u - 0.6, u + 0.6, -1.2, 7.3, 0, 0.7, WALL);
      continue;
    }
    const pts = [[0, -1.2], [1.25, -1.2], [1.1, 1.6], [0.6, 3.1], [0.6, 7.2], [0, 7.35]];
    for (const s of [-0.55, 0.55]) {
      const p = pts.map(([d, y]) => E.P(u + s, y, d));
      fan(out, 'wall', s < 0 ? p : p.reverse(), WALL);
    }
    for (let k = 1; k + 1 < pts.length; k++) quad4(out, 'wall', E.P(u - 0.55, pts[k][1], pts[k][0]), E.P(u + 0.55, pts[k][1], pts[k][0]), E.P(u + 0.55, pts[k + 1][1], pts[k + 1][0]), E.P(u - 0.55, pts[k + 1][1], pts[k + 1][0]), WALL);
    if (i % 2 === 0 && i < 6) light(out, E, { u: u + 2.05, low: 5.2, half: 0.5, top: 6.9, frame: 0, bars: [1, 2], sill: detail === 3, trim: PALE, bar: WOOD }, detail);
  }
  light(out, east(15.2), { u: 40, low: 0, half: 0.55, top: 2.2, frame: 0, bars: [0, 0], sill: false, glass: DOOR, bar: WOOD, trim: PALE }, detail);
  light(out, south(-31.2), { u: 11, low: 0, half: 0.5, top: 2.1, frame: 0, bars: [0, 0], sill: false, glass: DOOR, bar: WOOD, trim: PALE }, detail);
  for (const z of [-29, -40]) light(out, W, { u: z, low: 4.8, half: 0.5, top: 6.4, frame: 0, bars: [1, 1], sill: detail === 3, trim: PALE, bar: WOOD }, detail);
}

/** The mission's ranges round the court, and the small range on the forecourt's other side. */
function ranges(out, detail) {
  // Beside the forecourt.
  const [E1] = long(out, [-9.3, 57], [-9.3, 0.3], [4.6, 4.5], -1.4, [5.55, 6.9, 5.6], detail);
  const R = east(-4.8);
  abox(out, 'wall', [-4.9, -1.4, 17.6], [-0.6, 4.05, 53], WHITE, { bottom: false });
  slope(out, R, -53.3, -17.3, [4.75, 4.2], [0, 5.62], detail);
  for (const [u, k] of [[-53, -1], [-17.6, 1]]) {
    const p = [R.P(u, 4, 0), R.P(u, 4, 4.2), R.P(u, 4.2, 4.2), R.P(u, 5.4, 0)];
    fan(out, 'wall', k > 0 ? p : p.reverse(), WHITE);
  }
  openings(out, east(-0.6), spread(-52, -19, 9), 0.2, detail);
  openings(out, E1, spread(40, 55, 4), 0.2, detail);
  veranda(out, west(-13.9), 4.4, 43, [3.7, 2.95], 3.75, 0.1, detail, { step: 4 });
  // The far side, the west side and the street side.
  const [S1, S2, s] = long(out, [-17.2, 52.4], [-69, 63.2], [5.7, 5.6], -3.5, [3.7, 5.75, 3.7], detail);
  openings(out, S1, spread(2, s - 2, 12), 0, detail);
  openings(out, S2, spread(2, s - 2, 12), 0, detail);
  long(out, [-43.6, 53], [-45.6, 43.8], [2.1, 2.1], -2.5, [2.5, 3.2, 2.5], detail);
  const [W1, W2, w] = long(out, [-87.4, -31.2], [-72.6, 83.4], [6.5, 6.6], -4.8, [2.35, 3.85, 2.3], detail);
  openings(out, W1, spread(3, w - 3, 24), -1.5, detail);
  openings(out, W2, spread(24, w - 3, 20), -1.4, detail);
  const [N1, N2, n] = long(out, [-5, -43], [-106, -35.9], [6.2, 5.1], -3.2, [2.6, 3.95, 2.7], detail);
  openings(out, N1, spread(3, n - 3, 20), -0.8, detail);
  openings(out, N2, spread(3, n - 16, 18), -0.8, detail);
  house(out, [16.2, 2.4, 26.8, 15], -1.4, 'z', 21, [4.5, 5.95, 4.35], detail);
  openings(out, west(16.2), spread(3, 14, 3), 0.3, detail);
  // The garden wall with its gate between the church and the small range.
  const G = south(-0.8);
  fbox(out, 'wall', G, 7.8, 10.6, -1.2, 2.2, -0.45, 0, WALL);
  fbox(out, 'wall', G, 12.8, 17.6, -1.2, 2.2, -0.45, 0, WALL);
  if (detail) {
    arcade(out, 'wall', G, 10.6, 12.8, 0, 3.1, [{ u: 11.7, half: 0.8, spring: 1.75 }], 0, 0.45, [1, 3, 6, 10][detail], WALL, SHADE);
    const B = { P: (u, y, d) => G.P(-u, y, -d) };
    arcade(out, 'wall', B, -12.8, -10.6, 0, 3.1, [{ u: -11.7, half: 0.8, spring: 1.75 }], 0.45, 0.01, [1, 3, 6, 10][detail], WALL);
    for (const [u, k] of [[10.6, -1], [12.8, 1]]) {
      const p = [G.P(u, 0, 0), G.P(u, 0, -0.45), G.P(u, 3.1, -0.45), G.P(u, 3.1, 0)];
      fan(out, 'wall', k > 0 ? p : p.reverse(), WALL);
    }
    for (const [a, b, y] of [[7.8, 10.6, 2.2], [12.8, 17.6, 2.2], [10.4, 13, 3.1]]) {
      fbox(out, 'tile', G, a, b, y - 0.02, y + 0.16, -0.65, 0.2, TILE, { bottom: true });
    }
  }
}

function build(out, detail) {
  front(out, detail);
  towers(out, detail);
  nave(out, detail);
  ranges(out, detail);
}
const skyline = (out) => build(out, 0);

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

