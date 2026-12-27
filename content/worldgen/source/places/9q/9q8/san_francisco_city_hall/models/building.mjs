/**
 * San Francisco City Hall (Bakewell and Brown, 1913 to 1915): a Beaux-Arts palace in grey granite, two fronts
 * with a Doric colonnade over a rusticated ground storey, a pedimented portico in the middle of each, light
 * courts north and south, and between them the dome of lead and gold.
 *
 * Frame: +Z is the east front on Polk Street and Civic Center Plaza, -Z the west front on Van Ness Avenue, +X
 * north; the origin lies under the dome. Y = 0 is the kerb of both streets, 19.25 m above sea level. Plan and
 * heights from USGS lidar (2023) and OpenStreetMap; bays, windows and ornament from photographs.
 */
export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'concrete_plain', roughness: 0.88 },
  metal: { slot: 'roof', graph: 'metal_painted', roughness: 0.55 },
  gilt: { slot: 'trim', graph: 'metal_painted', roughness: 0.34 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.18 },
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

const WALL = rgb('c3c0b7'),
  PALE = rgb('cdcac1'),
  RECESS = rgb('b4b1a8'),
  JOINT = rgb('a09d95'),
  GLASS = rgb('3d454c'),
  BLIND = rgb('8f9491'),
  SASH = rgb('77736a'),
  DARK = rgb('26272a'),
  LEAD = rgb('54585d'),
  RIB = rgb('6b6c69'),
  GILT = rgb('c79c38'),
  IRON = rgb('41423e'),
  GREEN = rgb('5f8f89'),
  DECK = rgb('85837d'),
  SKYLIGHT = rgb('86a7a1'),
  GLAZING = rgb('6c777b'),
  SEAM = rgb('557f7a'),
  SOLAR = rgb('3b4252'),
  LAWN = rgb('6f7a4c'),
  KERB = rgb('aaa79f'),
  HEDGE = rgb('41512f');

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

/** An ellipsoid: heads, haunches, balls. */
function ball(out, slot, [x, y, z], [rx, ry, rz], n, m, color) {
  const layers = Array.from({ length: m }, (_, i) => {
    const t = -Math.PI / 2 + (Math.PI * i) / (m - 1);
    return [y + ry * Math.sin(t), Math.max(0, rx * Math.cos(t)), Math.max(0, rz * Math.cos(t))];
  });
  layers[0][1] = layers[0][2] = layers[m - 1][1] = layers[m - 1][2] = 0;
  lathe(out, slot, [x, z], layers, n, color, { capTop: false });
}

const spread = (a, b, n) => Array.from({ length: n }, (_, i) => a + ((b - a) * (i + 0.5)) / n);

// The long building: half sizes of its body, and of the pavilions that stand forward at its corners.
const A = 61.4,
  B = 42.6,
  PA = 63.3,
  PB = 43.7,
  EW = [47.5, 57.3],
  NS = [21.6, 40.3];
/** The plan grown by o, with the pavilions or without. */
function plan(o) {
  const q = [[EW[0] - o, B + o], [EW[0] - o, PB + o], [EW[1] + o, PB + o], [EW[1] + o, B + o], [A + o, B + o], [A + o, NS[1] + o], [PA + o, NS[1] + o], [PA + o, NS[0] - o], [A + o, NS[0] - o]];
  const r = q.slice().reverse();
  return [...q, ...r.map(([x, z]) => [x, -z]), ...q.map(([x, z]) => [-x, -z]), ...r.map(([x, z]) => [-x, z])];
}
/** A layer of the building: its walls round the plan, and its top or underside laid in rectangles. */
function mass(out, slot, o, y, Y, color, { top = true, bottom = false } = {}) {
  extrude(out, slot, plan(o), y, Y, color, { top: false });
  const lid = (x0, z0, x1, z1) => {
    if (top) quad4(out, slot, [x0, Y, z1], [x1, Y, z1], [x1, Y, z0], [x0, Y, z0], color);
    if (bottom) quad4(out, slot, [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], color);
  };
  for (const s of [-1, 1]) {
    // Only the ledge beyond the attic is ever seen.
    lid(-A - o, s > 0 ? 40 : -B - o, A + o, s > 0 ? B + o : -40);
    lid(s > 0 ? 60 : -A - o, -40, s > 0 ? A + o : -60, 40);
    for (const t of [-1, 1]) {
      lid(t > 0 ? EW[0] - o : -EW[1] - o, s > 0 ? B + o : -PB - o, t > 0 ? EW[1] + o : -EW[0] + o, s > 0 ? PB + o : -B - o);
      lid(s > 0 ? A + o : -PA - o, t > 0 ? NS[0] - o : -NS[1] - o, s > 0 ? PA + o : -A - o, t > 0 ? NS[1] + o : -NS[0] + o);
    }
  }
}

// Levels: the rusticated storey, the pedestals, the order, its entablature, the attic.
const LV = { base: 2.9, ledge: 8.9, order: 10.3, cap: 18.3, corn: 20.5, block: 21.75, attic: 24.5 };

/** A Doric column on its plinth. */
function pillar(out, [x, z], r, y0, y1, detail) {
  if (detail < 2) return lathe(out, 'trim', [x, z], [[y0, r, r], [y1, r * 0.88, r * 0.88]], 4, PALE, { capTop: false, rotation: Math.PI / 4 });
  const n = detail === 3 ? (r > 0.7 ? 18 : 12) : 6;
  if (detail === 3) abox(out, 'trim', [x - r * 1.3, y0, z - r * 1.3], [x + r * 1.3, y0 + r * 0.36, z + r * 1.3], PALE, { bottom: false });
  const shaft = detail === 3 ? [[y0 + r * 0.36, r * 1.22, r * 1.22], [y0 + r * 0.72, r, r], [y1 - r * 0.8, r * 0.85, r * 0.85], [y1 - r * 0.42, r * 1.16, r * 1.16]] : [[y0, r, r], [y1 - r * 0.42, r * 0.86, r * 0.86]];
  lathe(out, 'trim', [x, z], shaft, n, PALE, { capTop: false });
  abox(out, 'trim', [x - r * 1.22, y1 - r * 0.42, z - r * 1.22], [x + r * 1.22, y1, z + r * 1.22], PALE);
}
/** A flat pilaster with a base and a cap. */
function pilaster(out, F, u, w, y, Y, d, detail) {
  fbox(out, 'trim', F, u - w, u + w, y, Y, d - 0.3, d + 0.24, PALE);
  if (detail < 3) return;
  fbox(out, 'trim', F, u - w - 0.1, u + w + 0.1, y, y + 0.34, d, d + 0.34, PALE);
  fbox(out, 'trim', F, u - w - 0.1, u + w + 0.1, Y - 0.6, Y - 0.12, d, d + 0.36, PALE, { bottom: true });
}
/** A gilded railing between two pedestals. */
function railing(out, F, u0, u1, y, Y, d, detail) {
  if (detail < 2) return;
  const h = Y - y;
  if (detail < 3) return flat(out, 'gilt', F, u0, u1, y, Y, d + 0.06, mixed);
  fbox(out, 'gilt', F, u0, u1, y, Y - 0.08, d - 0.04, d + 0.02, IRON);
  for (const [a, b] of [[y, y + 0.11], [Y - 0.13, Y]]) fbox(out, 'gilt', F, u0, u1, a, b, d - 0.08, d + 0.1, GILT, { bottom: true });
  const n = Math.max(2, Math.round((u1 - u0) / 0.85));
  for (const u of spread(u0, u1, n)) {
    const r = Math.min(0.3, ((u1 - u0) / n) * 0.4);
    fan(out, 'gilt', [[0, -1], [0.75, -0.55], [1, 0], [0.75, 0.55], [0, 1], [-0.75, 0.55], [-1, 0], [-0.75, -0.55]].map(([p, q]) => F.P(u + p * r, y + h * 0.5 + q * h * 0.32, d + 0.1)), GILT);
  }
}
const mixed = rgb('8c7540');

/** The same facade moved out by d. */
const shift = (F, d) => facade(xz(F.P(0, 0, d)), F.along);

