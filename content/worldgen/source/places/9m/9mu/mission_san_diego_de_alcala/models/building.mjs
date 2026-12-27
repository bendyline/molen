/**
 * Mission San Diego de Alcala, San Diego (founded 1769; the church of 1813 rebuilt in 1931): a plain white
 * adobe church with a scooped gable, the five-bell campanario beside it, and the low tiled ranges and garden
 * of the mission round it.
 *
 * Frame: +Z is where the front looks, to the south-west, and +X runs along the front to the south-east; the
 * origin lies before the church's middle. Y = 0 is the paving at the church door, 33.8 m above sea level; the
 * ground falls 1.7 m along the southern range and rises 3 m behind the church. Plan and heights from USGS lidar
 * (2014) and OpenStreetMap.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.95 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.85 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};
const OVER = ['glass'];

const WALL = rgb('ece9e0'),
  PALE = rgb('f4f1e9'),
  EDGE = rgb('c9c4b8'),
  SHADE = rgb('bdb8ad');
const TILE = rgb('a86c4c'),
  RIDGE = rgb('b97c5a'),
  WOOD = rgb('4b382c'),
  DOOR = rgb('5a3a26'),
  BRICK = rgb('96604c'),
  GLASS = rgb('3a3f42'),
  DARK = rgb('2a2724'),
  BRONZE = rgb('4f5a4c');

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
/** A lean-to roof on a white wall of round arches: the garden's covered walks. */
function cloister(out, F, u0, u1, [d0, y0], y1, floor, detail, n) {
  slope(out, F, u0 - 0.2, u1 + 0.2, [d0, y0], [0, y1], detail);
  const d = d0 - 0.5,
    top = y0 - 0.1,
    step = (u1 - u0) / n;
  if (detail < 1) return fbox(out, 'wall', F, u0, u1, floor - 2, top, d - 0.4, d, WALL);
  fbox(out, 'wall', F, u0, u1, floor - 2, floor, 0, d, BRICK);
  const list = Array.from({ length: n }, (_, i) => ({ u: u0 + step * (i + 0.5), half: step * 0.36, spring: floor + 1.75 - step * 0.05 }));
  arcade(out, 'wall', F, u0, u1, floor, top, list, d, 0.45, [1, 3, 6, 10][detail], WALL, SHADE);
  const B = { P: (u, y, e) => F.P(-u, y, -e) };
  arcade(out, 'wall', B, -u1, -u0, floor, top, list.map((h) => ({ ...h, u: -h.u })).reverse(), -(d - 0.45), 0.01, [1, 3, 6, 10][detail], WALL);
  for (const [u, s] of [[u0, -1], [u1, 1]]) {
    const p = [F.P(u, floor, d), F.P(u, floor, d - 0.45), F.P(u, top, d - 0.45), F.P(u, top, d)];
    fan(out, 'wall', s > 0 ? p : p.reverse(), WALL);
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

/** The church's front: a slab with a scooped gable. */
const GABLE = [[-7.3, 9.35], [-5.9, 9.65], [-4.9, 10.1], [-4.15, 10.85], [-3.7, 10.95], [-3.3, 11.15], [-2.8, 11.75], [-2.1, 12.12], [-1.3, 12.25], [-0.5, 12.12], [0.2, 11.75], [0.7, 11.15], [1.1, 10.95], [1.55, 10.85], [2.3, 10.1], [3.3, 9.65], [4.8, 9.35]];
function church(out, detail) {
  house(out, [-7.1, -46.6, 4.6, -1.2], -1.2, 'z', -1.4, [9.1, 10.95, 9.1], detail, { ends: 0.2 });
  const F = south(-0.5),
    pts = detail > 1 ? GABLE : detail ? GABLE.filter((_, i) => i % 2 === 0) : [GABLE[0], GABLE[3], GABLE[8], GABLE[13], GABLE[16]];
  shaped(out, 'wall', F, pts, -1.2, -1.1, 0, WALL, PALE, Math.min(detail, 1));
  if (detail > 1) for (let i = 0; i + 1 < GABLE.length; i++) {
    const [a, b] = [GABLE[i], GABLE[i + 1]];
    for (const [d0, d1] of [[-1.16, 0.08]]) {
      quad4(out, 'trim', F.P(a[0], a[1] - 0.22, d1), F.P(b[0], b[1] - 0.22, d1), F.P(b[0], b[1] + 0.04, d1), F.P(a[0], a[1] + 0.04, d1), PALE);
      quad4(out, 'trim', F.P(a[0], a[1] + 0.04, d1), F.P(b[0], b[1] + 0.04, d1), F.P(b[0], b[1] + 0.04, d0), F.P(a[0], a[1] + 0.04, d0), PALE);
      quad4(out, 'trim', F.P(b[0], b[1] - 0.22, d1), F.P(a[0], a[1] - 0.22, d1), F.P(a[0], a[1] - 0.22, 0), F.P(b[0], b[1] - 0.22, 0), EDGE);
    }
  }
  const steps = [1, 3, 6, 12][detail],
    u = -1.1;
  const door = (half, low = 0.02) => arch({ u, half, low, spring: 2.2, round: true }, steps);
  pane(out, 'wood', F, door(1.05), 0.06, DOOR);
  if (detail < 1) return;
  pane(out, 'glass', F, [[u - 0.36, 5], [u - 0.36, 7.05], [u, 7.2], [u + 0.36, 7.05], [u + 0.36, 5]], 0.06, DARK);
  if (detail < 2) {
    fbox(out, 'trim', F, u - 2.4, u + 2.4, 4, 4.25, 0, 0.2, PALE, { bottom: true });
    return;
  }
  // The door's deep arch, its flat pilasters and the cornice; ledges round the window.
  band(out, 'trim', F, door(1.05), door(1.27), 0.18, PALE);
  reveal(out, 'trim', F, door(1.27), door(1.27), 0, 0.18, PALE);
  reveal(out, 'trim', F, door(1.05), door(1.05), 0.18, 0.06, EDGE);
  for (const s of [-1, 1]) {
    rib(out, 'trim', F, u + s * 1.78 - 0.22, u + s * 1.78 + 0.22, 0, 3.72, 0, 0.12, PALE);
    course(out, F, u + s * 1.78 - 0.32, u + s * 1.78 + 0.32, 2.05, 2.25, 0.2, PALE);
  }
  course(out, F, u - 2.2, u + 2.2, 3.72, 3.9, 0.14, PALE);
  course(out, F, u - 2.45, u + 2.45, 3.9, 4.14, 0.3, PALE);
  course(out, F, u - 2.3, u + 2.3, 4.14, 4.26, 0.2, PALE);
  rib(out, 'trim', F, u - 0.13, u + 0.13, 3.4, 3.72, 0.1, 0.32, EDGE);
  for (const s of [-1, 1]) for (const q of [0.62, 1.25]) rib(out, 'trim', F, u + s * q - 0.06, u + s * q + 0.06, 4.4, 5.35 + (q > 1 ? 0.45 : 0), 0, 0.08, EDGE);
  course(out, F, u - 0.85, u + 0.85, 7.85, 8.02, 0.16, PALE);
  course(out, F, u - 0.55, u + 0.55, 8.4, 8.55, 0.12, PALE);
  if (detail === 3) {
    for (const x of [-0.18, 0, 0.18]) flat(out, 'wood', F, u + x - 0.03, u + x + 0.03, 5, 7.1, 0.11, WOOD);
    for (const y of [0.55, 1.15, 1.75, 2.35]) for (const x of [-0.75, -0.38, 0.38, 0.75]) fbox(out, 'wood', F, u + x - 0.05, u + x + 0.05, y - 0.05, y + 0.05, 0.05, 0.14, WOOD, { bottom: true });
    flat(out, 'wood', F, u - 0.03, u + 0.03, 0.03, 3.2, 0.11, WOOD);
  }
  // Small windows high in the side walls.
  for (const G of [west(-7.1), east(4.6)]) for (const z of [-9, -20, -31, -41]) light(out, G, { u: G === null ? 0 : z * (G.P(1, 0, 0)[2] > 0 ? 1 : -1), low: 6, half: 0.5, top: 7.5, frame: 0, bars: [2, 0], sill: detail === 3, bar: WOOD, glass: GLASS }, detail);
}

function bell(out, x, y, z, r, detail) {
  const n = [4, 5, 8, 14][detail];
  lathe(out, 'wood', [x, z], [[y, r, r], [y + r * 0.35, r * 0.78, r * 0.78], [y + r * 1.1, r * 0.56, r * 0.56], [y + r * 1.5, r * 0.3, r * 0.3]], n, BRONZE, { capBottom: true });
}
/** The campanario: a wall in three tiers with five bells hung in its openings. */
function campanario(out, detail) {
  const F = south(-0.55),
    t = 1.25,
    steps = [1, 3, 6, 10][detail];
  const tier = (u0, u1, y0, y1, holes) => {
    if (detail < 1) return fbox(out, 'wall', F, u0, u1, y0, y1, -t, 0, WALL);
    const list = holes.map(([u, half, spring]) => ({ u, half, spring }));
    arcade(out, 'wall', F, u0, u1, y0, y1, list, 0, t, steps, WALL, SHADE);
    const B = north(-0.55 - t);
    arcade(out, 'wall', B, -u1, -u0, y0, y1, list.map((h) => ({ ...h, u: -h.u })).reverse(), 0, 0.01, steps, WALL);
    for (const [u, s] of [[u0, -1], [u1, 1]]) {
      const p = [F.P(u, y0, 0), F.P(u, y0, -t), F.P(u, y1, -t), F.P(u, y1, 0)];
      fan(out, 'wall', s > 0 ? p : p.reverse(), WALL);
    }
    quad4(out, 'wall', F.P(u0, y1, 0), F.P(u1, y1, 0), F.P(u1, y1, -t), F.P(u0, y1, -t), PALE);
    // Sills: the openings start on the tier's foot.
    for (const [u, half, spring] of holes) {
      if (detail > 1) {
        band(out, 'trim', F, arch({ u, half, low: y0 + 0.02, spring, round: true }, steps), arch({ u, half: half + 0.14, low: y0 + 0.02, spring, round: true }, steps), 0.07, PALE);
        const [x, , z] = F.P(u, 0, -t / 2);
        abox(out, 'wood', [x - half, spring - 0.02, z - 0.1], [x + half, spring + 0.16, z + 0.1], WOOD);
        bell(out, x, spring - half * 1.62, z, half * 0.68, detail);
      }
    }
  };
  const ledge = (u0, u1, y, h = 0.26, d = 0.14) => detail > 0 && fbox(out, 'trim', F, u0 - d, u1 + d, y - h, y + 0.02, -t - d, d, PALE, { bottom: true });
  fbox(out, 'wall', F, -12.9, -7.1, -1.2, 5.5, -t, 0, WALL);
  ledge(-12.9, -7.1, 5.5, 0.22, 0.1);
  tier(-12.9, -7.1, 5.5, 9.3, [[-11.2, 0.72, 7.45], [-8.75, 0.62, 7.3]]);
  ledge(-12.9, -7.1, 9.3);
  tier(-12.3, -7.5, 9.3, 11.75, [[-11, 0.52, 10.55], [-8.95, 0.52, 10.55]]);
  ledge(-12.3, -7.5, 11.75);
  // The head: concave shoulders that rise to a little moulded gable round the smallest bell.
  const m = -9.95,
    half = 0.5;
  const sideOf = (y) => 0.95 + 1.0 * Math.pow(Math.max(0, (14 - y) / 2.25), 1.6);
  const rows = [11.75, 12.15, 12.55, 13, 13.45, 14].slice(0);
  const spring = 12.95;
  if (detail < 1) fbox(out, 'wall', F, m - 1.4, m + 1.4, 11.75, 14.6, -t, 0, WALL);
  else {
    const list = detail > 1 ? rows : [11.75, 12.95, 14];
    for (const [G, k] of [[F, 1], [north(-0.55 - t), -1]]) {
      const hole = (y) => (y <= spring + 1e-6 ? half : Math.sqrt(Math.max(0, half * half - (y - spring) ** 2)));
      const ys = [...new Set([...list, spring, spring + 0.25, spring + 0.42, spring + half])].sort((a, b) => a - b).filter((y) => y <= 14);
      for (let i = 0; i + 1 < ys.length; i++) {
        const [a, b] = [ys[i], ys[i + 1]];
        for (const s of [-1, 1]) {
          const p = [G.P(k * m + s * hole(a), a, 0), G.P(k * m + s * sideOf(a), a, 0), G.P(k * m + s * sideOf(b), b, 0), G.P(k * m + s * hole(b), b, 0)];
          const clean = p.filter((v, j) => j === 0 || Math.hypot(...v.map((c, q) => c - p[j - 1][q])) > 1e-4);
          fan(out, 'wall', s > 0 ? clean : clean.reverse(), WALL);
        }
        if (k > 0) for (const s of [-1, 1]) {
          const e = [F.P(m + s * sideOf(a), a, 0), F.P(m + s * sideOf(a), a, -t), F.P(m + s * sideOf(b), b, -t), F.P(m + s * sideOf(b), b, 0)];
          fan(out, 'wall', s > 0 ? e : e.reverse(), WALL);
          if (hole(a) > 0.01) {
            const g = [F.P(m + s * hole(a), a, 0), F.P(m + s * hole(a), a, -t), F.P(m + s * hole(b), b, -t), F.P(m + s * hole(b), b, 0)];
            const c = hole(b) > 0.01 ? g : g.slice(0, 3);
            fan(out, 'wall', s > 0 ? c.reverse() : c, SHADE);
          }
        }
      }
    }
    if (detail > 1) {
      const [x, , z] = F.P(m, 0, -t / 2);
      abox(out, 'wood', [x - half, spring - 0.05, z - 0.08], [x + half, spring + 0.1, z + 0.08], WOOD);
      bell(out, x, spring - 0.78, z, 0.32, detail);
    }
    ledge(m - 0.95, m + 0.95, 14.1, 0.2, 0.16);
    shaped(out, 'wall', F, detail > 1 ? [[m - 0.95, 14.12], [m - 0.6, 14.5], [m - 0.25, 14.75], [m + 0.25, 14.75], [m + 0.6, 14.5], [m + 0.95, 14.12]] : [[m - 0.95, 14.12], [m, 14.8], [m + 0.95, 14.12]], 14.05, -t, 0, WALL, PALE, 1);
  }
  const [x, , z] = F.P(m, 0, -t / 2);
  abox(out, 'trim', [x - 0.08, 14.55, z - 0.08], [x + 0.08, 16.15, z + 0.08], PALE);
  abox(out, 'trim', [x - 0.42, 15.48, z - 0.07], [x + 0.42, 15.65, z + 0.07], PALE);
}

/** A thick white wall on a plan, its top falling from yA to yB, with a coping. */
function wing(out, ring, y, detail) {
  const r = outwardRing(ring.map(([x, z]) => [x, z]));
  extrude(out, 'wall', r, -1.4, y, WALL);
  if (detail < 2) return;
  for (let i = 0; i < r.length; i++) {
    const F = wallFace(r[i], r[(i + 1) % r.length]);
    if (F.length > 0.8) fbox(out, 'trim', F, 0, F.length, y - 0.2, y + 0.06, -0.3, 0.1, PALE, { bottom: true });
  }
}

/** The long range along the drive: rooms behind a covered walk. */
function range(out, detail) {
  // The gift shop's block, whose roof runs down over the walk.
  house(out, [8, -9.1, 14.7, 5.9], -2.2, 'x', -1.5, [4, 6.8, 3.75], detail, { over: 0.5 });
  abox(out, 'wall', [14.7, -1.5, -7.4], [24.3, 3.15, 2.6], PALE, { bottom: false });
  house(out, [8, 2.5, 66.8, 5.9], -2.9, 'x', 4.2, [4.15, 4.62, 3.62], detail, { over: 0.35, ends: 0.2 });
  const F = south(5.9),
    floor = -0.85;
  veranda(out, F, 7.7, 67, [3.45, 1.95], 3.55, floor, detail);
  openings(out, F, spread(9, 66, 17), floor, detail, { door: 3 });
}
/** The ranges round the garden behind the campanario. */
function quadrangle(out, detail) {
  house(out, [-34.4, -48.8, -7.2, -37.2], 0.2, 'x', -44, [7.35, 8.35, 7.15], detail);
  const hall = south(-37.2);
  cloister(out, hall, -34.4, -7.3, [3.2, 5.35], 5.95, 1.7, detail, 8);
  openings(out, hall, spread(-34, -8, 8), 1.7, detail);
  cloister(out, north(-48.8), 15.6, 34.4, [7.6, 5.45], 6.1, 2.2, detail, 5);
  house(out, [-15.4, -62.6, -8.4, -48.9], 0.8, 'z', -12, [5.85, 6.75, 5.75], detail);
  house(out, [-8.9, -71.6, 4.4, -63.2], 1, 'x', -67.7, [5.6, 6.7, 5.4], detail);
  abox(out, 'wall', [-7.2, 0.2, -52.6], [4.6, 4.9, -46.7], WALL, { bottom: false });
  slope(out, north(-46.7), -5, 7.4, [6.6, 5.05], [0, 5.85], detail);
  for (const F of [east(4.6)]) fan(out, 'wall', [F.P(46.7, 4.9, 0), F.P(52.6, 4.9, 0), F.P(46.7, 5.65, 0)], WALL);
  // The covered walk on the garden's west side.
  abox(out, 'wall', [-30.9, 0.2, -33.2], [-30.4, 5.9, -8.6], WALL, { bottom: false });
  cloister(out, east(-30.5), 8.6, 33.3, [4.1, 5.4], 6.1, 1.4, detail, 7);
}

function build(out, detail) {
  church(out, detail);
  campanario(out, detail);
  wing(out, [[-12.9, -1], [-5.4, -1], [-5.4, 1.4], [-10.2, 6.4], [-11.3, 5.7], [-12.4, 1]], 4.55, detail);
  wing(out, [[2.9, -0.9], [8.1, -0.9], [8, 6.1], [6.3, 6.1], [2.9, 1.9]], 4.35, detail);
  range(out, detail);
  quadrangle(out, detail);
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

