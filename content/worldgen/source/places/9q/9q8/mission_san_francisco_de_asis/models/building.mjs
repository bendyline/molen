/**
 * Mission San Francisco de Asis (Mission Dolores), San Francisco: the adobe church the Ohlone built and roofed by
 * 1791, white with stubby columns, a wooden gallery and three bells under a broad tiled gable, and beside it the
 * basilica of 1918, given its two unequal Churrigueresque towers and its frontispiece in 1926.
 *
 * Frame: +Z is the front on Dolores Street, +X north to 16th Street with the basilica, -X south to the walled
 * graveyard. Y = 0 is 23.0 m above sea level, a third of a metre below the sidewalk in front; the ground rises two
 * metres toward the back. Plan and heights from USGS lidar (2023) and OpenStreetMap; the fronts from photographs.
 */
export const surfaces = {
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'concrete_plain', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.85 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.8 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.5 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.2 },
};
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
const OVER = ['glass'];

const WHITE = rgb('e8e5dc'),
  PALE = rgb('ddd2be'),
  CREAM = rgb('d6cab5'),
  RECESS = rgb('bfb29c'),
  SASH = rgb('5b574e'),
  GLASS = rgb('3f5a66'),
  STAINED = rgb('4a7a8a'),
  DARK = rgb('28251f'),
  WOOD = rgb('3d342c'),
  TILE = rgb('97604b'),
  OLDTILE = rgb('8a6552'),
  COPPER = rgb('6fa697'),
  EAVE = rgb('48635b'),
  GOLD = rgb('cda23c'),
  BRICK = rgb('7f5648'),
  LEAF = rgb('4b4037'),
  REDWOOD = rgb('5c3b30'),
  STEP = rgb('b3aca0'),
  FLAT = rgb('b9b4aa'),
  BRONZE = rgb('57685c'),
  GREEN = rgb('6c7549'),
  SHADE = rgb('4d5a36'),
  FOREST = rgb('46532f'),
  PATH = rgb('bfb3a4'),
  MARBLE = rgb('cfcbc1'),
  GRANITE = rgb('9d9a92'),
  RUST = rgb('5b382c'),
  THATCH = rgb('6f5c45'),
  ROSE = rgb('a5383a');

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

/** A standing figure of stone, h high. */
function figure(out, slot, [x, z], y, h, color, detail) {
  if (detail < 2) return lathe(out, slot, [x, z], [[y, h * 0.2, h * 0.2], [y + h * 0.78, h * 0.17, h * 0.17], [y + h, h * 0.06, h * 0.06]], 4, color);
  if (detail < 3) return lathe(out, slot, [x, z], [[y, h * 0.23, h * 0.2], [y + h * 0.5, h * 0.17, h * 0.15], [y + h * 0.74, h * 0.2, h * 0.15], [y + h * 0.84, h * 0.06, h * 0.06], [y + h * 0.92, h * 0.09, h * 0.09], [y + h, h * 0.04, h * 0.04]], 6, color);
  lathe(out, slot, [x, z], [[y, h * 0.24, h * 0.2], [y + h * 0.1, h * 0.22, h * 0.18], [y + h * 0.38, h * 0.18, h * 0.16], [y + h * 0.56, h * 0.15, h * 0.13], [y + h * 0.7, h * 0.2, h * 0.14], [y + h * 0.8, h * 0.18, h * 0.12], [y + h * 0.84, h * 0.06, h * 0.06]], 10, color);
  // A fold of the cloak and the bent arm.
  lathe(out, slot, [x + h * 0.08, z + h * 0.07], [[y + h * 0.05, h * 0.1, h * 0.1], [y + h * 0.62, h * 0.08, h * 0.08], [y + h * 0.7, h * 0.02, h * 0.02]], 6, color);
  lathe(out, slot, [x, z], [[y + h * 0.83, h * 0.045, h * 0.045], [y + h * 0.89, h * 0.08, h * 0.08], [y + h * 0.95, h * 0.08, h * 0.08], [y + h, h * 0.03, h * 0.03]], 8, color, { capBottom: true });
}

const spread = (a, b, n) => Array.from({ length: n }, (_, i) => a + ((b - a) * (i + 0.5)) / n);
const xz = ([x, , z]) => [x, z];
/** The same facade moved out by d. */
const shift = (F, d) => facade(xz(F.P(0, 0, d)), F.along);
const STEPS = [2, 3, 4, 10];

/** An arched opening in a wall that is already pierced: what closes it at the back, and its floor. */
function closed(out, F, { u, half, low, spring }, depth, color, detail, glass = 'glass') {
  pane(out, glass, shift(F, -depth), arch({ u, half: half + 0.08, low: low - 0.05, spring, round: true }, STEPS[detail]), 0, color);
  if (detail > 1) fbox(out, 'trim', F, u - half - 0.05, u + half + 0.05, low - 0.25, low, -depth - 0.05, 0.02, STEP);
}
/** A pierced wall whose openings are niches or windows at one depth. */
function openings(out, slot, F, [u0, u1, y0, y1], list, depth, color, detail, back, inside = color) {
  let y = y0;
  const low = list[0].low;
  if (low > y0) {
    flat(out, slot, F, u0, u1, y0, low, 0, color);
    y = low;
  }
  arcade(out, slot, F, u0, u1, y, y1, list, 0, depth, STEPS[detail], color, inside);
  for (const o of list) closed(out, F, o, depth, back, detail, back === inside ? 'trim' : 'glass');
}
/** A raised frame round an arched opening. */
function frame(out, F, { u, half, low, spring }, w, d, color, detail) {
  if (detail < 2) return;
  const n = STEPS[detail];
  const a = arch({ u, half, low, spring, round: true }, n),
    b = arch({ u, half: half + w, low, spring, round: true }, n);
  band(out, 'trim', F, a, b, d, color);
  reveal(out, 'trim', F, b, b, 0, d, color);
  reveal(out, 'trim', F, a, a, d, 0, color);
}
/** A round shield with a boss, standing out from a wall. */
function shield(out, F, u, y, r, d, detail, color = PALE) {
  if (detail < 2) return;
  const n = detail > 2 ? 12 : 6;
  const rim = (k, e) => Array.from({ length: n }, (_, i) => F.P(u + r * k * 0.82 * Math.cos((i / n) * 6.28318), y + r * k * Math.sin((i / n) * 6.28318), e));
  const [a, b, c] = [rim(1, 0), rim(0.9, d), rim(0.55, d * 1.6)];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    if (detail < 3) quad4(out, 'trim', a[i], a[j], c[j], c[i], color);
    else {
      quad4(out, 'trim', a[i], a[j], b[j], b[i], color);
      quad4(out, 'trim', b[i], b[j], c[j], c[i], color);
    }
  }
  fan(out, 'trim', c, color);
}
/** An ornate pilaster: a strip with a base, a cap and carved knots up its face. */
function strip2(out, F, u, w, y, Y, d, detail) {
  if (detail < 1) return;
  fbox(out, 'trim', F, u - w / 2, u + w / 2, y, Y, 0, d, PALE, { bottom: detail > 1 });
  if (detail < 2) return;
  fbox(out, 'trim', F, u - w * 0.68, u + w * 0.68, Y - w * 0.6, Y, 0, d + 0.1, PALE, { bottom: true });
  if (detail < 3) return;
  fbox(out, 'trim', F, u - w * 0.62, u + w * 0.62, y, y + w * 0.7, 0, d + 0.08, PALE);
  const n = Math.max(1, Math.round((Y - y) / (w * 1.9)));
  for (const c of spread(y + w * 0.7, Y - w * 0.6, n)) fbox(out, 'trim', F, u - w * 0.34, u + w * 0.34, c - w * 0.42, c + w * 0.42, d - 0.02, d + 0.1, CREAM, { bottom: true });
}
const urn = (out, at, y, h, r, detail) => {
  if (detail < 1) return;
  if (detail < 2) return lathe(out, 'trim', at, [[y, r, r], [y + h, r * 0.2, r * 0.2]], 4, PALE);
  if (detail < 3) return lathe(out, 'trim', at, [[y, r * 0.55, r * 0.55], [y + h * 0.52, r, r], [y + h, r * 0.12, r * 0.12]], 4, PALE);
  lathe(out, 'trim', at, [[y, r * 0.7, r * 0.7], [y + h * 0.2, r * 0.45, r * 0.45], [y + h * 0.5, r, r], [y + h * 0.66, r * 0.55, r * 0.55], [y + h * 0.8, r * 0.6, r * 0.6], [y + h, r * 0.1, r * 0.1]], 8, PALE);
};

/** The old church, its axis a little askew to the basilica's: u across the front, d out of it. */
const M = facade([-5.55, 33.7], [0.99947, -0.0325]);
const LONG = 45;
/** The height of the tiled roof over the point u, at depth d: it sags toward the back. */
const old = (u, d) => 11.2 + Math.min(0, d) * 0.02 - Math.abs(u) * (0.372 - Math.min(0, d) * -0.0008);