/** The tall windows of the two main storeys in one bay, with the panel between them. */
function bay(out, wall, u, depth, detail) {
  if (detail < 1) return;
  const F = shift(wall, depth),
    d = 0.02;
  if (detail < 2) {
    flat(out, 'glass', F, u - 0.75, u + 0.75, LV.order, 13.1, d + 0.12, GLASS);
    flat(out, 'glass', F, u - 0.75, u + 0.75, 15.2, 17.4, d + 0.12, GLASS);
    return;
  }
  if (detail < 3) {
    for (const [y, Y] of [[LV.order - 0.1, 13], [15.15, 17.35]]) {
      flat(out, 'trim', F, u - 0.92, u + 0.92, y, Y + 0.24, d + 0.1, PALE);
      flat(out, 'glass', F, u - 0.68, u + 0.68, y, Y, d + 0.22, GLASS);
    }
    return;
  }
  light(out, F, { u, low: LV.order - 0.1, half: 0.68, top: 13, frame: 0.26, bars: [1, 1], sill: false, glass: GLASS, d }, detail);
  light(out, F, { u, low: 15.15, half: 0.68, top: 17.35, frame: 0.26, bars: [0, 1], sill: true, glass: GLASS, d }, detail);
  course(out, F, u - 1.05, u + 1.05, 13.36, 13.6, d + 0.34);
  flat(out, 'trim', F, u - 0.62, u + 0.62, 13.85, 14.65, d + 0.1, WALL);
  // A blind half drawn in the upper sash.
  flat(out, 'glass', F, u - 0.66, u + 0.66, 16.3, 17.33, d + 0.02, BLIND);
}
/** A window of the ground storey with its keystone, and the joints of the masonry beside it from u0 to u1. */
function under(out, F, u, half, [u0, u1], d, detail, { low = 3.8 } = {}) {
  if (detail < 1) return;
  if (half) {
    if (detail < 3) flat(out, 'glass', F, u - half, u + half, low, 7.6, d + 0.12, GLASS);
    else light(out, F, { u, low, half, top: 7.6, frame: 0, bars: [1, 2], sill: true, glass: GLASS, key: false, d }, detail);
  }
  if (detail < 3) return;
  for (let i = 0; i < 5; i++) {
    const y = LV.base + 1.08 * (i + 1) - 0.06;
    if (y > 8.4) break;
    const hit = half && y < 7.7;
    for (const [a, b] of hit ? [[u0, u - half - 0.08], [u + half + 0.08, u1]] : [[u0, u1]]) if (b - a > 0.1) flat(out, 'wall', F, a, b, y, y + 0.13, d + 0.05, JOINT);
  }
  if (half) fbox(out, 'trim', F, u - 0.22, u + 0.22, 7.5, 8.45, d, d + 0.26, PALE, { bottom: true });
}
/** An attic window with the little balustrade before it. */
function attic(out, wall, u, half, depth, block, detail) {
  if (detail < 1) return;
  const F = shift(wall, depth),
    d = 0.02,
    blockD = block - depth;
  if (detail < 3) return flat(out, 'glass', F, u - half, u + half, 21.85, 22.9, d + 0.12, GLASS);
  light(out, F, { u, low: 21.8, half, top: 22.85, frame: 0.16, bars: [0, 0], sill: false, glass: GLASS, d }, detail);
  flat(out, 'trim', F, u - half - 0.6, u + half + 0.6, 20.75, 21.5, blockD + 0.04, JOINT);
  for (let i = 0; i < 5; i++) {
    const c = u + (i - 2) * 0.46;
    flat(out, 'trim', F, c - 0.12, c + 0.12, 20.75, 21.5, blockD + 0.09, PALE);
  }
}

/** A tympanum's sculpture: one tall figure in the middle, others seated, kneeling and lying toward the corners. */
function sculpture(out, F, w, y, rise, d, detail) {
  if (detail < 2) return;
  const n = detail === 3 ? 7 : 4;
  const part = (u, v, r, h, dd = 0) => {
    if (detail < 3 && r < 0.3) return;
    const [x, , z] = F.P(u, 0, d + dd);
    ball(out, 'trim', [x, y + v, z], [r, h, Math.min(r, 0.55) * 0.8], n, detail === 3 ? 5 : 4, PALE);
  };
  const h = rise * 0.72;
  part(0, h * 0.36, h * 0.17, h * 0.4);
  part(0, h * 0.68, h * 0.14, h * 0.2, 0.1);
  part(0, h * 0.93, h * 0.075, h * 0.1, 0.15);
  for (const s of [-1, 1]) {
    // Seated: a broad lap, a leaning back and a head.
    part(s * w * 0.2, h * 0.16, h * 0.24, h * 0.2, 0.15);
    part(s * w * 0.18, h * 0.42, h * 0.14, h * 0.26);
    part(s * w * 0.17, h * 0.71, h * 0.07, h * 0.09, 0.1);
    // Kneeling.
    part(s * w * 0.39, h * 0.13, h * 0.2, h * 0.16, 0.1);
    part(s * w * 0.36, h * 0.32, h * 0.12, h * 0.19);
    part(s * w * 0.345, h * 0.52, h * 0.06, h * 0.08, 0.1);
    // Lying along the slope.
    part(s * w * 0.6, h * 0.09, w * 0.11, h * 0.1, 0.1);
    part(s * w * 0.51, h * 0.2, h * 0.1, h * 0.13);
    part(s * w * 0.5, h * 0.35, h * 0.055, h * 0.07, 0.05);
    if (detail > 2) part(s * w * 0.77, h * 0.06, w * 0.05, h * 0.07, 0.05);
  }
}

