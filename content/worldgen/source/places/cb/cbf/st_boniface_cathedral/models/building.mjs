/**
 * St. Boniface Cathedral, Winnipeg: the limestone front of 1908 (Marchand and Haskell) left standing without its roof by the fire of
 * 1968, its great round window open to the sky; the ruined walls of the nave round an open court; and behind them the low sanctuary of
 * 1972 (Etienne Gaboury), weathered metal roofs and rubble walls, that takes in the round apse and the sacristy of the old church.
 *
 * Frame (footprint.json): the origin is the middle of the whole plan, +Z looks out of the front to the river (west), +X runs south along
 * it. Heights are those of the public lidar survey of 2020, with Y = 0 at the foot of the front.
 */

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.93 },
  rubble: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.96 },
  metal: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.6 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.85 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.22 },
};
const STONE = rgb('cfc3a8'),
  PALE = rgb('d6cbb1'),
  RUBBLE = rgb('bdb096'),
  INNER = rgb('ab9d85'),
  SOOT = rgb('8f836f'),
  BROWN = rgb('5a4641'),
  RUST = rgb('6d3f33'),
  POST = rgb('4a3631'),
  PAVE = rgb('b3a692'),
  CONCRETE = rgb('a7a59c'),
  GLASS = rgb('3c4649'),
  DOOR = rgb('4a302a'),
  WOOD = rgb('93704a'),
  SASH = rgb('3a302c');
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
  wallFace,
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