function chapel(out, detail) {
  const top = (u, d) => old(u, d) - 0.3;
  // Side walls and the back gable.
  for (const s of [-1, 1]) {
    const v = [M.P(s * 5.1, -1.2, s > 0 ? 0 : -LONG), M.P(s * 5.1, -1.2, s > 0 ? -LONG : 0), M.P(s * 5.1, top(5.1, s > 0 ? -LONG : 0), s > 0 ? -LONG : 0), M.P(s * 5.1, top(5.1, s > 0 ? 0 : -LONG), s > 0 ? 0 : -LONG)];
    quad4(out, 'wall', ...v, WHITE);
  }
  fan(out, 'wall', [M.P(5.1, -1.2, -LONG), M.P(-5.1, -1.2, -LONG), M.P(-5.1, top(5.1, -LONG), -LONG), M.P(0, top(0, -LONG), -LONG), M.P(5.1, top(5.1, -LONG), -LONG)], WHITE);
  // The roof: tiles over dark boards, wide of the walls and out over the gallery.
  const [f, b, w, t] = [1.5, -LONG - 0.6, 7.25, 0.26];
  for (const s of [-1, 1]) {
    const p = (u, d, k) => M.P(s * u, old(u, d) - k, d);
    const faces = [
      ['roof', [p(0, f, 0), p(w, f, 0), p(w, b, 0), p(0, b, 0)], OLDTILE],
      ['wood', [p(0, b, t), p(w, b, t), p(w, f, t), p(0, f, t)], WOOD],
      ['roof', [p(w, f, 0), p(w, f, t), p(w, b, t), p(w, b, 0)], OLDTILE],
      ['roof', [p(0, f, 0), p(0, f, t), p(w, f, t), p(w, f, 0)], OLDTILE],
      ['roof', [p(w, b, 0), p(w, b, t), p(0, b, t), p(0, b, 0)], OLDTILE],
    ];
    for (const [slot, v, color] of faces) quad4(out, slot, ...(s > 0 ? v : v.reverse()), color);
    if (detail < 2) continue;
    // Purlins under the front eave, rafters under the long ones.
    for (const u of [0.35, 2.5, 5, 6.7]) fbox(out, 'wood', M, s * u - 0.13, s * u + 0.13, old(u, 0) - 0.62, old(u, 0) - t - 0.02, -0.1, 1.4, WOOD, { bottom: true });
    if (detail < 3) continue;
    for (let d = -1.5; d > -LONG; d -= 1.5) {
      const q = (u, k, e) => M.P(s * u, old(u, d) - t - k, d + e);
      const [a, c] = s > 0 ? [0.09, -0.09] : [-0.09, 0.09];
      quad4(out, 'wood', q(5.1, 0.2, a), q(5.1, 0.2, c), q(7.1, 0.2, c), q(7.1, 0.2, a), WOOD);
      quad4(out, 'wood', q(5.1, 0.2, a), q(7.1, 0.2, a), q(7.1, -0.02, a), q(5.1, -0.02, a), WOOD);
      quad4(out, 'wood', q(7.1, 0.2, c), q(5.1, 0.2, c), q(5.1, -0.02, c), q(7.1, -0.02, c), WOOD);
      quad4(out, 'wood', q(7.1, 0.2, a), q(7.1, 0.2, c), q(7.1, -0.02, c), q(7.1, -0.02, a), WOOD);
    }
    // The small high windows of the nave.
    const S = s > 0 ? wallFace(xz(M.P(5.1, 0, 0)), xz(M.P(5.1, 0, -LONG))) : wallFace(xz(M.P(-5.1, 0, -LONG)), xz(M.P(-5.1, 0, 0)));
    for (const u of s > 0 ? [7, 15, 27] : [18, 30, 38]) {
      flat(out, 'glass', S, u - 0.5, u + 0.5, 5.5, 6.7, 0.05, DARK);
      fbox(out, 'wood', S, u - 0.8, u + 0.8, 6.7, 6.9, 0, 0.08, WOOD, { bottom: true });
    }
  }
  if (detail > 1) for (const [d, u] of [[f - 0.2, 0]]) fbox(out, 'roof', M, u - 0.16, u + 0.16, old(0, 0) - 0.06, old(0, 0) + 0.12, -LONG * 0.02, d, OLDTILE);
  front(out, detail);
}

/** The front of the old church. */
function front(out, detail) {
  const door = { u: 0, half: 1.12, low: 1.2, spring: 3.55 };
  flat(out, 'wall', M, -5.1, 5.1, -1.2, 1.2, 0, WHITE);
  openings(out, 'wall', M, [-5.1, 5.1, 1.2, 7.9], [door], 0.55, WHITE, detail, WOOD);
  // The bells' openings under the gable.
  const bells = [-1.95, 1.95].map((u) => ({ u, half: 0.42, low: 7.9, spring: 8.85 }));
  const rect = 0.38;
  if (detail < 1) flat(out, 'wall', M, -5.1, 5.1, 7.9, 9.35, 0, WHITE);
  else {
    openings(out, 'wall', M, [-5.1, -rect, 7.9, 9.35], [bells[0]], 0.7, WHITE, detail, DARK);
    openings(out, 'wall', M, [rect, 5.1, 7.9, 9.35], [bells[1]], 0.7, WHITE, detail, DARK);
    flat(out, 'wall', M, -rect, rect, 7.9, 8.2, 0, WHITE);
    flat(out, 'glass', M, -rect, rect, 8.2, 9.35, -0.7, DARK);
    for (const [a, z] of [[-rect, [0, -0.7]], [rect, [-0.7, 0]]]) quad4(out, 'wall', M.P(a, 8.2, z[0]), M.P(a, 8.2, z[1]), M.P(a, 9.35, z[1]), M.P(a, 9.35, z[0]), WHITE);
    quad4(out, 'wall', M.P(-rect, 8.2, 0), M.P(rect, 8.2, 0), M.P(rect, 8.2, -0.7), M.P(-rect, 8.2, -0.7), WHITE);
  }
  fan(out, 'wall', [M.P(-5.1, 9.35, 0), M.P(5.1, 9.35, 0), M.P(4.6, 9.45, 0), M.P(0, 10.95, 0), M.P(-4.6, 9.45, 0)], WHITE);
  for (const s of [-1, 1]) {
    // The great plinths, the columns on them, and the buttressed corner.
    const [a, b] = s > 0 ? [1.3, 5.7] : [-5.7, -1.3];
    const block = (u0, u1, y, Y, d, k) => {
      const lo = [M.P(u0, y, 0), M.P(u0, y, d), M.P(u1, y, d), M.P(u1, y, 0)],
        hi = [M.P(u0 + k, Y, 0), M.P(u0 + k, Y, d - k), M.P(u1 - k, Y, d - k), M.P(u1 - k, Y, 0)];
      for (let i = 0; i < 3; i++) quad4(out, 'wall', lo[i], lo[i + 1], hi[i + 1], hi[i], WHITE);
      quad4(out, 'wall', hi[0], hi[1], hi[2], hi[3], WHITE);
    };
    if (detail > 0) block(a - 0.02, b + 0.02, -1.2, 0.75, 1.55, 0.08);
    block(a, b, detail > 0 ? 0.7 : -1.2, 2.45, 1.4, 0.14);
    if (detail > 0) block(a + 0.1, b - 0.1, 2.4, 2.62, 1.3, 0.02);
    for (const u of detail > 0 ? [2.65, 4.1] : []) {
      const at = xz(M.P(s * u, 0, 0.72));
      if (detail > 1) abox(out, 'wall', [at[0] - 0.55, 2.55, at[1] - 0.55], [at[0] + 0.55, 2.95, at[1] + 0.55], WHITE, { bottom: false });
      lathe(out, 'wall', at, detail > 1 ? [[2.95, 0.5, 0.5], [3.1, 0.5, 0.5], [3.2, 0.42, 0.42], [5.55, 0.37, 0.37], [5.62, 0.48, 0.48], [5.8, 0.48, 0.48]] : [[2.6, 0.42, 0.42], [6.05, 0.38, 0.38]], [4, 5, 8, 16][detail], WHITE, { capTop: false });
      if (detail > 1) abox(out, 'wall', [at[0] - 0.52, 5.78, at[1] - 0.52], [at[0] + 0.52, 6.05, at[1] + 0.52], WHITE);
    }
    const c = xz(M.P(s * 5.1, 0, 0));
    hip(out, 'wall', [Math.min(c[0], c[0] + s * 1.25), c[1] - 1.9, Math.max(c[0], c[0] + s * 1.25), c[1] - 0.05], -1.2, [Math.min(c[0], c[0] + s * 0.06), c[1] - 1.7, Math.max(c[0], c[0] + s * 0.06), c[1] - 0.1], 7.2, WHITE);
    if (detail < 1) continue;
    // The little order of the gable in its three steps.
    for (const [u, Y] of [[1.2, 10.05], [2.75, 9.5], [4.2, 8.55]]) {
      const v = s * u;
      if (detail < 2) {
        fbox(out, 'wall', M, v - 0.26, v + 0.26, 7, Y, 0, 0.25, WHITE);
        continue;
      }
      lathe(out, 'wall', xz(M.P(v, 0, 0.08)), [[7.2, 0.27, 0.27], [Y - 0.4, 0.25, 0.25]], detail > 2 ? 12 : 7, WHITE, { capTop: false });
      for (const [w, y0, y1, d] of [[0.42, 6.3, 7.25, 0.42], [0.34, Y - 0.42, Y - 0.2, 0.36], [0.46, Y - 0.22, Y, 0.46]]) fbox(out, 'wall', M, v - w, v + w, y0, y1, 0, d, WHITE, { bottom: true });
    }
    if (detail > 1) for (const [u, y] of [[3.35, 9], [3.7, 8.75]]) fbox(out, 'wall', M, s * u - 0.22, s * u + 0.22, y - 0.3, y, 0, 0.16, WHITE, { bottom: true });
  }
  // The door in its arch, the brick steps, and the wooden gallery.
  frame(out, M, { ...door }, 0.42, 0.22, WHITE, detail);
  if (detail > 1) {
    for (const s of [-1, 1]) fbox(out, 'wall', M, s * 1.34 - 0.26, s * 1.34 + 0.26, 3.4, 3.62, 0, 0.32, WHITE, { bottom: true });
    const D = shift(M, -0.55);
    flat(out, 'glass', D, -0.03, 0.03, 1.2, 4.6, 0.05, DARK);
    if (detail > 2) for (const s of [-1, 1]) for (const y of [1.45, 2.3, 3.15]) fbox(out, 'wood', D, s * 0.55 - 0.36, s * 0.55 + 0.36, y, y + 0.68, 0, 0.06, LEAF, { bottom: true });
    flight(out, 'trim', M, -1.25, 1.25, 0.2, 1.2, 0, 1.75, detail > 2 ? 5 : 3, BRICK, -1.2);
    shield(out, M, 0, 5.35, 0.42, 0.08, detail, WHITE);
  }
  fbox(out, 'wood', M, -5.35, 5.35, 6.02, 6.3, -0.02, 1.4, WOOD, { bottom: true });
  if (detail < 2) {
    fbox(out, 'wood', M, -5.3, 5.3, 6.95, 7.3, 1.28, 1.38, WOOD, { bottom: true });
  } else {
    for (const [y, h] of [[6.42, 0.08], [7.22, 0.1]]) {
      fbox(out, 'wood', M, -5.32, 5.32, y, y + h, 1.27, 1.38, WOOD, { bottom: true });
      for (const s of [-1, 1]) fbox(out, 'wood', M, s * 5.27 - 0.05, s * 5.27 + 0.05, y, y + h, 0, 1.3, WOOD, { bottom: true });
    }
    for (const u of spread(-5.32, 5.32, detail > 2 ? 27 : 9)) fbox(out, 'wood', M, u - 0.04, u + 0.04, 6.28, 7.24, 1.29, 1.36, WOOD);
    for (const u of [-4.1, -2.65, 0, 2.65, 4.1]) fbox(out, 'wood', M, u - 0.13, u + 0.13, 5.86, 6.04, 0, 1.55, WOOD, { bottom: true });
    fbox(out, 'wood', M, -0.5, 0.5, 6.3, 7.35, 0, 0.06, WOOD);
    for (const o of bells) bell(out, o.u, 8.95, detail);
    bell(out, 0, 9.2, detail);
  }
  // The cross on the ridge.
  if (detail > 0) {
    fbox(out, 'wood', M, -0.09, 0.09, 11, 13.2, 1, 1.18, WOOD);
    fbox(out, 'wood', M, -0.6, 0.6, 12.42, 12.6, 1, 1.18, WOOD, { bottom: true });
  }
}
function bell(out, u, y, detail) {
  lathe(out, 'metal', xz(M.P(u, 0, -0.28)), [[y - 0.72, 0.3, 0.3], [y - 0.6, 0.24, 0.24], [y - 0.25, 0.17, 0.17], [y - 0.08, 0.04, 0.04]], detail > 2 ? 10 : 6, BRONZE, { capBottom: true });
}