/** One of the two long fronts north or south of the portico, in the frame F of that front (s: which half). */
function wing(out, F, s, detail) {
  // Eight bays behind the colonnade; its back wall lies in shade 2 m behind the columns.
  const first = 15.3,
    pitch = 3.9,
    back = -2;
  const span = (a, b) => (s > 0 ? [a, b] : [-b, -a]);
  const [w0, w1] = span(13.8, EW[0] - 0.02);
  flat(out, 'wall', F, w0, w1, LV.ledge, LV.cap, back, RECESS);
  if (detail === 1) fbox(out, 'trim', F, w0, w1, LV.ledge - 0.05, LV.order, back, 0.05, PALE);
  for (let i = 0; i <= 8; i++) {
    const u = s * (first + pitch * i);
    if (detail > 0) pillar(out, F.P(u, 0, -0.68).filter((_, k) => k !== 1), 0.6, LV.order, LV.cap, detail);
    if (detail > 1) fbox(out, 'trim', F, u - 0.85, u + 0.85, LV.ledge - 0.05, LV.order, back, 0.1, PALE);
    if (i === 8) break;
    const m = u + (s * pitch) / 2;
    bay(out, F, m, back, detail);
    attic(out, F, m, 0.52, -1.5, -0.95, detail);
    railing(out, F, m - 1.1, m + 1.1, LV.ledge + 0.45, LV.ledge + 1.3, -0.1, detail);
    under(out, F, m, 0.82, [m - pitch / 2, m + pitch / 2], 0.3, detail);
  }
}
/** A corner pavilion of the long fronts: two pairs of columns and a pediment. */
function eastPavilion(out, F, s, detail) {
  const u = s * 52.4,
    d = PB - B;
  const [a, b] = [u - 4.9, u + 4.9];
  flat(out, 'wall', F, a, b, LV.ledge, LV.cap, -1.3, RECESS);
  // The solid corner of the building beyond the pavilion.
  const [c0, c1] = s > 0 ? [EW[1], A] : [-A, -EW[1]];
  fbox(out, 'wall', F, c0, c1, LV.ledge, LV.cap, -3, 0, WALL);
  if (detail > 0)
    for (const k of [-4.15, -2.35, 2.35, 4.15]) {
      pillar(out, F.P(u + k, 0, d - 0.68).filter((_, i) => i !== 1), 0.6, LV.order, LV.cap, detail);
      if (k > 0) continue;
      for (const q of [-3.25, 3.25]) if (k === -4.15) fbox(out, 'trim', F, u + q - 1.68, u + q + 1.68, LV.ledge - 0.05, LV.order, -1.3, d + 0.1, PALE);
    }
  bay(out, F, u, -1.3, detail);
  if (detail > 1) {
    fbox(out, 'trim', F, u - 2.5, u + 2.5, LV.ledge - 0.3, LV.ledge + 0.1, d, d + 1.05, PALE, { bottom: true });
    railing(out, F, u - 2.45, u + 2.45, LV.ledge + 0.1, LV.ledge + 1.15, d + 0.95, detail);
    for (const q of [-1.9, 1.9]) fbox(out, 'trim', F, u + q - 0.25, u + q + 0.25, LV.ledge - 1.3, LV.ledge - 0.28, d, d + 0.8, PALE, { bottom: true });
  }
  under(out, F, u, 0.95, [a, b], d + 0.3, detail);
  if (detail > 2) under(out, F, u, 0, [c0, c1], 0.3, detail);
  if (detail > 0) pediment(out, F, u, 5.7, LV.corn, 2.35, { d: d - 0.25, out: 1.05, back: -1.5, h: 0.5, color: PALE, field: RECESS, blocks: 0 }, detail);
  sculpture(out, F, 4.4, LV.corn, 1.9, d - 0.1, detail === 3 ? 3 : 0);
}
/** The north or south end: eleven bays of pilasters between two pavilions of columns. */
function endFront(out, F, detail) {
  const n = 11,
    w = 21.6;
  flat(out, 'wall', F, -w, w, LV.ledge, LV.cap, 0, WALL);
  spread(-w, w, n).forEach((u, i) => {
    bay(out, F, u, 0, detail);
    under(out, F, u, 0.8, [u - w / n, u + w / n], 0.3, detail);
    attic(out, F, u, 0.52, -0.2, 0.35, detail);
    if (detail > 1) railing(out, F, u - 1, u + 1, LV.ledge + 0.12, LV.ledge + 1, 0.42, detail);
    if (i && detail > 1) pilaster(out, F, u - w / n, 0.55, LV.ledge, LV.cap, 0, detail);
  });
  const d = PA - A;
  for (const s of [-1, 1]) {
    const m = s * 30.95,
      [a, b] = [m - 9.35, m + 9.35];
    flat(out, 'wall', F, a, b, LV.ledge, LV.cap, 0.15, RECESS);
    if (detail === 1) fbox(out, 'trim', F, a, b, LV.ledge - 0.05, LV.order, 0, d, PALE);
    for (const k of [-8.5, -6.75, -2.3, 2.3, 6.75, 8.5]) if (detail > 0) pillar(out, F.P(m + k, 0, d - 0.68).filter((_, i) => i !== 1), 0.6, LV.order, LV.cap, detail);
    for (const [p, q] of [[-9.35, -5.9], [-3.15, -1.45], [1.45, 3.15], [5.9, 9.35]]) if (detail > 1) fbox(out, 'trim', F, m + p, m + q, LV.ledge - 0.05, LV.order, 0, d + 0.1, PALE);
    for (const k of [-4.52, 0, 4.52]) {
      bay(out, F, m + k, 0.15, detail);
      under(out, F, m + k, 0.9, [m + k - (k < 0 ? 4.83 : 2.26), m + k + (k > 0 ? 4.83 : 2.26)], d + 0.3, detail);
      attic(out, F, m + k, 0.6, -0.2, 0.35, detail);
      railing(out, F, m + k - 1.35, m + k + 1.35, LV.ledge + 0.3, LV.ledge + 1.25, d - 0.1, detail);
    }
  }
}

/** The triglyphs of a frieze and the blocks under its cornice. */
function frieze(out, F, a, b, y, Y, d, pitch, detail) {
  if (detail < 3) return;
  const n = Math.round((b - a) / pitch);
  for (let i = 0; i < n; i++) {
    const u = a + ((b - a) * (i + 0.5)) / n;
    fbox(out, 'trim', F, u - pitch * 0.19, u + pitch * 0.19, y, Y, d, d + 0.12, PALE, { bottom: true });
    fbox(out, 'trim', F, u - pitch * 0.2, u + pitch * 0.2, Y + 0.02, Y + 0.24, d, d + 0.72, PALE, { bottom: true });
  }
}

