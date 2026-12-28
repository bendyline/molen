/**
 * The Royal Hawaiian, Waikīkī (Warren & Wetmore, 1927), the "Pink Palace of the Pacific": a Spanish-Moorish hotel of pink
 * stucco. A six-story spine runs from the garden to the beach with a cross block at either end; three-story wings open to
 * the garden on the north, four-story ones to the sea on the south. A bell tower stands over the arched entrance loggia on
 * the east side, a smaller belfry over the north block; curved gables, green awnings, lattice balconies and blue pots with
 * agaves along the parapets. The beachside ballroom and lanais are plain low roofs.
 *
 * Frame (footprint.json): +Z towards the beach (nearly south), +X towards Diamond Head, Y = 0 the garden's ground, x = 0 the
 * spine's axis. Heights and plan follow the open lidar survey. `mass` makes one block with its parapet, `rooms` one wall's
 * windows, awnings and balconies, `crest` a curved gable. Levels: 0 skyline … 3 closeup.
 */
export const surfaces = {
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.9 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.75 },
  deck: { slot: 'roof', graph: 'membrane', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#2e3438', roughness: 0.25 },
};
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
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
const PINK = rgb('ebb7aa'),
  PALE = rgb('efc1b5'),
  DEEP = rgb('d09b8c'),
  TILE = rgb('505c5b'),
  DECK = rgb('c4c7c3'),
  GLASS = rgb('3a4346'),
  SASH = rgb('41605c'),
  SHADE = rgb('2c2b2a'),
  AWNING = rgb('74907f'),
  UNDER = rgb('46564e'),
  POT = rgb('5a7296'),
  LEAF = rgb('6f8a4c'),
  BLUE = rgb('5b70b4'),
  TEAL = rgb('4d7069'),
  CREAM = rgb('ddd3bd'),
  BROWN = rgb('7c6656'),
  STEP = rgb('c9b9a4'),
  GILT = CREAM;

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

