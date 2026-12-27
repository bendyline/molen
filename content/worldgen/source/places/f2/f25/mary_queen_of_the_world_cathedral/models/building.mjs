/**
 * Mary, Queen of the World Cathedral, Montreal: the cathedral of 1875-94 that repeats Saint Peter's in Rome at a reduced scale. A front of
 * smooth gray stone with ten great columns, a black pediment and thirteen copper statues on its attic; behind it the plain rough-stone
 * church in the shape of a cross with rounded arms, two small domes, and the great ribbed copper dome over a drum of paired columns.
 *
 * Frame (footprint.json): the origin is the middle of the mapped church, +Z is the front to Boulevard Rene-Levesque (north-west), +X runs
 * along it to the south-west, toward Rue de la Cathedrale. Heights are those of the public lidar survey of 2023 over the sidewalk before
 * the steps, Y = 0; the ground falls 4.7 metres to the back.
 */

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.9 },
  copper: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.2 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.8 },
};
const STONE = rgb('a1937d'),
  PALE = rgb('b2aa9d'),
  FACE = rgb('a7a094'),
  CAST = PALE,
  CORNER = rgb('ab9d86'),
  GOLD = rgb('a08a4c'),
  DRUM = rgb('ab9d87'),
  NICHE = rgb('8f8676'),
  ROOF = rgb('86a97f'),
  DOME = rgb('6fa27f'),
  LANTERN = rgb('6a9f85'),
  STATUE = rgb('6fae98'),
  BLACK = rgb('34382f'),
  BROWN = rgb('4d4f41'),
  STREAK = rgb('5f8f78'),
  FLAT = rgb('84827c'),
  GLASS = rgb('3a444a'),
  SASH = rgb('5b574d'),
  DOOR = rgb('2b2723'),
  PINK = rgb('b9a596'),
  PAVE = rgb('a8a49d'),
  STEEL = rgb('a9b0b3'),
  LAMP = rgb('efeee6');
const OVER = ['glass'];
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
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

/** A cornice in two steps with blocks under it when seen from nearby. */
function cornice(out, F, a, b, y, Y, d, detail, { blocks = 1.1, color = PALE, slot = 'trim', ends = 0 } = {}) {
  const h = Y - y;
  if (detail < 2) return course(out, F, a - ends * d, b + ends * d, y + h * 0.3, Y, d * 0.8, color, slot);
  course(out, F, a - ends * d * 0.45, b + ends * d * 0.45, y, y + h * 0.4, d * 0.45, color, slot);
  course(out, F, a - ends * d, b + ends * d, y + h * 0.62, Y, d, color, slot);
  course(out, F, a - ends * d * 0.3, b + ends * d * 0.3, y + h * 0.38, y + h * 0.64, d * 0.3, color, slot);
  if (detail < 3 || !blocks) return;
  const n = Math.max(1, Math.round((b - a) / blocks));
  for (let i = 0; i < n; i++) {
    const u = a + ((b - a) * (i + 0.5)) / n;
    fbox(out, slot, F, u - blocks * 0.2, u + blocks * 0.2, y + h * 0.4, y + h * 0.63, d * 0.28, d * 0.85, color, { bottom: true });
  }
}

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

/** Rusticated corner stones up one edge of a wall: alternating long and short. */
function quoins(out, F, u, dir, y, Y, detail, { step = 0.62, color = PALE, d = 0.08 } = {}) {
  if (detail < 2) return;
  const n = Math.round((Y - y) / step),
    h = (Y - y) / n;
  for (let i = 0; i < n; i++) {
    const w = i % 2 ? 0.55 : 0.95,
      [a, b] = dir > 0 ? [u, u + w] : [u - w, u];
    if (detail === 3) rib(out, 'trim', F, a, b, y + h * i + 0.04, y + h * (i + 1) - 0.04, 0, d, color);
    else flat(out, 'trim', F, a, b, y + h * i + 0.05, y + h * (i + 1) - 0.05, d, color);
  }
}

/**
 * A wall from u0 to u1 with rows of windows let into it: `us` their middles, `rows` [low, top] from the ground up, each with its own
 * middles and half width when it has them.
 */
function windowed(out, F, u0, u1, y0, y1, us, half, rows, detail, { slot = 'stone', color = STONE, glass = GLASS, bar = SASH, trim = PALE, deep = 0.35, sill = 0.14, bars = [1, 1] } = {}) {
  if (detail < 2) {
    flat(out, slot, F, u0, u1, y0, y1, 0, color);
    for (const [a, b, own = us, w = half] of rows)
      if (!own.length) continue;
      else if (detail || own.length < 3) for (const u of own) flat(out, 'glass', F, u - w, u + w, a, b, detail ? 0.1 : 0.3, glass);
      else flat(out, 'glass', F, own[0] - w, own.at(-1) + w, a + (b - a) * 0.28, b - (b - a) * 0.28, 0.3, glass);
    return;
  }
  let y = y0;
  for (const [a, b, own = us, w = half] of rows) {
    if (!own.length) continue;
    flat(out, slot, F, u0, u1, y, a, 0, color);
    y = b;
    const edges = [u0, ...own.flatMap((u) => [u - w, u + w]), u1];
    for (let i = 0; i < edges.length; i += 2) flat(out, slot, F, edges[i], edges[i + 1], a, b, 0, color);
    for (const u of own) {
      const l = u - w,
        r = u + w;
      flat(out, 'glass', F, l, r, a, b, -deep, glass);
      quad4(out, slot, F.P(l, a, 0), F.P(l, a, -deep), F.P(l, b, -deep), F.P(l, b, 0), color);
      quad4(out, slot, F.P(r, a, -deep), F.P(r, a, 0), F.P(r, b, 0), F.P(r, b, -deep), color);
      quad4(out, slot, F.P(l, a, 0), F.P(r, a, 0), F.P(r, a, -deep), F.P(l, a, -deep), color);
      quad4(out, slot, F.P(l, b, -deep), F.P(r, b, -deep), F.P(r, b, 0), F.P(l, b, 0), color);
      if (detail < 3) continue;
      const [nx, ny] = bars;
      for (let i = 1; i <= nx; i++) flat(out, 'paint', F, l + ((r - l) * i) / (nx + 1) - 0.04, l + ((r - l) * i) / (nx + 1) + 0.04, a, b, -deep + 0.06, bar);
      for (let i = 1; i <= ny; i++) flat(out, 'paint', F, l, r, a + ((b - a) * i) / (ny + 1) - 0.05, a + ((b - a) * i) / (ny + 1) + 0.05, -deep + 0.09, bar);
      if (sill) course(out, F, l - 0.12, r + 0.12, a - 0.2, a, sill, trim);
    }
  }
  flat(out, slot, F, u0, u1, y, y1, 0, color);
}
/** `n` middles spread evenly from a to b. */
const spread = (a, b, n) => Array.from({ length: n }, (_, i) => a + ((b - a) * (i + 0.5)) / n);
/** The four walls of a block [x0, z0, x1, z1], each a facade with u from its left corner, and its width. */
const sides = ([x0, z0, x1, z1]) => ({ s: [facade([x0, z1], [1, 0]), x1 - x0], n: [facade([x1, z0], [-1, 0]), x1 - x0], e: [facade([x1, z1], [0, -1]), z1 - z0], w: [facade([x0, z0], [0, 1]), z1 - z0] });