/** A white wall with a coping of tiles from a to b, its top at ya and yb. */
function yard(out, a, b, ya, yb, detail) {
  const F = wallFace(a, b);
  const p = (u, y, d) => F.P(u, y, d),
    l = F.length;
  quad4(out, 'wall', p(0, -1.2, 0), p(l, -1.2, 0), p(l, yb, 0), p(0, ya, 0), WHITE);
  quad4(out, 'wall', p(l, -1.2, -0.45), p(0, -1.2, -0.45), p(0, ya, -0.45), p(l, yb, -0.45), WHITE);
  for (const [u, y, s] of detail > 0 ? [[0, ya, 1], [l, yb, -1]] : []) {
    const v = [p(u, -1.2, -0.45), p(u, -1.2, 0), p(u, y, 0), p(u, y, -0.45)];
    quad4(out, 'wall', ...(s > 0 ? v : v.reverse()), WHITE);
  }
  const e = detail > 0 ? 0.16 : 0;
  quad4(out, 'roof', p(0, ya, e), p(l, yb, e), p(l, yb + 0.26, -0.225), p(0, ya + 0.26, -0.225), TILE);
  quad4(out, 'roof', p(l, yb, -0.45 - e), p(0, ya, -0.45 - e), p(0, ya + 0.26, -0.225), p(l, yb + 0.26, -0.225), TILE);
  if (detail < 1) return;
  quad4(out, 'roof', p(l, yb, e), p(0, ya, e), p(0, ya, -0.45 - e), p(l, yb, -0.45 - e), TILE);
  tri(out, 'roof', p(0, ya, -0.45 - e), p(0, ya, e), p(0, ya + 0.26, -0.225), TILE);
  tri(out, 'roof', p(l, yb, e), p(l, yb, -0.45 - e), p(l, yb + 0.26, -0.225), TILE);
}

/** The museum's lean-to at the left of the front, the passage at its right, and the walls of the graveyard. */
function court(out, detail) {
  const [x0, x1, z0, z1] = [-16.3, -10.7, 22, 32.1];
  const Y = (x) => 4 + ((x - x0) / (x1 - x0)) * 1.75;
  const F = south(z1);
  const doors = [{ u: -14.95, half: 0.52, low: 1.15, spring: 2.65 }, { u: -12.45, half: 0.5, low: 1.15, spring: 2.65 }];
  flat(out, 'wall', F, x0, x1, -1.2, 1.15, 0, WHITE);
  if (detail < 2) flat(out, 'wall', F, x0, x1, 1.15, 3.9, 0, WHITE);
  else openings(out, 'wall', F, [x0, x1, 1.15, 3.9], doors, 0.4, WHITE, detail, WOOD);
  tri(out, 'wall', [x0, 3.9, z1], [x1, 3.9, z1], [x1, Y(x1) - 0.1, z1], WHITE);
  flat(out, 'wall', west(x0), z0, z1, -1.2, 3.95, 0, WHITE);
  fan(out, 'wall', [[x1, -1.2, z0], [x0, -1.2, z0], [x0, 3.9, z0], [x1, Y(x1) - 0.1, z0]], WHITE);
  const p = (x, z, k) => [x, Y(x) - k, z];
  const [a, b, c, d] = [x0 - 0.45, x1, z0 - 0.3, z1 + 0.45];
  quad4(out, 'roof', p(a, d, -0.12), p(b, d, -0.12), p(b, c, -0.12), p(a, c, -0.12), OLDTILE);
  quad4(out, 'wood', p(a, c, 0.06), p(b, c, 0.06), p(b, d, 0.06), p(a, d, 0.06), WOOD);
  quad4(out, 'roof', p(a, d, 0.06), p(b, d, 0.06), p(b, d, -0.12), p(a, d, -0.12), OLDTILE);
  quad4(out, 'roof', p(a, c, 0.06), p(a, d, 0.06), p(a, d, -0.12), p(a, c, -0.12), OLDTILE);
  quad4(out, 'roof', p(b, c, 0.06), p(a, c, 0.06), p(a, c, -0.12), p(b, c, -0.12), OLDTILE);
  if (detail > 1) {
    flight(out, 'trim', F, -15.95, -11.7, 0.15, 1.15, 0, 1.6, detail > 2 ? 5 : 3, BRICK, -1.2);
    fbox(out, 'wood', F, -14.05, -13.25, 2.15, 3.05, 0, 0.07, DARK, { bottom: true });
  }
  // The passage between the churches.
  if (detail > 0) yard(out, [-0.3, 27], [2.8, 27], 4.2, 4.2, detail);
  if (detail > 1) flat(out, 'wood', south(27), 0.6, 1.6, 1, 3, 0.06, WOOD);
  // The graveyard: street, lane and back.
  yard(out, [-35.8, 33.5], [x0 + 0.2, 33.5], 2.25, 2.3, detail);
  yard(out, [-39.3, 0], [-35.8, 33.5], 2.9, 2.25, detail);
  yard(out, [-41.7, -27], [-39.3, 0], 3.55, 2.9, detail);
  yard(out, [-3.4, -27], [-41.7, -27], 3.6, 3.55, detail);
  if (detail > 1) for (const [x, z] of [[-35.8, 33.3], [-16.4, 33.3]]) {
    abox(out, 'wall', [x - 0.4, -1.2, z - 0.4], [x + 0.4, 2.75, z + 0.4], WHITE, { bottom: false });
    hip(out, 'roof', [x - 0.5, z - 0.5, x + 0.5, z + 0.5], 2.74, [x, z, x, z], 3.1, TILE, { top: false });
  }
}