/** An opening through a wall, from `low` to a level head at `top`. */
const square = (u, half, low, top) => ({ us: [u - half, u + half], lo: () => low, hi: () => top });
/** An opening through a wall under a half-round head that springs at `spring`. */
const headed = (u, half, low, spring, n) => ({
  us: Array.from({ length: n + 1 }, (_, i) => u - half * Math.cos((Math.PI * i) / n)),
  lo: () => low,
  hi: (x) => spring + Math.sqrt(Math.max(0, half * half - (x - u) * (x - u))),
});
/** A round opening through a wall. */
const oculus = (u, y, r, n) => ({
  us: Array.from({ length: n + 1 }, (_, i) => u - r * Math.cos((Math.PI * i) / n)),
  lo: (x) => y - Math.sqrt(Math.max(0, r * r - (x - u) * (x - u))),
  hi: (x) => y + Math.sqrt(Math.max(0, r * r - (x - u) * (x - u))),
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

const C = 0.2; // the middle of the front
const ARC = [6, 8, 16, 28];

/** Corner columns with their pedestals and capping blocks on one face of a tower, `u` the middle of the face. */
function shafts(out, F, u, detail) {
  for (const s of [-1, 1]) {
    const m = u + s * 2.72;
    if (detail > 1) fbox(out, 'stone', F, m - 0.95, m + 0.95, -1.6, 1.3, 0, 1, STONE);
    fbox(out, 'stone', F, m - 0.82, m + 0.82, detail > 1 ? 1.3 : -1.6, 5.6, 0, 0.8, STONE);
    if (detail > 1) {
      // The weathering of the pedestal, carved in zigzags.
      quad4(out, 'stone', F.P(m - 0.82, 5.6, 0.8), F.P(m + 0.82, 5.6, 0.8), F.P(m + 0.82, 6.9, 0.3), F.P(m - 0.82, 6.9, 0.3), PALE);
      for (const e of [-1, 1]) {
        const p = [F.P(m + e * 0.82, 5.6, 0), F.P(m + e * 0.82, 5.6, 0.8), F.P(m + e * 0.82, 6.9, 0.3), F.P(m + e * 0.82, 6.9, 0)];
        quad4(out, 'stone', ...(e < 0 ? p : p.reverse()), STONE);
      }
      const at = F.P(m, 0, 0.12);
      column(out, [at[0], at[2]], 0.6, 6.7, 20.7, detail, { order: 'corinthian', color: PALE, slot: 'trim', along: F.along });
    } else {
      const at = F.P(m, 0, 0.12);
      lathe(out, 'trim', [at[0], at[2]], [[5.6, 0.62, 0.62], [20.7, 0.62, 0.62]], 6, PALE, { capTop: false });
    }
    if (detail === 3) for (let k = 0; k < 3; k++) for (const e of [-1, 1]) strip(out, 'trim', { P: (a, y, d) => F.P(a, y, d + 0.8 - (y - 5.6) * 0.385) }, [m + e * 0.72, 5.8 + k * 0.38], [m, 6.02 + k * 0.38], 0.05, 0.09, SOOT);
    fbox(out, 'stone', F, m - 0.85, m + 0.85, 20.7, 22.3, 0, 0.8, STONE, { bottom: true });
    quad4(out, 'stone', F.P(m - 0.85, 22.3, 0.8), F.P(m + 0.85, 22.3, 0.8), F.P(m + 0.85, 23, 0.1), F.P(m - 0.85, 23, 0.1), PALE);
  }
}

/** One of the two square towers, hollow and open to the sky; `s` is its side of the front. */
function tower(out, s, detail) {
  const x = C + s * 10.9,
    h = 3.6,
    [z0, z1] = [39.2, 45.6],
    zm = (z0 + z1) / 2,
    n = ARC[detail] >> 1;
  if (detail < 1) {
    abox(out, 'stone', [x - h, -1.6, z0], [x + h, 22.6, z1], STONE, { bottom: false });
    abox(out, 'stone', [x - h - 0.2, -1.6, z0], [x + h + 0.2, 5.8, z1 + 0.8], STONE, { bottom: false });
    return abox(out, 'trim', [x - h - 0.2, 20.9, z0 - 0.1], [x + h + 0.2, 22.9, z1 + 0.6], PALE);
  }
  const front = facade([x, z1], [1, 0]),
    back = facade([x, z0], [-1, 0]),
    side = facade([x + s * h, zm], [0, -s]),
    inner = facade([x - s * h, zm], [0, s]);
  const top = (w) => [[-w, 22.6], [w, 22.6]];
  const slits = [detail > 1 ? headed(0, 0.42, 10.3, 16.6, n) : square(0, 0.42, 10.3, 16.9), ...(detail > 1 ? [square(0, 0.4, 6.8, 8.7), square(-0.62, 0.32, 18.9, 20.5), square(0.62, 0.32, 18.9, 20.5)] : [])];
  const wall = { color: STONE, back: INNER, inside: SOOT, cope: PALE, ends: false };
  slab(out, 'stone', front, -1.6, top(h), slits, -0.85, 0, { ...wall, ends: true });
  slab(out, 'rubble', back, -1.6, top(h), detail < 2 ? [] : [square(0, 0.55, 11.6, 13.4), square(0, 0.55, 17.4, 19.2)], -0.85, 0, { ...wall, color: INNER, ends: true });
  const w = (z1 - z0) / 2 - 0.85;
  slab(out, 'stone', side, -1.6, top(w), slits, -0.85, 0, wall);
  slab(out, 'stone', inner, -1.6, top(w), [], -0.85, 0, wall);
  // What closes the end of the side walls where they meet the front and the back.
  for (const e of [-1, 1]) flat(out, 'stone', side, e < 0 ? -w - 0.85 : w, e < 0 ? -w : w + 0.85, -1.6, 22.6, 0, STONE);
  for (const F of [front, side]) {
    shafts(out, F, 0, detail);
    if (detail > 1) fbox(out, 'stone', F, -1.9, 1.9, -1.6, 1.2, 0, 0.28, RUBBLE);
    if (detail > 1) fbox(out, 'trim', F, -1.9, 1.9, 5.5, 5.95, 0, 0.45, PALE, { bottom: true });
    cornice(out, F, -1.9, 1.9, 21.4, 22.75, 0.75, detail, { blocks: 0.6 });
    if (detail < 2) continue;
    // The blind arch over the slit, and its sill.
    band(out, 'trim', F, arch({ half: 0.78, low: 16.6, spring: 16.6, round: true }, n), arch({ half: 1.02, low: 16.6, spring: 16.6, round: true }, n), 0.1, PALE);
    fbox(out, 'trim', F, -0.75, 0.75, 9.9, 10.28, 0, 0.35, PALE, { bottom: true });
    fbox(out, 'trim', F, -0.65, 0.65, 6.5, 6.78, 0, 0.22, PALE, { bottom: true });
  }
  flat(out, 'glass', front, -0.4, 0.4, 2, 3.6, 0.04, DOOR);
  const door = arch({ half: 0.95, low: 0.5, spring: 3.7, round: true }, n >> 1);
  pane(out, 'glass', side, door, 0.05, WOOD);
  if (detail > 1) band(out, 'trim', side, door, arch({ half: 1.25, low: 0.5, spring: 3.7, round: true }, n >> 1), 0.12, PALE);
  if (s > 0) abox(out, 'metal', [x - h + 0.8, 22, z0 + 0.8], [x + h - 0.8, 22.3, z1 - 0.8], BROWN);
  else if (detail > 1) {
    for (const y of [9.2, 16.8]) for (const e of [-1, 1]) {
      abox(out, 'trim', [x + e * 1.6 - 0.12, y, z0 + 0.8], [x + e * 1.6 + 0.12, y + 0.3, z1 - 0.8], RUST);
      abox(out, 'trim', [x - h + 0.8, y, zm + e * 1.3 - 0.12], [x + h - 0.8, y + 0.3, zm + e * 1.3 + 0.12], RUST);
    }
  }
}

/** The middle of the front: the great arch, the portal under its balcony, the gable, and set back behind them the wall of the round window. */
function middle(out, detail) {
  const F = facade([C, 45.2], [1, 0]),
    n = ARC[detail];
  const W = 7.3,
    paint = { color: STONE, back: INNER, inside: STONE, cope: PALE, ends: false };
  // The arch wall and its gable in one piece.
  slab(out, 'stone', F, -1.6, [[-W, 22.6], [-W, 24.4], [-W + 1, 24.4], [-W + 1, 23.6], [0, 28], [W - 1, 23.6], [W - 1, 24.4], [W, 24.4], [W, 22.6]], [{ ...headed(0, 4.7, -1.6, 13.7, n) }], -1.8, 0, paint);
  // The portal under the balcony.
  const doors = [-3.13, 0, 3.13].map((u) => (detail < 2 ? square(u, 1.05, 0.9, 5) : headed(u, 1.05, 0.9, 4.2, n >> 1)));
  if (detail < 1) {
    abox(out, 'stone', [C - 4.7, -1.6, 41.2], [C + 4.7, 7.7, 44.7], STONE, { bottom: false });
    flat(out, 'glass', facade([C, 44.7], [1, 0]), -4.1, 4.1, 0.9, 5, 0.06, DOOR);
  } else slab(out, 'stone', facade([C, 44.7], [1, 0]), -1.6, [[-4.7, 7.7], [4.7, 7.7]], doors, -0.9, 0, { ...paint, back: STONE });
  if (detail > 0) {
    abox(out, 'stone', [C - 4.7, 7.2, 41.2], [C + 4.7, 7.7, 43.85], PAVE);
    abox(out, 'stone', [C - 4.7, -1.6, 41.2], [C + 4.7, 0.9, 43.85], PAVE, { bottom: false });
  }
  for (const s of [-1, 1]) abox(out, 'stone', [C + s * 6 - 1.3, -1.6, 41.2], [C + s * 6 + 1.3, 13.6, 43.4], STONE, { bottom: false });
  // The wall of the round window, and the footbridge of steel between the towers above it.
  const R = facade([C, 41.2], [1, 0]);
  slab(out, 'rubble', R, -1.6, [[-W, 19.1], [W, 19.1]], [oculus(0, 13.1, 3.45, n), ...(detail < 2 ? [] : [-3.13, 0, 3.13].map((u) => headed(u, 1.05, 1.4, 4.2, n >> 1)))], -1.2, 0, { color: STONE, back: INNER, inside: STONE, ends: false });
  const B = facade([C, 40], [-1, 0]);
  if (detail > 0) {
    for (const u of [-3.13, 0, 3.13]) for (const [G, d] of [[R, -0.55], [B, -0.62]]) pane(out, 'glass', G, arch({ u, half: 1.05, low: 1.4, spring: 4.2, round: true }, Math.max(2, n >> 2)), detail > 1 ? d : 0.06, u ? DOOR : GLASS);
    for (const u of [-5.6, 5.6]) for (const [y, Y] of [[8.3, 10.2], [11.5, 13.5], [2, 3.9]]) flat(out, 'glass', B, u - 0.55, u + 0.55, y, Y, 0.04, GLASS);
    if (detail > 1) ring(out, R, 0, 13.1, 3.75, 0.12, n * 2, 0.55);
  }
  const [t0, t1] = [38.9, 40.3];
  if (detail < 2) abox(out, 'trim', [C - W, 19.6, t0], [C + W, 21.9, t1], RUST);
  else {
    abox(out, 'trim', [C - W, 19.3, t0], [C + W, 19.65, t1], RUST);
    for (const z of [t0, t1 - 0.18]) {
      abox(out, 'trim', [C - W, 21.7, z], [C + W, 21.95, z + 0.18], RUST);
      const G = facade([C, z + 0.09], [1, 0]);
      for (let i = 0; i < 8; i++) {
        const [a, b] = [-W + (i * 2 * W) / 8, -W + ((i + 1) * 2 * W) / 8];
        abox(out, 'trim', [C + a - 0.09, 19.65, z], [C + a + 0.09, 21.7, z + 0.18], RUST);
        for (const [p, q] of detail > 2 ? [[[a, 19.65], [b, 21.7]], [[a, 21.7], [b, 19.65]]] : [[[a, i % 2 ? 19.65 : 21.7], [b, i % 2 ? 21.7 : 19.65]]]) {
          strip(out, 'trim', G, p, q, 0.05, 0.16, RUST);
          strip(out, 'trim', facade([C, z + 0.09], [-1, 0]), [-q[0], q[1]], [-p[0], p[1]], 0.05, 0.16, RUST);
        }
      }
    }
  }
  // Mouldings: the rings of the arch, the capitals it stands on, the corbelled cornice and the rake of the gable.
  const m = Math.max(4, n >> 1);
  const bow = (r) => arch({ half: r, low: 13.7, spring: 13.7, round: true }, m);
  if (detail > 0) {
    for (const [r0, r1, d] of detail > 1 ? [[4.72, 5.15, 0.14], [5.55, 6.05, 0.2], [6.5, 6.8, 0.3]] : [[5.3, 6.8, 0.2]]) {
      band(out, 'trim', F, bow(r0), bow(r1), d, PALE);
      if (detail > 2) {
        reveal(out, 'trim', F, bow(r1), bow(r1), 0, d, PALE);
        reveal(out, 'trim', F, bow(r0), bow(r0), d, 0, PALE);
      }
    }
    for (const s of [-1, 1]) {
      fbox(out, 'trim', F, s * 5.75 - 1.05, s * 5.75 + 1.05, 13, 13.7, -1.6, 0.42, PALE, { bottom: true });
      fbox(out, 'stone', F, s * 5.65 - 0.95, s * 5.65 + 0.95, -1.6, 13, 0, 0.22, STONE);
      if (detail > 1) fbox(out, 'trim', F, s * 5.65 - 0.95, s * 5.65 + 0.95, 12.1, 12.45, 0, 0.32, PALE, { bottom: true });
      if (detail > 1) knob(out, F.P(s * 6.1, 20.2, 0.1), 0.55);
      if (detail > 2) for (let i = 0; i < 8; i++) knob(out, F.P(s * 6.1 + 0.55 * Math.cos(i * 0.7854), 20.2 + 0.55 * Math.sin(i * 0.7854), 0.05), 0.2);
      const [a, b] = s < 0 ? [[-W, 23.6], [0, 28.1]] : [[W, 23.6], [0, 28.1]];
      rake(out, 'trim', F, [s * (W - 1), 23.45], b, 0.55, -1.8, 0.55, PALE);
      if (detail > 1) rake(out, 'trim', F, [s * (W - 1.7), 23.15], [0, 27.5], 0.4, -0.05, 0.28, PALE);
      if (a) fbox(out, 'trim', F, s * (W - 0.5) - 0.62, s * (W - 0.5) + 0.62, 24.3, 24.7, -1.9, 0.3, PALE, { bottom: true });
    }
    course(out, F, -4.7, 4.7, 7.35, 7.75, -0.2);
    course(out, F, -W, W, 1, 1.3, 0.35);
  }
  cornice(out, F, -W, W, 21.3, 22.75, 0.8, detail, { blocks: 0.75 });
  if (detail > 0) for (const s of [-1, 1]) fbox(out, 'stone', F, s * 6 - 1.3, s * 6 + 1.3, -1.6, 1.1, 0, 0.42, RUBBLE);
  // The cross on its pedestal.
  if (detail > 0) fbox(out, 'trim', F, -0.6, 0.6, 27.5, 29.1, -1.3, 0.1, PALE);
  fbox(out, 'trim', F, -0.24, 0.24, detail > 0 ? 29.1 : 27.8, 31.2, -0.85, -0.35, PALE);
  fbox(out, 'trim', F, -0.95, 0.95, 30.05, 30.5, -0.82, -0.38, PALE, { bottom: true });
  if (detail > 1) {
    for (const d of [-0.42, -0.78]) ring(out, d > -0.6 ? F : { P: (u, y) => F.P(-u, y, -0.78) }, 0, 30.28, 0.72, d, 14, 0.2);
    // The niche with the seated figure.
    const g = arch({ half: 0.85, low: 23.4, spring: 25.1, round: true }, m);
    pane(out, 'glass', F, g, 0.05, SOOT);
    band(out, 'trim', F, g, arch({ half: 1.15, low: 23.4, spring: 25.1, round: true }, m), 0.2, PALE);
    const at = F.P(0, 0, 0.25);
    figure(out, 'trim', [at[0], at[2]], 23.4, 2.3, PALE, detail);
    // The portal: shafts between the doors, the hood over each arch, the corbels under the balcony and its rail.
    const Q = facade([C, 44.7], [1, 0]);
    for (const u of [-4.45, -1.95, -1.2, 1.2, 1.95, 4.45]) {
      const p = Q.P(u, 0, 0.14);
      column(out, [p[0], p[2]], 0.17, 1.2, 4.1, detail, { order: 'corinthian', color: PALE });
      fbox(out, 'trim', Q, u - 0.28, u + 0.28, 0.6, 1.2, 0, 0.4, PALE);
    }
    for (const u of [-3.13, 0, 3.13]) band(out, 'trim', Q, arch({ u, half: 1.12, low: 4.2, spring: 4.2, round: true }, m >> 1), arch({ u, half: 1.5, low: 4.2, spring: 4.2, round: true }, m >> 1), 0.16, PALE);
    cornice(out, Q, -4.7, 4.7, 6.7, 7.7, 0.4, detail, { blocks: 0.5 });
    abox(out, 'trim', [C - 4.7, 8.62, 44.5], [C + 4.7, 8.7, 44.58], SASH);
    const k = detail > 2 ? 46 : 12;
    for (let i = 0; i <= k; i++) flat(out, 'trim', Q, -4.65 + (9.3 * i) / k - 0.025, -4.65 + (9.3 * i) / k + 0.025, 7.7, 8.65, -0.16, SASH);
  }
  if (detail > 0) flight(out, 'stone', facade([C, 44.7], [1, 0]), -4.7, 4.7, 0, 0.9, 0, 0.55, detail > 1 ? 3 : 1, PAVE, -1.6);
  if (detail > 1) flight(out, 'stone', facade([C, 45.25], [1, 0]), -5.4, 5.4, 0, 0.3, 0, 0.9, 2, PAVE, -1.6);
}

/** A ruined wall of the nave with its windows, the way in under a concrete beam, and the steps up to it. */
function nave(out, s, detail) {
  const x = s > 0 ? 13.5 : -13.2;
  // u runs away from the front: along -Z on the south side, mirrored on the north.
  const n = ARC[detail] >> 1;
  const flip = (list) => (s > 0 ? list : list.map(([u, y]) => [-u, y]).reverse());
  const H = facade([x, 0], [0, -s]);
  const m = (u) => s * u;
  const holes = [headed(m(-30.4), 1.15, 8.6, 12.5, n), headed(m(-36.2), 0.42, 8.6, 12.7, n), headed(m(-36.2), 0.42, 3, 4.6, n), square(m(-23), 2.3, 1.5, 5.2)];
  slab(out, 'rubble', H, -1.6, flip([[-39.3, 15.7], [-33.3, 15.5], [-33.3, 14.6], [-25.3, 14.6], [-25.3, 9.6], [-22.8, 9.3], [-22.8, 6], [-20.7, 6], [-20.7, 11.4], [-16.2, 11.1], [-16.2, 7.8], [-11.2, 7.6]]), detail < 1 ? [square(m(-30.4), 1.1, 8.6, 13.4), holes[3]] : detail < 2 ? [holes[0], holes[3]] : holes, -1.15, 0, { color: RUBBLE, back: INNER, inside: STONE, cope: PALE });
  const pier = (u, w, top, d) => fbox(out, 'rubble', H, m(u) - w, m(u) + w, -1.6, top, 0, d, RUBBLE);
  if (detail > 0) pier(-25.8, 0.5, 14.8, 0.45);
  if (detail > 1) pier(-33.4, 0.35, 15.3, 0.25);
  pier(-18.8, 0.75, 11.5, 0.55);
  if (detail < 1) return;
  for (const [a, b] of [[-39.2, -25.3], [-20.7, -11.2]]) {
    const [p, q] = [m(a), m(b)].sort((i, j) => i - j);
    fbox(out, 'rubble', H, p, q, -1.6, 1.2, 0, 0.3, RUBBLE);
    if (detail > 1) fbox(out, 'stone', H, p, q, 7, 7.45, 0, 0.09, STONE, { bottom: true });
  }
  fbox(out, 'trim', H, m(-23) - 2.45, m(-23) + 2.45, 5.2, 6.05, -1.25, 0.14, CONCRETE, { bottom: true });
  if (detail > 1) for (const [u, w, y] of [[-30.4, 1.4, 8.2], [-36.2, 0.65, 8.2], [-36.2, 0.65, 2.7]]) fbox(out, 'trim', H, m(u) - w, m(u) + w, y, y + 0.4, 0, 0.18, PALE, { bottom: true });
  // The steps, half ovals.
  const k = detail > 2 ? 8 : detail > 1 ? 4 : 2;
  for (let i = 0; i < k; i++) {
    const y = 1.5 - (1.5 * i) / k,
      g = 0.6 + (3.6 * i) / k,
      e = detail > 1 ? 10 : 6;
    const oval = Array.from({ length: e + 1 }, (_, j) => [x + s * (g * Math.sin((Math.PI * j) / e)), 23 + (2.4 + g) * Math.cos((Math.PI * j) / e)]);
    extrude(out, 'stone', oval, -1.6, y, PAVE);
  }
}

const EAVE = 18.7;
const slope = (x) => EAVE - 0.66 * Math.abs(x);
/** The sanctuary of 1972: folded metal roofs on rubble walls. */
function sanctuary(out, detail) {
  const [E, S] = [-22.2, 20.7],
    Y0 = -1.6,
    f = 0.85;
  const [r0, r1] = [[0.05, EAVE, -20.6], [0.05, EAVE, -10.5]];
  const quad = (...p) => {
    tri(out, 'metal', p[0], p[1], p[2], BROWN);
    tri(out, 'metal', p[0], p[2], p[3], BROWN);
  };
  // North and south slopes, the front slope and the low skirt before it.
  const nw = [-16.1, 8.2, 2.3],
    sw = [16.1, 8.2, 2.3];
  quad([E, slope(E), -20.6], [E, slope(E), -9.9], r1, r0);
  tri(out, 'metal', [E, slope(E), -9.9], [-16.1, slope(16.1), -9.9], r1, BROWN);
  tri(out, 'metal', [-16.1, slope(16.1), -9.9], nw, r1, BROWN);
  quad([S, slope(S), -10.1], [S, slope(S), -20.6], r0, r1);
  tri(out, 'metal', [16.1, slope(16.1), -10.1], [S, slope(S), -10.1], r1, BROWN);
  tri(out, 'metal', sw, [16.1, slope(16.1), -10.1], r1, BROWN);
  tri(out, 'metal', nw, sw, r1, BROWN);
  quad([-25.1, 6.4, 11.3], [24.9, 6.4, 11.3], sw, nw);
  // Walls all round: [from, to, height at each, kind].
  const ring = [
    [[-25.1, 11.3], [24.9, 11.3], 6.4, 6.4, 'front'],
    [[24.9, 11.3], [16.1, 2.3], 6.4, 8.2, ''],
    [[16.1, 2.3], [16.1, -10.1], 8.2, slope(16.1), 'lights'],
    [[16.1, -10.1], [S, -10.1], slope(16.1), slope(S), ''],
    [[S, -10.1], [S, -20.6], slope(S), slope(S), ''],
    [[S, -20.6], [13, -20.6], slope(S), slope(13), ''],
    [[-13, -20.6], [E, -20.6], slope(13), slope(E), ''],
    [[E, -20.6], [E, -9.9], slope(E), slope(E), ''],
    [[E, -9.9], [-16.1, -9.9], slope(E), slope(16.1), ''],
    [[-16.1, -9.9], [-16.1, 2.3], slope(16.1), 8.2, 'lights'],
    [[-16.1, 2.3], [-25.1, 11.3], 8.2, 6.4, ''],
  ];
  for (const [a, b, ya, yb, kind] of ring) {
    const F = wallFace(a, b),
      L = F.length;
    const bar = (lo, hi, d, slot, color) => quad4(out, slot, F.P(0, lo(0), d), F.P(L, lo(1), d), F.P(L, hi(1), d), F.P(0, hi(0), d), color);
    const top = (t) => ya + (yb - ya) * t;
    if (kind !== 'lights' || detail < 1) bar(() => Y0, (t) => top(t) - f, 0, 'rubble', RUBBLE);
    else {
      bar(() => Y0, () => 1, 0, 'rubble', RUBBLE);
      bar(() => 3.6, (t) => top(t) - f, 0.06, 'metal', BROWN);
      quad4(out, 'metal', F.P(0, 3.6, -0.3), F.P(L, 3.6, -0.3), F.P(L, 3.6, 0.06), F.P(0, 3.6, 0.06), BROWN);
      quad4(out, 'rubble', F.P(0, 1, 0), F.P(L, 1, 0), F.P(L, 1, -0.3), F.P(0, 1, -0.3), PALE);
      flat(out, 'glass', F, 0, L, 1, 3.6, -0.28, GLASS);
      if (detail > 1) for (let i = 0; i <= 8; i++) fbox(out, 'trim', F, (L * i) / 8 - 0.06, (L * i) / 8 + 0.06, 1, 3.6, -0.3, -0.12, POST);
      if (detail > 1) fbox(out, 'trim', F, 0, L, 1.7, 1.78, -0.3, -0.16, POST);
    }
    // The fascia of the roof.
    bar((t) => top(t) - f, (t) => top(t) + 0.03, 0.18, 'metal', BROWN);
    if (detail < 1) continue;
    quad4(out, 'metal', F.P(0, ya - f, 0), F.P(L, yb - f, 0), F.P(L, yb - f, 0.18), F.P(0, ya - f, 0.18), BROWN);
    quad4(out, 'metal', F.P(0, ya + 0.03, 0.18), F.P(L, yb + 0.03, 0.18), F.P(L, yb + 0.03, -0.1), F.P(0, ya + 0.03, -0.1), BROWN);
  }
  // The side to the court: glass and metal between concrete fins, and the porch.
  if (detail < 1) return;
  const F = facade([C, 11.3], [1, 0]);
  flat(out, 'glass', F, -10.5, 10.5, 1.5, 4.2, 0.06, GLASS);
  flat(out, 'metal', F, -11.9, 11.9, 4.2, 5.6, 0.1, BROWN);
  if (detail > 1) for (let i = 0; i <= 14; i++) fbox(out, 'trim', F, -10.5 + i * 1.5 - 0.07, -10.5 + i * 1.5 + 0.07, 1.5, 4.2, 0, 0.16, POST);
  abox(out, 'metal', [C - 2.5, 4.9, 11.3], [C + 2.5, 5.7, 15.2], BROWN);
  flat(out, 'glass', facade([C, 14.4], [1, 0]), -2.1, 2.1, 1.5, 4.9, 0, DOOR);
  for (const s of [-1, 1]) {
    abox(out, 'trim', [C + s * 2.3 - 0.2, 1.4, 11.3], [C + s * 2.3 + 0.2, 4.9, 15], CONCRETE);
    const K = facade([C + s * 7.2 - 0.25, 11.3], [0, 1]);
    const p = [[0, 1.4], [3.4, 1.4], [2, 5.7], [0, 5.7]];
    fan(out, 'trim', p.slice().map(([u, y]) => K.P(u, y, 0)), CONCRETE);
    fan(out, 'trim', p.slice().reverse().map(([u, y]) => K.P(u, y, -0.5)), CONCRETE);
    for (let i = 1; i < 4; i++) quad4(out, 'trim', K.P(...p[i], 0), K.P(...p[i], -0.5), K.P(...p[(i + 1) % 4], -0.5), K.P(...p[(i + 1) % 4], 0), CONCRETE);
  }
}

/** What stands of the wall before the old apse, and the apse itself with the metal drum of 1972 that lights the altar. */
function apse(out, detail) {
  const F = facade([0, -20.6], [1, 0]);
  const wall = { color: RUBBLE, back: RUBBLE, inside: SOOT, cope: PALE };
  slab(out, 'rubble', F, -1.6, [[-14.3, 15.9], [-13, 17.9], [-12.4, 17], [-10.6, 17.3], [-10.6, 19], [-9, 19], [-9, 21], [-6.6, 21]], detail > 1 ? [square(-8.3, 0.35, 18.6, 19.6)] : [], -2.3, 0, wall);
  slab(out, 'rubble', F, -1.6, [[6.6, 24.6], [7.3, 24.6], [7.3, 23.6], [9.5, 23.2], [9.5, 16.6], [11.4, 16.4], [11.4, 17.5], [13, 18], [14.2, 15.4]], [], -2.3, 0, wall);
  abox(out, 'rubble', [7.1, 22, -23.1], [8.9, 28.3, -21.4], RUBBLE);
  abox(out, 'trim', [6.95, 27.7, -23.25], [9.05, 28.1, -21.25], PALE);
  // The stone apse and the drum.
  const poly = (k, r, zc, w) => Array.from({ length: k + 1 }, (_, i) => [0.05 + w * Math.cos((Math.PI * i) / k), zc - r * Math.sin((Math.PI * i) / k)]);
  extrude(out, 'rubble', [[7.3, -21], ...poly(detail < 1 ? 4 : 5, 7.6, -24, 7.3), [-7.2, -21]], -1.6, 15.5, RUBBLE);
  const drum = (w, r) => [[w, -21], ...poly([6, 8, 14, 24][detail], r, -24.6, w), [-w, -21]];
  if (detail > 0) extrude(out, 'metal', drum(6.95, 6.85), 15.4, 18, BROWN);
  extrude(out, 'metal', drum(6.55, 6.45), detail > 0 ? 18 : 15.4, 22.9, BROWN);
  if (detail > 1) for (const y of [16.2, 17.1]) extrude(out, 'metal', drum(7.05, 6.95), y, y + 0.12, POST);
  const G = facade([0.05, -21], [1, 0]);
  flat(out, 'glass', G, -6, 6, 18.4, 22.3, 0.06, GLASS);
  if (detail < 1) return;
  fbox(out, 'metal', G, -6.6, 6.6, 22.3, 23, 0, 0.35, BROWN, { bottom: true });
  for (const s of [-1, 1]) fbox(out, 'metal', G, s * 6.3 - 0.3, s * 6.3 + 0.3, 17.8, 22.3, 0, 0.35, BROWN);
  if (detail < 2) return;
  for (let i = 1; i < 8; i++) fbox(out, 'trim', G, -6 + i * 1.5 - 0.06, -6 + i * 1.5 + 0.06, 18.4, 22.3, 0, 0.18, POST);
  for (const y of [19.7, 21]) fbox(out, 'trim', G, -6, 6, y - 0.05, y + 0.05, 0, 0.14, POST, { bottom: true });
}

/** The old sacristy behind: rock-faced walls, a low hipped roof on brackets and the porch taken from the old church. */
function sacristy(out, detail) {
  const wall = (r) => extrude(out, 'rubble', r, -2.4, 6.5, RUBBLE);
  wall([[-14.7, -39], [14.2, -39], [14.2, -30.4], [-14.7, -30.4]]);
  wall([[-12.7, -30.6], [12.9, -30.6], [12.9, -22.8], [-12.7, -22.8]]);
  wall([[-3.7, -44.6], [3.6, -44.6], [3.6, -38.8], [-3.7, -38.8]]);
  const o = 0.6;
  hip(out, 'metal', [-14.7 - o, -39 - o, 14.2 + o, -30.4 + o], 6.9, [-10, -34.6, 9.6, -30.4 + o], 9.3, BROWN, { sides: 'new' });
  hip(out, 'metal', [-12.7 - o, -31, 12.9 + o, -22.8], 6.9, [-9.2, -31, 9.4, -22.8], 9.3, BROWN);
  hip(out, 'metal', [-3.7 - o, -44.6 - o, 3.6 + o, -34], 6.9, [-0.3, -40.8, 0.2, -34], 9.25, BROWN);
  const faces = [
    [[14.2, -39], [3.6, -39], 3],
    [[-3.7, -39], [-14.7, -39], 3],
    [[-14.7, -39], [-14.7, -30.4], 2],
    [[14.2, -30.4], [14.2, -39], 2],
    [[-12.7, -30.6], [-12.7, -22.8], 3],
    [[12.9, -22.8], [12.9, -30.6], 3],
    [[-3.7, -44.6], [-3.7, -39], 1],
    [[3.6, -39], [3.6, -44.6], 1],
    [[3.6, -44.6], [-3.7, -44.6], 0],
  ];
  for (const [a, b, k] of faces) {
    const F = wallFace(a, b),
      L = F.length;
    // The eave with its dark brackets.
    if (detail > 0) fbox(out, 'trim', F, -o, L + o, 6.5, 6.92, -0.1, o, POST, { bottom: true });
    if (detail > 2) for (let i = 0; i < Math.round(L / 0.8); i++) fbox(out, 'trim', F, 0.3 + i * 0.8, 0.52 + i * 0.8, 6.15, 6.5, 0, 0.45, POST, { bottom: true });
    if (detail < 1) continue;
    for (let i = 0; i < k; i++) {
      const u = (L * (i + 0.5)) / k;
      for (const s of k === 3 ? [0] : [-0.95, 0.95]) {
        light(out, F, { u: u + s, low: 2.4, half: 0.55, top: 5.2, frame: 0, bars: [1, 1] }, detail);
        flat(out, 'glass', F, u + s - 0.45, u + s + 0.45, -0.3, 0.6, 0.05, GLASS);
        if (detail > 1) fbox(out, 'trim', F, u + s - 0.8, u + s + 0.8, 5.2, 5.6, 0, 0.12, PALE, { bottom: true });
      }
    }
    if (detail > 1) fbox(out, 'rubble', F, 0, L, -2.4, 1.2, 0, 0.18, RUBBLE);
  }
  const P = facade([0.15, -44.6], [-1, 0]);
  fbox(out, 'stone', P, -2.2, 2.2, -2.4, 3.4, 0, 1.4, STONE);
  if (detail < 1) return;
  gable(out, P, 0, 2.4, 3.4, 1.8, 1.5, PALE, 'trim', 0);
  const door = arch({ half: 0.95, low: -0.6, spring: 1.9, round: true }, [2, 3, 5, 8][detail]);
  pane(out, 'glass', P, door, 1.46, WOOD);
  if (detail > 1) for (const [r0, r1, d] of [[0.95, 1.2, 1.5], [1.35, 1.6, 1.56]]) band(out, 'trim', P, arch({ half: r0, low: -0.6, spring: 1.9, round: true }, detail * 3 - 1), arch({ half: r1, low: -0.6, spring: 1.9, round: true }, detail * 3 - 1), d, PALE);
  flight(out, 'stone', P, -1.6, 1.6, -1, -0.6, 1.4, 2.4, 2, PAVE, -2.4);
  if (detail > 1) {
    fbox(out, 'trim', P, -0.12, 0.12, 5.1, 6.2, 0.9, 1.15, PALE);
    fbox(out, 'trim', P, -0.42, 0.42, 5.6, 5.85, 0.92, 1.13, PALE, { bottom: true });
  }
}

/** The paths and curbs of the parish ground, out to its edges north and south. */
function grounds(out, detail) {
  const slabs = [
    [-22.5, 46.7, 30, 48.8, 0.12, PAVE],
    [-22.9, 15, -21.1, 46.7, 0.1, PAVE],
    [-26.6, 15, -22.9, 16.8, 0.1, PAVE],
    [-26.6, 8.9, -24.9, 15, 0.1, PAVE],
    [-41.5, 8.9, -26.6, 10.5, 0.1, PAVE],
    [17.6, 22.2, 26, 24.6, 0.1, PAVE],
    [41.1, -20, 41.5, 47.5, 0.25, CONCRETE],
    [-41.5, 10.9, -41.1, 47.5, 0.25, CONCRETE],
    [-41.5, -20, -41.1, 8.5, 0.25, CONCRETE],
  ];
  for (const [x0, z0, x1, z1, y, c] of slabs) abox(out, 'stone', [x0, -1, z0], [x1, y, z1], c, { bottom: false });
  if (detail < 2) return;
  for (const x of [-22.95, -21.1]) abox(out, 'stone', [x, -0.5, 16.8], [x + 0.1, 0.16, 46.7], CONCRETE, { bottom: false });
}

function build(out, detail) {
  if (detail > 0) grounds(out, detail);
  for (const s of [-1, 1]) {
    tower(out, s, detail);
    nave(out, s, detail);
  }
  middle(out, detail);
  // The floor of the court and its posts of steel, lamps at night.
  abox(out, 'stone', [-12.1, -1.6, 11.2], [12.4, 1.5, 40], PAVE, { bottom: false });
  if (detail > 0)
    for (const x of [-8, 8.2])
      for (const z of [19.5, 26.5, 33.5]) {
        abox(out, 'trim', [x - 0.42, 1.5, z - 0.42], [x + 0.42, 1.85, z + 0.42], CONCRETE, { bottom: false });
        if (detail < 2) abox(out, 'trim', [x - 0.3, 1.85, z - 0.3], [x + 0.3, 6.4, z + 0.3], POST);
        else for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) abox(out, 'trim', [x + a * 0.2 - 0.12, 1.85, z + b * 0.2 - 0.12], [x + a * 0.2 + 0.12, 6.4, z + b * 0.2 + 0.12], POST);
        if (detail > 1) for (const y of [2.4, 3, 5.2, 5.8]) abox(out, 'trim', [x - 0.29, y, z - 0.29], [x + 0.29, y + 0.14, z + 0.29], POST);
      }
  sanctuary(out, detail);
  apse(out, detail);
  sacristy(out, detail);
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