/** A portico: its ground storey with three doors, the great order, the pediment. d is where its wall stands. */
function portico(out, F, front, detail) {
  const FACE = 47.2 + (front ? 0 : 3.1),
    W = 11.6;
  const G = front ? south(FACE) : north(-FACE);
  const floor = 2;
  // Its body, with canted corners behind the projecting middle.
  const zc = FACE - 2.7;
  const turn = (ring) => ring.map(([x, z]) => (front ? [x, z] : [-x, -z]));
  const body = (o) => turn([[-14.2 - o, 38], [14.2 + o, 38], [14.2 + o, zc - 2.2 + o * 0.4], [12.1 + o * 0.6, zc + 0.6 + o], [-12.1 - o * 0.6, zc + 0.6 + o], [-14.2 - o, zc - 2.2 + o * 0.4]]);
  extrude(out, 'wall', turn([[-14.2, 38], [14.2, 38], [14.2, zc - 2.2], [12.1, zc + 0.6], [W, zc + 0.6], [W, zc - 0.3], [-W, zc - 0.3], [-W, zc + 0.6], [-12.1, zc + 0.6], [-14.2, zc - 2.2]]), -2.5, 22.45, WALL, { top: false });
  extrude(out, 'trim', body(0.12), 22.4, 24.1, PALE, { top: false, bottom: detail > 1 });
  extrude(out, 'trim', body(0.9), 24.35, 25, PALE, { bottom: true });
  if (detail > 1) {
    extrude(out, 'trim', body(0.45), 24.05, 24.4, PALE, { bottom: true, top: false });
    extrude(out, 'trim', body(0.3), 8.6, 9, PALE, { bottom: true });
    extrude(out, 'wall', body(0.3), -2.5, 2.9, WALL);
  }
  // The ground storey of the middle, stopping short of the doorways.
  const doors = [-5.6, 0, 5.6];
  const arched = front;
  const half = arched ? 1.55 : 1.4,
    spring = arched ? 6.05 : 7.2;
  if (detail < 1) fbox(out, 'wall', G, -W, W, -2.5, LV.ledge, -3, 0, WALL);
  else {
    const steps = [1, 2, 4, 8][detail];
    fbox(out, 'wall', G, -W, W, -2.5, floor, -3, 0, WALL);
    if (arched) arcade(out, 'wall', G, -W, W, floor, LV.ledge, doors.map((u) => ({ u, half, spring })), 0, 0.9, steps, WALL, RECESS);
    else {
      let at = -W;
      for (const u of [...doors, null]) {
        flat(out, 'wall', G, at, u === null ? W : u - half, floor, LV.ledge, 0, WALL);
        if (u === null) break;
        flat(out, 'wall', G, u - half, u + half, spring, LV.ledge, 0, WALL);
        const o = [[u - half, floor], [u - half, spring], [u + half, spring], [u + half, floor]];
        reveal(out, 'wall', G, o, o, 0, -0.9, RECESS);
        at = u + half;
      }
    }
    for (const s of [-1, 1]) quad4(out, 'wall', ...(s > 0 ? [G.P(W, floor, 0), G.P(W, floor, -3), G.P(W, LV.ledge, -3), G.P(W, LV.ledge, 0)] : [G.P(-W, floor, -3), G.P(-W, floor, 0), G.P(-W, LV.ledge, 0), G.P(-W, LV.ledge, -3)]), WALL);
    flat(out, 'glass', G, -8, 8, floor, 7.9, -0.88, DARK);
    for (const u of doors) {
      if (detail < 2) continue;
      // The gilded door case: posts, a transom, the crest above it and the door leaves.
      for (const s of [-1, 1]) fbox(out, 'gilt', G, u + s * 1.12 - 0.13, u + s * 1.12 + 0.13, floor, 5.1, -0.85, -0.6, GILT);
      fbox(out, 'gilt', G, u - 1.35, u + 1.35, 5, 5.3, -0.85, -0.5, GILT, { bottom: true });
      if (detail < 3) continue;
      fan(out, 'gilt', [[-1.1, 5.3], [1.1, 5.3], [0.85, 5.75], [0.4, 6.1], [0.24, 6.6], [0, 6.85], [-0.24, 6.6], [-0.4, 6.1], [-0.85, 5.75]].map(([p, y]) => G.P(u + p, y, -0.62)), GILT);
      for (const k of [-0.5, 0.5]) flat(out, 'glass', G, u + k - 0.42, u + k + 0.42, floor + 0.1, 4.3, -0.8, GLASS);
      flat(out, 'gilt', G, u - 0.98, u + 0.98, 4.4, 4.55, -0.76, GILT);
      if (arched) band(out, 'trim', G, arch({ u, half, low: floor, spring, round: true }, 8), arch({ u, half: half + 0.42, low: floor, spring, round: true }, 8), 0.1, PALE);
      fbox(out, 'trim', G, u - 0.3, u + 0.3, (arched ? spring + half : spring) - 0.1, 8.6, 0, 0.32, PALE, { bottom: true });
    }
    if (detail > 2)
      for (let i = 0; i < 6; i++) {
        const y = floor + 0.9 + i * 1.08;
        const edge = !arched || y < spring ? half + 0.5 : y < spring + half + 0.4 ? Math.sqrt(Math.max(0, (half + 0.42) ** 2 - (y - spring) ** 2)) + 0.1 : 0;
        if (!edge || (!arched && y > spring - 0.2)) flat(out, 'wall', G, -W, W, y, y + 0.13, 0.05, JOINT);
        else for (const [a, b] of [[-W, doors[0] - edge], [doors[0] + edge, doors[1] - edge], [doors[1] + edge, doors[2] - edge], [doors[2] + edge, W]]) if (b > a) flat(out, 'wall', G, a, b, y, y + 0.13, 0.05, JOINT);
      }
  }
  // The balcony over the doors on its consoles, with its gilded railing.
  fbox(out, 'trim', G, -W - 0.2, W + 0.2, LV.ledge - 0.3, LV.ledge + 0.05, -3, 0.25, PALE, { bottom: true });
  if (detail > 0) {
    fbox(out, 'trim', G, -9, 9, LV.ledge - 0.35, LV.ledge + 0.1, 0, 1.5, PALE, { bottom: true });
    if (detail > 1) for (const u of [-8.4, -2.8, 2.8, 8.4]) {
      if (!front && Math.abs(u) < 3) {
        const [x, , z] = G.P(u, 0, 0.55);
        fbox(out, 'trim', G, u - 0.7, u + 0.7, floor, 4.3, 0, 1, PALE);
        figure(out, 'trim', [x, z], 4.3, 4.2, PALE, detail);
      } else fbox(out, 'trim', G, u - 0.4, u + 0.4, LV.ledge - 1.7, LV.ledge - 0.33, 0, 1.15, PALE, { bottom: true });
    }
    if (detail < 2) flat(out, 'gilt', G, -9, 9, LV.ledge + 0.1, LV.ledge + 1.05, 1.45, mixed);
    else {
      railing(out, G, -9, 9, LV.ledge + 0.1, LV.ledge + 1.1, 1.4, detail);
      for (const s of [-1, 1]) railing(out, s < 0 ? wallFace(xz(G.P(-9, 0, 0.1)), xz(G.P(-9, 0, 1.4))) : wallFace(xz(G.P(9, 0, 1.4)), xz(G.P(9, 0, 0.1))), 0, 1.3, LV.ledge + 0.1, LV.ledge + 1.1, 0, detail);
    }
  }
  // The great order: a pair of columns at each end and two between them, the wall 2 m behind.
  const back = -2.75;
  flat(out, 'wall', G, -W, W, LV.ledge, 22.45, back + 0.02, RECESS);
  const top = 22.4;
  for (const u of [-10.4, -8.2, -2.78, 2.78, 8.2, 10.4]) pillar(out, xz(G.P(u, 0, -0.85)), 0.82, LV.order, top, detail);
  if (detail > 0) for (const [a, b] of [[-11.6, -7.1], [-3.85, -1.7], [1.7, 3.85], [7.1, 11.6]]) fbox(out, 'trim', G, a, b, LV.ledge, LV.order, back, 0.15, PALE);
  if (detail > 0)
    for (const u of [-5.5, 0, 5.5]) {
      const N = shift(G, back);
      if (front) {
        light(out, N, { u, low: LV.order - 0.3, half: 0.8, top: 12.9, frame: 0.3, bars: [1, 1], sill: false, d: 0.05 }, detail);
        light(out, N, { u, low: 15, half: 0.8, top: 17.1, frame: 0.3, bars: [0, 1], head: detail > 2 ? 'cornice' : undefined, d: 0.05 }, detail);
      } else light(out, N, { u, low: LV.order - 0.3, half: 1.55, top: 16.5, round: true, frame: 0.36, bars: [3, 4], sill: false, key: true, d: 0.05 }, detail);
      if (detail < 2) continue;
      if (detail > 2) course(out, N, u - 1.9, u + 1.9, 18.2, 18.45, 0.3);
      // An oval medallion in a wreath.
      const n = detail === 3 ? 16 : 8,
        oval = (k, d) => Array.from({ length: n }, (_, i) => G.P(u + k * 0.8 * Math.cos((i / n) * 6.28318), 20.3 + k * 1.05 * Math.sin((i / n) * 6.28318), d));
      const [p, q] = [oval(1, back + 0.2), oval(1.45, back + 0.12)];
      fan(out, 'trim', oval(1, back + 0.1), PALE);
      for (let i = 0; i < n; i++) quad4(out, 'trim', q[i], q[(i + 1) % n], p[(i + 1) % n], p[i], WALL);
    }
  // Entablature and pediment.
  fbox(out, 'trim', G, -W, W, top, 24.1, back, 0, PALE, { bottom: true });
  frieze(out, G, -W, W, top + 0.75, 24.05, 0, 1.93, detail);
  fbox(out, 'trim', G, -W - 0.9, W + 0.9, 24.35, 25, -2, 0.95, PALE, { bottom: true });
  if (detail > 1) fbox(out, 'trim', G, -W - 0.4, W + 0.4, 24.05, 24.4, -2, 0.42, PALE, { bottom: true });
  pediment(out, G, 0, W + 0.95, 25, 5.6, { d: -0.35, out: 1.3, back: -2.2, h: detail > 1 ? 0.85 : 0.7, color: PALE, field: RECESS, blocks: 1.93 }, detail);
  sculpture(out, G, 9.6, 25, 4.3, -0.1, detail);
  // The roof behind it, from its ridge to the eaves on both sides.
  const [r0, r1] = [18, FACE - 2.1];
  for (const s of [-1, 1]) {
    const p = [[s * 15, 24.9, r0], [s * 15, 24.9, r1], [0, 29.55, r1], [0, 29.55, r0]].map(([x, y, z]) => (front ? [x, y, z] : [x, y, -z]));
    fan(out, 'wall', s > 0 === front ? p.reverse() : p, PALE);
    // The skylight across the roof.
    if (detail < 1) continue;
    const y = (x) => 29.55 - (x * 4.65) / 15 + 0.16;
    const g = [[s * 8.6, y(8.6), 29.6], [s * 8.6, y(8.6), 36.4], [s * 0.7, y(0.7), 36.4], [s * 0.7, y(0.7), 29.6]].map(([x, h, z]) => (front ? [x, h, z] : [x, h, -z - 6]));
    fan(out, 'metal', s > 0 === front ? g.reverse() : g, GLAZING);
  }
  // Steps between two blocks that carry the lamps.
  const run = front ? 5.6 : 6.6;
  const n = [0, 4, 7, 12][detail];
  if (!n) return;
  fbox(out, 'trim', G, -W + 0.4, W - 0.4, -2.5, floor, 0, 1.6, PALE);
  flight(out, 'trim', G, -W + 0.5, W - 0.5, 0, floor, 1.6, run, n, PALE, -1.6);
  for (const s of [-1, 1]) {
    fbox(out, 'trim', G, s * 12.2 - 0.95, s * 12.2 + 0.95, -2.5, floor + 0.35, -1, run - 1.6, PALE);
    if (detail < 2) continue;
    const at = xz(G.P(s * 12.2, 0, 1.6));
    lathe(out, 'gilt', at, [[floor + 0.35, 0.42, 0.42], [floor + 0.8, 0.34, 0.34], [floor + 1.2, 0.14, 0.14], [floor + 3.6, 0.1, 0.1], [floor + 3.75, 0.3, 0.3]], detail === 3 ? 8 : 5, IRON);
    lathe(out, 'gilt', at, [[floor + 3.75, 0.24, 0.24], [floor + 4.7, 0.42, 0.42], [floor + 4.85, 0.46, 0.46], [floor + 5.25, 0.12, 0.12], [floor + 5.6, 0, 0]], 6, GILT);
  }
}
const xz = ([x, , z]) => [x, z];