/** The graveyard's ground: from one metre over the sidewalk at the street to the level of the lane at the back. */
const soil = (x, z) => (z > 10 ? 1.36 - (z - 10) * 0.0102 : 1.36 + (10 - z) * 0.0173) + (x + 40) * 0.0085 + Math.max(0, x + 10.9) * 0.025;
/** A number from 0 to 1 that is always the same for the same i. */
const any = (i) => ((i * i * 31 + i * 7919 + 17) % 997) / 997;
const PATHS = [
  [[-13.9, 21.4], [-14.1, 10], [-14.5, -13.4]],
  [[-17.4, 31.6], [-17.4, 21.4]],
  [[-34.6, 30], [-17.4, 30]],
  [[-31, 30], [-30.5, 22.6], [-26, 22], [-20.5, 20.7], [-13.9, 21]],
  [[-26, 22], [-27.6, 10], [-25.6, -3]],
  [[-25.6, -3], [-14.3, -3]],
  [[-25.6, -3], [-23.6, -11], [-25.4, -18]],
  [[-23.6, -11.6], [-14.5, -12.8], [-10.9, -13.1], [-4.4, -13.6]],
];
/** How far the point is from the nearest path. */
const offPath = (x, z) => Math.min(...PATHS.flatMap((p) => p.slice(1).map((b, i) => {
  const a = p[i],
    [dx, dz] = [b[0] - a[0], b[1] - a[1]],
    t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t);
})));
/** Trees as [x, z, height, radius, foot of the crown]: the grove on the lane, the redwood, broad ones at the back, the yews. */
const TREES = [
  [-35.4, -10.6, 21, 3.5, 0.1], [-33.8, 0.4, 22.5, 3.9, 0.1], [-33.2, 11, 23.5, 3.7, 0.1], [-19.8, 11.6, 25, 4.3, 0.13],
  [-36, -22, 10.5, 3.9, 0.3], [-30.4, -19.5, 10.5, 4, 0.3], [-12.6, -18, 9.5, 4, 0.3], [-35, 22.6, 5, 1.7, 0.35], [-20.6, 31.6, 4.6, 1.6, 0.35],
  [-16.3, 0.6, 6.2, 1.15, 0.04], [-16.2, 6, 5.6, 1, 0.04],
];
/** A crown of ragged rings on its trunk: narrow and in tiers when it is tall, round when it is low. */
function tree(out, [x, z, h, r, foot], seed, detail) {
  const tall = h > 15,
    y = soil(x, z),
    n = [4, 5, 5, 10][detail],
    rows = [2, 3, tall ? 6 : 3, tall ? 17 : 8][detail];
  if (foot > 0.05 && detail > 0) lathe(out, 'wood', [x, z], [[y - 0.3, 0.05 * r + 0.12, 0.05 * r + 0.12], [y + h * (foot + 0.15), 0.1, 0.1]], detail > 2 ? 6 : 3, LEAF, { capTop: false });
  const ring = (k) => {
    const t = k / rows,
      full = tall ? Math.min(1, 0.62 + t * 2) * Math.pow(Math.max(0, 1 - t), 0.5) * 1.05 : Math.sqrt(Math.max(0, 1 - Math.pow(2 * t - 0.9, 2) * 0.82));
    const tier = detail > 2 && k % 2 ? 0.86 : 1;
    return Array.from({ length: n }, (_, i) => {
      const a = ((i + (k % 2) * 0.5) / n) * 6.28318,
        q = r * full * tier * (detail > 0 ? 0.74 + 0.48 * any(seed * 71 + k * 13 + i) : 0.95);
      return [x + q * Math.cos(a), y + h * (foot + (1 - foot) * t) + (detail > 1 && k > 0 ? (h / rows) * 0.42 * (any(seed * 37 + k * 29 + i * 3) - 0.5) : 0), z - q * Math.sin(a)];
    });
  };
  const rings = Array.from({ length: rows }, (_, k) => ring(k));
  fan(out, 'trim', rings[0].slice().reverse(), SHADE);
  for (let k = 0; k + 1 < rows; k++)
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n,
        color = detail > 1 && any(seed * 7 + k * 5 + i) > 0.55 ? SHADE : FOREST;
      const [a, b] = [rings[k], rings[k + 1]];
      if (k % 2) {
        tri(out, 'trim', a[i], a[j], b[j], color);
        tri(out, 'trim', a[i], b[j], b[i], color);
      } else {
        tri(out, 'trim', a[i], a[j], b[i], color);
        tri(out, 'trim', a[j], b[j], b[i], color);
      }
    }
  const top = [x, y + h, z],
    last = rings[rows - 1];
  for (let i = 0; i < n; i++) tri(out, 'trim', last[i], last[(i + 1) % n], top, FOREST);
}
/** A slab of the outline given, standing in the ground: its front and back and its edge. */
function slab(out, F, half, h, t, y, color, detail) {
  const top = detail > 2 ? [[1, 0.72], [0.8, 0.9], [0.42, 0.98], [0, 1], [-0.42, 0.98], [-0.8, 0.9], [-1, 0.72]] : [[1, 0.78], [0, 1], [-1, 0.78]];
  const v = [[-1, -0.2], [1, -0.2], ...top].map(([u, k]) => [u * half, y + k * h]);
  fan(out, 'trim', v.map(([u, k]) => F.P(u, k, t)), color);
  fan(out, 'trim', v.map(([u, k]) => F.P(u, k, -t)).reverse(), color);
  v.slice(1).forEach(([u, k], i) => {
    const [w, l] = v[(i + 2) % v.length];
    quad4(out, 'trim', F.P(u, k, t), F.P(u, k, -t), F.P(w, l, -t), F.P(w, l, t), color);
  });
}
/** A headstone or a cross; which one, its size and how it is turned come from the number i. */
function stone(out, x, z, i, detail) {
  const y = soil(x, z),
    turned = any(i * 3 + 1) > 0.7,
    lean = (any(i * 5 + 2) - 0.5) * 0.3;
  const F = facade([x, z], turned ? [lean, -1] : [1, lean]);
  const color = [MARBLE, MARBLE, GRANITE, STEP][Math.floor(any(i * 11 + 3) * 4)];
  const h = 0.85 + 0.6 * any(i * 13 + 5),
    half = 0.26 + 0.12 * any(i * 17 + 7);
  if (any(i * 19 + 11) > 0.8) {
    fbox(out, 'trim', F, -0.09, 0.09, y - 0.2, y + h * 1.3, -0.08, 0.08, color);
    fbox(out, 'trim', F, -0.34, 0.34, y + h * 0.85, y + h * 0.85 + 0.17, -0.07, 0.07, color, { bottom: true });
  } else slab(out, F, half, h, 0.07, y, color, detail);
  if (detail > 2) fbox(out, 'trim', F, -half - 0.1, half + 0.1, y - 0.2, y + 0.14, -0.2, 0.2, color);
}
/** An iron fence round a plot against the church's wall, on its kerb. */
function plot(out, z0, z1, detail) {
  const [x0, x1, y] = [-13.15, -11.1, soil(-12, (z0 + z1) / 2)];
  abox(out, 'trim', [x0, y - 0.6, z0], [x1, y + 0.3, z1], STEP, { bottom: false });
  if (detail < 3) return;
  abox(out, 'trim', [x0 + 0.25, y, z0 + 0.25], [x1, y + 0.36, z1 - 0.25], SHADE, { bottom: false });
  for (const F of [facade([x0 + 0.12, z0], [0, 1]), facade([x0, z0 + 0.12], [-1, 0]), facade([x0, z1 - 0.12], [1, 0])]) {
    const [a, b] = Math.abs(F.along[1]) > 0.5 ? [0, z1 - z0] : F.along[0] > 0 ? [0.1, 1.7] : [-1.7, -0.1];
    for (const k of [0.45, 1.05]) fbox(out, 'metal', F, a, b, y + k, y + k + 0.05, -0.025, 0.025, RUST, { bottom: true });
    for (const u of spread(a, b, Math.round((b - a) / 0.32))) fbox(out, 'metal', F, u - 0.025, u + 0.025, y + 0.28, y + 1.25, -0.02, 0.02, RUST);
    for (const u of [a, b]) fbox(out, 'metal', F, u - 0.06, u + 0.06, y + 0.28, y + 1.45, -0.06, 0.06, RUST);
  }
}
const TOMBS = [[-17.6, -10.6, 2.3, 1.2, 1.1], [-25.8, -6.4, 1, 2.1, 0.9], [-23.6, -4.8, 2, 1, 0.8], [-19, -6.2, 1.9, 0.9, 0.85], [-29, 26.4, 1, 2, 0.8], [-20.4, 26, 2, 1, 0.9]];
const URNS = [[-15.4, -5.2], [-15.5, 3.4], [-22.8, 24.4], [-27.4, 28.4], [-18.4, -4.4]];
const SERRA = [-21.3, 0.4];