/** An upright block over an outline of [x, z] points. */
const block = (out, slot, ring, y, Y, color, o = {}) => extrude(out, slot, ring, y, Y, color, o);
/** The corners of a rectangle, from the front left round by the front right. */
const box = (x0, z0, x1, z1) => [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
/** An outline (front left round by front right) moved outward by d. */
function grow(ring, d) {
  const n = ring.length;
  return ring.map((p, i) => {
    const a = ring[(i + n - 1) % n],
      b = ring[(i + 1) % n];
    const e = [p[0] - a[0], p[1] - a[1]],
      f = [b[0] - p[0], b[1] - p[1]];
    const l = Math.hypot(...e),
      m = Math.hypot(...f);
    const u = [-e[1] / l, e[0] / l],
      v = [-f[1] / m, f[0] / m];
    const k = d / (1 + u[0] * v[0] + u[1] * v[1]);
    return [p[0] + (u[0] + v[0]) * k, p[1] + (u[1] + v[1]) * k];
  });
}
/** The walls of an outline as facades with u from the middle, and their half widths. */
const planes = (ring) => ring.map((p, i) => {
  const q = ring[(i + 1) % ring.length],
    l = Math.hypot(q[0] - p[0], q[1] - p[1]);
  return [facade([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], [(q[0] - p[0]) / l, (q[1] - p[1]) / l]), l / 2];
});
/** Mouldings round an outline. */
const belt = (out, ring, y, Y, d, color, slot = 'trim') => block(out, slot, grow(ring, d), y, Y, color, { bottom: true });
/** A run of points on a circle from angle a to b (0 is +X, a quarter turn is +Z). */
const arcOf = ([x, z], r, a, b, n) => Array.from({ length: n + 1 }, (_, i) => [x + r * Math.cos(a + ((b - a) * i) / n), z + r * Math.sin(a + ((b - a) * i) / n)]);

const FLOOR = 2.3,
  // The front: the porch's four columns, the pairs' outer ones, and the plain ends with pilasters.
  Z0 = 56.6,
  Z1 = 57,
  Z2 = 57.6;

/** A framed window with two small columns and its own little entablature, standing on a sill with brackets. */
function aedicule(out, F, u, low, top, half, head, detail, { niche = false, foot = true } = {}) {
  if (niche && detail < 2) return;
  if (niche) pane(out, 'trim', F, arch({ u, half, low, spring: top - half, round: true }, [1, 2, 3, 6][detail]), 0.06, NICHE);
  if (!niche || detail > 1) light(out, F, { u, low, half, top, round: true, frame: 0.2, bars: niche ? [0, 0] : detail > 2 ? [2, 4] : [1, 2], sill: false, glass: niche ? NICHE : GLASS, trim: PALE, d: niche ? 0.03 : 0.05 }, niche ? Math.min(detail, 3) : detail);
  if (niche && detail > 1) pane(out, 'trim', F, arch({ u, half, low, spring: top - half, round: true }, [1, 2, 3, 6][detail]), 0.08, NICHE);
  if (detail < 2) return;
  const w = half + 0.62,
    y = top + 0.32;
  fbox(out, 'trim', F, u - w, u + w, y, y + 0.3, 0, 0.42, PALE, { bottom: true });
  for (const s of [-1, 1]) {
    rib(out, 'trim', F, u + s * (half + 0.42) - 0.13, u + s * (half + 0.42) + 0.13, low, y, 0, 0.3, PALE);
    if (foot && detail > 2) fbox(out, 'trim', F, u + s * (half + 0.42) - 0.14, u + s * (half + 0.42) + 0.14, low - 0.85, low - 0.3, 0, 0.3, PALE, { bottom: true });
  }
  if (foot) fbox(out, 'trim', F, u - w, u + w, low - 0.3, low, 0, 0.45, PALE, { bottom: true });
  if (head === 'pediment') return gable(out, F, u, w + 0.1, y + 0.3, 0.62, 0.45, PALE);
  const n = detail > 2 ? 8 : 4;
  const p = Array.from({ length: n + 1 }, (_, i) => [u - w - 0.1 + (2 * (w + 0.1) * i) / n, y + 0.3 + 0.55 * Math.sin((i / n) * Math.PI)]);
  for (let i = 0; i < n; i++) {
    quad4(out, 'trim', F.P(p[i][0], y + 0.29, 0.42), F.P(p[i + 1][0], y + 0.29, 0.42), F.P(...p[i + 1], 0.42), F.P(...p[i], 0.42), PALE);
    quad4(out, 'trim', F.P(...p[i], 0.42), F.P(...p[i + 1], 0.42), F.P(...p[i + 1], 0), F.P(...p[i], 0), PALE);
  }
}
/** A sunk panel shown by its frame. */
function panel(out, F, u, half, y, Y, detail) {
  if (detail < 2) return;
  if (detail < 3) return flat(out, 'trim', F, u - half, u + half, y, Y, 0.04, PALE);
  for (const [a, b, c, d] of [[u - half, u + half, y, y + 0.13], [u - half, u + half, Y - 0.13, Y], [u - half, u - half + 0.13, y, Y], [u + half - 0.13, u + half, y, Y]]) fbox(out, 'trim', F, a, b, c, d, 0, 0.09, PALE, { bottom: true });
}
/** A flat column with base and leafy capital. */
function pilaster(out, F, u, half, y0, y1, d, detail) {
  const c = 1.75;
  if (detail < 2) return fbox(out, 'trim', F, u - half, u + half, y0, y1, -0.05, d, FACE);
  fbox(out, 'trim', F, u - half - 0.12, u + half + 0.12, y0, y0 + 0.75, 0, d + 0.12, FACE);
  rib(out, 'trim', F, u - half, u + half, y0 + 0.75, y1 - c, 0, d, FACE);
  capital(out, (a, y, e) => F.P(u + a, y, e), half, y1 - c, y1, d, detail);
}
/** The leaves of a flat capital: three steps that widen, with horns at the corners. */
function capital(out, P, half, y, Y, d, detail) {
  const G = { P };
  const h = Y - y;
  fbox(out, 'trim', G, -half, half, y, y + h * 0.34, 0, d + 0.1, PALE, { bottom: true });
  fbox(out, 'trim', G, -half - 0.08, half + 0.08, y + h * 0.34, y + h * 0.68, 0, d + 0.2, PALE, { bottom: true });
  fbox(out, 'trim', G, -half - 0.26, half + 0.26, y + h * 0.86, Y, 0, d + 0.36, PALE, { bottom: true });
  if (detail < 3) return;
  for (const s of [-1, 1]) fbox(out, 'trim', G, s * (half + 0.02) - 0.22, s * (half + 0.02) + 0.22, y + h * 0.58, y + h * 0.86, 0, d + 0.32, PALE, { bottom: true });
  const n = Math.max(2, Math.round(half / 0.32));
  for (let i = 0; i < n; i++) {
    const m = -half + (2 * half * (i + 0.5)) / n;
    fbox(out, 'trim', G, m - 0.11, m + 0.11, y + h * 0.16, y + h * 0.42, d, d + 0.24, PALE, { bottom: true });
  }
}

/** The front: a wide hall of smooth stone with its order of ten round and eight flat columns. */
function front(out, detail) {
  const zb = 47.6;
  const wall = [[-27.3, 49.5], [-27.3, 54.6], [-25.3, Z0], [-14, Z0], [-14, Z1], [-7.6, Z1], [-7.6, Z2], [7.6, Z2], [7.6, Z1], [14, Z1], [14, Z0], [25.3, Z0], [27.3, 54.6], [27.3, 49.5], [25.6, zb], [-25.6, zb]];
  // The entablature steps forward over the columns and the pilasters.
  const out1 = Z1 + 1.35,
    out2 = Z2 + 1.45;
  const steps = detail < 2 ? [[-25.3, Z0 + 0.4], [-14, Z0 + 0.4]] : [[-25.3, Z0 + 0.45], [-23.4, Z0 + 0.45], [-23.4, Z0 + 0.12], [-19.7, Z0 + 0.12], [-19.7, Z0 + 0.6], [-17, Z0 + 0.6], [-17, Z0 + 0.12], [-14, Z0 + 0.12]];
  const left = [[-27.5, 49.5], [-27.5, 54.7], ...steps, [-14, out1], [-7.6, out1], [-7.6, out2]];
  const beam = [...left, ...left.slice().reverse().map(([x, z]) => [-x, z]), [25.6, zb - 0.1], [-25.6, zb - 0.1]];
  const attic = [[-26.8, 49.7], [-26.8, 54.3], [-24.9, 56.1], [-14, 56.1], [-14, 56.5], [14, 56.5], [14, 56.1], [24.9, 56.1], [26.8, 54.3], [26.8, 49.7], [25.3, zb + 0.1], [-25.3, zb + 0.1]];
  if (detail < 1) {
    block(out, 'trim', [[-27.3, zb], [-27.3, 54.6], [-25.3, Z0], [25.3, Z0], [27.3, 54.6], [27.3, zb]], -2, 25.1, FACE, { topSlot: 'paint', topColor: FLAT });
    const F = facade([0, Z0], [1, 0]);
    fbox(out, 'trim', F, -14, 14, 16.6, 18.4, 0, 1.6, FACE, { bottom: true });
    fbox(out, 'trim', F, -28, 28, 18.4, 19.6, -9, 1.7, BLACK, { bottom: true });
    gable(out, F, 0, 8.5, 19.6, 4.5, 2.4, BLACK, 'trim', -1);
    for (const u of [-12.8, -7.4, -2.7, 2.7, 7.4, 12.8]) abox(out, 'trim', [u - 0.8, 1, Z0], [u + 0.8, 16.6, Z0 + 1.4], PALE, { bottom: false, top: false });
    for (const u of [-21.4, -10.4, 0, 10.4, 21.4]) flat(out, 'glass', F, u - 1, u + 1, 2.3, 7.5, 0.3, DOOR);
    return;
  }
  const faces = planes(wall);
  // The walls below, with the doors let into the three middle bays.
  for (const [i, [F, w]] of faces.entries()) {
    if (i === 14) {
      flat(out, 'stone', F, -w, w, 13, 18, 0, STONE);
      continue;
    }
    const doors = { 6: [[-4.55, 0.8, 5, 1], [0, 1.2, 6.8, 0], [4.55, 0.8, 5, 1]], 4: [[0.45, 0.8, 6.8, 0]], 8: [[-0.45, 0.8, 6.8, 0]], 2: [[-1.75, 1.35, 7.9, 1]], 10: [[1.75, 1.35, 7.9, 1]] }[i];
    if (!doors || detail < 2 || w < 2) {
      flat(out, 'trim', F, -w, w, -2, 18.4, 0, FACE);
      continue;
    }
    const m = detail > 2 ? 12 : 6;
    slab(out, 'trim', F, -2, [[-w, 18.4], [w, 18.4]], doors.map(([u, h, t, round]) => (round ? headed(u, h, FLOOR, t, m) : square(u, h, FLOOR, t))), -0.9, 0, { color: FACE, rear: false, ends: false });
    for (const [u, h, t, round] of doors) {
      const tall = h > 1.3,
        leaf = tall ? 5.4 : t - (round ? 0 : 1.6);
      pane(out, 'glass', F, round ? arch({ u, half: h, low: FLOOR, spring: t, round: true }, m / 2) : [[u - h, FLOOR], [u - h, t], [u + h, t], [u + h, FLOOR]], -0.85, tall ? GLASS : DOOR);
      // Studded iron leaves.
      flat(out, 'paint', F, u - h, u + h, FLOOR, leaf, -0.78, DOOR);
      if (detail > 2) for (let k = 0; k < 2; k++) for (let r = 0; r < 5; r++) flat(out, 'paint', F, u - h * 0.9 + k * h * 0.95, u - h * 0.05 + k * h * 0.95, FLOOR + 0.12 + (r * (leaf - FLOOR)) / 5, FLOOR - 0.1 + ((r + 1) * (leaf - FLOOR)) / 5, -0.74, BROWN);
      if (tall) {
        band(out, 'trim', F, arch({ u, half: h, low: t, spring: t + 0.001, round: true }, m / 2), arch({ u, half: h + 0.45, low: t, spring: t + 0.001, round: true }, m / 2), 0.14, PALE);
        flat(out, 'paint', F, u - h, u + h, 7.4, 7.65, -0.7, SASH);
        for (const s of [-1, 1]) {
          fbox(out, 'trim', F, u + s * (h + 0.3) - 0.3, u + s * (h + 0.3) + 0.3, FLOOR, 7.2, 0, 0.2, PALE);
          fbox(out, 'trim', F, u + s * (h + 0.3) - 0.45, u + s * (h + 0.3) + 0.45, 7.2, 7.9, 0, 0.34, PALE, { bottom: true });
        }
      } else if (!round) {
        for (const s of [-1, 1]) column(out, xz(F, u + s * (h + 0.02), -0.12), 0.21, FLOOR, 6.8, detail - 1, { color: PALE });
      } else band(out, 'trim', F, arch({ u, half: h, low: t, spring: t + 0.001, round: true }, m / 2), arch({ u, half: h + 0.25, low: t, spring: t + 0.001, round: true }, m / 2), 0.1, PALE);
    }
  }
  const [A, B0, B1, C0, C1] = [6, 4, 8, 2, 10].map((i) => faces[i][0]);
  if (detail < 2) for (const [F, u, h, t] of [[A, 0, 1.2, 6.8], [A, -4.55, 0.8, 5.8], [A, 4.55, 0.8, 5.8], [B0, 0.45, 0.8, 6.8], [B1, -0.45, 0.8, 6.8], [C0, -1.75, 1.35, 9.2], [C1, 1.75, 1.35, 9.2]]) flat(out, 'glass', F, u - h, u + h, FLOOR, t, 0.12, DOOR);
  // Bays: windows and niches with their little pediments, panels under them, and the string course over the doors.
  aedicule(out, A, 0, 11.4, 14, 0.58, 'curve', detail);
  for (const s of [-1, 1]) {
    const B = s < 0 ? B0 : B1,
      C = s < 0 ? C0 : C1;
    aedicule(out, A, s * 4.55, 11.4, 14, 0.55, 'pediment', detail, { niche: true });
    aedicule(out, B, -s * 0.45, 11.4, 14, 0.58, 'curve', detail);
    aedicule(out, C, -s * 4.3, 11.4, 14, 0.55, 'pediment', detail, { niche: true });
    aedicule(out, C, -s * 4.3, 4.2, 7.1, 0.58, 'curve', detail, { niche: true, foot: false });
    aedicule(out, C, s * 1.75, 11.4, 14, 0.58, 'curve', detail);
    panel(out, A, s * 4.55, 0.85, 8.3, 9.7, detail);
    panel(out, B, -s * 0.45, 1.25, 8.3, 9.7, detail);
    panel(out, C, -s * 4.3, 0.85, 8.3, 9.7, detail);
    if (detail > 1) for (const [F, a, b] of [[B, -s * 0.45 - 1.6, -s * 0.45 + 1.6], [A, s > 0 ? 3.4 : -5.7, s > 0 ? 5.7 : -3.4]]) for (const [y, Y, d] of [[7.05, 7.35, 0.2], [7.6, 7.85, 0.32]]) course(out, F, a, b, y, Y, d, PALE);
  }
  panel(out, A, 0, 1.4, 8.3, 9.7, detail);
  if (detail > 1) for (const [y, Y, d] of [[7.05, 7.35, 0.2], [7.6, 7.85, 0.32]]) course(out, A, -1.8, 1.8, y, Y, d, PALE);
  // The great order.
  for (const s of [-1, 1]) {
    for (const [x, z] of [[2.7, Z2 + 0.7], [6.45, Z2 + 0.7], [8.45, Z1 + 0.62], [12.8, Z1 + 0.62]]) {
      if (detail !== 2) column(out, [s * x, z], 0.74, FLOOR, 16.6, detail, { order: 'corinthian', color: FACE, cap: PALE });
      else {
        lathe(out, 'trim', [s * x, z], [[FLOOR, 0.98, 0.98], [FLOOR + 0.5, 0.98, 0.98], [FLOOR + 0.6, 0.75, 0.75], [14.9, 0.64, 0.64]], 12, FACE, { capTop: false });
        lathe(out, 'trim', [s * x, z], [[14.9, 0.7, 0.7], [16.3, 1.08, 1.08]], 8, PALE);
        abox(out, 'trim', [s * x - 1, 16.3, z - 1], [s * x + 1, 16.6, z + 1], PALE);
      }
      if (detail > 1) rib(out, 'trim', facade([s * x, z < 58 ? Z1 : Z2], [1, 0]), -0.74, 0.74, FLOOR, 16.6, 0, 0.16, FACE);
    }
    const C = s < 0 ? C0 : C1,
      c = 19.65;
    for (const [x, h] of [[18.4, 1.15], [24.2, 0.95]]) pilaster(out, C, s * (x - c), h, FLOOR, 16.6, 0.42, detail);
    // The canted corner and the short side with one bay of the same order.
    const [D] = faces[s < 0 ? 1 : 11],
      [E, ew] = faces[s < 0 ? 0 : 12];
    if (detail > 1) for (const [a, b] of [[3.6, 5.6], [7.8, 9.8], [11.4, 13.4]]) {
      if (detail > 2) aedicule(out, D, 0, a, b, 0.42, 'curve', 2, { niche: true, foot: false });
      else pane(out, 'trim', D, arch({ half: 0.42, low: a, spring: b - 0.42, round: true }, 2), 0.05, NICHE);
    }
    for (const k of [-1, 1]) pilaster(out, E, k * (ew - 0.75), 0.75, FLOOR, 16.6, 0.3, detail);
    flat(out, 'glass', E, -0.75, 0.75, FLOOR, 6.4, 0.05, DOOR);
    if (detail > 1) {
      for (const k of [-1, 1]) rib(out, 'trim', E, k * 0.95 - 0.18, k * 0.95 + 0.18, FLOOR, 6.4, 0, 0.2, PALE);
      course(out, E, -1.25, 1.25, 6.4, 7, 0.35, PALE);
    }
    aedicule(out, E, 0, 11.4, 14, 0.5, 'curve', detail);
  }
  // Entablature, the black cornice, the attic and its green coping.
  if (detail < 2) {
    block(out, 'trim', beam, 16.6, 18.4, FACE, { bottom: true });
    block(out, 'trim', grow(beam, 0.8), 18.4, 19.6, BLACK, { bottom: true });
  } else if (detail < 3) {
    block(out, 'trim', grow(beam, 0.1), 16.6, 17.4, PALE, { bottom: true });
    block(out, 'trim', grow(beam, -0.04), 17.3, 18.5, PALE);
    block(out, 'trim', grow(beam, 0.8), 18.45, 19.35, BLACK, { bottom: true });
    block(out, 'copper', grow(beam, 1), 19.35, 19.62, STREAK, { topSlot: 'copper', topColor: LANTERN });
  } else {
    block(out, 'trim', beam, 16.6, 17.35, PALE, { bottom: true });
    block(out, 'trim', grow(beam, 0.12), 17.2, 17.42, PALE, { bottom: true });
    block(out, 'trim', grow(beam, -0.04), 17.35, 18.5, PALE);
    block(out, 'trim', grow(beam, 0.38), 18.4, 18.8, BLACK, { bottom: true });
    block(out, 'trim', grow(beam, 0.85), 18.8, 19.35, BLACK, { bottom: true });
    block(out, 'copper', grow(beam, 1), 19.35, 19.62, STREAK, { bottom: true, topSlot: 'copper', topColor: LANTERN });
  }
  const P = facade([0, out2], [1, 0]);
  pediment(out, P, 0, 8.6, 19.6, 4.5, { d: -0.15, out: 1, back: -(out2 - 56.4), h: 0.85, color: BLACK, field: FACE }, detail);
  block(out, 'trim', attic, 19, 25.05, FACE, { topSlot: 'paint', topColor: FLAT });
  const T = facade([0, 56.1], [1, 0]),
    S = [0, 2.7, 6.45, 8.45, 12.8, 18.4, 24.2];
  const parts = planes(attic);
  if (detail > 1) {
    if (detail > 2) belt(out, attic, 23.1, 23.35, 0.16, PALE);
    belt(out, attic, 23.35, 23.65, 0.34, PALE);
  }
  block(out, 'copper', grow(attic, 0.3), 24.7, 25.1, LANTERN, { bottom: true, topSlot: 'paint', topColor: FLAT });
  if (detail > 1) for (const s of [-1, 1]) for (const x of S.slice(1)) fbox(out, 'trim', T, s * x - 0.9, s * x + 0.9, 19.6, 24.7, 0, x < 14 ? 0.65 : 0.28, FACE);
  for (const s of [-1, 1]) {
    for (const x of [10.55, 15.6]) light(out, T, { u: s * x, low: 20.5, half: 0.62, top: 22.4, frame: 0.26, bars: [2, 3], d: x < 14 ? 0.45 : 0.05, sill: detail > 2 }, detail);
    light(out, T, { u: s * 21.3, low: 20.4, half: 0.62, top: 22.5, round: detail > 1, frame: 0.26, bars: [2, 3], sill: detail > 2 }, detail);
    const [E, w] = parts[s < 0 ? 0 : 8];
    light(out, E, { u: 0, low: 20.4, half: 0.62, top: 22.5, frame: 0.26, bars: [2, 3], sill: false }, detail);
    if (detail > 1) for (const k of [-1, 1]) fbox(out, 'trim', E, k * (w - 0.6) - 0.5, k * (w - 0.6) + 0.5, 19.6, 24.7, 0, 0.22, FACE);
    if (detail > 2) panel(out, parts[s < 0 ? 1 : 7][0], 0, 0.6, 20.4, 22.7, 3);
  }
  // Thirteen patron saints of the parishes that paid for them.
  for (const [i, x] of S.flatMap((x) => (x ? [-x, x] : [0])).entries()) {
    const at = [x, 55.9];
    if (detail > 1) abox(out, 'trim', [x - 0.75, 24.9, 55], [x + 0.75, 25.6, 56.9], FACE, { bottom: false });
    if (detail < 3) {
      lathe(out, 'copper', at, detail > 1 ? [[25.6, 0.8, 0.65], [28, 0.62, 0.5], [28.5, 0.25, 0.25], [29.3, 0.2, 0.2]] : [[25, 0.75, 0.65], [29.2, 0.35, 0.3]], detail > 1 ? 5 : 4, STATUE);
      continue;
    }
    const pose = [{ rh: [0.1, 0.68, 0.16], lh: [-0.06, 0.62, 0.17] }, { rh: [0.32, 0.86, 0.1], re: [0.24, 0.72, 0.05] }, { lh: [-0.04, 0.66, 0.18], rh: [0.2, 0.5, 0.12] }, { rh: [0.36, 0.7, 0.16], re: [0.25, 0.64, 0.06], lh: [-0.1, 0.6, 0.16] }][i % 4];
    man(out, 'copper', stand(at, 25.6, 3.7, (i % 3) * 14 - 14), pose, STATUE, 3, { robe: 1, coat: 0.16, hat: i % 5 === 3 ? 0.12 : 0 });
    if (i % 4 === 1) limb(out, 'copper', [x - 0.95, 25.6, 56.2], [x - 0.95, 29.6, 56.2], 0.05, 0.05, 4, STATUE);
  }
  if (detail > 2) {
    letters(out, facade([-10.6, out1], [1, 0]), 'BASILIQUE', 17.6, 0.55);
    letters(out, facade([0, out2], [1, 0]), 'MARIE-REINE-DU-MONDE', 17.55, 0.68);
    letters(out, facade([10.6, out1], [1, 0]), 'CATHÉDRALE', 17.6, 0.55);
  }
}
/** The [x, z] of a place on a wall. */
const xz = (F, u, d) => {
  const p = F.P(u, 0, d);
  return [p[0], p[2]];
};
/** A line of capitals made of strips. */
function letters(out, F, text, y, h) {
  const L = { B: [[0, 0, 0, 1], [0, 1, 0.8, 0.9], [0.8, 0.9, 0.1, 0.5], [0.1, 0.5, 0.95, 0.25], [0.95, 0.25, 0, 0]], Q: [[0.3, 0, 0.7, 0], [0.7, 0, 1, 0.5], [1, 0.5, 0.7, 1], [0.7, 1, 0.3, 1], [0.3, 1, 0, 0.5], [0, 0.5, 0.3, 0], [0.6, 0.25, 1, -0.1]], '-': [[0.1, 0.45, 0.9, 0.45]], D: [[0, 0, 0, 1], [0, 1, 0.7, 0.95], [0.7, 0.95, 1, 0.5], [1, 0.5, 0.7, 0.05], [0.7, 0.05, 0, 0]], N: [[0, 0, 0, 1], [0, 1, 1, 0], [1, 0, 1, 1]], H: [[0, 0, 0, 1], [1, 0, 1, 1], [0, 0.5, 1, 0.5]], I: [[0.5, 0, 0.5, 1]], C: [[1, 0.85, 0.3, 1], [0.3, 1, 0, 0.5], [0, 0.5, 0.3, 0], [0.3, 0, 1, 0.15]], T: [[0.5, 0, 0.5, 1], [0, 1, 1, 1]], O: [[0.3, 0, 0.7, 0], [0.7, 0, 1, 0.5], [1, 0.5, 0.7, 1], [0.7, 1, 0.3, 1], [0.3, 1, 0, 0.5], [0, 0.5, 0.3, 0]], R: [[0, 0, 0, 1], [0, 1, 0.9, 0.8], [0.9, 0.8, 0, 0.5], [0.3, 0.5, 1, 0]], A: [[0, 0, 0.5, 1], [0.5, 1, 1, 0], [0.2, 0.35, 0.8, 0.35]], M: [[0, 0, 0.1, 1], [0.1, 1, 0.5, 0.3], [0.5, 0.3, 0.9, 1], [0.9, 1, 1, 0]], E: [[0, 0, 0, 1], [0, 1, 0.9, 1], [0, 0.5, 0.7, 0.5], [0, 0, 0.9, 0]], É: [[0, 0, 0, 1], [0, 1, 0.9, 1], [0, 0.5, 0.7, 0.5], [0, 0, 0.9, 0], [0.3, 1.15, 0.7, 1.35]], L: [[0, 1, 0, 0], [0, 0, 0.9, 0]], S: [[0, 0.1, 0.8, 0.05], [0.8, 0.05, 0.9, 0.4], [0.9, 0.4, 0.1, 0.65], [0.1, 0.65, 0.3, 1], [0.3, 1, 1, 0.9]], U: [[0, 1, 0.1, 0.1], [0.1, 0.1, 0.9, 0.1], [0.9, 0.1, 1, 1]] };
  const wide = { I: 0.2, M: 0.85, '-': 0.35 },
    size = [...text].map((c) => (wide[c] ?? 0.62) * h),
    gap = 0.2 * h,
    all = size.reduce((a, b) => a + b + gap, -gap);
  let u = -all / 2;
  [...text].forEach((c, i) => {
    for (const [a, b, p, q] of L[c] ?? []) strip(out, 'paint', F, [u + a * size[i], y + b * h], [u + p * size[i], y + q * h], 0.05, 0.11, BLACK);
    u += size[i] + gap;
  });
}

/** Small windows with pale surrounds in a rough wall. */
function rough(out, F, u0, u1, y0, y1, us, half, rows, detail) {
  const mid = us.slice().sort((a, b) => a - b);
  windowed(out, F, u0, u1, y0, y1, mid, half, rows, detail, { slot: 'stone', color: STONE, bars: [2, 3], trim: PALE });
  if (detail > 1) for (const [a, b, own = mid, w = half] of rows) for (const u of own) if (detail > 2) band(out, 'trim', F, [[u - w, a], [u - w, b], [u + w, b], [u + w, a]], [[u - w - 0.28, a], [u - w - 0.28, b + 0.35], [u + w + 0.28, b + 0.35], [u + w + 0.28, a]], 0.05, PALE);
}
/** The nave with its aisles and chapels between the front and the small domes. */
function nave(out, detail) {
  const za = 13.8,
    zb = 47.7,
    zc = 31;
  const w = [9.2, 23.4, 28.2];
  for (const s of [-1, 1]) {
    const R = facade([s * w[0], zc], [0, -s]);
    const l = s > 0 ? zc - zb : za - zc,
      r = s > 0 ? zc - za : zb - zc;
    // The upper wall with its windows, and half the roof.
    rough(out, R, l, r, 15, w[1], [-11.8, -4.4, 3, 10.4].map((u) => s * u), 0.8, detail > 1 ? [[19.6, 21.9]] : [], detail);
    if (detail > 1) course(out, R, l, r, w[1] - 0.5, w[1], 0.3);
    quad4(out, 'copper', [s * 9.7, w[1], s > 0 ? zb : za], [s * 9.7, w[1], s > 0 ? za : zb], [0, w[2], s > 0 ? za : zb], [0, w[2], s > 0 ? zb : za], ROOF);
    // The aisle under a lean-to roof.
    const x = 19.3,
      A = facade([s * x, zc], [0, -s]);
    rough(out, A, l, r, -3, 14.8, [-9, -4].map((u) => s * u), 0.6, detail > 0 ? [[4.6, 6.8], [9.6, 11.6]] : [], detail);
    const q = s > 0 ? [zb, za] : [za, zb];
    quad4(out, 'copper', [s * (x + 0.4), 14.7, q[0]], [s * (x + 0.4), 14.7, q[1]], [s * w[0], 17.4, q[1]], [s * w[0], 17.4, q[0]], ROOF);
    if (detail > 1) course(out, A, l, r, 14.3, 14.75, 0.3);
    // Two chapels standing out under roofs of their own: one shallow and gabled, one wide.
    const [z0, z1] = [za, 28.8];
    const C = facade([s * 23.2, (z0 + z1) / 2], [0, -s]);
    rough(out, C, -7.5, 7.5, -3, 13.6, [-4.2, 4.2], 0.6, detail > 0 ? [[4.6, 6.8], [9.6, 11.6]] : [], detail);
    if (detail > 1) course(out, C, -7.5, 7.5, 13.2, 13.65, 0.3);
    flat(out, 'stone', facade([s * 21.2, z1], [1, 0]), -2.05, 2.05, -3, 13.6, 0, STONE);
    hip(out, 'copper', [Math.min(s * 23.6, s * 18), z0, Math.max(s * 23.6, s * 18), z1 + 0.4], 13.6, s > 0 ? [18, z0 + 4, 18.1, z1 - 4] : [-18.1, z0 + 4, -18, z1 - 4], 15.6, ROOF, { sides: 'nesw' });
    if (detail > 0) {
      const G = facade([s * (x + 0.02), 37.6], [0, -s]);
      gable(out, G, 0, 3.4, 14.6, 1.7, 0.45, ROOF, 'copper', -4);
      if (detail > 1) for (const k of [-1, 1]) rib(out, 'stone', G, k * 3 - 0.45, k * 3 + 0.45, -3, 14.4, 0, 0.45, STONE);
      if (detail > 1) flat(out, 'glass', G, -0.9, 0.9, 8.4, 11, 0.06, GLASS);
    }
  }
  // A low lobby on the street side.
  const L = box(-29.5, 32.4, -19.2, 46.2);
  block(out, 'stone', L, -3, 5.4, STONE, { topSlot: 'copper', topColor: ROOF });
  if (detail > 1) {
    const F = facade([-29.5, 39.3], [0, 1]);
    course(out, F, -6.9, 6.9, 5, 5.45, 0.2);
    for (const u of [-4, 0, 4]) light(out, F, { u, low: 1.8, half: 0.6, top: 4, frame: 0.25, bars: [1, 2] }, detail);
  }
}
/** The garage in the bank toward Rue Mansfield, no higher than the lawn behind it. */
function garage(out, detail) {
  block(out, 'stone', box(-39.6, 5.9, -24, 10), -2.5, 1.9, STONE, { topSlot: 'paint', topColor: FLAT });
  if (detail < 1) return;
  const F = facade([-39.6, 7.95], [0, 1]);
  flat(out, 'glass', F, -1.6, 1.6, -0.9, 1.4, 0.05, DOOR);
  if (detail > 1) course(out, F, -2.05, 2.05, 1.6, 1.95, 0.15);
}
/** The arms of the cross with rounded ends, the square blocks in its corners, the apse, and the offices behind. */
function cross(out, detail) {
  const n = [4, 5, 9, 18][detail],
    zt = -9.1,
    eave = 23.5,
    top = 28.1;
  block(out, 'stone', box(-14.5, -22.5, 14.5, 5), 12, 24.4, STONE, { topSlot: 'copper', topColor: ROOF });
  for (const s of [-1, 1]) {
    const c = s * 25.5,
      r = 8.4;
    const ends = s > 0 ? arcOf([c, zt], r, Math.PI / 2, -Math.PI / 2, n) : arcOf([c, zt], r, (3 * Math.PI) / 2, Math.PI / 2, n);
    const line = s > 0 ? [[13, zt + r], ...ends, [13, zt - r]] : [[-13, zt - r], ...ends, [-13, zt + r]];
    arm(out, line, [[s * 13, zt], [c, zt]], eave, top, detail, s > 0 ? 1 : -1);
    if (detail > 0) for (const k of [-1, 0, 1]) {
      const a = (s > 0 ? 0 : Math.PI) + k * 0.95;
      flatLight(out, tangent([c, zt], r * (detail > 2 ? 1 : 0.99), a), [[17.4, 20]], detail);
    }
    // The porch beside the arm, and the corner blocks.
    const D = facade([s * 29.2, 2.4], [0, -s]);
    abox(out, 'stone', [Math.min(s * 25, s * 29.2), -3, -1], [Math.max(s * 25, s * 29.2), 6.6, 5.8], STONE, { bottom: false, top: false });
    gable(out, D, 0, 3.9, 6.6, 2.2, 0.3, ROOF, 'copper', -4.2);
    if (detail > 0) flat(out, 'glass', D, -0.9, 0.9, 0.2, 3.6, 0.06, DOOR);
    if (detail > 1) for (const k of [-1, 1]) rib(out, 'trim', D, k * 1.15 - 0.22, k * 1.15 + 0.22, 0.2, 3.9, 0, 0.2, PALE);
    corner(out, s > 0 ? [9, -33.8, 24, -20.8] : [-24, -33.8, -9, -20.8], detail, [[2.6, 4.8], [9.2, 11.4], [17.6, 20.2]], -4.5, s > 0 ? 'en' : 'wn', '');
    corner(out, s > 0 ? [11, -1, 25.3, 14.2] : [-25.3, -1, -11, 14.2], detail, [[2.6, 4.8], [9.4, 11.6], [17.8, 20.2]], -3, s > 0 ? 'e' : 'w', 's');
  }
  const line = [[9, -21], ...arcOf([0, -36], 8.7, 0, -Math.PI, n), [-9, -21]];
  arm(out, line, [[0, -21], [0, -36]], eave, top, detail, 1);
  if (detail > 0) for (const k of [-1, 0, 1]) flatLight(out, tangent([0, -36], 8.7 * (detail > 2 ? 1 : 0.99), -Math.PI / 2 + k * 0.9), [[17, 20]], detail);
  // Offices and vestries: three storeys toward the yard at the back.
  const B = [-14.3, -59.7, 17.2, -33.5];
  const W = sides(B);
  const us = { n: spread(1, 30.5, 9), e: spread(1, 25, 7), w: spread(1, 25, 7) };
  for (const k of ['n', 'e', 'w']) {
    const [F, w] = W[k];
    rough(out, F, 0, w, -6.5, 9.4, us[k], 0.5, detail < 1 ? [] : k === 'n' ? [[-3, -1.2], [1.4, 3.4], [5.4, 7.4]] : [[1.4, 3.4], [5.4, 7.4]], detail === 2 ? 1 : detail);
    if (detail > 1) course(out, F, -0.3, w + 0.3, 8.9, 9.4, 0.35);
  }
  flat(out, 'stone', W.s[0], 0, W.s[1], 0, 9.4, 0, STONE);
  hip(out, 'copper', [B[0] - 0.4, B[1] - 0.4, B[2] + 0.4, B[3]], 9.4, [-6, -51, 9, -36], 11, ROOF, { sides: 'new' });
}
/** One small framed window on a curved wall. */
function flatLight(out, F, rows, detail) {
  for (const [a, b] of rows) light(out, F, { u: 0, low: a, half: 0.85, top: b, frame: 0.32, bars: [2, 3] }, detail);
}
/** An arm of the church: walls along a line of points from its root round the end and back, under a ridge that ends in half a cone. */
function arm(out, line, [root, tip], eave, top, detail, dir) {
  const pts = dir > 0 ? line : line;
  const over = grow([...pts], 0.45);
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i],
      b = pts[i + 1];
    quad4(out, 'stone', [a[0], -3.5, a[1]], [b[0], -3.5, b[1]], [b[0], eave, b[1]], [a[0], eave, a[1]], STONE);
    const p = i === 0 ? [root, tip] : i === pts.length - 2 ? [tip, root] : null;
    const e = over[i],
      f = over[i + 1];
    if (p) quad4(out, 'copper', [e[0], eave, e[1]], [f[0], eave, f[1]], [p[1][0], top, p[1][1]], [p[0][0], top, p[0][1]], ROOF);
    else tri(out, 'copper', [e[0], eave, e[1]], [f[0], eave, f[1]], [tip[0], top, tip[1]], ROOF);
    if (detail < 2) continue;
    quad4(out, 'trim', [e[0], eave - 0.45, e[1]], [f[0], eave - 0.45, f[1]], [f[0], eave + 0.02, f[1]], [e[0], eave + 0.02, e[1]], PALE);
    quad4(out, 'trim', [a[0], eave - 0.45, a[1]], [b[0], eave - 0.45, b[1]], [f[0], eave - 0.45, f[1]], [e[0], eave - 0.45, e[1]], PALE);
  }
}
/** A square corner block with pale quoins and a low green roof. */
function corner(out, [x0, z0, x1, z1], detail, rows, foot, all, high) {
  const top = 23.7,
    W = sides([x0, z0, x1, z1]);
  for (const [k, [F, w]] of Object.entries(W)) {
    const seen = all.includes(k) ? (detail < 2 ? [rows[2]] : rows) : high.includes(k) ? [rows[2]] : [];
    rough(out, F, 0, w, foot, top, detail > 1 ? [w * 0.3, w * 0.7] : [w / 2], 0.6, detail < 1 ? [] : seen, detail);
    if (detail < 2) continue;
    if (seen.length)
      for (const [u, dir] of [[0, 1], [w, -1]]) {
        if (detail > 2) quoins(out, F, u, dir, foot + 3, top - 1, 2, { step: 0.9, color: CORNER, d: 0.07 });
        else flat(out, 'trim', F, Math.min(u, u + dir * 0.8), Math.max(u, u + dir * 0.8), foot + 3, top - 1, 0.07, CORNER);
      }
    cornice(out, F, 0, w, top - 1, top, 0.55, 2, { ends: 1 });
  }
  const e = detail > 1 ? 0.7 : 0.3,
    k = 4.5;
  hip(out, 'copper', [x0 - e, z0 - e, x1 + e, z1 + e], top, [x0 + k, z0 + k, x1 - k, z1 - k], 25.2, ROOF);
}