/** The two light courts: their walls, windows, and the glazed roofs over the halls at their feet. */
const COURT = { x0: 21, x1: 37.1, z: 18.3 };
function courts(out, detail) {
  for (const s of [-1, 1]) {
    const { x0, x1, z } = COURT;
    const y = 10.2,
      top = 25;
    const outer = s > 0 ? west(x1) : east(-x1);
    flat(out, 'wall', outer, -z, z, y, top, 0, WALL);
    for (const [F] of [[south(-z)], [north(z)]]) {
      const [a, b] = F.along[0] > 0 === s > 0 ? [x0, x1] : [-x1, -x0];
      flat(out, 'wall', F, a, b, y, top, 0, WALL);
      if (detail > 1) for (const u of spread(a, b, 5)) for (const [p, q] of [[11.9, 14], [15.6, 17.7], [19.2, 21.2], [22.4, 23.8]]) flat(out, 'glass', F, u - 0.65, u + 0.65, p, q, 0.12, GLASS);
    }
    if (detail > 1) for (const u of spread(-z, z, 11)) for (const [p, q] of [[11.9, 14], [15.6, 17.7], [19.2, 21.2], [22.4, 23.8]]) flat(out, 'glass', outer, u - 0.65, u + 0.65, p, q, 0.12, GLASS);
    const m = (x0 + x1) / 2;
    for (const [F, c] of [[east(s * m), 1], [west(s * m), -1]]) {
      const w = (x1 - x0) / 2;
      quad4(out, 'metal', F.P(-z, y, w), F.P(z, y, w), F.P(z, 12.6, 0), F.P(-z, 12.6, 0), SKYLIGHT);
      if (detail < 3) continue;
      for (const u of spread(-z, z, 12)) quad4(out, 'metal', F.P(u - 0.08, y + 0.1, w), F.P(u + 0.08, y + 0.1, w), F.P(u + 0.08, 12.7, 0), F.P(u - 0.08, 12.7, 0), GREEN);
      if (c > 0) fbox(out, 'metal', F, -z, z, 12.5, 12.85, -0.45, 0.45, PALE);
    }
    // The pale coping round the court.
    if (detail > 0) {
      const g = 0.55;
      for (const [a, b, c, d] of [[x1 - 0.07, -z - g, x1 + g, z + g], [x0 - 0.4, -z - g, x1, -z + 0.07], [x0 - 0.4, z - 0.07, x1, z + g]]) abox(out, 'trim', [s > 0 ? a : -c, 24.9, b], [s > 0 ? c : -a, 25.4, d], PALE);
    }
  }
}

/** The attic's roof: green metal slopes behind the parapet and a flat deck round the courts. */
function roofs(out, detail) {
  const [ax, az] = [61.2, 41.1];
  const box = (x, z) => [[-x, -z], [x, -z], [x, z], [-x, z]];
  extrude(out, 'wall', box(ax, az), LV.corn - 0.1, LV.attic - 0.9, WALL, { top: false });
  extrude(out, 'trim', box(ax + 0.12, az + 0.12), LV.attic - 0.95, LV.attic, PALE, { bottom: detail > 1, holes: [box(58.5, 38.6)] });
  hip(out, 'metal', [-58.6, -38.7, 58.6, 38.7], LV.attic - 0.05, [-53.9, -33.6, 53.9, 33.6], 26.4, GREEN, { top: false });
  if (detail > 2) {
    // The seams of the metal.
    for (const F of [south(38.7), north(-38.7)]) for (const u of spread(-53.4, 53.4, 36)) if (Math.abs(u) > 15.5) strip3(out, F, u, 24.45, 26.4, 5.1, SEAM);
    for (const F of [east(58.6), west(-58.6)]) for (const u of spread(-33.2, 33.2, 22)) strip3(out, F, u, 24.45, 26.4, 4.7, SEAM);
  }
  if (detail > 1) {
    extrude(out, 'trim', box(ax + 0.42, az + 0.42), LV.attic - 0.22, LV.attic + 0.02, PALE, { bottom: true, holes: [box(58.7, 38.8)] });
    extrude(out, 'trim', box(ax + 0.3, az + 0.3), LV.attic - 1.15, LV.attic - 0.9, PALE, { bottom: true, holes: [box(59, 39)] });
  }
  // The inner edge of the slopes and the deck.
  const y = 25;
  for (const F of [south(-33.6), north(33.6)]) flat(out, 'wall', F, -53.9, 53.9, y, 26.4, 0, PALE);
  for (const F of [east(-53.9), west(53.9)]) flat(out, 'wall', F, -33.6, 33.6, y, 26.4, 0, PALE);
  const { x0, x1, z } = COURT;
  const lay = (a, b, c, d) => quad4(out, 'wall', [a, y, d], [c, y, d], [c, y, b], [a, y, b], DECK);
  lay(-53.9, -33.6, 53.9, -z);
  lay(-53.9, z, 53.9, 33.6);
  lay(-53.9, -z, -x1, z);
  lay(x1, -z, 53.9, z);
  lay(-x0, -z, x0, z);
  if (detail < 1) return;
  for (const [x, w, d] of [[-41, 4.6, 2], [41, 4.6, 2]]) for (const q of [-26, 26]) abox(out, 'wall', [x - w / 2, y, q - d / 2], [x + w / 2, y + 1.7, q + d / 2], PALE, { bottom: false });
  if (detail < 2) return;
  for (const x of [-34, -26, 26, 34]) abox(out, 'wall', [x - 0.6, y, -30.4], [x + 0.6, y + 1.2, -25], PALE, { bottom: false });
  for (const x of [-46, -31, 32, 47]) abox(out, 'wall', [x - 1.4, y, 29], [x + 1.4, y + 1.1, 31.4], PALE, { bottom: false });
  abox(out, 'metal', [-50.5, y, -13], [-41.4, y + 0.35, 23.4], SOLAR, { bottom: false });
  abox(out, 'metal', [-37.6, y, -32], [-18, y + 0.35, -31], SOLAR, { bottom: false });
}
/** A seam running up a slope. */
function strip3(out, F, u, y, Y, run, color) {
  quad4(out, 'metal', F.P(u - 0.07, y + 0.09, 0), F.P(u + 0.07, y + 0.09, 0), F.P(u + 0.07, Y + 0.09, -run), F.P(u - 0.07, Y + 0.09, -run), color);
}

const TURN = 2 * Math.PI;
/** The frame on a drum of radius r at angle t. */
const round = (t, r) => facade([r * Math.cos(t), r * Math.sin(t)], [Math.sin(t), -Math.cos(t)]);
/** The dome's profile above its drum, [height, radius]. */
const DOME = [[54.6, 14.15], [55.6, 14.1], [57.3, 13.65], [58.9, 13.1], [60.4, 12.55], [61.8, 11.85], [63.3, 11.05], [64.6, 10.2], [65.8, 9.25], [66.8, 8.25], [67.6, 7.2], [68.2, 6.2], [68.5, 5.6]];