/** The walled graveyard: green ground and paths, stones, monuments, roses and trees. */
function garden(out, detail) {
  const ground = (points, color, lift = 0) => fan(out, 'trim', points.map(([x, z]) => [x, soil(x, z) + lift, z]), color);
  ground([[-35.5, 33.25], [-16.2, 33.25], [-16.2, 22.1], [-16.2, 10], [-38, 10]], GREEN);
  ground([[-16.2, 22.1], [-10.9, 22.1], [-10.9, 10], [-16.2, 10]], GREEN);
  ground([[-38, 10], [-16.2, 10], [-10.9, 10], [-10.9, -11], [-10.9, -26.75], [-41.4, -26.75], [-39.05, 0]], GREEN);
  ground([[-10.9, -11], [2.3, -11], [2.3, -16], [-3.5, -16], [-10.9, -16]], GREEN);
  ground([[-10.9, -16], [-3.5, -16], [-3.5, -26.75], [-10.9, -26.75]], GREEN);
  quad4(out, 'trim', [-2.4, 0, -11], [2.3, 0, -11], [2.3, soil(2.3, -11), -11], [-2.4, soil(-2.4, -11), -11], GREEN);
  for (const [i, t] of TREES.entries()) if (detail > 1 || (detail > 0 ? t[3] > 1.2 : t[2] > 15)) tree(out, t, i, detail);
  if (detail < 1) return;
  for (const [k, p] of PATHS.entries()) {
    const w = 0.75,
      lift = 0.05 + (k % 3) * 0.012;
    p.slice(1).forEach((b, i) => {
      const a = p[i],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const [u, v] = [((b[0] - a[0]) / l) * w, ((b[1] - a[1]) / l) * w];
      ground([[a[0] - v - u * 0.4, a[1] + u - v * 0.4], [b[0] - v + u * 0.4, b[1] + u + v * 0.4], [b[0] + v + u * 0.4, b[1] - u + v * 0.4], [a[0] + v - u * 0.4, a[1] - u - v * 0.4]], PATH, lift);
    });
  }
  if (detail < 2) return;
  for (const [z0, z1] of [[15.4, 19.6], [10.6, 14.8], [4.2, 8.4], [-2.4, 2], [-8.6, -4.6]]) plot(out, z0, z1, detail);
  // The tall tapering monument against the wall, box tombs, urns, and the two figures.
  const wall = soil(-12, 12);
  abox(out, 'trim', [-12.65, wall, 12.2], [-11.65, wall + 1.1, 13.2], MARBLE, { bottom: false });
  hip(out, 'trim', [-12.45, 12.4, -11.85, 13], wall + 1.1, [-12.3, 12.55, -12, 12.85], wall + 4.3, MARBLE);
  for (const [x, z, a, b, h] of TOMBS) {
    const y = soil(x, z);
    abox(out, 'trim', [x - a / 2, y - 0.3, z - b / 2], [x + a / 2, y + h, z + b / 2], MARBLE, { bottom: false });
    if (detail > 2) abox(out, 'trim', [x - a / 2 - 0.12, y + h - 0.02, z - b / 2 - 0.12], [x + a / 2 + 0.12, y + h + 0.14, z + b / 2 + 0.12], MARBLE);
  }
  for (const [x, z] of URNS) {
    const y = soil(x, z);
    abox(out, 'trim', [x - 0.3, y - 0.3, z - 0.3], [x + 0.3, y + 1.05, z + 0.3], STEP, { bottom: false });
    if (detail > 2) abox(out, 'trim', [x - 0.38, y + 1, z - 0.38], [x + 0.38, y + 1.13, z + 0.38], STEP);
    urn(out, [x, z], y + 1.1, 0.75, 0.24, detail);
  }
  const [sx, sz] = SERRA,
    sy = soil(sx, sz);
  lathe(out, 'trim', SERRA, [[sy - 0.3, 0.72, 0.72], [sy + 0.8, 0.68, 0.68], [sy + 0.95, 0.5, 0.5]], detail > 2 ? 12 : 6, GRANITE);
  figure(out, 'trim', SERRA, sy + 0.93, 2.1, GRANITE, detail);
  // His wide sleeves and hood.
  if (detail > 2)
    for (const s of [-1, 1]) {
      const S = facade(SERRA, [0.7, -0.7]);
      fbox(out, 'trim', S, s * 0.38 - 0.1, s * 0.38 + 0.1, sy + 1.75, sy + 2.58, -0.12, 0.16, GRANITE, { bottom: true });
      fbox(out, 'trim', S, s * 0.24 - 0.16, s * 0.24 + 0.16, sy + 2.4, sy + 2.68, -0.18, 0.17, GRANITE, { bottom: true });
    }
  const vy = soil(-19.6, 3);
  abox(out, 'trim', [-20, vy - 0.3, 2.6], [-19.2, vy + 1.1, 3.4], MARBLE, { bottom: false });
  figure(out, 'trim', [-19.6, 3], vy + 1.08, 1.5, MARBLE, detail);
  // The reed house of the Ohlone.
  const hut = [-30.2, -5.6],
    hy = soil(...hut);
  const tiers = detail > 2 ? [[-0.2, 1.5], [0.5, 1.5], [0.5, 1.38], [1.2, 1.3], [1.2, 1.16], [1.8, 1], [1.8, 0.84], [2.35, 0.58], [2.35, 0.42], [2.75, 0.1]] : [[-0.2, 1.5], [1.2, 1.25], [2.3, 0.6], [2.75, 0.1]];
  lathe(out, 'wood', hut, tiers.map(([k, r]) => [hy + k, r, r]), detail > 2 ? 14 : 7, THATCH);
  fbox(out, 'wood', facade(hut, [-0.7, -0.7]), -0.42, 0.42, hy - 0.2, hy + 1.25, 0.9, 1.62, DARK);
  // The stones, between the paths and clear of the trees.
  const busy = [...TOMBS, ...URNS, SERRA, [-19.6, 3], hut, ...TREES.map(([x, z]) => [x, z])];
  let i = 0;
  for (let z = -25; z < 32; z += 2.9)
    for (let x = -37; x < -14.6; x += 2.3) {
      i += 1;
      const [px, pz] = [x + any(i) * 1.3 - 0.3, z + any(i + 400) * 1.5 - 0.4];
      if (px < -38.6 + (pz + 7) * 0.105 + 1.2 || offPath(px, pz) < 1.05 || busy.some(([a, b]) => Math.hypot(a - px, b - pz) < 1.35) || (px > -16.6 && pz > 21)) continue;
      const pick = any(i * 23 + 9);
      if (pick < 0.62) {
        if (detail > 2 || pick < 0.22) stone(out, px, pz, i, detail);
      } else if (detail > 2 || pick > 0.86) {
        // A rose bed or a low shrub.
        const [r, y] = [0.55 + any(i + 77) * 0.55, soil(px, pz) - 0.1];
        lathe(out, 'trim', [px, pz], detail > 2 ? [[y, r * 0.75, r * 0.75], [y + r * 0.6, r, r], [y + r * 1.2, r * 0.55, r * 0.55]] : [[y, r, r], [y + r * 1.2, r * 0.5, r * 0.5]], detail > 2 ? 7 : 4, pick > 0.8 ? SHADE : FOREST, { rotation: any(i) });
        if (detail > 2) for (const k of [0, 1, 2, 3]) {
          const [a, q] = [k * 1.7 + any(i) * 3, r * 0.62];
          lathe(out, 'trim', [px + q * Math.cos(a), pz + q * Math.sin(a)], [[y + r * 1.0, 0.07, 0.07], [y + r * 1.0 + 0.16, 0.09, 0.09]], 4, ROSE);
        }
      }
    }
}

const CX = 15.8,
  CZ = -5.6;
/** A flat-roofed wing of the basilica: walls, a string course and a parapet, the roof 0.6 m below its rim. */
function wing(out, points, Y, detail) {
  extrude(out, 'wall', points, -1.2, Y, CREAM, { top: false });
  const c = [points.reduce((t, [x]) => t + x / points.length, 0), points.reduce((t, [, z]) => t + z / points.length, 0)];
  const inner = points.map(([x, z]) => [x + Math.sign(c[0] - x) * 0.35, z + Math.sign(c[1] - z) * 0.35]);
  if (detail < 2) return extrude(out, 'trim', points, Y - 0.05, Y, FLAT);
  extrude(out, 'trim', points, Y, Y + 0.02, PALE, { holes: [inner] });
  extrude(out, 'trim', inner, Y - 0.7, Y - 0.6, FLAT);
  points.forEach((a, i) => {
    const F = wallFace(a, points[(i + 1) % points.length]);
    course(out, F, 0, F.length, Y - 0.22, Y + 0.05, 0.16);
    quad4(out, 'trim', ...[[inner[(i + 1) % points.length], Y - 0.6], [inner[i], Y - 0.6], [inner[i], Y + 0.02], [inner[(i + 1) % points.length], Y + 0.02]].map(([[x, z], y]) => [x, y, z]), CREAM);
  });
}
const box = (x0, z0, x1, z1) => [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];

/** The body of the basilica: nave, crossing with its cut corners, transepts under round gables, and the apse. */
function basilica(out, detail) {
  const TOP = 15.3;
  const half = [[6.7, 24.2], [6.7, 6.3], [11.1, 1.9], [13.7, 1.9], [13.7, -13.1], [11.1, -13.1], [6.4, -17.6], [6.4, -20.4]];
  const n = [2, 4, 6, 8][detail];
  const round = (r, k = n) => Array.from({ length: k + 1 }, (_, i) => [CX + r * Math.cos((i / k) * Math.PI), -20.4 - r * Math.sin((i / k) * Math.PI)]);
  const right = half.map(([x, z]) => [CX + x, z]),
    left = half.map(([x, z]) => [CX - x, z]);
  const ring = [...right.slice(0, -1), ...round(6.4), ...left.slice(0, -1).reverse()];
  ring.forEach((a, i) => {
    if (i === ring.length - 1) return;
    const F = wallFace(a, ring[i + 1]);
    flat(out, 'wall', F, 0, F.length, -1.2, TOP, 0, CREAM);
    if (detail < 1) return;
    quad4(out, 'trim', F.P(0, TOP, 0), F.P(F.length, TOP, 0), F.P(F.length, TOP, -0.45), F.P(0, TOP, -0.45), PALE);
    flat(out, 'trim', wallFace(ring[i + 1], a), 0, F.length, TOP - 1, TOP, 0.45, CREAM);
    if (detail > 1) course(out, F, 0, F.length, TOP - 0.3, TOP + 0.04, 0.18);
  });
  // The tiled roofs: nave and choir, the round of the apse, the transepts, and the skirt round the drum.
  for (const s of [-1, 1]) {
    const v = [[CX, 17.95, 29.8], [CX + s * 6.3, 14.6, 29.8], [CX + s * 6.3, 14.6, -20.4], [CX, 17.95, -20.4]];
    quad4(out, 'roof', ...(s > 0 ? v : v.reverse()), TILE);
    for (const t of [-1, 1]) {
      const w = [[CX, 17.8, CZ], [CX, 14.5, CZ + t * 7.3], [CX + s * 13.4, 14.5, CZ + t * 7.3], [CX + s * 13.4, 17.8, CZ]];
      quad4(out, 'roof', ...(s * t > 0 ? w : w.reverse()), TILE);
    }
  }
  // The gutters in the cut corners, under the skirt.
  for (const s of [-1, 1])
    for (const v of [[[6.3, 6.6], [11.3, 1.6], [6.3, 1.6]], [[11.3, -12.8], [6.3, -17.8], [6.3, -12.8]]]) {
      const t = v.map(([x, z]) => [CX + s * x, 14.52, z]);
      tri(out, 'trim', ...(s > 0 ? t : t.reverse()), FLAT);
    }
  const cone = round(6.3);
  for (let i = 0; i < n; i++) tri(out, 'roof', [cone[i][0], 14.6, cone[i][1]], [cone[i + 1][0], 14.6, cone[i + 1][1]], [CX, 17.95, -20.4], TILE);
  lathe(out, 'roof', [CX, CZ], [[14.6, 11.6, 11.6], [17.9, 6.8, 6.8]], 8, TILE, { rotation: Math.PI / 8, capTop: false });
  // The round gables of the transepts, with the great window in its arched panel.
  for (const [F, u] of [[east(CX + 13.75), -CZ], [west(CX - 13.75), CZ]]) {
    const m = [3, 6, 10, 18][detail];
    const p = Array.from({ length: m + 1 }, (_, i) => {
      const t = -1 + (2 * i) / m;
      return [u + 6 * t, TOP + 3.4 * Math.sqrt(Math.max(0, 1 - 0.78 * t * t)) - 1.55];
    });
    const outline = [[u - 7.3, TOP], [u - 6, TOP], ...p.map(([x, y]) => [x, Math.max(TOP, y + 1.35)]), [u + 6, TOP], [u + 7.3, TOP]].filter(([x], i, l) => i === 0 || x - l[i - 1][0] > 1e-6);
    shaped(out, 'wall', F, outline, TOP - 0.6, -0.95, 0.05, CREAM, PALE, detail, 'trim');
    if (detail < 1) {
      flat(out, 'glass', F, u - 1.7, u + 1.7, 7.4, 12.6, 0.1, STAINED);
      continue;
    }
    frame(out, F, { u, half: 3.1, low: 6.8, spring: 12 }, 0.22, 0.12, PALE, detail);
    light(out, F, { u, low: 7.2, half: 1.75, top: 13.2, round: true, frame: 0.4, bars: [4, 5], sill: true, glass: STAINED, d: 0.06 }, detail);
    if (detail > 1) {
      course(out, F, u - 7.4, u + 7.4, 5.4, 5.7, 0.14);
      for (const k of [-3, 0, 3]) light(out, F, { u: u + k, low: 3, half: 0.6, top: 4.5, frame: 0, bars: [1, 0], sill: false, glass: GLASS, d: 0.05 }, detail);
    }
  }
  if (detail < 1) return;
  // Windows of the nave over the aisles, of the cut corners, and of the apse; spouts under the parapet.
  for (const F of [east(CX + 6.7), west(CX - 6.7)]) {
    const s = -F.along[1];
    for (const z of [10.6, 15.4, 20.2]) light(out, F, { u: -s * z, low: 10.6, half: 0.62, top: 13.2, round: true, frame: 0.2, bars: [1, 2], sill: detail > 1, glass: GLASS, d: 0.05 }, detail);
  }
  const apse = round(6.4);
  for (let i = 0; i + 1 < apse.length; i++) {
    if (detail === 3 && i % 2 === 0 && i !== 0 && i !== 6) continue;
    const F = wallFace(apse[i], apse[i + 1]);
    light(out, F, { u: F.length / 2, low: 9.8, half: Math.min(0.85, F.length * 0.32), top: 13.3, round: true, frame: 0.2, bars: [1, 3], sill: detail > 1, glass: GLASS, d: 0.05 }, detail);
  }
  if (detail > 1)
    for (const s of [-1, 1])
      for (const t of [-1, 1]) {
        const [a, b] = t > 0 ? [[CX + s * 6.7, 6.3], [CX + s * 11.1, 1.9]] : [[CX + s * 11.1, -13.1], [CX + s * 6.4, -17.6]];
        const F = s > 0 ? wallFace(a, b) : wallFace(b, a);
        fbox(out, 'wall', F, F.length / 2 - 1.1, F.length / 2 + 1.1, 9.3, 13.6, 0, 0.1, PALE, { bottom: true });
        light(out, shift(F, 0.1), { u: F.length / 2, low: 10, half: 0.8, top: 13, round: true, frame: 0, bars: [0, 0], sill: false, glass: RECESS, d: 0.05 }, detail);
        for (const k of [0.22, 0.78]) fbox(out, 'trim', F, F.length * k - 0.14, F.length * k + 0.14, 14.1, 14.4, 0, 0.75, PALE, { bottom: true });
      }
}