/** A ribbed dome from its foot (r, y) up h to a ring of radius `end`. */
const domeLine = (r, y, h, end, m) => {
  const t1 = Math.acos(end / r);
  return Array.from({ length: m + 1 }, (_, i) => {
    // Slightly fuller than a half circle, as the shells are.
    const t = (t1 * i) / m;
    return [y + h * Math.pow(Math.sin(t) / Math.sin(t1), 0.92), r * Math.pow(Math.cos(t), 0.94) * (i === m ? end / (r * Math.pow(Math.cos(t1), 0.94)) : 1)];
  });
};
/** The two small domes in the corners between the nave and the arms. */
function smallDome(out, s, detail) {
  const at = [s * 18, 7.4],
    n = [6, 8, 16, 32][detail];
  if (detail < 1) {
    lathe(out, 'trim', at, [[24, 5.9, 5.9], [32, 5.6, 5.6]], n, DRUM, { capTop: false });
    return lathe(out, 'copper', at, [[32, 5.9, 5.9], [35.8, 4.4, 4.4], [38, 1.6, 1.6], [41, 1.4, 1.4], [45.5, 0, 0]], n, DOME);
  }
  lathe(out, 'trim', at, [[24, 6.3, 6.3], [26.4, 6.3, 6.3], [26.7, 6, 6]], n, DRUM, { capTop: true });
  lathe(out, 'trim', at, [[26.5, 5.4, 5.4], [32, 5.4, 5.4]], n, DRUM);
  lathe(out, 'copper', at, [[31.6, 5.6, 5.6], [31.9, 6.1, 6.1], [32.4, 6.1, 6.1], [32.6, 5.6, 5.6]], n, STREAK, { capBottom: true });
  const line = domeLine(5.5, 32.6, 5.3, 1.6, [2, 3, 5, 9][detail]);
  lathe(out, 'copper', at, line.map(([y, r]) => [y, r, r]), n, DOME);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 2 * Math.PI;
    const F = tangent(at, 5.42, a);
    if (detail > 0) light(out, F, { u: 0, low: 27.5, half: 0.8, top: 30.5, round: detail > 1, frame: 0.25, bars: detail > 2 ? [2, 3] : [1, 1], sill: detail > 2, trim: PALE }, detail);
    if (detail > 1) for (const k of [-1, 1]) {
      const G = tangent(at, 5.36, a + 0.3927 + k * 0.13);
      if (detail < 3) flat(out, 'trim', G, -0.24, 0.24, 26.6, 31.6, 0.2, PALE);
      else rib(out, 'trim', G, -0.24, 0.24, 26.6, 31.6, 0, 0.3, PALE);
      if (detail > 2) fbox(out, 'trim', G, -0.34, 0.34, 31.1, 31.6, 0, 0.4, PALE, { bottom: true });
    }
  }
  if (detail > 2) ribs(out, at, line, 16, 0.1, detail);
  // Its lantern, the ball and the cross.
  const m = [4, 6, 8, 14][detail];
  lathe(out, 'copper', at, [[37.7, 1.9, 1.9], [38.1, 1.9, 1.9]], m, LANTERN);
  if (detail < 2) lathe(out, 'copper', at, [[38, 1.2, 1.2], [40.6, 1.2, 1.2]], m, STREAK);
  else {
    lathe(out, 'copper', at, [[38, 0.75, 0.75], [40.6, 0.75, 0.75]], 8, STREAK);
    for (let i = 0; i < 8; i++) limb(out, 'copper', polar(at, 1.45, i * 0.7854, 38), polar(at, 1.45, i * 0.7854, 40.6), 0.14, 0.12, detail > 2 ? 6 : 3, LANTERN, 0);
  }
  if (detail < 2) return lathe(out, 'copper', at, [[40.5, 1.8, 1.8], [42, 0.9, 0.9], [45.8, 0.1, 0.1]], m, LANTERN);
  lathe(out, 'copper', at, [[40.5, 1.8, 1.8], [40.9, 1.9, 1.9], [41.1, 1.4, 1.4], [42, 0.85, 0.85], [42.1, 1, 1], [42.3, 0.7, 0.7], [44, 0.28, 0.28]], m, LANTERN, { capBottom: true });
  ball(out, 'copper', [at[0], 44.4, at[1]], [0.45, 0.5, 0.45], detail > 2 ? 10 : 5, detail > 2 ? 7 : 4, GOLD);
  crossOf(out, at, 44.8, 46.2, 0.4, 0.09, 'copper', BROWN);
}
const polar = ([x, z], r, a, y) => [x + r * Math.cos(a), y, z + r * Math.sin(a)];
/** Raised seams or ribs up a dome's line. */
function ribs(out, at, line, n, half, detail, turn = 0, lift = 0.09) {
  for (let i = 0; i < n; i++) {
    const a = turn + (i / n) * 2 * Math.PI;
    for (let j = 0; j + 1 < line.length; j++) {
      const [y, r] = line[j],
        [Y, R] = line[j + 1];
      const p = (r, w, y, k) => {
        const q = polar(at, r + k, a, y);
        return [q[0] - w * Math.sin(a), q[1] + k * 0.4, q[2] + w * Math.cos(a)];
      };
      const w0 = half * (0.4 + (0.6 * r) / line[0][1]),
        w1 = half * (0.4 + (0.6 * R) / line[0][1]);
      quad4(out, 'copper', p(r, w0, y, lift), p(r, -w0, y, lift), p(R, -w1, Y, lift), p(R, w1, Y, lift), DOME);
      if (detail < 3) continue;
      quad4(out, 'copper', p(r, w0, y, -0.03), p(r, w0, y, lift), p(R, w1, Y, lift), p(R, w1, Y, -0.03), DOME);
      quad4(out, 'copper', p(r, -w0, y, lift), p(r, -w0, y, -0.03), p(R, -w1, Y, -0.03), p(R, -w1, Y, lift), DOME);
    }
  }
}
/** A metal cross facing the front. */
function crossOf(out, [x, z], y, Y, half, t, slot = 'paint', color = STEEL) {
  abox(out, slot, [x - t, y, z - t], [x + t, Y, z + t], color, { bottom: false });
  const m = y + (Y - y) * 0.66;
  abox(out, slot, [x - half, m - t, z - t], [x + half, m + t, z + t], color);
}
/** The great dome: plain rings of stone, the drum with sixteen windows between paired columns, a dark attic, and the ribbed shell. */
function greatDome(out, detail) {
  const at = [0, -9.3],
    n = [10, 16, 24, 64][detail],
    N = 16,
    far = detail < 1,
    turn = Math.PI / N;
  lathe(out, 'trim', at, [[22, 15.3, 15.3], [29.4, 15.3, 15.3]], n, DRUM, { capTop: false });
  if (detail > 1) lathe(out, 'trim', at, [[29.2, 15.35, 15.35], [29.4, 15.7, 15.7], [29.8, 15.7, 15.7], [29.9, 15.1, 15.1]], n, PALE, { capBottom: true });
  lathe(out, 'trim', at, detail > 1 ? [[29.4, 15, 15], [32.9, 14.6, 14.6], [33, 14.9, 14.9], [33.5, 14.9, 14.9]] : [[29.4, 15, 15], [33.5, 14.8, 14.8]], n, DRUM);
  // The drum's wall and its windows.
  lathe(out, 'trim', at, [[33.4, 12, 12], [41.5, 12, 12]], n, DRUM);
  for (let i = 0; i < N; i++) {
    if (far && i % 2) continue;
    const a = (i / N) * 2 * Math.PI,
      F = tangent(at, 12.02, a);
    if (detail > 0) light(out, F, { u: 0, low: 34.9, half: 0.85, top: 39, frame: 0.28, bars: detail > 2 ? [2, 5] : [1, 2], sill: detail > 2, head: i % 2 ? 'curve' : 'pediment', trim: PALE }, detail);
    // Paired columns on a common foot and their piece of the beam.
    const b = a + turn,
      G = tangent(at, 12, b);
    if (detail < 2) {
      rib(out, 'trim', G, -1.1, 1.1, 33.5, 41.4, 0, 1.6, PALE);
      if (detail) fbox(out, 'copper', G, -1.4, 1.4, 41.4, 43.2, 0, 1.9, BLACK, { bottom: true });
      continue;
    }
    fbox(out, 'trim', G, -1.35, 1.35, 33.5, 34.2, 0, 1.95, DRUM);
    rib(out, 'trim', G, -1.15, 1.15, 34.2, 41.2, 0, 0.6, DRUM);
    for (const k of [-0.75, 0.75]) drumColumn(out, xz(G, k, 1.25), 0.42, 34.2, 41.2, detail);
    fbox(out, 'trim', G, -1.3, 1.3, 41.2, 42.1, 0, 1.75, PALE, { bottom: true });
    if (detail > 2) fbox(out, 'copper', G, -1.55, 1.55, 42.1, 42.6, 0, 2.05, BROWN, { bottom: true });
    fbox(out, 'copper', G, -1.75, 1.75, detail > 2 ? 42.6 : 42.2, 43.2, 0, 2.3, BLACK, { bottom: true });
    // The attic over it: a pier here, and a panel with a garland over the window.
    rib(out, 'copper', G, -0.75, 0.75, 43.2, 45.2, 0, 0.95, BROWN);
    const H = tangent(at, 12.35, a);
    flat(out, 'copper', H, -1.35, 1.35, 43.55, 44.75, 0.1, STREAK);
    if (detail > 2) {
      flat(out, 'copper', H, -1.2, 1.2, 43.68, 44.62, 0.13, BROWN);
      for (let j = 0; j < 4; j++) {
        const f = (t) => [-0.95 + 1.9 * t, 44.4 - 0.42 * Math.sin(Math.PI * t)];
        strip(out, 'copper', H, f(j / 4), f((j + 1) / 4), 0.17, 0.16, LANTERN);
      }
    }
    if (detail > 2) {
      // An iron railing before each window.
      const K = tangent(at, 14.3, a);
      for (const y of [33.6, 34.35]) flat(out, 'paint', K, -1.35, 1.35, y, y + 0.08, 0, BLACK);
      for (let j = 0; j <= 9; j++) flat(out, 'paint', K, -1.35 + j * 0.3 - 0.03, -1.35 + j * 0.3 + 0.03, 33.5, 34.4, 0, BLACK);
    }
  }
  if (detail > 1) lathe(out, 'trim', at, [[41.2, 12.3, 12.3], [42.1, 12.3, 12.3]], n, PALE, { capBottom: true });
  if (far) lathe(out, 'copper', at, [[41.4, 13.4, 13.4], [43.2, 13.4, 13.4], [43.3, 12.4, 12.4], [45.5, 12.4, 12.4]], n, BROWN, { capBottom: true });
  else if (detail < 3) lathe(out, 'copper', at, [[detail > 1 ? 42.1 : 41.4, 13.1, 13.1], [43.2, 13.2, 13.2], [43.25, 12.35, 12.35], [45, 12.35, 12.35], [45.1, 12.9, 12.9], [45.6, 12.1, 12.1]], n, BROWN, { capBottom: true });
  else lathe(out, 'copper', at, [[42.1, 12.6, 12.6], [42.6, 12.6, 12.6], [42.7, 13.2, 13.2], [43.2, 13.2, 13.2], [43.25, 12.35, 12.35], [45, 12.35, 12.35], [45.1, 12.9, 12.9], [45.5, 12.9, 12.9], [45.6, 12.1, 12.1]], n, BROWN, { capBottom: true });
  // The shell with its ribs, and three rows of small openings between them.
  const line = domeLine(12, 45.5, 13, 2.9, [3, 5, 8, 16][detail]);
  lathe(out, 'copper', at, line.map(([y, r]) => [y, r, r]), n, DOME);
  if (detail > 0) ribs(out, at, line, N, detail > 1 ? 0.42 : 0.5, detail, turn, 0.16);
  const rAt = (y) => {
    const j = line.findIndex((p, i) => i + 1 < line.length && line[i + 1][0] >= y);
    const [p, q] = [line[j], line[j + 1]];
    return p[1] + ((q[1] - p[1]) * (y - p[0])) / (q[0] - p[0]);
  };
  if (detail > 0)
    for (let i = 0; i < N; i++) {
      const a = (i / N) * 2 * Math.PI;
      const F = tangent(at, rAt(48.6), a);
      if (detail < 2) flat(out, 'glass', F, -0.5, 0.5, 48.6, 49.8, 0.35, GLASS);
      else {
        fbox(out, 'copper', F, -0.6, 0.6, 48.4, 49.6, -0.9, 0.3, STREAK, { bottom: true });
        gable(out, F, 0, 0.85, 49.6, 0.42, 0.42, STREAK, 'copper', -1.2);
        flat(out, 'glass', F, -0.36, 0.36, 48.6, 49.45, 0.34, GLASS);
      }
      for (const [y, r] of [[54, 0.62], [57, 0.4]]) {
        if (detail < (y > 56 ? 3 : 2)) continue;
        const p = polar(at, rAt(y) - 0.9, a, y - 0.1),
          q = polar(at, rAt(y) + 0.45, a, y + 0.35);
        if (detail > 2) limb(out, 'copper', p, q, r * 1.25, r * 1.15, 10, DOME, 2);
        const G = tangent(at, rAt(y) + 0.55, a);
        fan(out, 'glass', Array.from({ length: detail > 2 ? 10 : 6 }, (_, k) => G.P(r * 0.7 * Math.cos((k / (detail > 2 ? 10 : 6)) * 6.28319), y + 0.4 + r * 0.7 * Math.sin((k / (detail > 2 ? 10 : 6)) * 6.28319), 0.02)), GLASS);
      }
    }
  // The lantern: a round porch of slim columns, scrolls, and a tall stepped cone.
  const m = [6, 6, 12, 24][detail];
  if (far) {
    lathe(out, 'copper', at, [[58, 2.6, 2.6], [62, 3, 3], [64.5, 2.3, 2.3], [66.5, 1.4, 1.4], [71, 0.6, 0.6]], 6, LANTERN);
    return crossOf(out, at, 70.5, 76.7, 1.2, 0.25);
  }
  lathe(out, 'copper', at, [[58.1, 3.1, 3.1], [58.7, 3.2, 3.2], [58.8, 3, 3]], m, LANTERN, { capBottom: true });
  lathe(out, 'copper', at, [[58.7, detail < 2 ? 2.5 : 1.7, detail < 2 ? 2.5 : 1.7], [62, detail < 2 ? 2.5 : 1.7, detail < 2 ? 2.5 : 1.7]], m, detail < 2 ? BROWN : STREAK);
  if (detail > 1) for (let i = 0; i < 12; i++) limb(out, 'copper', polar(at, 2.65, i * 0.5236, 58.8), polar(at, 2.65, i * 0.5236, 61.9), 0.17, 0.15, detail > 2 ? 7 : 3, LANTERN, 0);
  if (detail > 2) for (const y of [59.6]) lathe(out, 'copper', at, [[y, 2.75, 2.75], [y + 0.12, 2.75, 2.75]], 24, LANTERN, { capTop: false });
  if (detail < 2) lathe(out, 'copper', at, [[61.8, 3.3, 3.3], [62.6, 3.3, 3.3], [64.5, 2.3, 2.3], [66.5, 1.6, 1.6], [70.5, 0.6, 0.6]], m, LANTERN, { capBottom: true });
  else if (detail < 3) lathe(out, 'copper', at, [[61.8, 3.3, 3.3], [62.5, 3.45, 3.45], [62.6, 2.7, 2.7], [64.5, 2.6, 2.6], [64.6, 2.2, 2.2], [66.2, 1.7, 1.7], [66.7, 1.35, 1.35], [68, 0.95, 0.95], [70.5, 0.55, 0.55]], m, LANTERN, { capBottom: true });
  else lathe(out, 'copper', at, [[61.8, 2.9, 2.9], [62.1, 3.35, 3.35], [62.5, 3.45, 3.45], [62.6, 2.7, 2.7], [64.1, 2.35, 2.35], [64.2, 2.7, 2.7], [64.5, 2.7, 2.7], [64.6, 2.2, 2.2], [65.3, 1.8, 1.8], [66.2, 1.55, 1.55], [66.3, 1.8, 1.8], [66.6, 1.8, 1.8], [66.7, 1.35, 1.35], [68, 0.95, 0.95], [70.2, 0.6, 0.6], [70.3, 0.8, 0.8], [70.5, 0.5, 0.5]], m, LANTERN, { capBottom: true });
  if (detail > 2) for (let i = 0; i < 16; i++) fbox(out, 'copper', tangent(at, 2.5, i * 0.3927), -0.22, 0.22, 62.7, 63.9, 0, 0.5, LANTERN);
  ball(out, 'copper', [0, 71.1, at[1]], [0.85, 0.85, 0.85], [5, 5, 7, 16][detail], [4, 4, 5, 10][detail], LANTERN);
  crossOf(out, at, 71.8, 76.7, 1.45, 0.15);
  if (detail > 1) for (const a of [1, -1]) limb(out, 'paint', [-0.75 * a, 74.3, at[1]], [0.75 * a, 75.8, at[1]], 0.07, 0.07, 4, STEEL);
}
/** A slim column of the drum. */
function drumColumn(out, [x, z], r, y, Y, detail) {
  if (detail < 3) {
    lathe(out, 'trim', [x, z], [[y, r, r], [Y - 0.9, r * 0.9, r * 0.9]], 6, PALE, { capTop: false });
    return lathe(out, 'trim', [x, z], [[Y - 0.9, r * 0.95, r * 0.95], [Y, r * 1.55, r * 1.55]], 4, PALE, { rotation: Math.PI / 4, capTop: false });
  }
  const n = 10;
  lathe(out, 'trim', [x, z], [[y, r * 1.3, r * 1.3], [y + 0.3, r * 1.3, r * 1.3], [y + 0.36, r, r], [Y - 1, r * 0.88, r * 0.88]], n, PALE, { capTop: false });
  lathe(out, 'trim', [x, z], [[Y - 1, r * 0.95, r * 0.95], [Y - 0.2, r * 1.5, r * 1.5], [Y, r * 1.55, r * 1.55]], 8, PALE, { rotation: Math.PI / 4, capBottom: true });
}