/** The stage under the drum: a square block, the octagon on it and its parapet. */
function crossing(out, detail) {
  const [h, k] = [21, 9.6];
  abox(out, 'wall', [-h + 0.4, 10, -20.2], [h - 0.4, 29.2, 20.2], WALL, { bottom: false });
  abox(out, 'trim', [-h, 29, -20.6], [h, 29.8, 20.6], PALE);
  const oct = (o) => [[-k, h - 0.6 + o], [k, h - 0.6 + o], [h - 0.6 + o, k], [h - 0.6 + o, -k], [k, -h + 0.6 - o], [-k, -h + 0.6 - o], [-h + 0.6 - o, -k], [-h + 0.6 - o, k]];
  extrude(out, 'wall', oct(-0.3), 29.6, 32.3, WALL, { top: false });
  extrude(out, 'trim', oct(0), 32.2, 32.8, PALE, { bottom: true });
  if (detail < 2) return extrude(out, 'trim', oct(-0.2), 32.7, 34.1, PALE);
  const ring = oct(-0.25);
  for (let i = 0; i < 8; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % 8]);
    const G = F.normal[0] * ring[i][0] + F.normal[1] * ring[i][1] > 0 ? F : wallFace(ring[(i + 1) % 8], ring[i]);
    if (detail > 2) balustrade(out, G, 0, F.length, 32.8, 34.1, 0, 2, { pier: 5, thick: 0.45 });
    else fbox(out, 'trim', G, 0, F.length, 32.8, 34.1, -0.45, 0, PALE);
    if (detail > 2) pierBlocks(out, G, F.length);
  }
}
const pierBlocks = (out, F, l) => {
  for (const u of [l / 2 - 2.6, l / 2 + 2.6]) fbox(out, 'trim', F, u - 0.9, u + 0.9, 32.8, 34.25, -0.55, 0.12, PALE);
};

/** The drum with its sixteen columns, the attic drum, the dome and the lantern. */
function dome(out, detail) {
  const around = [8, 12, 24, 64][detail];
  const at = Array.from({ length: 16 }, (_, i) => ((i + 0.5) / 16) * TURN);
  const mid = Array.from({ length: 16 }, (_, i) => (i / 16) * TURN);
  const L = (slot, layers, color, opt = {}) => lathe(out, slot, [0, 0], layers.map(([y, r]) => [y, r, r]), opt.sides ?? around, color, { capTop: false, ...opt });
  L('wall', [[32.7, 17.95], [33.5, 17.95], [33.6, 17.5], [36.9, 17.5], [37, 17.75], [37.5, 17.75], [37.5, 14.3]], WALL);
  L('wall', [[37.4, 14.7], [47.2, 14.7]], RECESS);
  L('trim', [[47, 14.7], [47, 15.6], [48.6, 15.6], [48.75, 16.1], [49.5, 16.1], [49.5, 14.5]], PALE);
  for (const t of detail ? at : at.filter((_, i) => i % 2)) {
    const F = round(t, 0);
    if (detail < 2) {
      lathe(out, 'trim', xz(F.P(0, 0, 16.4)), [[37.4, 0.85, 0.85], [49.5, 0.85, 0.85], [54, 0, 0]], 4, PALE, { rotation: t + Math.PI / 4 });
      continue;
    }
    fbox(out, 'trim', F, -0.92, 0.92, 37.4, 39.3, 14.6, 17.45, PALE);
    pillar(out, xz(F.P(0, 0, 16.5)), 0.62, 39.3, 47, detail);
    fbox(out, 'trim', F, -0.6, 0.6, 39.3, 47, 14.5, 15.1, PALE);
    fbox(out, 'trim', F, -0.8, 0.8, 47, 48.7, 14.5, 17.25, PALE, { bottom: true });
    fbox(out, 'trim', F, -1.05, 1.05, 48.7, 49.5, 14.5, 17.7, PALE, { bottom: true });
    fbox(out, 'trim', F, -0.58, 0.58, 49.5, 51, 15.7, 17, PALE);
    // Urns over the columns, and smaller ones round the foot of the dome.
    const u = xz(F.P(0, 0, 16.35));
    const [n, m] = detail === 3 ? [9, 6] : [5, 4];
    lathe(out, 'trim', u, [[51, 0.42, 0.42], [51.3, 0.24, 0.24], [51.9, 0.6, 0.6], [52.8, 0.62, 0.62], [53.1, 0.34, 0.34], [53.7, 0.3, 0.3], [54.2, 0, 0]], n, PALE);
    fbox(out, 'trim', F, -0.72, 0.72, 49.5, 54.9, 14.4, 15.4, PALE);
    lathe(out, 'trim', xz(F.P(0, 0, 14.75)), [[54.9, 0.4, 0.4], [55.5, 0.4, 0.4], [55.6, 0.2, 0.2], [56.2, 0.36, 0.36], [57.5, 0, 0]], m, PALE);
  }
  for (const t of mid) {
    const F = round(t, 14.7 * Math.cos(Math.PI / around));
    if (detail < 2) {
      flat(out, 'glass', F, -1.1, 1.1, 40.2, 45.2, 0.3, GLASS);
      continue;
    }
    light(out, F, { u: 0, low: 40.3, half: 1.12, top: 45.1, frame: 0.34, bars: detail > 2 ? [3, 5] : [1, 2], sill: detail > 2, head: 'pediment', glass: GLASS, d: 0.08 }, detail);
    const E = round(t, 17.2);
    if (detail > 2) balustrade(out, E, -2.45, 2.45, 37.5, 39.2, 0, 2, { pier: 9, thick: 0.4 });
    else fbox(out, 'trim', E, -2.45, 2.45, 37.5, 39.2, -0.4, 0, PALE);
    if (detail < 3) continue;
    // A festoon in each panel of the attic drum, and roundels in the frieze.
    const D = round(t, 14.95 * Math.cos(Math.PI / around));
    flat(out, 'trim', D, -1.65, 1.65, 51.2, 53.5, 0.08, RECESS);
    const swag = Array.from({ length: 7 }, (_, i) => [-1.3 + (2.6 * i) / 6, 52.95 - 0.95 * Math.sin((i / 6) * Math.PI)]);
    for (let i = 0; i < 6; i++) quad4(out, 'trim', D.P(swag[i][0], swag[i][1] - 0.34, 0.16), D.P(swag[i + 1][0], swag[i + 1][1] - 0.34, 0.16), D.P(swag[i + 1][0], swag[i + 1][1], 0.26), D.P(swag[i][0], swag[i][1], 0.26), PALE);
    const E2 = round(t, 15.6);
    for (const u of [-1.35, 0, 1.35]) fbox(out, 'trim', E2, u - 0.24, u + 0.24, 47.4, 48.3, -0.2, 0.14, WALL, { bottom: true });
  }
  L('wall', [[49.4, 14.95], [53.7, 14.95]], WALL);
  L('trim', [[53.6, 14.95], [53.7, 15.25], [54.3, 15.35], [54.5, 15.35], [54.6, 14]], PALE);
  // The dome: lead between sixteen ribs edged with gold.
  const pick = detail === 3 ? DOME : detail === 2 ? DOME.filter((_, i) => i % 2 === 0) : DOME.filter((_, i) => i % (detail ? 4 : 6) === 0);
  L('metal', pick, LEAD);
  if (detail > 0) L('gilt', [[55.15, 14.1], [55.15, 14.32], [55.5, 14.32], [55.5, 14.05]], detail > 1 ? GILT : mixed);
  if (detail > 1)
    for (const t of at) {
      const F = round(t, 0);
      const edges = detail === 3 ? [[-0.62, -0.42, GILT], [-0.42, 0.42, RIB], [0.42, 0.62, GILT]] : [[-0.55, 0.55, mixed]];
      const line = pick.filter(([y]) => y > 55.5 && y < 68.4);
      for (let i = 0; i + 1 < line.length; i++) {
        const [[y0, r0], [y1, r1]] = [line[i], line[i + 1]];
        const up = 0.2;
        const w = (r) => 0.45 + (0.55 * (r - 5.6)) / 8.5;
        for (const [a, b, c] of edges) quad4(out, 'gilt', F.P(a * w(r0), y0 + 0.05, r0 + up), F.P(b * w(r0), y0 + 0.05, r0 + up), F.P(b * w(r1), y1 + 0.12, r1 + up), F.P(a * w(r1), y1 + 0.12, r1 + up), c);
      }
    }
  if (detail > 1)
    for (const t of mid) {
      // A gilded cartouche round a small round window, lying on the slope.
      const F = round(t, 0);
      const on = (u, v, d) => F.P(u, 64.4 + v * 0.79 + d * 0.62, 10.35 - v * 0.62 + d * 0.79);
      const n = detail === 3 ? 12 : 6;
      const o = Array.from({ length: n }, (_, i) => {
        const q = (i / n) * TURN;
        const k = 1 + 0.16 * Math.cos(3 * q + Math.PI / 2);
        return [0.92 * k * Math.cos(q), 1.25 * k * Math.sin(q)];
      });
      for (let i = 0; i < n; i++) tri(out, 'gilt', on(0, 0, 0.32), on(...o[i], 0.3), on(...o[(i + 1) % n], 0.3), GILT);
      for (let i = 0; i < n; i++) quad4(out, 'gilt', on(...o[i], 0), on(...o[(i + 1) % n], 0), on(...o[(i + 1) % n], 0.3), on(...o[i], 0.3), GILT);
      fan(out, 'glass', Array.from({ length: 8 }, (_, i) => on(0.42 * Math.cos((i / 8) * TURN), 0.3 + 0.42 * Math.sin((i / 8) * TURN), 0.36)), DARK);
    }
  // The gallery and the lantern.
  if (detail < 2) {
    lathe(out, 'metal', [0, 0], [[68.5, 5.8, 5.8], [70.4, 5.8, 5.8], [72.8, 3.6, 3.6]], 6, LEAD);
    lathe(out, 'gilt', [0, 0], [[72.6, 3.2, 3.2], [78, 3.2, 3.2], [84, 1, 1], [92.2, 0, 0]], 5, mixed);
    return;
  }
  const some = [8, 8, 12, 24][detail];
  L('metal', [[68, 5.7], [68.6, 6.1], [69.3, 6.1]], detail > 1 ? RIB : LEAD, { sides: some, capTop: true });
  if (detail > 0) {
    L('gilt', [[69.3, 5.95], [70.5, 5.95], [70.5, 5.7], [69.3, 5.7]], detail > 1 ? IRON : LEAD, { sides: some });
    L('gilt', [[70.36, 5.68], [70.36, 6.02], [70.55, 6.02], [70.55, 5.65]], GILT, { sides: some });
  }
  const eight = Array.from({ length: 8 }, (_, i) => ((i + 0.5) / 8) * TURN);
  const eighth = { sides: detail > 0 ? 8 : 4, rotation: Math.PI / 8 };
  L('metal', [[69.2, 4.3], [71.6, 4.1], [71.8, 4.4], [72.4, 4.4], [72.5, 3.7], [72.9, 3.7]], LEAD, { ...eighth, capTop: true });
  L('metal', [[72.9, 2.5], [77.9, 2.5]], LEAD, eighth);
  L('gilt', [[77.7, 2.4], [77.7, 3.75], [78.1, 3.75], [78.2, 4], [78.5, 4], [78.7, 3]], detail > 1 ? RIB : LEAD, eighth);
  L('metal', [[78.5, 3.1], [79.2, 2.3], [80.2, 1.9], [80.4, 1.6]], LEAD, eighth);
  L('gilt', [[80.3, 1.75], [80.6, 1.8], [81, 1.35], [83.2, 1.2], [83.5, 1.5], [83.8, 1.5], [84, 0.95]], GILT, { sides: detail > 1 ? 8 : 4 });
  L('metal', [[83.9, 1.02], [84.8, 0.82], [89.3, 0.36]], LEAD, { sides: detail > 1 ? 8 : 4 });
  L('gilt', [[89.2, 0.36], [89.4, 0.62], [89.7, 0.62], [90, 0.3], [90.6, 0.52], [91.1, 0.46], [91.4, 0.2], [92.2, 0]], GILT, { sides: detail > 1 ? 8 : 4 });
  if (detail < 1) return;
  for (const t of eight) {
    const F = round(t, 0);
    const [n, m] = detail === 3 ? [8, 6] : [4, 4];
    lathe(out, 'gilt', xz(F.P(0, 0, 3.3)), [[72.9, 0.42, 0.42], [73.2, 0.3, 0.3], [77.2, 0.26, 0.26], [77.7, 0.46, 0.46]], n, GILT, { capTop: false });
    if (detail < 2) continue;
    // Consoles with urns round its foot, urns on its cornice.
    fbox(out, 'gilt', F, -0.26, 0.26, 69.3, 72.7, 4.1, 4.75, detail === 3 ? GILT : mixed);
    lathe(out, 'gilt', xz(F.P(0, 0, 4.35)), [[72.7, 0.3, 0.3], [73.1, 0.18, 0.18], [73.6, 0.4, 0.4], [74.3, 0.3, 0.3], [75.5, 0, 0]], m, GILT);
    lathe(out, 'gilt', xz(F.P(0, 0, 3.45)), [[78.5, 0.3, 0.3], [78.8, 0.16, 0.16], [79.3, 0.34, 0.34], [79.8, 0.28, 0.28], [80.7, 0, 0]], m, GILT);
    fbox(out, 'gilt', F, -0.14, 0.14, 80.4, 83.3, 1.1, 1.7, GILT);
  }
  for (let i = 0; i < 8; i++) {
    const F = round((i / 8) * TURN, 2.5 * Math.cos(Math.PI / 8));
    pane(out, 'glass', F, arch({ half: 0.62, low: 73.2, spring: 76.2, round: true }, [1, 1, 3, 5][detail]), 0.1, DARK);
    if (detail > 2) band(out, 'gilt', F, arch({ half: 0.62, low: 73.2, spring: 76.2, round: true }, 5), arch({ half: 0.78, low: 73.2, spring: 76.2, round: true }, 5), 0.16, GILT);
  }
}