/** Wings, sacristies and the two carved side doors on 16th Street. */
function wings(out, detail) {
  for (const s of [-1, 1]) {
    const m = (x0, z0, x1, z1) => (s > 0 ? box(CX + x0, z0, CX + x1, z1) : box(CX - x1, z0, CX - x0, z1));
    wing(out, m(6.6, 10.6, 10.9, 24), 9.35, detail);
    wing(out, m(6.6, 1.8, 14.3, 10.7), 9.4, detail);
    wing(out, m(6.3, -20.6, 14.3, -13), 9.7, detail);
    wing(out, s > 0 ? box(CX + 5, -26.3, CX + 14.4, -20.5) : box(-3.6, -26.3, CX - 5, -15.6), 8.05, detail);
  }
  const n = [2, 4, 6, 8][detail];
  const low = Array.from({ length: n + 1 }, (_, i) => [CX + 8.1 * Math.cos((i / n) * Math.PI), -21 - 7.8 * Math.sin((i / n) * Math.PI)]);
  extrude(out, 'wall', low, -1.2, 8.4, CREAM, { top: detail < 1 });
  if (detail > 0) extrude(out, 'trim', low, 8.35, 8.5, FLAT);
  if (detail < 1) return;
  const N = east(CX + 14.3);
  for (const u of [-6.2, 16.8]) carvedDoor(out, N, u, detail);
  if (detail < 2) return;
  for (const u of [-9.4, -3, 14, 19.6]) light(out, N, { u, low: 4, half: 0.42, top: 6.6, round: true, frame: 0.14, bars: [1, 2], glass: GLASS, d: 0.05 }, detail);
  for (const z of [13, 17, 21]) {
    light(out, east(CX + 10.9), { u: -z, low: 4.4, half: 0.45, top: 6.8, round: true, frame: 0.14, bars: [1, 2], glass: GLASS, d: 0.05 }, detail);
    light(out, west(CX - 10.9), { u: z, low: 4.4, half: 0.45, top: 6.8, round: true, frame: 0.14, bars: [1, 2], glass: GLASS, d: 0.05 }, detail);
  }
}
/** A door between carved pillars under a scalloped gable with three little niches. */
function carvedDoor(out, F, u, detail) {
  const shape = [[u - 1.9, 9.7], [u - 1.5, 10], [u - 1.1, 10.7], [u - 0.75, 10.9], [u - 0.4, 11.6], [u, 11.75], [u + 0.4, 11.6], [u + 0.75, 10.9], [u + 1.1, 10.7], [u + 1.5, 10], [u + 1.9, 9.7]];
  shaped(out, 'trim', F, detail > 1 ? shape : [shape[0], shape[5], shape[10]], 9, -0.45, 0.2, PALE, PALE, Math.min(detail, 1));
  light(out, F, { u, low: 1.2, half: 1.05, top: 5.4, round: true, frame: 0.35, bars: [0, 0], sill: false, glass: DARK, d: 0.06 }, detail);
  for (const s of [-1, 1]) {
    strip2(out, F, u + s * 1.75, 0.62, 0.4, 6.7, 0.42, detail);
    if (detail > 1) urn(out, xz(F.P(u + s * 1.75, 0, 0.25)), 6.7, 1.3, 0.3, detail);
  }
  if (detail < 2) return;
  course(out, F, u - 2.2, u + 2.2, 6.4, 6.75, 0.4);
  shield(out, F, u, 7.5, 0.75, 0.2, detail);
  for (const [k, h] of [[-0.95, 0.24], [0, 0.32], [0.95, 0.24]]) light(out, shift(F, 0.2), { u: u + k, low: 8.7, half: h, top: 9.9 + (k ? 0 : 0.8), round: true, frame: 0.1, bars: [0, 0], sill: false, glass: RECESS, d: 0.04 }, detail);
}

/** The twelve-sided drum with its quatrefoil windows, the tiled dome, the copper cap and the gilded cross. */
function drum(out, detail) {
  const n = 12,
    r = 6.75;
  const at = (k, q) => {
    const a = ((k + 0.5) / n) * 6.28318;
    return [CX + q * Math.cos(a), CZ - q * Math.sin(a)];
  };
  lathe(out, 'wall', [CX, CZ], [[16, r, r], [21, r, r]], n, CREAM, { capTop: false, rotation: Math.PI / n });
  if (detail < 2) {
    if (detail > 0) lathe(out, 'metal', [CX, CZ], [[20.85, 7.35, 7.35], [21.2, 7.35, 7.35]], n, EAVE, { capBottom: true, rotation: Math.PI / n });
    lathe(out, 'roof', [CX, CZ], [[detail > 0 ? 21.18 : 20.95, 7.2, 7.2], [23.4, 4.5, 4.5], [24.9, 1.3, 1.3]], n, TILE, { rotation: Math.PI / n });
    lathe(out, 'metal', [CX, CZ], [[24.8, 1.3, 1.3], [26.8, 0.4, 0.4]], 6, COPPER);
  } else {
    lathe(out, 'metal', [CX, CZ], [[20.75, 6.8, 6.8], [20.95, 7.3, 7.3], [21.2, 7.4, 7.4]], n, EAVE, { capBottom: true, rotation: Math.PI / n });
    lathe(out, 'roof', [CX, CZ], [[21.18, 7.25, 7.25], [22.2, 6.15, 6.15], [23.4, 4.5, 4.5], [24.4, 2.7, 2.7], [24.95, 1.3, 1.3]], n, TILE, { rotation: Math.PI / n });
    lathe(out, 'metal', [CX, CZ], [[24.75, 1.75, 1.75], [25, 1.5, 1.5], [25.15, 0.95, 0.95], [25.75, 0.8, 0.8], [25.85, 1, 1], [26.1, 0.5, 0.5], [26.7, 0.32, 0.32]], detail > 2 ? 12 : 8, COPPER);
    lathe(out, 'metal', [CX, CZ], [[26.6, 0.2, 0.2], [26.85, 0.46, 0.46], [27.2, 0.46, 0.46], [27.45, 0.2, 0.2]], 8, GOLD);
  }
  if (detail > 0) {
    abox(out, 'metal', [CX - 0.13, 26.6, CZ - 0.13], [CX + 0.13, 29.6, CZ + 0.13], GOLD);
    abox(out, 'metal', [CX - 0.13, 28.55, CZ - 0.75], [CX + 0.13, 28.85, CZ + 0.75], GOLD);
  }
  if (detail < 1) return;
  for (let k = 0; k < n; k++) {
    const F = wallFace(at(k, r), at(k + 1, r)),
      c = F.length / 2;
    if (detail < 2) {
      flat(out, 'glass', F, c - 0.75, c + 0.75, 18.6, 20.1, 0.08, DARK);
      continue;
    }
    const lobe = (q, e, m) => Array.from({ length: m }, (_, i) => {
      const a = (i / m) * 6.28318,
        w = q * (0.84 + 0.16 * Math.cos(4 * a));
      return F.P(c + w * Math.cos(a), 19.35 + w * Math.sin(a), e);
    });
    const m = detail > 2 ? 16 : 8;
    const [a, b] = [lobe(1.12, 0.1, m), lobe(0.86, 0.1, m)];
    for (let i = 0; i < m; i++) quad4(out, 'trim', a[i], a[(i + 1) % m], b[(i + 1) % m], b[i], PALE);
    fan(out, 'glass', lobe(0.88, 0.06, m), DARK);
    fbox(out, 'trim', F, -0.22, 0.22, 17.2, 20.8, -0.2, 0.2, PALE);
  }
}