/** A flat strip from a to b ([u, y]) on a wall. */
function strip(out, slot, F, a, b, d, width, color) {
  const n = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = (-(b[1] - a[1]) / n) * (width / 2),
    y = ((b[0] - a[0]) / n) * (width / 2);
  quad4(out, slot, F.P(a[0] - u, a[1] - y, d), F.P(b[0] - u, b[1] - y, d), F.P(b[0] + u, b[1] + y, d), F.P(a[0] + u, a[1] + y, d), color);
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

/** A crocket or a finial's bud: a little octahedron. */
function knob(out, [x, y, z], r, color = PALE, slot = 'trim') {
  lathe(out, slot, [x, z], [[y - r, 0, 0], [y, r, r], [y + r * 1.2, 0, 0]], 4, color);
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

/** A flight of steps in front of a wall: from depth d0 (height y1) out to d1 (height y0). */
function flight(out, slot, F, u0, u1, y0, y1, d0, d1, n, color, foot = y0) {
  for (let i = 0; i < n; i++) {
    const y = y1 - ((y1 - y0) * (i + 1)) / (n + 1),
      a = d0 + ((d1 - d0) * i) / n,
      b = d0 + ((d1 - d0) * (i + 1)) / n;
    fbox(out, slot, F, u0, u1, foot, y, a, b, color);
  }
}

const pick = (d, ...values) => values[d];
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

const FLOOR = -1.4;
/** The four walls of a block as frames, each with its length. */
const walls = (x0, x1, z0, z1) => ({
  s: [wallFace([x0, z1], [x1, z1]), x1 - x0],
  n: [wallFace([x1, z0], [x0, z0]), x1 - x0],
  e: [wallFace([x1, z1], [x1, z0]), z1 - z0],
  w: [wallFace([x0, z0], [x0, z1]), z1 - z0],
});
/** A block with a flat roof at `roof` and a parapet up to `top` along the named sides, all of one closed skin. */
function mass(out, [x0, x1, z0, z1], roof, top, sides = 'nesw', { foot = FLOOR, color = PINK } = {}) {
  const W = walls(x0, x1, z0, z1), t = 0.4, has = (k) => (sides.includes(k) ? t : 0);
  const [a, b, c, e] = [x0 + has('w'), x1 - has('e'), z0 + has('n'), z1 - has('s')];
  const corner = { s: [[x0, z1], [x1, z1], [b, e], [a, e]], n: [[x1, z0], [x0, z0], [a, c], [b, c]], e: [[x1, z1], [x1, z0], [b, c], [b, e]], w: [[x0, z0], [x0, z1], [a, e], [a, c]] };
  quad4(out, 'deck', [a, roof, e], [b, roof, e], [b, roof, c], [a, roof, c], DECK);
  if (foot > 0) quad4(out, 'wall', [x0, foot, z0], [x1, foot, z0], [x1, foot, z1], [x0, foot, z1], color);
  for (const k of 'nesw') {
    const [p, q, r, s] = corner[k], at = ([x, z], y) => [x, y, z];
    const h = sides.includes(k) ? top : roof;
    quad4(out, 'wall', at(p, foot), at(q, foot), at(q, h), at(p, h), color);
    if (h === top) {
      quad4(out, 'wall', at(p, top), at(q, top), at(r, top), at(s, top), color);
      quad4(out, 'wall', at(r, roof), at(s, roof), at(s, top), at(r, top), color);
      continue;
    }
    // where the parapet stops short, its two ends
    if (Math.hypot(p[0] - s[0], p[1] - s[1]) > 0.01) quad4(out, 'wall', at(p, roof), at(s, roof), at(s, top), at(p, top), color);
    if (Math.hypot(q[0] - r[0], q[1] - r[1]) > 0.01) quad4(out, 'wall', at(r, roof), at(q, roof), at(q, top), at(r, top), color);
  }
  return W;
}
/** Half of the curved gable's outline: how far in from the shoulder, how far up. */
const CURVE = [[0, 0], [0.09, 0], [0.12, 0.13], [0.19, 0.2], [0.24, 0.42], [0.31, 0.68], [0.4, 0.92], [0.5, 1]];
function crest(out, F, a, b, y, shoulder, top, d, { back = -0.4, front = 0 } = {}) {
  const half = d > 1 ? CURVE : [CURVE[0], CURVE[4], CURVE[7]];
  const line = [...half, ...half.slice(0, -1).reverse().map(([u, v]) => [1 - u, v])].map(([u, v]) => [a + u * (b - a), shoulder + v * (top - shoulder)]);
  for (let i = 0; i + 1 < line.length; i++) {
    const [p, q] = [line[i], line[i + 1]];
    if (q[0] - p[0] > 1e-6) {
      quad4(out, 'wall', F.P(p[0], y, front), F.P(q[0], y, front), F.P(...q, front), F.P(...p, front), PINK);
      quad4(out, 'wall', F.P(q[0], y, back), F.P(p[0], y, back), F.P(...p, back), F.P(...q, back), PINK);
    }
    const e = d > 1 ? 0.07 : 0;
    quad4(out, 'trim', F.P(...p, front + e), F.P(...q, front + e), F.P(...q, back), F.P(...p, back), PALE);
    if (d > 1) quad4(out, 'trim', F.P(p[0], p[1] - 0.2, front + e), F.P(q[0], q[1] - 0.2, front + e), F.P(...q, front + e), F.P(...p, front + e), PALE);
  }
  for (const [u, s] of [[a, -1], [b, 1]]) face(out, 'wall', [F.P(u, y, front), F.P(u, y, back), F.P(u, shoulder, back), F.P(u, shoulder, front)], minus(F.P(s, 0, 0), F.P(0, 0, 0)), PINK);
}
/** An awning over a window: a slanted wedge. */
function awning(out, F, u, w, y, d, reach = 0.85, drop = 0.6) {
  const [a, b] = [u - w, u + w];
  const A = F.P(a, y, 0), B = F.P(b, y, 0), C = F.P(b, y - drop, reach), D = F.P(a, y - drop, reach);
  quad4(out, 'trim', D, C, B, A, AWNING);
  quad4(out, 'trim', F.P(a, y - drop, 0.03), F.P(b, y - drop, 0.03), C, D, UNDER);
  const side = minus(F.P(1, 0, 0), F.P(0, 0, 0));
  face(out, 'trim', [A, D, F.P(a, y - drop, 0.03)], side.map((v) => -v), UNDER);
  face(out, 'trim', [B, C, F.P(b, y - drop, 0.03)], side, UNDER);
}
/** A balcony: a stucco box with a lattice, or an iron one with a rounded belly. */
function balcony(out, F, u, y, d, iron = false, w = 1.05) {
  if (d < 2) return;
  if (iron) {
    fbox(out, 'trim', F, u - w, u + w, y - 0.3, y, -0.05, 0.75, PINK, { bottom: true });
    if (d < 3) return fbox(out, 'trim', F, u - w, u + w, y, y + 0.85, 0.66, 0.72, SHADE);
    for (const v of [y + 0.42, y + 0.85]) fbox(out, 'trim', F, u - w, u + w, v - 0.03, v + 0.03, 0.64, 0.72, SHADE, { bottom: true });
    for (let i = 0; i <= 8; i++) flat(out, 'trim', F, u - w + (i * 2 * w) / 8 - 0.025, u - w + (i * 2 * w) / 8 + 0.025, y, y + 0.85, 0.7, SHADE);
    return;
  }
  fbox(out, 'trim', F, u - w, u + w, y - 0.35, y + 0.75, -0.05, 0.7, PINK, { bottom: true });
  if (d < 3) return;
  flat(out, 'trim', F, u - w + 0.15, u + w - 0.15, y - 0.08, y + 0.56, 0.75, DEEP);
  for (let i = 0; i < 6; i++) for (const k of [0, 1]) strip(out, 'trim', F, [u - w + 0.15 + ((i + k) * (2 * w - 0.3)) / 6, y - 0.08], [u - w + 0.15 + ((i + 1 - k) * (2 * w - 0.3)) / 6, y + 0.56], 0.81, 0.09, PALE);
}
/** One window: dark glass, green sash, and what hangs over and under it. */
function room(out, F, u, y, d, { half = 0.62, h = 1.65, shade = true, stand = 0 } = {}) {
  flat(out, 'glass', F, u - half, u + half, y, y + h, 0.06, GLASS);
  if (d < 2) return;
  if (d > 2) {
    flat(out, 'trim', F, u - 0.04, u + 0.04, y, y + h, 0.11, SASH);
    for (const s of [-1, 1]) flat(out, 'trim', F, u + s * half - 0.05, u + s * half + 0.05, y, y + h, 0.12, SASH);
    if (!stand) fbox(out, 'trim', F, u - half - 0.12, u + half + 0.12, y - 0.14, y, -0.05, 0.16, PALE, { bottom: true });
  }
  if (shade) awning(out, F, u, half + 0.22, y + h + 0.25, d);
  if (stand) balcony(out, F, u, y - 0.05, d, stand > 1);
}
const LEVELS = [1.5, 5.1, 8.7, 12.3, 15.9, 19.5, 23.1]; // sills
/** The rooms along a wall: windows about every four meters, a slit beside every second one. */
function rooms(out, [F, l], floors, d, { from = 0, to = l, seed = 0, pitch = 3.9, slits = true } = {}) {
  if (!d) return;
  const n = Math.max(1, Math.round((to - from) / (d > 1 ? pitch : pitch * 1.4))),
    step = (to - from) / n;
  floors.forEach((k) => {
    for (let i = 0; i < n; i++) {
      const u = from + step * (i + 0.5),
        r = (i * 7 + k * 3 + seed) % 5;
      const stand = r < d - 1 && k > 1 ? (k === floors[floors.length - 1] ? 2 : 1) : 0;
      room(out, F, u - (slits ? step * 0.1 : 0), LEVELS[k], d, { shade: r !== 4 || k > 2, stand });
      if (slits && d > 2 && (i + seed) % 2 === 0) flat(out, 'glass', F, u + step * 0.34 - 0.2, u + step * 0.34 + 0.2, LEVELS[k] + 0.35, LEVELS[k] + 1.5, 0.06, GLASS);
    }
  });
}
/** Blue pots with agaves along a parapet, the stucco scooped under each. */
function pots(out, F, us, y, d) {
  if (d < 2) return;
  for (const u of d > 2 ? us : us.filter((_, i) => i % 2 === 0)) {
    const [x, , z] = F.P(u, 0, -0.2);
    lathe(out, 'trim', [x, z], d > 2 ? [[y - 0.15, 0.26, 0.26], [y + 0.45, 0.44, 0.44], [y + 0.85, 0.36, 0.36]] : [[y - 0.1, 0.3, 0.3], [y + 0.85, 0.42, 0.42]], d > 2 ? 8 : 4, POT);
    if (d < 3) continue;
    for (let i = 0; i < 6; i++) {
      const a = i * 1.0472 + u, r = i % 2 ? 0.62 : 0.4, p = [x + r * Math.cos(a), y + (i % 2 ? 1.25 : 1.55), z + r * Math.sin(a)];
      const [q, s] = [[x + 0.13 * Math.sin(a), y + 0.8, z - 0.13 * Math.cos(a)], [x - 0.13 * Math.sin(a), y + 0.8, z + 0.13 * Math.cos(a)]];
      tri(out, 'trim', q, s, p, LEAF);
      tri(out, 'trim', s, q, p, LEAF);
    }
  }
}
const spread = (l, n, off = 0) => Array.from({ length: n }, (_, i) => off + ((i + 0.5) * l) / n);
/** The coat of arms: a shield on a green wreath under a crown. */
function arms(out, F, u, y, r, d, tint = CREAM) {
  if (d < 1) return;
  const oval = (a, b, n, e) => Array.from({ length: n }, (_, i) => F.P(u + a * Math.cos((i / n) * 6.28318), y + b * Math.sin((i / n) * 6.28318), e));
  fan(out, 'trim', oval(r * 0.95, r * 1.15, pick(d, 0, 6, 10, 16), 0.12), TEAL);
  if (d < 2) return;
  fan(out, 'trim', [[-0.5, 0.65], [-0.5, -0.2], [0, -0.75], [0.5, -0.2], [0.5, 0.65]].map(([a, b]) => F.P(u + a * r, y + b * r, 0.2)), tint);
  strip(out, 'trim', F, [u - r * 0.25, y - r * 0.2], [u + r * 0.25, y + r * 0.35], 0.27, r * 0.28, BLUE);
  fbox(out, 'trim', F, u - r * 0.3, u + r * 0.3, y + r * 1.0, y + r * 1.4, 0, 0.24, DEEP, { bottom: true });
  if (d > 2) for (let i = 0; i < 10; i++) {
    const a = i * 0.62832, p = F.P(u + r * 0.9 * Math.cos(a), y + r * 1.08 * Math.sin(a), 0.16);
    knob(out, p, r * 0.17, i % 2 ? TEAL : SASH);
  }
}
/** Three tall lights side by side under one awning, round-headed ones between little columns. */
function triple(out, F, u, y, d, { half = 0.55, gap = 1.42, h = 2.4, round = false, shade = true } = {}) {
  if (!d) return;
  if (d < 2) return flat(out, 'glass', F, u - gap * 1.3, u + gap * 1.3, y, y + h, 0.06, GLASS);
  for (const s of [-1, 0, 1]) {
    const o = round ? arch({ u: u + s * gap, half, low: y, spring: y + h - half, round: true }, pick(d, 0, 1, 2, 4)) : [[u + s * gap - half, y], [u + s * gap - half, y + h], [u + s * gap + half, y + h], [u + s * gap + half, y]];
    pane(out, 'glass', F, o, 0.06, GLASS);
    if (d > 2) flat(out, 'trim', F, u + s * gap - 0.04, u + s * gap + 0.04, y, y + h - 0.1, 0.11, SASH);
  }
  if (d > 2) for (const s of [-1.5, -0.5, 0.5, 1.5]) rib(out, 'trim', F, u + s * gap - 0.11, u + s * gap + 0.11, y, y + h - (round ? half : 0), 0, 0.2, PALE);
  if (shade && d > 1) awning(out, F, u, gap * 1.5 + 0.35, y + h + 0.45, d, 0.8, 0.5);
}
const tileHip = (out, [x0, x1, z0, z1], y, Y, ridge, d, e = 0.45) => {
  const w = Math.min(x1 - x0, z1 - z0) / 2 + e, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
  const [rx, rz] = ridge ?? [Math.max(0, (x1 - x0) / 2 + e - w), Math.max(0, (z1 - z0) / 2 + e - w)];
  hip(out, 'tile', [x0 - e, z0 - e, x1 + e, z1 + e], y, [mx - rx, mz - rz, mx + rx, mz + rz], Y, TILE);
  if (d > 1) box(out, 'tile', x0 - e, x1 + e, y - 0.22, y, z0 - e, z1 + e, UNDER);
};
/** A square tower on a roof: walls, a row of arched lights on every side, a tiled hip. */
function lookout(out, r, y, eave, Y, d, { n = 3, low = 2.4, half = 0.5, ridge } = {}) {
  const [x0, x1, z0, z1] = r;
  box(out, 'wall', x0, x1, y, eave, z0, z1, PINK, false);
  tileHip(out, r, eave, Y, ridge, d);
  if (!d) return;
  for (const [F, l] of Object.values(walls(...r))) for (let i = 0; i < n; i++) {
    const u = l / 2 + (i - (n - 1) / 2) * (half * 2 + 0.5);
    pane(out, 'glass', F, arch({ u, half, low: eave - low, spring: eave - 0.5 - half, round: true }, pick(d, 0, 1, 2, 4)), 0.06, GLASS);
    if (d > 2) band(out, 'trim', F, arch({ u, half, low: eave - low, spring: eave - 0.5 - half, round: true }, 4), arch({ u, half: half + 0.14, low: eave - low, spring: eave - 0.5 - half, round: true }, 4), 0.13, PALE);
  }
}

/** Wing and bar of one northern side; s = 1 to the east. */
function northWing(out, s, d) {
  const m = (a, b) => (s > 0 ? [a, b] : [-b, -a]);
  const top = 16.2, roof = 14.8, back = s > 0 ? -73.5 : -74, W = mass(out, [...m(29.3, s > 0 ? 45.2 : 44.4), back, -45.9], roof, top, s > 0 ? 'new' : 'new');
  const B = mass(out, [...m(11.2, 43.8), -46, -31.7], roof, top, s > 0 ? 'nse' : 'nsw');
  // the splayed inner corner
  const c = [[29.3, -50], [25.2, -46], [29.3, -46]].map(([x, z]) => [x * s, z]);
  const cut = s > 0 ? wallFace(c[0], c[1]) : wallFace(c[1], c[0]);
  const cl = Math.hypot(4.1, 4);
  flat(out, 'wall', cut, 0, cl, FLOOR, top, 0, PINK);
  fan(out, 'deck', (s > 0 ? [c[0], c[1], c[2]] : [c[0], c[2], c[1]]).map(([x, z]) => [x, top - 0.05, z]), DECK);
  room(out, cut, cl / 2, LEVELS[3], d);
  room(out, cut, cl / 2, LEVELS[2], d);
  // the gable end: arms over three arched lights
  const [F, l] = W.n;
  crest(out, F, 2.6, l - 2.6, top - 0.05, top, top + 2.3, d);
  arms(out, F, l / 2, 15.6, 0.95, d);
  triple(out, F, l / 2, 10.9, d, { round: true, h: 2.6, shade: false, gap: 1.5 });
  if (d) for (const k of [0, 1]) triple(out, F, l / 2, LEVELS[k], d, { h: 2, shade: false });
  if (d) for (const k of [0, 1, 2, 3]) for (const u of [2.2, l - 2.2]) room(out, F, u, LEVELS[k], d);
  const low = [0, 1, 2, 3];
  rooms(out, s > 0 ? W.e : W.w, low, d, { seed: 1 });
  rooms(out, s > 0 ? W.w : W.e, low, d, s > 0 ? { to: 23.4, seed: 2 } : { from: 4.2, seed: 2 });
  const [inner, span] = B.n;
  rooms(out, [inner, span], low, d, s > 0 ? { from: 18.7, to: 32.4, seed: 3 } : { from: 0.2, to: 14, seed: 3 });
  rooms(out, B.s, low, d, s > 0 ? { from: 0.4, to: 25, seed: 4 } : { from: 7.4, to: 32.4, seed: 4 });
  if (d) for (const k of low) { room(out, B.s[0], s > 0 ? 28 : 4.6, LEVELS[k], d, { half: 1.1, shade: false }); }
  rooms(out, s > 0 ? B.e : B.w, low, d, { from: 0.4, to: 14, seed: 5 });
  pots(out, B.s[0], spread(24, 7, s > 0 ? 1 : 7.5), top, d);
  pots(out, (s > 0 ? W.e : W.w)[0], spread(27, 7), top, d);
  pots(out, (s > 0 ? W.w : W.e)[0], spread(22, 6, s > 0 ? 1 : 5), top, d);
  // on the roofs
  lookout(out, [...m(36.7, 43.1), -39.3, -32.8], roof - 0.1, 20.9, 22.4, d, { half: 0.62, low: 2.7 });
  if (d) box(out, 'wall', ...m(34, 39), roof - 0.1, 17, -51, -47, PALE, false);
  const [x0, x1] = m(11.2, 15.3);
  box(out, 'wall', x0, x1, roof - 0.1, 20.6, -42, -35.9, PINK, false);
  hip(out, 'tile', [x0 - 0.4 * (s < 0), -42.4, x1 + 0.4 * (s > 0), -35.5], 20.6, s > 0 ? [11.2, -40, 11.3, -38] : [-11.3, -40, -11.2, -38], 22.3, TILE);
  if (d > 1) box(out, 'tile', x0 - 0.4 * (s < 0), x1 + 0.4 * (s > 0), 20.4, 20.62, -42.4, -35.5, UNDER);
  if (d) {
    const P = walls(x0, x1, -42, -35.9);
    for (const k of ['n', 's', s > 0 ? 'e' : 'w']) room(out, P[k][0], P[k][1] / 2, 17.4, d, { half: 1.15, shade: false });
  }
}

function northBlock(out, d) {
  const top = 26.7, W = mass(out, [-11.3, 11.3, -46.2, -31.7], 25.6, top, 'news');
  const mid = walls(-4.3, 4.3, -47.5, -46.2);
  box(out, 'wall', -4.3, 4.3, FLOOR, top, -47.5, -46.1, PINK, false);
  crest(out, mid.n[0], 0, 8.6, top - 0.05, top, 28.1, d);
  arms(out, mid.n[0], 4.3, 25.6, 1.0, d);
  if (d) for (const k of [1, 2, 3, 4, 5]) triple(out, mid.n[0], 4.3, LEVELS[k], d, { h: 1.9, round: k === 5 });
  if (d) flat(out, 'glass', mid.n[0], 2.6, 6, 0, 3.4, 0.06, SHADE);
  const all = [0, 1, 2, 3, 4, 5, 6];
  if (d) for (const u of [2, 5.2, 17.4, 20.6]) for (const k of all) room(out, W.n[0], u, LEVELS[k], d, { stand: (k + Math.round(u)) % 4 === 0 && k > 1 ? 1 : 0 });
  for (const k of ['e', 'w']) {
    if (d) for (const f of [4, 5, 6]) for (const u of k === 'e' ? [1.8, 12.6] : [1.9, 12.7]) room(out, W[k][0], u, LEVELS[f], d, { stand: f === 5 ? 1 : 0 });
    if (d) room(out, W[k][0], 7.2, LEVELS[6], d);
  }
  pots(out, W.s[0], [1.5, 21], top, d);
  // the small belfry over the north-west corner, a tiled stub over the other
  belfry(out, -9.05, -43.85, 27.9, d);
  box(out, 'wall', 6.6, 11.3, 25.5, 27.9, -46.2, -41.2, PINK, false);
  tileHip(out, [6.6, 11.3, -46.2, -41.2], 27.9, 28.8, undefined, d, 0.3);
}
/** The four walls of an open bell stage, one arch in each, `w` half its width. */
function stage(out, x, z, w, y0, y1, half, spring, d, color = PINK) {
  const deep = w * 0.24;
  for (const [F, l] of Object.values(walls(x - w, x + w, z - w, z + w))) {
    if (d < 2) { flat(out, 'wall', F, 0, l, y0, y1, 0, color); flat(out, 'glass', F, l / 2 - half, l / 2 + half, y0 + 0.3, spring + half * 0.7, 0.08, SHADE); continue; }
    arcade(out, 'wall', F, 0, l, y0, y1, [{ u: l / 2, half, spring }], 0, deep, pick(d, 0, 2, 4, 6), color);
    arcade(out, 'wall', { ...F, P: (u, y, e) => F.P(l - u, y, e) }, deep, l - deep, y0, y1, [{ u: l / 2, half, spring }], -deep, 0.001, pick(d, 0, 2, 4, 6), color);
    if (d > 1) for (const s of [-1, 1]) rib(out, 'trim', F, l / 2 + s * (l / 2 - 0.33) - 0.2, l / 2 + s * (l / 2 - 0.33) + 0.2, y0, y1 - 0.1, 0, 0.14, PALE);
  }
  quad4(out, 'wall', [x - w, y1 - 0.02, z - w], [x + w, y1 - 0.02, z - w], [x + w, y1 - 0.02, z + w], [x - w, y1 - 0.02, z + w], color);
}
const dome = (out, x, z, y, r, h, n, color) => lathe(out, 'trim', [x, z], [[y, r, r], [y + h * 0.45, r * 0.9, r * 0.9], [y + h * 0.8, r * 0.58, r * 0.58], [y + h, 0, 0]], n, color, { capTop: false });
const spike = (out, x, z, y, h, r, color = PALE) => lathe(out, 'trim', [x, z], [[y, r, r], [y + h * 0.3, r * 0.9, r * 0.9], [y + h * 0.45, r * 0.45, r * 0.45], [y + h * 0.62, r * 0.75, r * 0.75], [y + h, 0, 0]], 6, color, { capTop: false });
function belfry(out, x, z, y, d) {
  box(out, 'wall', x - 2.25, x + 2.25, 25.5, y, z - 2.35, z + 2.35, PINK, false);
  if (d) hip(out, 'wall', [x - 2.25, z - 2.35, x + 2.25, z + 2.35], y, [x - 1.6, z - 1.6, x + 1.6, z + 1.6], y + 0.9, PINK);
  stage(out, x, z, 1.6, y + 0.4, 32.3, 0.72, 31, d);
  box(out, 'trim', x - 1.95, x + 1.95, 32.3, 32.75, z - 1.95, z + 1.95, PALE);
  dome(out, x, z, 32.7, 1.4, 1.7, pick(d, 5, 8, 12, 18), DEEP);
  if (d > 1) {
    for (const a of [-1, 1]) for (const b of [-1, 1]) spike(out, x + a * 1.65, z + b * 1.65, 32.7, 1.6, 0.26);
    spike(out, x, z, 34.2, 1.0, 0.2);
  }
}

function spine(out, d) {
  const top = 26.7;
  const S = mass(out, [-7.3, 7.2, -31.8, 21.6], 25.7, top, 'ew');
  const M = mass(out, [-10.2, 9.6, -17.2, 9.4], 25.72, top, 'nesw');
  const all = [0, 1, 2, 3, 4, 5, 6], up = [2, 3, 4, 5, 6];
  // recessed lengths of the spine
  rooms(out, S.w, all, d, { from: 0.4, to: 14.4, seed: 1 });
  rooms(out, S.w, all, d, { from: 41.4, to: 53.2, seed: 2 });
  rooms(out, S.e, up, d, { from: 0.2, to: 12, seed: 2 });
  rooms(out, S.e, up, d, { from: 39, to: 53, seed: 0 });
  // the entrance side and the west side: two gabled flanks and a window column between each and the middle
  for (const [k, floors] of [['e', up], ['w', all]]) {
    const [F, l] = M[k], mid = k === 'e' ? 13.4 : 13.2;
    for (const [a, b] of [[0, 5.2], [l - 5.2, l]]) {
      if (d > 1) crest(out, F, a, b, top - 0.05, top, 28.1, d);
      if (d > 1) for (const u of [a + 0.02, b - 0.02]) rib(out, 'wall', F, u - 0.1, u + 0.1, FLOOR, top, -0.1, 0.1, PINK);
      if (d) for (const f of floors) room(out, F, (a + b) / 2, LEVELS[f], d, { stand: f === 6 ? 2 : f === 4 ? 1 : f === 3 ? 1 : 0 });
    }
    if (d) for (const f of floors) for (const s of [-1, 1]) room(out, F, mid + s * 6.1, LEVELS[f], d);
    pots(out, F, [6.6, l - 6.6], top, d);
  }
  // the raised block across the roof and its western gable with the great shield
  const T = mass(out, [-10.4, 4.4, -8, 0], 30.5, 31.2, 'nsw');
  crest(out, T.w[0], 0, 8, 31.15, 31.2, 33, d);
  if (d) {
    const F = T.w[0];
    for (const f of [0, 1, 2, 3, 4, 5]) for (const u of [2.15, 4, 5.85]) {
      flat(out, 'glass', F, u - 0.5, u + 0.5, LEVELS[f] - 0.1, LEVELS[f] + 2, 0.06, GLASS);
      if (d > 1 && f === 5) rib(out, 'trim', F, u - 0.95, u - 0.75, LEVELS[2], 22.4, 0, 0.18, PALE);
    }
    if (d > 1) {
      rib(out, 'trim', F, 6.6, 6.8, LEVELS[2], 22.4, 0, 0.18, PALE);
      course(out, F, 0.9, 7.1, 22.4, 22.9, 0.5, DEEP);
      for (const s of [-1, 1]) fan(out, 'trim', [[0.2, 22.95], [2.9, 22.95], [2.7, 24.6], [1.9, 25.7], [0.2, 26.4]].map(([a, b]) => F.P(4 + s * a, b, 0.16)).slice()[s > 0 ? 'slice' : 'reverse'](), DEEP);
    }
    arms(out, F, 4, 24.7, 1.35, d);
    for (const [G, l] of [T.n, T.s]) for (const u of [3.4, 7.8, 11.6]) flat(out, 'glass', G, u - 0.45, u + 0.45, 27.9, 29.2, 0.06, GLASS);
  }
  if (d) box(out, 'wall', -9, -4.7, 25.6, 28.5, -13, -7.9, PALE, false);
  bellTower(out, d);
}
/** The bell tower over the entrance. */
function bellTower(out, d) {
  const [x0, x1, z0, z1] = [4.2, 12.4, -8, 0], cx = 8.4, cz = -4;
  box(out, 'wall', x0, x1, FLOOR, 32.3, z0, z1, PINK, false);
  const W = walls(x0, x1, z0, z1), F = W.e[0];
  const ringAt = (y, Y, e, color = PALE) => box(out, 'trim', x0 - e, x1 + e, y, Y, z0 - e, z1 + e, color);
  if (d) ringAt(32.1, 32.45, 0.18);
  if (d > 1) ringAt(31.3, 31.45, 0.1);
  arms(out, F, 4, 28.2, 1.3, d);
  if (d) {
    triple(out, F, 4, 22.9, d, { round: true, h: 2.5, gap: 1.35 });
    triple(out, F, 4, 19.5, d, { h: 2.3, gap: 1.35 });
    triple(out, F, 4, 10.7, d, { round: true, h: 3, gap: 1.35 });
    for (const u of [2.6, 4, 5.4]) flat(out, 'glass', F, u - 0.4, u + 0.4, 16.2, 17.2, 0.06, GLASS);
  }
  if (d > 1) balcony(out, F, 4, 19.35, d, true, 2.5);
  if (d > 1) for (const s of [-1, 1]) { // scrolls against the flanks
    const G = W.e[0], n = pick(d, 0, 0, 8, 14), rim = (e) => Array.from({ length: n + 1 }, (_, i) => G.P(4 + s * 4.75 + 0.72 * Math.cos((i / n) * 6.28318), 27.2 + 0.72 * Math.sin((i / n) * 6.28318), e));
    const [f, b] = [rim(-2.75), rim(-3.2)];
    fan(out, 'trim', f.slice(0, -1), PALE);
    fan(out, 'trim', b.slice(0, -1).reverse(), PALE);
    for (let i = 0; i < n; i++) quad4(out, 'trim', f[i + 1], f[i], b[i], b[i + 1], PALE);
  }
  // open stage with pedimented arches, buttress scrolls, lantern, dome and finial
  stage(out, cx, cz, 2.65, 32.4, 36.7, 0.95, 34.7, d);
  box(out, 'trim', cx - 3, cx + 3, 36.6, 37.1, cz - 3, cz + 3, PALE);
  hip(out, 'trim', [cx - 3, cz - 3, cx + 3, cz + 3], 37.1, [cx - 1.6, cz - 1.6, cx + 1.6, cz + 1.6], 38.2, PALE);
  if (d > 1) {
    for (const [G, l] of Object.values(walls(cx - 2.65, cx + 2.65, cz - 2.65, cz + 2.65))) gable(out, G, l / 2, 1.5, 35.9, 0.7, 0.35, PALE);
    for (const a of [-1, 1]) for (const b of [-1, 1]) {
      spike(out, cx + a * 3.75, cz + b * 3.7, 32.4, 2.3, 0.34);
      for (const [p, q, w] of [[[2.6, 34.6], [3.1, 33.6], 0.5], [[3.0, 33.8], [3.5, 32.7], 0.5]]) rod(out, 'trim', [cx + a * p[0], p[1], cz + b * p[0]], [cx + a * q[0], q[1], cz + b * q[0]], w, PALE, { caps: true });
    }
  }
  stage(out, cx, cz, 1.35, 38, 40.4, 0.5, 39.4, d);
  box(out, 'trim', cx - 1.6, cx + 1.6, 40.4, 40.75, cz - 1.6, cz + 1.6, PALE);
  dome(out, cx, cz, 40.7, 1.2, 1.5, pick(d, 5, 8, 12, 18), DEEP);
  spike(out, cx, cz, 42, 1.4, 0.3);
  if (d > 1) for (const a of [-1, 1]) for (const b of [-1, 1]) spike(out, cx + a * 1.35, cz + b * 1.35, 40.7, 1.1, 0.2);
}

/** An opening's outline with an elliptical head. */
const vault = ({ u, half, low, spring, rise }, n) => [[u - half, low], ...Array.from({ length: n + 1 }, (_, i) => [u - half * Math.cos((i / n) * Math.PI), spring + rise * Math.sin((i / n) * Math.PI)]), [u + half, low]];
/** A wall with vaulted openings: the face and the soffits. */
function vaults(out, F, a, b, y0, y1, list, d, deep, n) {
  let at = a;
  for (const o of list) {
    flat(out, 'wall', F, at, o.u - o.half, y0, y1, d, PINK);
    const p = vault({ ...o, low: y0 }, n);
    for (let i = 0; i + 1 < p.length; i++) if (p[i + 1][0] - p[i][0] > 1e-6) quad4(out, 'wall', F.P(...p[i], d), F.P(...p[i + 1], d), F.P(p[i + 1][0], y1, d), F.P(p[i][0], y1, d), PINK);
    reveal(out, 'wall', F, p, p, d, d - deep, PALE);
    at = o.u + o.half;
  }
  flat(out, 'wall', F, at, b, y0, y1, d, PINK);
}
/** The name in script on the loggia: strokes on a slanted grid. */
const SCRIPT = [
  [[0, 0], [0.5, 2], [1.3, 1.9], [1.3, 1.3], [0.4, 1.05], [1.4, 0]], [[-0.3, 1.5], [0.3, 2.1], [0.9, 2.15]],
  [[2.2, 0.9], [1.8, 0.5], [2.1, 0], [2.6, 0.3], [2.5, 0.8], [2.2, 0.9]],
  [[3, 0.9], [3, 0.2], [3.5, 0.1], [3.7, 0.9], [3.3, -0.8], [2.8, -0.7], [4.2, 0.3]],
  [[4.9, 0.8], [4.4, 0.7], [4.3, 0.1], [4.8, 0.2], [4.9, 0.8], [4.95, 0]],
  [[5.3, 0.1], [5.6, 2], [5.8, 1.9], [5.4, 0.3], [5.7, 0]],
  [[7.4, 0], [7.9, 2]], [[9, 2.1], [8.6, 0]], [[6.9, 0.7], [7.4, 1], [8.9, 1]],
  [[9.8, 0.8], [9.3, 0.7], [9.2, 0.1], [9.7, 0.2], [9.8, 0.8], [9.9, 0]],
  [[10.3, 0.9], [10.5, 0.1], [10.9, 0.7], [11.1, 0.1], [11.5, 0.9]],
  [[12.3, 0.8], [11.8, 0.7], [11.7, 0.1], [12.2, 0.2], [12.3, 0.8], [12.4, 0]],
  [[12.8, 0.8], [12.8, 0]], [[13.3, 0.8], [13.3, 0]],
  [[14.3, 0.8], [13.8, 0.7], [13.7, 0.1], [14.2, 0.2], [14.3, 0.8], [14.4, 0]],
  [[14.8, 0.8], [14.8, 0]], [[14.8, 0.5], [15.3, 0.8], [15.4, 0], [15.8, 0.1]],
];
function loggia(out, d) {
  const [x0, x1, z0, z1] = [9.6, 20.7, -22, 15], F = wallFace([x1, z1], [x1, z0]), l = z1 - z0, mid = z1 + 4, base = 1.2, top = 8.1;
  const list = [{ u: mid - 11.4, half: 2.05 }, { u: mid - 6.1, half: 2.05 }, { u: mid, half: 3.4 }, { u: mid + 6.1, half: 2.05 }, { u: mid + 11.4, half: 2.05 }].map((o) => ({ ...o, spring: 3.9, rise: 2.05 }));
  if (d < 2) {
    box(out, 'wall', 7, x1, FLOOR, 7.5, z0, z1, PINK, false);
    for (const o of list) if (d) pane(out, 'glass', F, vault({ ...o, low: base }, 4), 0.06, SHADE);
  } else {
    box(out, 'trim', x0 - 0.5, x1, FLOOR, base, z0, z1, STEP, false);
    vaults(out, F, 0, l, base, 7.5, list, 0, 0.7, pick(d, 0, 0, 8, 14));
    // inside: the ceiling, the dim back wall with its doors, the ends
    box(out, 'trim', x0 - 0.3, x1 - 0.1, 6.9, 7.45, z0 + 0.1, z1 - 0.1, CREAM);
    const back = wallFace([x1 - 6.8, z1], [x1 - 6.8, z0]);
    flat(out, 'trim', back, 0, l, base, 6.95, 0, CREAM);
    for (const u of [mid - 11.4, mid, mid + 11.4]) flat(out, 'glass', back, u - 1.7, u + 1.7, base, 4.9, 0.06, SHADE);
    for (const z of [z0, z1 - 0.4]) box(out, 'wall', x0, x1 - 0.02, FLOOR, 7.5, z, z + 0.4, PINK, false);
    // the inner face of the arcade
    const I = wallFace([x1 - 0.7, z0], [x1 - 0.7, z1]);
    vaults(out, I, 0.4, l - 0.4, base, 7, list.map((o) => ({ ...o, u: l - o.u })).reverse(), 0, 0.001, pick(d, 0, 0, 8, 14));
  }
  mass(out, [7.1, x1, z0, z1], 7.55, top, 'nes', { foot: 7.4 });
  if (d > 1) {
    course(out, F, 0, l, top - 0.12, top + 0.06, 0.12);
    for (const u of [mid - 14.1, mid - 8.75, mid - 3.75, mid + 3.75, mid + 8.75, mid + 14.1]) fbox(out, 'trim', F, u - 0.52, u + 0.52, 3.62, 3.95, -0.05, 0.14, PALE, { bottom: true });
    for (const s of [-1, 1]) { // the painted panels beside the great arch
      const u = mid + s * 4.35;
      fbox(out, 'trim', F, u - 0.42, u + 0.42, 4.9, top + 0.25, -0.05, 0.42, PALE, { bottom: true });
      flat(out, 'trim', F, u - 0.27, u + 0.27, 5.4, top - 0.2, 0.47, TEAL);
      flat(out, 'trim', F, u - 0.17, u + 0.17, 5.5, 6.3, 0.52, BLUE);
      if (d > 2) for (const y of [6.7, 7.15, 7.6]) knob(out, F.P(u, y, 0.5), 0.15, CREAM);
    }
    const k = 0.42, w = 15.8 * k * 0.9;
    for (const line of SCRIPT) for (let i = 0; i + 1 < line.length; i++) {
      const at = ([a, b]) => [mid - w / 2 + (a + b * 0.3) * k * 0.9, 6.75 + b * k];
      strip(out, 'trim', F, at(line[i]), at(line[i + 1]), 0.16, 0.1, TEAL);
    }
    flight(out, 'trim', F, mid - 3.3, mid + 3.3, 0, base, 0, 2.8, 6, STEP, -0.6);
    for (const s of [-1, 1]) fbox(out, 'trim', F, mid + s * 3.9 - 0.6, mid + s * 3.9 + 0.6, -0.6, base + 0.15, -0.05, 2.4, PINK);
  }
  // lower rooms beside it
  mass(out, [7.1, 15.6, -31.8, -22], 7.2, 7.9, 'ne');
  mass(out, [7.1, 13.6, 15, 21.6], 7.2, 7.9, 'e');
  // the corridor along the south bar to the newer tower next door
  const C = mass(out, [13.5, 59.9, 15, 21.5], 4.6, 5.1, 'new');
  if (d) for (const u of spread(46.4, d > 1 ? 13 : 8)) pane(out, 'glass', C.n[0], arch({ u, half: 1.25, low: 0.3, spring: 2.4, round: true }, pick(d, 0, 1, 3, 5)), 0.06, SHADE);
  const D = mass(out, [50.9, 59.6, 21.4, 36.4], 7.4, 7.9, 'esw');
  if (d) flat(out, 'glass', D.s[0], 1, D.s[1] - 1, 0.4, 3.4, 0.06, GLASS);
}
/** The tiled porch on the west side. */
function porch(out, d) {
  const r = [-23, -12.4, -11.7, 4.7], W = walls(...r);
  box(out, 'wall', -12.5, -10, FLOOR, 6.9, -14, 14, PINK, false);
  if (d < 2) box(out, 'wall', r[0], r[1], FLOOR, 9, r[2], r[3], PINK, false);
  for (const k of ['w', 'n', 's']) {
    const [F, l] = W[k], list = (k === 'w' ? [3.2, 8.2, 13.2] : [5.3]).map((u) => ({ u, half: 1.9, spring: 4, rise: 1.9 }));
    if (d < 2) { if (d) for (const o of list) pane(out, 'glass', F, vault({ ...o, low: 0 }, 4), 0.06, SHADE); continue; }
    vaults(out, F, 0, l, FLOOR, 9, list, 0, 0.7, pick(d, 0, 0, 8, 12));
    vaults(out, { P: (u, y, e) => F.P(l - u, y, e) }, 0.7, l - 0.7, FLOOR, 8.6, list.map((o) => ({ ...o, u: l - o.u })).reverse(), -0.7, 0.001, pick(d, 0, 0, 8, 12));
  }
  if (d > 1) {
    box(out, 'trim', r[0] + 0.6, r[1], 7.8, 8.9, r[2] + 0.6, r[3] - 0.6, CREAM);
    box(out, 'trim', r[0] + 0.7, r[1], FLOOR, 0.12, r[2] + 0.7, r[3] - 0.7, STEP, false);
  }
  tileHip(out, r, 9.05, 11.4, [2.4, 3.2], d, 0.5);
}

function south(out, d) {
  const top = 26.7, all = [0, 1, 2, 3, 4, 5, 6], low = [0, 1, 2, 3, 4], up = [2, 3, 4, 5, 6];
  const W = mass(out, [-14.3, 13.6, 21.5, 35.7], 25.8, top, 'nesw');
  // the great gable to the sea
  const M = mass(out, [-7.5, 6.6, 35.6, 40.9], 25.8, 28.6, 'ew');
  const F = M.s[0], l = M.s[1], mid = l / 2;
  fbox(out, 'wall', F, 0, l, 25.7, 28.6, -0.6, 0, PINK);
  crest(out, F, 0, l, 28.55, 28.6, 31.3, d, { back: -0.6 });
  if (d) {
    for (const f of up) {
      for (const s of [-1, 1]) room(out, F, mid + s * 4.7, LEVELS[f], d, { half: 1.1, shade: false });
      triple(out, F, mid, LEVELS[f] - 0.15, d, { h: 1.95, gap: 1.3, half: 0.58 });
    }
    for (const f of all) for (const u of [2.3, 4.9]) room(out, W.s[0], u, LEVELS[f], d, { stand: u < 3 && f > 1 && f < 5 ? 1 : 0, half: u < 3 ? 0.62 : 0.3, shade: u < 3 });
    for (const f of all) for (const u of [2.3, 4.9]) room(out, W.s[0], 27.9 - u, LEVELS[f], d, { stand: u < 3 && f > 1 && f < 5 ? 1 : 0, half: u < 3 ? 0.62 : 0.3, shade: u < 3 });
  }
  if (d > 1) for (const s of [-1, 1]) rib(out, 'trim', F, mid + s * 2.35 - 0.2, mid + s * 2.35 + 0.2, 10, 25.5, 0, 0.16, PALE);
  arms(out, F, mid, 28.9, 1.05, d);
  if (d) for (const s of [-1, 1]) { // two blue shells over the middle window
    const n = pick(d, 0, 3, 5, 8);
    const at = (i) => F.P(mid + s * (1.05 + 2 * Math.sin((i / n) * 1.5708)), 25.95 + 1.55 * Math.cos((i / n) * 1.5708), 0.2);
    for (let i = 0; i < n; i++) tri(out, 'trim', F.P(mid + s * 1.05, 25.95, 0.2), ...(s > 0 ? [at(i + 1), at(i)] : [at(i), at(i + 1)]), i % 2 ? POT : BLUE);
  }
  for (const k of ['e', 'w']) rooms(out, W[k], [5, 6], d, { from: 0.6, to: 13.6, seed: 2 });
  lookout(out, [-10.1, -3, 21.6, 28.4], 25.7, 31.2, 32.9, d, { half: 0.42 });
  lookout(out, [5.2, 9.2, 21.7, 28], 25.7, 31, 31.9, d, { half: 0.35, n: 2 });
  // the western bar and its end pavilion under a tiled hip
  const B = mass(out, [-39.6, -14.2, 21.7, 35.7], 18.6, 19.9, 'ns');
  rooms(out, B.n, low, d, { seed: 1 });
  rooms(out, B.s, up.slice(0, 3), d, { seed: 3 });
  pots(out, B.s[0], spread(25, 7), 19.9, d);
  pots(out, B.n[0], spread(25, 7), 19.9, d);
  const r = [-49.7, -39.5, 19.8, 37.7], P = walls(...r);
  box(out, 'wall', r[0], r[1], FLOOR, 21.1, r[2], r[3], PINK, false);
  tileHip(out, r, 21.1, 23.7, undefined, d, 0.5);
  for (const k of ['n', 's', 'w']) rooms(out, P[k], low, d, { from: 0.6, to: P[k][1] - 0.6, seed: 2, pitch: 4.4 });
  // the eastern bar and the wing to the beach
  const E = mass(out, [13.5, 47, 21.5, 35.7], 18.6, 19.9, 'nse');
  rooms(out, E.n, [1, 2, 3, 4], d, { from: 8, seed: 0 });
  rooms(out, E.s, up.slice(0, 3), d, { to: 13.4, seed: 1 });
  rooms(out, E.e, [1, 2, 3, 4], d, { seed: 1 });
  const G = mass(out, [31, 47.2, 35.6, 69.5], 18.6, 19.9, 'esw');
  rooms(out, G.e, up.slice(0, 3), d, { from: 1, seed: 1 });
  rooms(out, G.w, up.slice(0, 3), d, { from: 4.8, seed: 2 });
  crest(out, G.s[0], 3, 13.2, 19.85, 19.9, 21.6, d);
  arms(out, G.s[0], 8.1, 19.4, 0.8, d);
  if (d) for (const f of [2, 3, 4]) for (const u of [2.4, 6.3, 9.9, 13.8]) room(out, G.s[0], u, LEVELS[f], d, { stand: f === 4 ? 2 : 0 });
  pots(out, G.w[0], spread(30, 6, 4), 19.9, d);
  pots(out, G.e[0], spread(33, 7), 19.9, d);
  pots(out, E.n[0], spread(24, 6, 8.5), 19.9, d);
  const cut = wallFace([26.6, 35.7], [31, 40.2]);
  flat(out, 'wall', cut, 0, Math.hypot(4.4, 4.5), FLOOR, 19.9, 0, PINK);
  fan(out, 'deck', [[26.6, 35.6], [31, 40.2], [31.1, 35.6]].map(([x, z]) => [x, 19.85, z]), DECK);
  for (const f of [2, 3, 4]) if (d) room(out, cut, 3.1, LEVELS[f], d);
  // the round turret with its cone, a machine room
  lathe(out, 'wall', [43.2, 25.2], [[18.5, 3.7, 3.7], [21.4, 3.7, 3.7]], pick(d, 6, 8, 12, 20), PINK, { capTop: false });
  lathe(out, 'tile', [43.2, 25.2], [[21.4, 4.1, 4.1], [25, 0, 0]], pick(d, 6, 8, 12, 20), TILE, { capTop: false, capBottom: true });
  if (d) box(out, 'wall', 36, 39.4, 18.5, 22, 29, 32.4, PALE, false);
  lanais(out, d);
}
/** A long lounge on a lower wall: a dark band of windows under a shallow roof. */
function gallery(out, [x0, x1, z0, z1], sides, d, { y = 7.3, Y = 9.7, top = 10.3 } = {}) {
  box(out, 'wall', x0, x1, FLOOR, top - 0.35, z0, z1, PINK, false);
  box(out, 'deck', x0 - 0.35, x1 + 0.35, top - 0.35, top, z0 - (sides.includes('n') ? 0.35 : 0), z1 + 0.35, BROWN);
  if (!d) return;
  const W = walls(x0, x1, z0, z1);
  for (const k of sides) {
    flat(out, 'glass', W[k][0], 0.3, W[k][1] - 0.3, y, Y, 0.06, GLASS);
    if (d > 2) for (const u of spread(W[k][1], Math.round(W[k][1] / 2.2))) flat(out, 'trim', W[k][0], u - 0.06, u + 0.06, y, Y, 0.12, BROWN);
    if (d > 1) for (const u of spread(W[k][1], Math.max(1, Math.round(W[k][1] / 6)))) flat(out, 'glass', W[k][0], u - 1.4, u + 1.4, 0.6, 3.6, 0.06, GLASS);
  }
}
/** A flat roof over a polygon with glazed walls. */
function pavilion(out, pts, h, d, { glass = true, wall = PINK, fascia = CREAM } = {}) {
  for (let i = 0; i < pts.length; i++) {
    const [a, b] = [pts[i], pts[(i + 1) % pts.length]], F = wallFace(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    flat(out, 'wall', F, 0, l, FLOOR, h - 0.9, 0, wall);
    fbox(out, 'trim', F, 0, l, h - 0.95, h, -0.3, 0.25, fascia, { bottom: true });
    if (!d || !glass || l < 3) continue;
    flat(out, 'glass', F, 0.4, l - 0.4, 0.3, Math.min(4.2, h - 1.3), 0.06, GLASS);
    if (d > 2) for (const u of spread(l, Math.round(l / 3))) flat(out, 'trim', F, u - 0.07, u + 0.07, 0.3, Math.min(4.2, h - 1.3), 0.12, PALE);
  }
}
const slab = (out, tris, y, color) => tris.forEach((t) => face(out, 'deck', t.map(([x, z]) => [x, y, z]), [0, 1, 0], color));
function lanais(out, d) {
  // the hall with three tall openings to the lawn, a roofed terrace on top of it
  const H = mass(out, [-10.5, 8.6, 35.7, 48.3], 7.4, 8.2, 'esw');
  if (d) for (const u of [4.2, 9.55, 14.9]) {
    flat(out, 'glass', H.s[0], u - 1.8, u + 1.8, 0.2, 6.4, 0.06, GLASS);
    if (d > 1) { flat(out, 'trim', H.s[0], u - 1.8, u + 1.8, 3.7, 4, 0.12, TEAL); fbox(out, 'trim', H.s[0], u - 2, u + 2, 6.4, 6.6, -0.05, 0.14, PALE, { bottom: true }); }
  }
  box(out, 'deck', -7.8, 6.9, 10.1, 10.45, 40.8, 46.6, BROWN);
  for (const x of [-7.4, -2.8, 1.9, 6.5]) if (d) box(out, 'trim', x - 0.16, x + 0.16, 7.3, 10.15, 46, 46.32, CREAM, false);
  gallery(out, [8.6, 30.9, 35.7, 41], 's', d);
  gallery(out, [26, 31, 41, 60.6], 'w', d);
  gallery(out, [47.2, 51, 29, 61], 'e', d);
  const T = mass(out, [25.4, 52.4, 60.6, 75], 6.4, 7, 'nesw');
  if (d) for (const k of ['s', 'e', 'w']) for (const u of spread(T[k][1], Math.round(T[k][1] / 4.5))) flat(out, 'glass', T[k][0], u - 1.7, u + 1.7, 0.6, 4.4, 0.06, GLASS);
  if (d > 1) for (const k of ['s', 'e', 'w']) fbox(out, 'trim', T[k][0], 0, T[k][1], 6.7, 7.2, -0.05, 0.22, AWNING, { bottom: true });
  mass(out, [29, 51.6, 60.5, 72], 7.6, 8, 'nesw', { foot: 6.2 });
  // the ballroom by the beach
  const R = [[-42.5, 74], [-53.5, 74], [-53.5, 59], [-50.5, 57], [-50.5, 45], [-43.5, 37.7], [-10.6, 37.7], [-10.6, 48], [-17, 48], [-17, 62], [-23, 62], [-29, 68], [-29, 74]].reverse();
  pavilion(out, R, 7, d);
  slab(out, [[[-53.5, 59], [-29, 59], [-29, 74], [-53.5, 74]], [[-53.5, 59], [-50.5, 57], [-29, 57], [-29, 59]], [[-50.5, 45], [-29, 45], [-29, 57], [-50.5, 57]], [[-50.5, 45], [-43.5, 37.7], [-29, 37.7], [-29, 45]], [[-29, 37.7], [-17, 37.7], [-17, 62], [-29, 62]], [[-29, 62], [-23, 62], [-29, 68]], [[-17, 37.7], [-10.6, 37.7], [-10.6, 48], [-17, 48]]], 6.9, DECK);
  if (d > 1) for (const [a, b] of [[[-49, 45.5], [-31, 61.5]], [[-49.5, 57], [-38.5, 68]], [[-43.5, 41.5], [-24.5, 59.5]], [[-34, 41], [-24, 51.5]], [[-44, 41], [-34, 41]], [[-49, 46], [-49.5, 57]]]) rod(out, 'deck', [a[0], 7.2, a[1]], [b[0], 7.2, b[1]], 0.9, CREAM, { caps: true });
  // kitchens and shops to the west
  const K = [[-62, 60.5], [-53.4, 60.5], [-50.4, 57], [-50.4, 45], [-44, 38], [-49.8, 36.5], [-57.3, 33.5], [-62, 40]];
  pavilion(out, K, 4.9, d, { glass: false });
  slab(out, [[[-62, 40], [-50.4, 45], [-50.4, 57], [-53.4, 60.5], [-62, 60.5]], [[-57.3, 33.5], [-49.8, 36.5], [-44, 38], [-50.4, 45], [-62, 40]]], 4.8, DECK);
  const Q = [[-64, 13.8], [-71, 23.2], [-57.3, 33.5], [-49.6, 37.4], [-49.6, 23]];
  pavilion(out, Q, 7.4, d, { glass: false });
  slab(out, [[[-64, 13.8], [-71, 23.2], [-57.3, 33.5], [-49.6, 23]], [[-57.3, 33.5], [-49.6, 37.4], [-49.6, 23]]], 7.3, DECK);
}

function build(out, d) {
  northWing(out, 1, d);
  northWing(out, -1, d);
  northBlock(out, d);
  spine(out, d);
  loggia(out, d);
  porch(out, d);
  south(out, d);
  if (d) for (const [x, z, y] of [[-10.6, 34.8, 26.7], [6.4, 36.5, 28.6]]) rod(out, 'trim', [x, 25.7, z], [x, y + 7, z], pick(d, 0, 0.3, 0.2, 0.13), CREAM, { caps: true });
}
/** From far away: the blocks up to their parapets, the hips and the two towers. */
function skyline(out) {
  const block = (x0, x1, z0, z1, y, color = PINK, foot = FLOOR) => box(out, 'wall', x0, x1, foot, y, z0, z1, color, false);
  const low = (x0, x1, z0, z1, y, slot = 'deck') => {
    block(x0, x1, z0, z1, y - 0.05);
    quad4(out, slot, [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], DECK);
  };
  for (const s of [1, -1]) {
    const m = (a, b) => (s > 0 ? [a, b] : [-b, -a]);
    low(...m(29.3, 44.8), -73.7, -45.9, 15.8);
    low(...m(11.2, 43.8), -46, -31.7, 15.8);
    block(...m(36.7, 43.1), -39.3, -32.8, 20.9, PINK, 15);
    tileHip(out, [...m(36.7, 43.1), -39.3, -32.8], 20.9, 22.4, undefined, 0);
    block(...m(11.2, 15.3), -42, -35.9, 21.4, PINK, 15);
  }
  low(-11.3, 11.3, -47, -31.7, 26.4);
  low(-7.3, 7.2, -31.8, 21.6, 26.4);
  low(-10.2, 9.6, -17.2, 9.4, 26.45);
  low(-10.4, 4.4, -8, 0, 31.2);
  block(4.2, 12.4, -8, 0, 32.4);
  hip(out, 'trim', [5.6, -6.8, 11.2, -1.2], 32.4, [6.4, -6, 10.4, -2], 37.4, PINK);
  hip(out, 'trim', [6.9, -5.5, 9.9, -2.5], 37.4, [8.3, -4.1, 8.5, -3.9], 42.6, PINK);
  hip(out, 'trim', [-10.9, -45.7, -7.2, -42], 26.4, [-10.4, -45.2, -7.7, -42.5], 33, PINK);
  hip(out, 'trim', [-10.4, -45.2, -7.7, -42.5], 33, [-9.1, -43.9, -9, -43.8], 34.9, PINK);
  low(-14.3, 13.6, 21.5, 35.7, 26.4);
  block(-7.5, 6.6, 35.6, 40.9, 29.6);
  for (const [r, y, Y] of [[[-10.1, -3, 21.6, 28.4], 31.2, 32.9], [[5.2, 9.2, 21.7, 28], 31, 31.9]]) {
    block(...r, y, PINK, 26);
    tileHip(out, r, y, Y, undefined, 0);
  }
  low(-39.6, -14.2, 21.7, 35.7, 19.6);
  block(-49.7, -39.5, 19.8, 37.7, 21.1);
  tileHip(out, [-49.7, -39.5, 19.8, 37.7], 21.1, 23.7, undefined, 0);
  low(13.5, 47, 21.5, 35.7, 19.6);
  low(31, 47.2, 35.6, 69.5, 19.6);
  low(7.1, 20.7, -31.8, 21.4, 8);
  low(20.6, 59.9, 15, 21.5, 5);
  low(50.9, 59.6, 21.4, 36.4, 7.8);
  block(-23, -12.4, -11.7, 4.7, 9);
  tileHip(out, [-23, -12.4, -11.7, 4.7], 9.05, 11.4, [2.4, 3.2], 0, 0.5);
  low(-10.5, 8.6, 35.7, 48.3, 8.2);
  low(8.6, 31, 35.7, 41, 10.3);
  low(25.4, 52.4, 41, 75, 8);
  low(-53, -29, 38, 74, 6.9);
  low(-29.1, -10.6, 37.7, 60, 6.9);
  low(-62, -49.6, 23, 60, 5.6);
}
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