/** The lawns as a corner to fan from and their edge, both ends of the block and strips along the streets. */
const mirrored = (points) => points.map(([x, z]) => [x, -z]);
const LAWNS = [
  [[-58, -47.5], [[-58, -22.3], [-81.4, -22.3], [-81.4, -52], [-77, -56.8], [-58, -56.8]]],
  [[-58, 46.5], [[-58, 52.3], [-77, 52.3], [-81.4, 48.6], [-81.4, 22.3], [-58, 22.3]]],
  [[58, -47.5], [[58, -56.8], [76, -56.8], [81.4, -50], [81.4, -40.4], [78, -39.7], [72, -33.4], [67.6, -24.5], [58, -24.5]]],
  [[58, 46.5], [[58, 20], [67.6, 20], [69.4, 28.4], [75.8, 36], [81.4, 37.4], [81.4, 48.6], [77, 52.3], [58, 52.3]]],
];
const STRIPS = [[-58, -38], [-38, -17], [17, 43.6], [45.6, 58]].flatMap(([a, b]) => [
  [[a, -47.5], [[a, -56.8], [b, -56.8], [b, -47.5]]],
  [[b, 46.5], [[b, 52.3], [a, 52.3], [a, 46.5]]],
]);
const MOON = [[-72.6, 12], [-75, 13.6], [-81.4, 13.6], [-81.4, 4], [-75, 4], [-72.6, 6.4]],
  GARDEN = [[75.4, 12], [77, 6.5], [81.4, 5], [81.4, 29], [78.4, 26.5], [75.4, 20]];