/** One open storey of a bell tower: chamfered corners, four arches, pilasters, cornice and urns. */
function belfry(out, [x, z], h, y, Y, o, detail) {
  const c = h * 0.36;
  const p = [[h - c, h], [h, h - c], [h, -h + c], [h - c, -h], [-h + c, -h], [-h, -h + c], [-h, h - c], [-h + c, h]].map(([a, b]) => [x + a, z + b]);
  for (let i = 0; i < 8; i++) {
    const F = wallFace(p[i], p[(i + 1) % 8]),
      l = F.length;
    if (i % 2) {
      const u = l / 2;
      if (detail < 1) {
        flat(out, 'trim', F, 0, l, y, Y, 0, CREAM);
        flat(out, 'glass', F, u - o.half, u + o.half, o.low, o.spring + o.half * 0.8, 0.12, DARK);
        continue;
      }
      flat(out, 'trim', F, 0, l, y, o.low, 0, CREAM);
      arcade(out, 'trim', F, 0, l, o.low, Y, [{ u, half: o.half, spring: o.spring }], 0, 0.45, STEPS[detail], CREAM, RECESS);
      frame(out, F, { u, half: o.half, low: o.low, spring: o.spring }, 0.16, 0.12, PALE, detail);
      if (detail > 1) {
        shield(out, F, u, o.spring + o.half + 0.55, 0.42, 0.12, detail);
        // The bowed iron rail.
        fbox(out, 'metal', F, u - o.half, u + o.half, o.low + 0.85, o.low + 0.92, 0.1, 0.16, SASH, { bottom: true });
        if (detail > 2) for (const v of spread(u - o.half, u + o.half, 5)) fbox(out, 'metal', F, v - 0.02, v + 0.02, o.low, o.low + 0.86, 0.11, 0.15, SASH);
      }
      for (const s of [-1, 1]) strip2(out, F, u + s * (l / 2 - 0.27), 0.42, y + 0.1, Y - 0.1, 0.16, detail);
    } else {
      flat(out, 'trim', F, 0, l, y, Y, 0, CREAM);
      strip2(out, F, l / 2, Math.min(0.6, l * 0.5), y + 0.1, Y - 0.1, 0.2, detail);
    }
  }
  const slab = (e) => p.map(([a, b]) => [x + (a - x) * (1 + e / h), z + (b - z) * (1 + e / h)]);
  if (detail > 0) extrude(out, 'trim', slab(0), y - 0.05, y + 0.06, STEP);
  if (detail > 1) extrude(out, 'trim', slab(0.14), Y - 0.4, Y - 0.22, PALE, { bottom: true });
  extrude(out, 'trim', slab(0.32), Y - 0.24, Y + 0.05, PALE, { bottom: true });
  if (detail < 1) return;
  for (const q of slab(-0.05)) if (detail > 1) urn(out, q, Y + 0.05, h * 0.42, h * 0.1, detail);
}
/** A shaft with its cornice, slits and window. */
function shaft(out, [x, z], h, Y, detail) {
  extrude(out, 'wall', box(x - h, z - h, x + h, z + h), -1.2, Y, CREAM, { top: detail < 1 });
  if (detail < 1) return;
  extrude(out, 'trim', box(x - h - 0.28, z - h - 0.28, x + h + 0.28, z + h + 0.28), Y - 0.3, Y, PALE, { bottom: true });
  if (detail > 1) extrude(out, 'trim', box(x - h - 0.12, z - h - 0.12, x + h + 0.12, z + h + 0.12), Y - 1.35, Y - 1.2, PALE, { bottom: true });
  const F = facade([x, z + h], [1, 0]);
  if (detail > 1) for (const F2 of [F, x > CX ? facade([x + h, z], [0, -1]) : facade([x - h, z], [0, 1])]) for (const s of [-1, 1]) flat(out, 'glass', F2, s * 0.32 - 0.12, s * 0.32 + 0.12, Y - 4.1, Y - 2.8, 0.05, DARK);
  light(out, F, { u: 0, low: 11, half: 0.5, top: 12.9, frame: 0.12, bars: [1, 2], sill: true, glass: GLASS, d: 0.05 }, detail);
  // The door in its columned frame.
  light(out, F, { u: 0, low: 2.1, half: 1.12, top: 6, round: true, frame: 0.32, bars: [1, 0], sill: false, glass: WOOD, d: 0.06 }, detail);
  if (detail < 2) return;
  for (const s of [-1, 1]) {
    lathe(out, 'trim', xz(F.P(s * 1.85, 0, 0.3)), [[2.1, 0.32, 0.32], [2.5, 0.3, 0.3], [2.55, 0.22, 0.22], [5.7, 0.2, 0.2], [5.95, 0.34, 0.34]], detail > 2 ? 10 : 6, PALE);
    fbox(out, 'trim', F, s * 1.85 - 0.42, s * 1.85 + 0.42, 5.9, 6.75, 0, 0.6, PALE, { bottom: true });
    urn(out, xz(F.P(s * 1.85, 0, 0.3)), 6.75, 1.1, 0.26, detail);
  }
  const gablet = [[-1.5, 6.75], [-1.2, 7.5], [-0.75, 7.9], [-0.5, 8.6], [0, 8.95], [0.5, 8.6], [0.75, 7.9], [1.2, 7.5], [1.5, 6.75]];
  shaped(out, 'trim', F, gablet, 6.4, -0.05, 0.25, PALE, PALE, 1);
  shield(out, shift(F, 0.25), 0, 7.55, 0.62, 0.2, detail);
}
function towers(out, detail) {
  const [a, b] = [[6.1, 27.4], [24.8, 27.4]];
  shaft(out, a, 3.5, 20.3, detail);
  belfry(out, a, 2.85, 20.3, 26.4, { half: 0.82, low: 21.8, spring: 24.2 }, detail);
  shaft(out, b, 3.55, 23.6, detail);
  belfry(out, b, 3.05, 23.6, 30.4, { half: 0.88, low: 25, spring: 28 }, detail);
  belfry(out, b, 2.4, 30.4, 35.5, { half: 0.68, low: 31.6, spring: 33.6 }, detail);
  belfry(out, b, 1.75, 35.5, 38.9, { half: 0.45, low: 36.4, spring: 37.6 }, detail);
  const cap = (at, r, y, h) => {
    const n = [5, 7, 10, 16][detail];
    const rows = detail > 1 ? [[y - 0.1, r * 1.02, r * 1.02], [y + h * 0.1, r * 1.02, r * 1.02]] : [];
    if (rows.length) lathe(out, 'trim', at, rows, n, PALE);
    lathe(out, 'metal', at, [[y, r, r], [y + h * 0.3, r * 0.93, r * 0.93], [y + h * 0.55, r * 0.68, r * 0.68], [y + h * 0.72, r * 0.3, r * 0.3], [y + h * 0.8, r * 0.16, r * 0.16], [y + h * 0.88, r * 0.22, r * 0.22], [y + h, 0.03, 0.03]].filter((_, i) => detail > 1 || i % (detail > 0 ? 2 : 3) === 0), n, COPPER);
  };
  cap(a, 2.05, 26.9, 4);
  cap(b, 1.35, 39, 3.5);
  if (detail < 1) return;
  // The star of forged iron on the taller tower.
  const t = 0.05;
  abox(out, 'metal', [b[0] - t, 42.4, b[1] - t], [b[0] + t, 44.6, b[1] + t], EAVE);
  abox(out, 'metal', [b[0] - 0.7, 43.7, b[1] - t], [b[0] + 0.7, 43.82, b[1] + t], EAVE);
  if (detail > 2) for (const s of [-1, 1]) limbs(out, [b[0] - 0.4, 43.76 - s * 0.4, b[1]], [b[0] + 0.4, 43.76 + s * 0.4, b[1]]);
}
/** A thin flat bar between two points of the star. */
function limbs(out, [x0, y0, z], [x1, y1]) {
  for (const s of [-1, 1]) {
    const v = [[x0, y0 - 0.05, z + s * 0.04], [x1, y1 - 0.05, z + s * 0.04], [x1, y1 + 0.05, z + s * 0.04], [x0, y0 + 0.05, z + s * 0.04]];
    quad4(out, 'metal', ...(s > 0 ? v : v.reverse()), EAVE);
  }
}