/** The forecourt: terrace, steps and walls of pinkish stone, the monument to Bishop Bourget, lamps along the streets. */
function grounds(out, detail) {
  const y = 0.07;
  extrude(out, 'paint', [[-46, 58], [46, 58], [46, 80], [-46, 80]], -1.2, y, PAVE);
  // The terrace and the landing of the porch.
  abox(out, 'trim', [-25.3, -1.5, 55], [20.5, 1.5, 74.8], PINK, { bottom: false });
  abox(out, 'trim', [-15, -1.5, 56], [15, FLOOR, 61.8], PINK, { bottom: false });
  for (const s of [-1, 1]) abox(out, 'trim', [Math.min(s * 15, s * 26), -1.5, 55], [Math.max(s * 15, s * 26), FLOOR, 60.5], PINK, { bottom: false });
  const F = facade([0, 61.8], [1, 0]),
    G = facade([0, 74.8], [1, 0]);
  if (detail < 1) {
    abox(out, 'trim', [30.5, -1, 64.5], [37.5, 5.2, 71.5], PALE, { bottom: false });
    return figure(out, 'copper', [34, 68], 5.2, 4.2, STATUE, 0);
  }
  flight(out, 'trim', F, -14, 14, 1.4, FLOOR, 0, 2.4, detail > 1 ? 5 : 2, PINK, 1.2);
  flight(out, 'trim', G, -14.8, 16.3, 0, 1.5, 0, 3.6, detail > 2 ? 9 : detail > 1 ? 6 : 3, PINK, -1);
  for (const [a, b] of [[-25.3, -14.8], [16.3, 20.5]]) abox(out, 'trim', [a, -1.5, 74.4], [b, 2.4, 78.6], PINK, { bottom: false });
  for (const s of [-1, 1]) abox(out, 'trim', [Math.min(s * 14.2, s * 18.4), 1, 60.4], [Math.max(s * 14.2, s * 18.4), 3.4, 63.6], PINK, { bottom: false });
  if (detail > 1) {
    abox(out, 'trim', [-25.3, 1.4, 60.4], [-24.9, 2.4, 74.5], PINK, { bottom: false });
    abox(out, 'trim', [20.1, 1.4, 60.4], [20.5, 2.4, 74.5], PINK, { bottom: false });
    for (const x of [-6.8, 1, 8.6]) for (const k of [0, 0.5]) {
      limb(out, 'paint', [x + k, 2.45, 74.9], [x + k, 1, 78.3], 0.035, 0.035, 4, BROWN);
      for (const [z, Y, b] of [[74.9, 2.45, 1.4], [78.3, 1, 0]]) limb(out, 'paint', [x + k, b, z], [x + k, Y, z], 0.035, 0.035, 4, BROWN);
    }
  }
  monument(out, detail);
  if (detail < 2) return;
  for (const [x, z] of [[-45, 74], [-45, 40], [-45, 10], [-45, -20], [45, 78], [45, 50], [45, 20], [45, -10], [45, -38]]) lampPost(out, [x, z], z > 30 ? 0 : z > 0 ? -0.4 : -1.2, detail);
}
/** Bishop Bourget by Louis-Philippe Hebert (1903): the bishop on a tall pedestal, two seated figures at its sides, reliefs on the foot. */
function monument(out, detail) {
  const [x, z] = [34, 68];
  abox(out, 'trim', [x - 7.3, -1.2, z - 8], [x + 7.3, 0.25, z + 8], PINK, { bottom: false });
  abox(out, 'trim', [x - 3.3, 0.2, z - 3.3], [x + 3.3, 0.75, z + 3.3], PALE, { bottom: false });
  abox(out, 'trim', [x - 3, 0.7, z - 2.2], [x + 3, 2.4, z + 2.2], PALE, { bottom: false });
  hip(out, 'trim', [x - 1.5, z - 1.5, x + 1.5, z + 1.5], 2.4, [x - 1.15, z - 1.15, x + 1.15, z + 1.15], 5.6, PALE);
  abox(out, 'trim', [x - 1.45, 5.6, z - 1.45], [x + 1.45, 6.1, z + 1.45], PALE);
  if (detail < 2) return figure(out, 'copper', [x, z], 6.1, 3.9, STATUE, detail);
  const F = facade([x, z + 2.2], [1, 0]);
  flat(out, 'copper', F, -1.6, 1.6, 0.95, 2.15, 0.06, STREAK);
  for (const [f, w] of Object.values(sides([x - 1.35, z - 1.35, x + 1.35, z + 1.35]))) course(out, f, 0, w, 2.4, 2.9, 0.25);
  man(out, 'copper', stand([x, z], 6.1, 3.9, 0), { rh: [0.34, 0.92, 0.18], re: [0.27, 0.74, 0.06], lh: [-0.12, 0.6, 0.15] }, STATUE, detail, { robe: 1, coat: 0.2 });
  ball(out, 'copper', ...[[x, 4.8, z + 1.3], [0.55, 0.75, 0.16]], detail > 2 ? 8 : 5, detail > 2 ? 6 : 4, BROWN);
  for (const s of [-1, 1]) {
    const at = stand([x + s * 2.1, z + 0.2], 2.4, 2.7, s * 60);
    man(out, 'copper', at, { hip: [0, 0.3, 0], neck: [0, 0.62, 0.03], lk: [-0.08, 0.3, 0.26], rk: [0.08, 0.32, 0.24], lf: [-0.08, 0, 0.3], rf: [0.08, 0, 0.26], le: [-0.18, 0.42, 0.05], re: [0.18, 0.42, 0.05], lh: [-0.08, 0.34, 0.24], rh: [0.1, 0.36, 0.22] }, STATUE, detail, {});
    abox(out, 'trim', [x + s * 2.1 - 0.5, 2.4, z - 0.6], [x + s * 2.1 + 0.5, 3.1, z + 0.5], PALE, { bottom: false });
  }
}
function lampPost(out, [x, z], y, detail) {
  if (detail < 3) {
    lathe(out, 'paint', [x, z], [[y - 1.2, 0.18, 0.18], [y + 4.2, 0.07, 0.07]], 3, BLACK, { capTop: false });
    return abox(out, 'paint', [x - 0.2, y + 4.2, z - 0.2], [x + 0.2, y + 4.9, z + 0.2], LAMP);
  }
  lathe(out, 'paint', [x, z], [[y - 1.2, 0.2, 0.2], [y + 0.8, 0.16, 0.16], [y + 0.9, 0.08, 0.08], [y + 4.2, 0.06, 0.06]], 8, BLACK);
  lathe(out, 'paint', [x, z], [[y + 4.2, 0.14, 0.14], [y + 4.75, 0.24, 0.24]], 6, LAMP, { capBottom: true });
  lathe(out, 'paint', [x, z], [[y + 4.75, 0.3, 0.3], [y + 5.05, 0.05, 0.05]], 6, BLACK, { capBottom: true });
}