const ISLANDS = [MOON, mirrored(MOON), GARDEN, mirrored(GARDEN)];
/** The height of the ground, from the World's own at the corners and middles of the block. */
const SOIL = [
  [-82, [-0.35, -0.45, -0.45, -0.4, -0.5, -0.5]],
  [-62, [-0.1, -0.1, -0.1, 0, -0.1, -0.2]],
  [0, [0.8, 0.75, 0.6, 0, 0.1, 0.2]],
  [62, [1.35, 1.1, 0.5, -0.05, 0.25, 0.55]],
  [82, [1.65, 1.35, 0.9, 0.25, 0.55, 0.75]],
];
function soil(x, z) {
  const [zs, last] = [[-57, -46, -36, 0, 36, 53], 4];
  const cell = (values, v) => Math.max(0, Math.min(values.length - 2, values.findLastIndex((w) => w <= v)));
  const i = cell(SOIL.map(([w]) => w), x),
    j = cell(zs, z),
    s = Math.max(0, Math.min(1, (z - zs[j]) / (zs[j + 1] - zs[j])));
  const row = (k) => SOIL[k][1][j] * (1 - s) + SOIL[k][1][j + 1] * s,
    t = Math.max(0, Math.min(1, (x - SOIL[i][0]) / (SOIL[Math.min(last, i + 1)][0] - SOIL[i][0])));
  return row(i) * (1 - t) + row(i + 1) * t;
}
/** A wall of the height given along the edge from a to b, following the ground, with p on its inner side. */
function edging(out, a, b, p, slot, [lift, width], color, inner) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    n = [(a[1] - b[1]) / l, (b[0] - a[0]) / l],
    s = (p[0] - a[0]) * n[0] + (p[1] - a[1]) * n[1] > 0 ? 1 : -1;
  const [q, r] = s > 0 ? [b, a] : [a, b];
  const at = ([x, z], d, y) => [x + n[0] * s * d, soil(x, z) + y, z + n[1] * s * d];
  quad4(out, slot, at(q, 0, -1.2), at(r, 0, -1.2), at(r, 0, lift), at(q, 0, lift), color);
  if (!inner) return;
  quad4(out, slot, at(q, 0, lift), at(r, 0, lift), at(r, width, lift), at(q, width, lift), color);
  quad4(out, slot, at(r, width, 0), at(q, width, 0), at(q, width, lift), at(r, width, lift), color);
}
/** The open ground of the block: lawns inside a granite kerb and the hedged islands of the two drives. */
function grounds(out, detail) {
  const lawn = (p, points) => {
    for (let i = 0; i + 1 < points.length; i++) {
      const [a, b] = [points[i], points[i + 1]],
        up = (a[1] - p[1]) * (b[0] - p[0]) - (a[0] - p[0]) * (b[1] - p[1]) > 0;
      fan(out, 'trim', (up ? [p, a, b] : [p, b, a]).map(([x, z]) => [x, soil(x, z) + 0.28, z]), LAWN);
      edging(out, a, b, p, 'trim', [detail > 0 ? 0.42 : 0.28, 0.36], KERB, detail > 0);
    }
  };
  for (const [p, points] of LAWNS) lawn(p, points);
  if (detail < 1) return;
  for (const [p, points] of STRIPS) lawn(p, points);
  for (const ring of ISLANDS) {
    const c = [ring.reduce((t, [x]) => t + x / ring.length, 0), ring.reduce((t, [, z]) => t + z / ring.length, 0)],
      closed = [...ring, ring[0]];
    lawn(c, closed);
    if (detail < 2) continue;
    const hedge = closed.map(([x, z]) => [c[0] + (x - c[0]) * 0.82, c[1] + (z - c[1]) * 0.86]);
    hedge.slice(1).forEach((b, i) => edging(out, hedge[i], b, c, 'trim', [0.95, 0.7], HEDGE, true));
  }
  if (detail < 3) return;
  // The clipped shrubs on the lawns.
  const shrubs = [[-76, -41], [-76, -31], [-76, 28], [-76, 37], [-76, 45], [76, -45], [70, -46], [76, 44]];
  for (const x of [-70, -65.6, -61.2, -52, -46, -40, -34, -28, -22, 21, 26.5, 32, 37.5, 50, 58, 65, 72]) shrubs.push([x, -53.6], [x, 49.8]);
  for (const [x, z] of shrubs) {
    const y = soil(x, z) + 0.2;
    lathe(out, 'trim', [x, z], [[y, 0.5, 0.5], [y + 0.6, 0.85, 0.85], [y + 1.4, 0.75, 0.75], [y + 1.9, 0.25, 0.25]], 6, HEDGE);
  }
}

function build(out, detail) {
  // The ground storey, its ledge, and the wall of the main storeys behind the order.
  mass(out, 'wall', 0.3, -2.5, LV.ledge - 0.3, WALL, { top: false });
  mass(out, 'trim', detail > 1 ? 0.55 : 0.4, LV.ledge - 0.35, LV.ledge, PALE, { bottom: detail > 1 });
  if (detail > 1) mass(out, 'wall', 0.5, -2.5, LV.base - 0.35, WALL);
  // Entablature.
  mass(out, 'trim', 0, LV.cap, 19.75, PALE, { top: false, bottom: true });
  if (detail > 1) mass(out, 'trim', 0.4, 19.7, 20, PALE, { top: false, bottom: true });
  mass(out, 'trim', 0.9, detail > 1 ? 19.95 : 19.7, LV.corn, PALE, { bottom: true });
  for (const [F, y] of [[south(PB), 0], [north(-PB), 0]]) {
    const W = F.P(0, y, B - PB);
    const G = facade([W[0], W[2]], F.along);
    for (const s of [-1, 1]) {
      const [a, b] = s > 0 ? [14.6, EW[0]] : [-EW[0], -14.6];
      frieze(out, G, a, b, 18.95, 19.7, 0, 1.95, detail);
      frieze(out, F, s > 0 ? EW[0] : -EW[1], s > 0 ? EW[1] : -EW[0], 18.95, 19.7, 0, 1.95, detail);
      wing(out, G, s, detail);
      eastPavilion(out, G, s, detail);
      // The blocking course over the cornice.
      if (detail > 0) fbox(out, 'trim', G, s > 0 ? 14 : -A, s > 0 ? A : -14, LV.corn - 0.05, LV.block, -1.55, -0.95, PALE);
    }
  }
  for (const F of [east(A), west(-A)]) {
    endFront(out, F, detail);
    frieze(out, F, -NS[0], NS[0], 18.95, 19.7, 0, 1.95, detail);
    const G = F.along[1] < 0 ? east(PA) : west(-PA);
    for (const s of [-1, 1]) frieze(out, G, s > 0 ? NS[0] : -NS[1], s > 0 ? NS[1] : -NS[0], 18.95, 19.7, 0, 1.95, detail);
    if (detail > 0) fbox(out, 'trim', F, -B + 1.2, B - 1.2, LV.corn - 0.05, LV.block, -0.25, 0.35, PALE);
  }
  // The flanks of the solid corners, seen from the ends.
  for (const s of [-1, 1]) for (const F of [east(A), west(-A)]) flat(out, 'wall', F, s > 0 ? NS[1] : -B, s > 0 ? B : -NS[1], LV.ledge, LV.cap, 0, WALL);
  roofs(out, detail);
  courts(out, detail);
  portico(out, south(0), true, detail);
  portico(out, north(0), false, detail);
  crossing(out, detail);
  dome(out, detail);
  grounds(out, detail);
}

/** From afar: the body with its green slopes, the porticoes and the dome. */
function skyline(out) {
  extrude(out, 'wall', [[-A, -B], [A, -B], [A, B], [-A, B]], -2.5, 20, WALL, { top: false });
  extrude(out, 'trim', [[-A - 0.8, -B - 0.8], [A + 0.8, -B - 0.8], [A + 0.8, B + 0.8], [-A - 0.8, B + 0.8]], 19.7, 20.5, PALE, { bottom: true });
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) {
      flat(out, 'glass', t > 0 ? south(B) : north(-B), s > 0 ? 15.5 : -46, s > 0 ? 46 : -15.5, 10.4, 17.6, 0.15, RIB);
      abox(out, 'wall', [s * 52.4 - 4.9, -2.5, t > 0 ? B : -PB - 0.5], [s * 52.4 + 4.9, 20.2, t > 0 ? PB + 0.5 : -B], WALL, { bottom: false });
    }
    flat(out, 'glass', s > 0 ? east(A) : west(-A), -20, 20, 10.4, 17.6, 0.15, RIB);
    for (const t of [-1, 1]) abox(out, 'wall', [s > 0 ? A : -PA - 0.4, -2.5, t > 0 ? NS[0] : -NS[1]], [s > 0 ? PA + 0.4 : -A, 20.2, t > 0 ? NS[1] : -NS[0]], WALL, { bottom: false });
  }
  roofs(out, 0);
  courts(out, 0);
  for (const s of [-1, 1]) {
    const z = s > 0 ? 47.2 : 50.3;
    const F = s > 0 ? south(z) : north(-z);
    abox(out, 'wall', [-13.6, -2.5, s > 0 ? 18 : -z], [13.6, 24.6, s > 0 ? z : -18], WALL, { bottom: false });
    for (const u of [-5.5, 0, 5.5]) flat(out, 'glass', F, u - 1.7, u + 1.7, 10.4, 22, 0.15, RIB);
    gable(out, F, 0, 14.6, 24.6, 5.6, 0.6, PALE, 'trim', 18 - z);
  }
  crossing(out, 0);
  dome(out, 0);
  grounds(out, 0);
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