/** The carved front between the towers: portal, window between twisted columns, and the scrolled gable. */
function portal(out, detail) {
  const U = 15.45,
    W = 5.95;
  const L = facade([U, 32.4], [1, 0]),
    H = facade([U, 30.5], [1, 0]);
  const door = { u: 0, half: 1.55, low: 2.1, spring: 5.7 };
  // Lower storey: a deep doorway between pairs of columns with shell niches.
  flat(out, 'trim', L, -W, W, -1.2, 2.1, 0, CREAM);
  if (detail < 1) {
    flat(out, 'trim', L, -W, W, 2.1, 9.9, 0, CREAM);
    flat(out, 'glass', L, -1.5, 1.5, 2.1, 6.9, 0.12, WOOD);
  } else openings(out, 'trim', L, [-W, W, 2.1, 9.9], [door], 1, CREAM, detail, WOOD, RECESS);
  for (const s of [-1, 1]) flat(out, 'trim', s > 0 ? east(U + W) : west(U - W), s > 0 ? -32.4 : 30.4, s > 0 ? -30.4 : 32.4, -1.2, 9.9, 0, CREAM);
  quad4(out, 'trim', [U - W, 9.9, 32.4], [U + W, 9.9, 32.4], [U + W, 9.9, 30.4], [U - W, 9.9, 30.4], PALE);
  flat(out, 'trim', H, -W, W, 9.8, 17.4, 0, CREAM);
  const top = [[-W, 18.5], [-4.7, 18.9], [-4, 19.5], [-3.4, 20.5], [-2.4, 20.8], [-2, 21.7], [-1.3, 22.2], [-0.7, 23.1], [0, 23.6], [0.7, 23.1], [1.3, 22.2], [2, 21.7], [2.4, 20.8], [3.4, 20.5], [4, 19.5], [4.7, 18.9], [W, 18.5]];
  shaped(out, 'trim', H, detail > 1 ? top : [top[0], top[3], top[8], top[13], top[16]], 17.3, -0.7, 0, CREAM, PALE, detail);
  if (detail < 1) {
    flat(out, 'glass', H, -1.2, 1.2, 11, 16, 0.12, GLASS);
    return;
  }
  const window = { u: 0, low: 11, half: 1.25, top: 16.2, round: true, frame: 0.5, bars: [3, 4], sill: true, glass: GLASS, d: 0.06 };
  light(out, H, window, detail);
  for (const s of [-1, 1]) {
    for (const u of [2.75, 5.1]) {
      if (detail < 2) {
        fbox(out, 'trim', L, s * u - 0.4, s * u + 0.4, 2.1, 9, 0, 0.5, PALE);
        fbox(out, 'trim', H, s * u - 0.32, s * u + 0.32, 9.9, 16.6, 0, 0.45, PALE);
        continue;
      }
      // Below, columns on tall blocks; above, twisted ones.
      fbox(out, 'trim', L, s * u - 0.5, s * u + 0.5, -1.2, 3.9, 0, 0.85, PALE);
      lathe(out, 'trim', xz(L.P(s * u, 0, 0.42)), [[3.9, 0.42, 0.42], [4.1, 0.34, 0.34], [5.5, 0.36, 0.36], [5.6, 0.44, 0.44], [5.75, 0.33, 0.33], [8.2, 0.3, 0.3], [8.4, 0.46, 0.46], [8.85, 0.5, 0.5]].filter((_, i) => detail > 2 || i % 2 === 0 || i > 6), detail > 2 ? 12 : 6, PALE);
      const at = xz(H.P(s * u, 0, 0.4));
      fbox(out, 'trim', H, s * u - 0.45, s * u + 0.45, 9.9, 11.1, 0, 0.8, PALE);
      const k = detail > 2 ? 11 : 1;
      const rows = [[11.1, 0.4, 0.4], [11.3, 0.3, 0.3]];
      for (let i = 1; i < 2 * k; i++) rows.push([11.3 + (4.3 * i) / (2 * k), i % 2 ? 0.34 : 0.25, i % 2 ? 0.34 : 0.25]);
      rows.push([15.6, 0.3, 0.3], [15.8, 0.42, 0.42], [16.4, 0.48, 0.48]);
      lathe(out, 'trim', at, rows, detail > 2 ? 10 : 6, PALE);
      strip2(out, H, s * u, 0.75, 17.4, u < 4 ? 20.3 : 18.6, 0.3, detail);
      urn(out, xz(H.P(s * u, 0, -0.3)), u < 4 ? 20.4 : 18.6, 1.5, 0.34, detail);
    }
    if (detail < 2) continue;
    // Shell niches between the columns.
    for (const [F, low, spring] of [[L, 5, 6.9], [H, 12.5, 14.4]]) {
      light(out, F, { u: s * 3.92, low, half: 0.6, top: spring + 0.6, round: true, frame: 0.16, bars: [0, 0], sill: true, glass: RECESS, d: 0.05 }, detail);
      shield(out, F, s * 3.92, low - 0.95, 0.45, 0.16, detail);
    }
    shield(out, H, s * 3.92, 18.2, 0.5, 0.14, detail);
  }
  // Entablatures, broken forward over the columns.
  for (const [F, y] of [[L, 9], [H, 16.55]]) {
    course(out, F, -W, W, y, y + 0.85, 0.3);
    if (detail > 1) for (const s of [-1, 1]) for (const u of [2.75, 5.1]) fbox(out, 'trim', F, s * u - 0.52, s * u + 0.52, y, y + 0.95, 0, 0.9, PALE, { bottom: true });
  }
  if (detail < 2) {
    fbox(out, 'trim', L, -1.3, 1.3, 9.8, 12.3, -1.6, 0, PALE);
    return;
  }
  for (const [w, d] of [[0.25, 0.42], [0.55, 0.28], [0.9, 0.15]]) frame(out, L, { ...door, half: door.half + w - 0.25 }, 0.3, d, w > 0.4 && w < 0.6 ? CREAM : PALE, detail);
  shield(out, L, 0, 8.35, 0.7, 0.45, detail);
  if (detail > 2) {
    const D = shift(L, -1);
    flat(out, 'trim', D, -1.55, 1.55, 5.45, 5.75, 0.12, SASH);
    flat(out, 'glass', D, -0.03, 0.03, 2.1, 5.5, 0.08, DARK);
    for (const s of [-1, 1]) for (const y of [2.4, 3.9]) fbox(out, 'wood', D, s * 0.76 - 0.52, s * 0.76 + 0.52, y, y + 1.2, 0, 0.07, REDWOOD, { bottom: true });
  }
  // The little shrine over the door, before the window.
  const S = shift(L, -0.5);
  shaped(out, 'trim', S, [[-1.35, 10.4], [-1, 11.4], [-0.55, 11.7], [-0.35, 12.3], [0, 12.6], [0.35, 12.3], [0.55, 11.7], [1, 11.4], [1.35, 10.4]], 9.85, -0.9, 0, PALE, PALE, 1);
  light(out, S, { u: 0, low: 10.05, half: 0.4, top: 11.5, round: true, frame: 0.12, bars: [0, 0], sill: false, glass: RECESS, d: 0.04 }, detail);
  for (const s of [-1, 1]) fbox(out, 'trim', S, s * 0.85 - 0.13, s * 0.85 + 0.13, 9.9, 11.3, 0, 0.2, PALE);
  // The star-shaped hood of the window, the great cartouche and the saint in his niche.
  const star = [[-2.15, 13.3], [-2.15, 14.6], [-1.75, 15.4], [-1.95, 15.7], [-1, 16.6], [-0.75, 16.4], [0, 17.1], [0.75, 16.4], [1, 16.6], [1.95, 15.7], [1.75, 15.4], [2.15, 14.6], [2.15, 13.3]];
  for (let i = 0; i + 1 < star.length; i++) strip(out, 'trim', H, star[i], star[i + 1], 0.24, 0.3, PALE);
  shield(out, H, 0, 17.95, 0.95, 0.45, detail);
  light(out, H, { u: 0, low: 19.1, half: 0.62, top: 21.6, round: true, frame: 0.22, bars: [0, 0], sill: true, glass: RECESS, d: 0.05 }, detail);
  figure(out, 'trim', xz(H.P(0, 0, 0.3)), 19.15, 1.95, PALE, detail);
  for (const s of [-1, 1]) {
    strip2(out, H, s * 1.2, 0.4, 18.9, 21.6, 0.22, detail);
    shield(out, H, s * 1.75, 20.9, 0.42, 0.14, detail);
  }
  urn(out, xz(H.P(0, 0, -0.35)), 23.55, 1.1, 0.3, detail);
}

/** The broad steps before the basilica between two low scrolled walls. */
function stairs(out, detail) {
  const F = south(30.9);
  fbox(out, 'trim', F, 2.4, 28.5, -1.2, 2.1, -0.5, 2.7, STEP);
  if (detail < 2) hip(out, 'trim', [2.4, 33.5, 28.5, 37.4], 0.1, [2.4, 33.5, 28.5, 33.7], 2.08, STEP);
  else flight(out, 'trim', F, 2.4, 28.5, 0.35, 2.1, 2.7, 6.4, detail > 2 ? 9 : 5, STEP, -1.2);
  if (detail < 1) return;
  for (const x of [2, 28.9]) {
    fbox(out, 'wall', F, x - 0.4, x + 0.4, -1.2, 3, 0, 3, CREAM);
    const v = [[33.9, 3], [35.2, 2.2], [36.4, 1.5], [37.3, 1.4]];
    for (let i = 0; i < 3; i++) {
      const [[a, p], [b, q]] = [v[i], v[i + 1]];
      quad4(out, 'trim', [x - 0.4, p, a], [x - 0.4, q, b], [x + 0.4, q, b], [x + 0.4, p, a], PALE);
      quad4(out, 'wall', [x + 0.4, -1.2, b], [x + 0.4, -1.2, a], [x + 0.4, p, a], [x + 0.4, q, b], CREAM);
      quad4(out, 'wall', [x - 0.4, -1.2, a], [x - 0.4, -1.2, b], [x - 0.4, q, b], [x - 0.4, p, a], CREAM);
    }
    flat(out, 'wall', south(37.3), x - 0.4, x + 0.4, -1.2, 1.4, 0, CREAM);
    if (detail > 1) lathe(out, 'trim', [x, 37.2], [[-1.2, 0.55, 0.55], [1.55, 0.55, 0.55], [1.8, 0.35, 0.35]], detail > 2 ? 12 : 8, PALE);
  }
  if (detail < 3) return;
  for (const x of [9.6, 21.3]) {
    abox(out, 'metal', [x - 0.03, 2.9, 33.6], [x + 0.03, 2.97, 33.7], SASH);
    for (const [z, y] of [[33.65, 2.1], [37.1, 0.5]]) abox(out, 'metal', [x - 0.03, y - 0.1, z - 0.03], [x + 0.03, y + 0.9, z + 0.03], SASH);
    quad4(out, 'metal', [x - 0.03, 2.95, 33.65], [x - 0.03, 1.38, 37.1], [x + 0.03, 1.38, 37.1], [x + 0.03, 2.95, 33.65], SASH);
  }
}

function build(out, detail) {
  chapel(out, detail);
  court(out, detail);
  garden(out, detail);
  basilica(out, detail);
  wings(out, detail);
  drum(out, detail);
  towers(out, detail);
  portal(out, detail);
  stairs(out, detail);
}
const skyline = (out) => build(out, 0);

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