function build(out, detail) {
  front(out, detail);
  nave(out, detail);
  garage(out, detail);
  cross(out, detail);
  for (const s of [-1, 1]) smallDome(out, s, detail);
  greatDome(out, detail);
  grounds(out, detail);
}
/** The whole church from kilometres away. */
function skyline(out) {
  build(out, 0);
}

/** An opening through a wall, from `low` to a level head at `top`. */
const square = (u, half, low, top) => ({ us: [u - half, u + half], lo: () => low, hi: () => top });
/** An opening through a wall under a half-round head that springs at `spring`. */
const headed = (u, half, low, spring, n) => ({
  us: Array.from({ length: n + 1 }, (_, i) => u - half * Math.cos((Math.PI * i) / n)),
  lo: () => low,
  hi: (x) => spring + Math.sqrt(Math.max(0, half * half - (x - u) * (x - u))),
});

/**
 * A wall between depths d0 and d1 with openings right through it. `top` runs from left to right as [u, y] (two points at one u make a step),
 * `y0` is its foot.
 */
function slab(out, slot, F, y0, top, holes, d0, d1, { color, back = color, inside = color, cope = color, ends = true, rear = true }) {
  const us = [...top.map((p) => p[0]), ...holes.flatMap((h) => h.us)].sort((a, b) => a - b).filter((u, i, a) => !i || u - a[i - 1] > 1e-5);
  for (let i = 0; i + 1 < us.length; i++) {
    const a = us[i],
      b = us[i + 1],
      m = (a + b) / 2;
    const k = top.findIndex((p, j) => j + 1 < top.length && p[0] <= m && top[j + 1][0] >= m);
    const at = (u) => top[k][1] + ((top[k + 1][1] - top[k][1]) * (u - top[k][0])) / (top[k + 1][0] - top[k][0]);
    const run = holes.filter((h) => h.us[0] < m && h.us.at(-1) > m).sort((p, q) => p.lo(m) - q.lo(m));
    let lo = () => y0;
    for (const hi of [...run.map((h) => h.lo), at]) {
      quad4(out, slot, F.P(a, lo(a), d1), F.P(b, lo(b), d1), F.P(b, hi(b), d1), F.P(a, hi(a), d1), color);
      if (rear) quad4(out, slot, F.P(b, lo(b), d0), F.P(a, lo(a), d0), F.P(a, hi(a), d0), F.P(b, hi(b), d0), back);
      const h = run.find((q) => q.lo === hi);
      if (!h) break;
      lo = h.hi;
      quad4(out, slot, F.P(a, hi(a), d1), F.P(b, hi(b), d1), F.P(b, hi(b), d0), F.P(a, hi(a), d0), inside);
      quad4(out, slot, F.P(a, lo(a), d0), F.P(b, lo(b), d0), F.P(b, lo(b), d1), F.P(a, lo(a), d1), inside);
    }
    quad4(out, slot, F.P(a, at(a), d1), F.P(b, at(b), d1), F.P(b, at(b), d0), F.P(a, at(a), d0), cope);
  }
  // The upright sides of the openings, of the steps in the top and of the wall itself.
  const side = (u, y, Y, right, c) => (right ? quad4(out, slot, F.P(u, y, d1), F.P(u, y, d0), F.P(u, Y, d0), F.P(u, Y, d1), c) : quad4(out, slot, F.P(u, y, d0), F.P(u, y, d1), F.P(u, Y, d1), F.P(u, Y, d0), c));
  for (const h of holes) {
    const a = h.us[0],
      b = h.us.at(-1);
    if (h.hi(a) - h.lo(a) > 1e-3) side(a, h.lo(a), h.hi(a), true, inside);
    if (h.hi(b) - h.lo(b) > 1e-3) side(b, h.lo(b), h.hi(b), false, inside);
  }
  for (let i = 0; i + 1 < top.length; i++) if (Math.abs(top[i][0] - top[i + 1][0]) < 1e-5 && Math.abs(top[i][1] - top[i + 1][1]) > 1e-3) side(top[i][0], Math.min(top[i][1], top[i + 1][1]), Math.max(top[i][1], top[i + 1][1]), top[i][1] > top[i + 1][1], color);
  if (!ends) return;
  side(top[0][0], y0, top[0][1], false, color);
  side(top.at(-1)[0], y0, top.at(-1)[1], true, color);
}

/** The four faces of a block; along each, the position is the model's own x or z (use `on` to place something there). */
const faces = ([x0, z0, x1, z1]) => ({ n: facade([0, z0], [-1, 0]), s: facade([0, z1], [1, 0]), e: facade([x1, 0], [0, -1]), w: facade([x0, 0], [0, 1]) });

/** The tangent plane of a round tower at angle `a` (0 is +X, a quarter turn is +Z). */
const tangent = ([x, z], r, a) => facade([x + r * Math.cos(a), z + r * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);

/** A block of a ring between radii r0 and r1 and angles a0 and a1. */
function sector(out, slot, [x, z], r0, r1, a0, a1, y, Y, color, m = 1, bottom = false) {
  const p = (r, a, h) => [x + r * Math.cos(a), h, z + r * Math.sin(a)];
  for (let i = 0; i < m; i++) {
    const a = a0 + ((a1 - a0) * i) / m,
      b = a0 + ((a1 - a0) * (i + 1)) / m;
    quad4(out, slot, p(r1, b, y), p(r1, a, y), p(r1, a, Y), p(r1, b, Y), color);
    quad4(out, slot, p(r0, a, y), p(r0, b, y), p(r0, b, Y), p(r0, a, Y), color);
    quad4(out, slot, p(r1, b, Y), p(r1, a, Y), p(r0, a, Y), p(r0, b, Y), color);
    if (bottom) quad4(out, slot, p(r1, a, y), p(r1, b, y), p(r0, b, y), p(r0, a, y), color);
  }
  if (a1 - a0 > 6.28) return;
  quad4(out, slot, p(r1, a0, y), p(r0, a0, y), p(r0, a0, Y), p(r1, a0, Y), color);
  quad4(out, slot, p(r0, a1, y), p(r1, a1, y), p(r1, a1, Y), p(r0, a1, Y), color);
}

/** The battlements round a tower: a solid ring and `n` merlons; `lift(angle)` raises some of them. */
function crown(out, at, r, t, y, Y, n, detail, { slot = 'stone', color = STONE, cope = CAST, copeSlot = 'cast', turn = 0, gap = 0.42, sides, lift = () => 0 } = {}) {
  const h = Y - y,
    m = sides ?? [8, 12, 20, 32][detail];
  if (detail < 2) return sector(out, slot, at, r - t, r, turn, turn + 6.28319, y, y + h * 0.78, color, m);
  const sill = y + h * 0.5;
  sector(out, slot, at, r - t, r, turn, turn + 6.28319, y, sill, color, m);
  for (let i = 0; i < n; i++) {
    const a = turn + ((i + gap / 2) / n) * 6.28319,
      b = turn + ((i + 1 - gap / 2) / n) * 6.28319;
    const up = Y + lift((a + b) / 2);
    sector(out, slot, at, r - t, r, a, b, sill, up - (detail === 3 ? 0.14 : 0), color, detail === 3 && !sides ? 2 : 1);
    if (detail === 3) sector(out, copeSlot, at, r - t - 0.06, r + 0.07, a - 0.02, b + 0.02, up - 0.14, up, cope, 1, true);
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

/** A flight of steps in front of a wall: from depth d0 (height y1) out to d1 (height y0). */
function flight(out, slot, F, u0, u1, y0, y1, d0, d1, n, color, foot = y0) {
  for (let i = 0; i < n; i++) {
    const y = y1 - ((y1 - y0) * (i + 1)) / (n + 1),
      a = d0 + ((d1 - d0) * i) / n,
      b = d0 + ((d1 - d0) * (i + 1)) / n;
    fbox(out, slot, F, u0, u1, foot, y, a, b, color);
  }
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

/** A round bar tapering from a to b (3D points): a limb, a pole, a barrel. */
function limb(out, slot, a, b, ra, rb, n, color, caps = 3) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    l = Math.hypot(...d),
    t = d.map((v) => v / l);
  const s = Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const cr = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  const u0 = cr(t, s),
    m = Math.hypot(...u0),
    u = u0.map((v) => v / m),
    w = cr(t, u);
  const at = (c, r, i) => { const q = (i / n) * 2 * Math.PI; return c.map((v, k) => v + r * (Math.cos(q) * u[k] + Math.sin(q) * w[k])); };
  for (let i = 0; i < n; i++) {
    const p = [at(a, ra, i), at(a, ra, i + 1), at(b, rb, i + 1), at(b, rb, i)];
    if (rb < 1e-4) tri(out, slot, p[0], p[1], b, color);
    else quad4(out, slot, ...p, color);
  }
  const ring = (c, r) => Array.from({ length: n }, (_, i) => at(c, r, i));
  if (caps & 1 && ra > 1e-4) fan(out, slot, ring(a, ra).reverse(), color);
  if (caps & 2 && rb > 1e-4) fan(out, slot, ring(b, rb), color);
}

/** A place to model in: [right, up, ahead] in units of `h`, turned to `heading` (degrees, 0 = towards +Z, 90 = +X). */
const stand = ([x, z], y, h, heading = 0) => {
  const a = (heading * Math.PI) / 180,
    s = Math.sin(a),
    c = Math.cos(a);
  return (p) => [x + h * (-p[0] * c + p[2] * s), y + h * p[1], z + h * (p[0] * s + p[2] * c)];
};

const POSE = { lf: [-0.07, 0, 0.02], lk: [-0.065, 0.26, 0.02], rf: [0.07, 0, 0], rk: [0.065, 0.26, 0.03], hip: [0, 0.5, 0], neck: [0, 0.83, 0], le: [-0.17, 0.62, 0], lh: [-0.15, 0.46, 0.06], re: [0.17, 0.62, 0], rh: [0.15, 0.46, 0.06] };
/** A man of bronze or stone, `at` a place made by `stand`, his joints moved by `pose`; a long coat, a cap, or neither. */
function man(out, slot, at, pose, color, detail, { coat = 0, hat = 0, robe = 0 } = {}) {
  const j = { ...POSE, ...pose },
    n = [3, 3, 4, 7][detail],
    h = Math.hypot(...at([0, 1, 0]).map((v, k) => v - at([0, 0, 0])[k]));
  const p = (a, b, ra, rb, caps = 3) => limb(out, slot, at(a), at(b), ra * h, rb * h, n, color, caps);
  const add = (a, b) => a.map((v, k) => v + b[k]);
  const chest = [0, 1, 2].map((k) => j.hip[k] + (j.neck[k] - j.hip[k]) * 0.72);
  if (robe) p([j.hip[0], 0, j.hip[2]], j.hip, 0.17, 0.12);
  else
    for (const [s, f, k] of [[-1, j.lf, j.lk], [1, j.rf, j.rk]]) {
      p(f, k, 0.042, 0.058);
      p(k, add(j.hip, [s * 0.045, 0, 0]), 0.058, 0.075);
      if (detail > 2) p(add(f, [0, 0.02, -0.03]), add(f, [0, 0.02, 0.09]), 0.032, 0.026);
    }
  if (coat) p(add(j.hip, [0, -coat, 0]), add(j.hip, [0, 0.02, 0]), 0.125, 0.095);
  p(add(j.hip, [0, -0.04, 0]), chest, 0.092, 0.115);
  p(chest, add(j.neck, [0, 0.01, 0]), 0.115, 0.05);
  for (const [s, e, w] of [[-1, j.le, j.lh], [1, j.re, j.rh]]) {
    const q = add(chest, [s * 0.115, 0.05, 0]);
    p(q, e, 0.045, 0.036);
    p(e, w, 0.036, 0.026);
  }
  const top = add(j.neck, [0, 0.1, 0.012]);
  ball(out, slot, at(top), [0.055 * h, 0.075 * h, 0.055 * h], detail > 2 ? 8 : 4, detail > 2 ? 6 : 4, color);
  if (hat) p(add(top, [0, 0.03, 0]), add(top, [0, 0.03 + hat, 0]), 0.062, 0.05);
}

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

