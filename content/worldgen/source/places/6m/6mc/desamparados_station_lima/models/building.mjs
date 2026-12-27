/**
 * Desamparados Station, Lima (Estación de Desamparados, 1911-1912, by Rafael Marquina), today the Casa de la Literatura Peruana: a white
 * front of five arched doors between paired dark pilasters, a row of windows, a deep cornice and a balustrade, and over the middle the
 * arched frame of the clock with its two statues; behind it a flat-roofed building sixty metres deep, with the glass roof of the hall.
 *
 * Frame (footprint.json, heading -30.74 degrees): +Z is the front, down the Jirón Carabaya; the origin is the middle of the building;
 * Y = 0 is the street in front. Levels: 0 skyline … 3 closeup.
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
  course(out, F, a - ends * d * 0.45, b + ends * d * 0.45, y, y + h * (detail > 2 ? 0.4 : 0.63), d * 0.45, color, slot);
  course(out, F, a - ends * d, b + ends * d, y + h * 0.62, Y, d, color, slot);
  if (detail > 2) course(out, F, a - ends * d * 0.3, b + ends * d * 0.3, y + h * 0.38, y + h * 0.64, d * 0.3, color, slot);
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
  if (sill) detail === 3 ? course(out, F, u - half - frame - 0.06, u + half + frame + 0.06, low - 0.24, low, d + 0.24, trim) : flat(out, 'trim', F, u - half - frame, u + half + frame, low - 0.24, low, d + 0.14, trim);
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
  const n = Math.max(1, Math.round((b - a) / (detail === 3 ? pier : pier * 1.7)));
  for (let i = 0; i <= n; i++) {
    const u = a + 0.3 + ((b - a - 0.6) * i) / n;
    fbox(out, slot, F, u - 0.3, u + 0.3, y, Y + 0.06, d - thick - 0.04, d + 0.08, color);
    if (i === n) break;
    const run = (b - a - 0.6) / n - 0.6,
      m = detail === 3 ? Math.max(1, Math.round(run / step)) : Math.max(1, Math.round(run / 2.4));
    const w = (run / m) * (detail === 3 ? 0.27 : 0.28);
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

const range = (n) => Array.from({ length: n }, (_, i) => i);

/** A wall under a skyline given as [u, y] points from left to right: front, back, top and both ends. */
function plate(out, slot, F, pts, y0, d0, d1, color, { back = true } = {}) {
  for (let i = 0; i + 1 < pts.length; i++) {
    const [a, y] = pts[i],
      [b, Y] = pts[i + 1];
    if (b - a < 1e-4) continue;
    quad4(out, slot, F.P(a, y0, d1), F.P(b, y0, d1), F.P(b, Y, d1), F.P(a, y, d1), color);
    if (back) quad4(out, slot, F.P(b, y0, d0), F.P(a, y0, d0), F.P(a, y, d0), F.P(b, Y, d0), color);
    quad4(out, slot, F.P(a, y, d1), F.P(b, Y, d1), F.P(b, Y, d0), F.P(a, y, d0), color);
  }
  const [a, y] = pts[0],
    [b, Y] = pts.at(-1);
  if (y > y0 + 1e-4) quad4(out, slot, F.P(a, y0, d0), F.P(a, y0, d1), F.P(a, y, d1), F.P(a, y, d0), color);
  if (Y > y0 + 1e-4) quad4(out, slot, F.P(b, y0, d1), F.P(b, y0, d0), F.P(b, Y, d0), F.P(b, Y, d1), color);
}

/** Points of an elliptic arc from angle a to b (degrees, 0 = right, 90 = up). */
const arc = (cu, cy, ru, ry, a, b, n) => range(n + 1).map((i) => { const t = ((a + ((b - a) * i) / n) * Math.PI) / 180; return [cu + ru * Math.cos(t), cy + ry * Math.sin(t)]; });

/** Block letters of plain strokes, set out along a wall between u0 and u1. */
const GLYPHS = {
  A: [[0, 0, 0.5, 1, 1, 0], [0.2, 0.36, 0.8, 0.36]], B: [[0, 0, 0, 1, 0.7, 1, 0.85, 0.77, 0.7, 0.53, 0, 0.53], [0.7, 0.53, 0.95, 0.27, 0.7, 0, 0, 0]], C: [[1, 0.85, 0.7, 1, 0.3, 1, 0, 0.7, 0, 0.3, 0.3, 0, 0.7, 0, 1, 0.15]],
  D: [[0, 0, 0, 1, 0.6, 1, 1, 0.65, 1, 0.35, 0.6, 0, 0, 0]], E: [[0.85, 1, 0, 1, 0, 0, 0.85, 0], [0, 0.52, 0.7, 0.52]], F: [[0.85, 1, 0, 1, 0, 0], [0, 0.52, 0.7, 0.52]], G: [[1, 0.85, 0.7, 1, 0.3, 1, 0, 0.7, 0, 0.3, 0.3, 0, 0.7, 0, 1, 0.2, 1, 0.48, 0.6, 0.48]],
  H: [[0, 0, 0, 1], [1, 0, 1, 1], [0, 0.52, 1, 0.52]], I: [[0.5, 0, 0.5, 1]], L: [[0, 1, 0, 0, 0.8, 0]], M: [[0, 0, 0, 1, 0.5, 0.35, 1, 1, 1, 0]], N: [[0, 0, 0, 1, 1, 0, 1, 1]], O: [[0.3, 0, 0, 0.3, 0, 0.7, 0.3, 1, 0.7, 1, 1, 0.7, 1, 0.3, 0.7, 0, 0.3, 0]],
  P: [[0, 0, 0, 1, 0.7, 1, 0.95, 0.75, 0.7, 0.48, 0, 0.48]], R: [[0, 0, 0, 1, 0.7, 1, 0.95, 0.75, 0.7, 0.48, 0, 0.48], [0.45, 0.48, 1, 0]], S: [[0.95, 0.87, 0.7, 1, 0.3, 1, 0.03, 0.77, 0.25, 0.55, 0.75, 0.46, 0.97, 0.23, 0.7, 0, 0.3, 0, 0.03, 0.14]], T: [[0, 1, 1, 1], [0.5, 1, 0.5, 0]], U: [[0, 1, 0, 0.3, 0.3, 0, 0.7, 0, 1, 0.3, 1, 1]], V: [[0, 1, 0.5, 0, 1, 1]], X: [[0, 0, 1, 1], [0, 1, 1, 0]], Y: [[0, 1, 0.5, 0.5, 1, 1], [0.5, 0.5, 0.5, 0]],
};
function letters(out, F, text, u0, u1, y, h, d, color, slot = 'glass', weight = 0.17) {
  const pitch = (u1 - u0) / text.length;
  [...text].forEach((c, i) => {
    for (const s of GLYPHS[c] ?? [])
      for (let k = 0; k + 3 < s.length; k += 2) strip(out, slot, F, [u0 + pitch * (i + 0.14 + 0.72 * s[k]), y + h * s[k + 1]], [u0 + pitch * (i + 0.14 + 0.72 * s[k + 2]), y + h * s[k + 3]], d, h * weight, color);
  });
}

export const surfaces = {
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.9 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.85 },
  dark: { slot: 'roof', graph: 'stone_limestone_raw', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
};

const WALL = rgb('e4e2da'),
  PALE = rgb('eeece4'),
  SHADE = rgb('c3c1b8'),
  STONE = rgb('6c7077'),
  FOOT = rgb('5b5d60'),
  STEP = rgb('9a9a97'),
  ROOF = rgb('b4b1a8'),
  GLASS = rgb('343b42'),
  SASH = rgb('4d5154'),
  IRON = rgb('27392f'),
  DOOR = rgb('1f2623'),
  LIGHTS = rgb('9fb0ac'),
  DIAL = rgb('f1f0e8'),
  RED = rgb('b3252b');

const RING = [[-17.16, 29.58], [15.84, 29.58], [15.98, -32.95], [-16.93, -30.02], [-15.13, -17.84], [-11.77, -18.48], [-13.15, 14.62], [-16.36, 15.51]];
const FRONT = facade([-0.66, 29.58], [1, 0]);
const TOP = 12.3; // the main cornice
const SIDE = 11.5; // the cornice of the end bays and of the other walls
const PIERS = [3.27, 4.66, 9.33, 10.75];

/** The outline of a door: a round head in the middle, a flatter one at the sides. */
const doorway = (u, extra, n) => {
  const mid = u === 0,
    half = (mid ? 1.73 : 1.2) + extra,
    spring = mid ? 3.75 : 4.3,
    rise = (mid ? 1.73 : 0.62) + extra;
  return [[u - half, 0.45], ...arc(u, spring, half, rise, 180, 0, n), [u + half, 0.45]];
};

function door(out, F, u, detail) {
  const n = [2, 4, 8, 16][detail],
    o = doorway(u, 0, n),
    half = u === 0 ? 1.73 : 1.2,
    spring = u === 0 ? 3.75 : 4.3,
    crown = u === 0 ? 5.48 : 4.92;
  pane(out, 'glass', F, o, 0.06, DOOR);
  if (detail < 2) return;
  band(out, 'trim', F, o, doorway(u, 0.16, n), 0.16, PALE);
  // The iron gate: posts, rails, bars and the grille in the head.
  for (const i of range(detail > 2 ? 11 : 5)) {
    const m = u - half + (2 * half * (i + 1)) / (detail > 2 ? 12 : 6);
    flat(out, 'glass', F, m - 0.035, m + 0.035, 0.45, spring, 0.12, IRON);
  }
  for (const [y, h] of [[0.45, 0.9], [1.9, 0.12], [spring - 0.16, 0.2]]) flat(out, 'glass', F, u - half, u + half, y, y + h, 0.14, IRON);
  if (detail > 2) {
    for (const i of range(7)) {
      const a = ((i + 1) / 8) * Math.PI;
      strip(out, 'glass', F, [u, spring], [u + half * 0.98 * Math.cos(a), spring + (crown - spring) * 0.98 * Math.sin(a)], 0.12, 0.06, IRON);
    }
    for (const s of [-1, 1]) for (const y of [2.5, 3.2]) ring(out, F, u + s * half * 0.5, y, half * 0.24, 0.15, 8, 0.05, IRON, 'glass');
  }
  // The scrolled keystone.
  const k = u === 0 ? 0.62 : 0.4,
    y = u === 0 ? 7.05 : 6.35;
  plate(out, 'trim', F, [[u - k, y], [u + k, y]], crown + 0.12, 0, 0.42, PALE, { back: false });
  if (detail > 2) {
    fbox(out, 'trim', F, u - k * 1.15, u + k * 1.15, y, y + 0.16, 0, 0.52, PALE, { bottom: true });
    for (const s of [-0.5, 0, 0.5]) flat(out, 'trim', F, u + k * s - 0.05, u + k * s + 0.05, crown + 0.2, y - 0.1, 0.45, SHADE);
  }
}

/** The joints of the rusticated wall between u0 and u1, broken where the doors stand. */
function joints(out, F, u0, u1, detail) {
  if (detail < 3) return;
  const doors = [-13, -7, 0, 7, 13].filter((u) => u > u0 && u < u1);
  for (const i of range(10)) {
    const y = 2.45 + i * 0.48;
    let at = u0;
    for (const u of doors) {
      const reach = (u === 0 ? 2.1 : 1.5) + (y > 4.4 ? Math.max(0, 1.5 - (y - 4.4) * 0.5) * 0.5 : 0);
      if (y > (u === 0 ? 6.9 : 6.2)) continue;
      flat(out, 'wall', F, at, u - reach, y, y + 0.055, 0.03, SHADE);
      at = u + reach;
    }
    flat(out, 'wall', F, at, u1, y, y + 0.055, 0.03, SHADE);
  }
  for (const u of doors) {
    const [r, c, a] = u === 0 ? [1.73, 3.75, 1] : [1.2, 4.3, 0.52];
    for (const s of [-1, 1]) for (const [q, l] of [[28, 1.1], [46, 1.35], [64, 1.6]]) {
      const t = (q * Math.PI) / 180,
        p = [u + s * (r + 0.18) * Math.cos(t), c + (r * a + 0.18) * Math.sin(t)];
      strip(out, 'wall', F, p, [p[0] + s * l * Math.cos(t) * 0.8, p[1] + l * Math.sin(t)], 0.03, 0.055, SHADE);
    }
  }
}

function pilaster(out, F, u, detail) {
  const w = 0.47;
  if (detail < 2) return flat(out, 'dark', F, u - w, u + w, 2, 10.5, 0.24, STONE);
  rib(out, 'dark', F, u - w, u + w, 2.05, 10.5, 0, 0.24, STONE);
  fbox(out, 'dark', F, u - w - 0.12, u + w + 0.12, 2, 2.3, 0, 0.38, STONE);
  // The capital with its hanging ornament.
  fbox(out, 'trim', F, u - w - 0.12, u + w + 0.12, 10.02, 10.5, 0, 0.42, PALE, { bottom: true });
  if (detail < 3) return flat(out, 'trim', F, u - w * 0.45, u + w * 0.45, 9.1, 10.02, 0.3, PALE);
  for (const s of [-1, 1]) ring(out, F, u + s * w * 0.8, 9.95, 0.17, 0.44, 8, 0.14, PALE);
  fbox(out, 'trim', F, u - w * 0.55, u + w * 0.55, 9.5, 10.05, 0.2, 0.4, PALE, { bottom: true });
  fan(out, 'trim', [F.P(u, 8.85, 0.27), F.P(u + 0.17, 9.5, 0.36), F.P(u - 0.17, 9.5, 0.36)], PALE);
}

function front(out, detail) {
  const F = FRONT;
  // The steps and the dark foot of the wall.
  if (detail < 2) fbox(out, 'dark', F, -15.6, 15.6, -1.2, 0.42, 0, 1.6, STEP);
  else flight(out, 'dark', F, -15.6, 15.6, 0, 0.56, 0, 2, 3, STEP, -1.2);
  for (const [a, b] of [[-16.5, -14.2], [-11.8, -8.2], [-5.8, -1.73], [1.73, 5.8], [8.2, 11.8], [14.2, 16.5]]) {
    fbox(out, 'dark', F, a, b, -1.2, 1.85, -0.05, 0.4, FOOT);
    if (detail > 2) fbox(out, 'dark', F, a, b, 1.85, 2.02, -0.05, 0.46, FOOT);
  }
  for (const u of [-13, -7, 0, 7, 13]) door(out, F, u, detail);
  for (const s of [-1, 1]) for (const p of PIERS) pilaster(out, F, s * p, detail);
  if (detail > 2) for (const [a, b] of [[-14.6, -11.3], [-8.8, -5.2], [-2.75, 2.75], [5.2, 8.8], [11.3, 14.6]]) joints(out, F, a, b, detail);
  // Upper windows, in twos with three in the middle, white piers between them.
  for (const [us, half] of [[[-13.6, -11.95], 0.6], [[-7.85, -6.1], 0.6], [[-1.75, 0, 1.75], 0.56], [[6.1, 7.85], 0.6], [[11.95, 13.6], 0.6]]) {
    for (const u of us) {
      light(out, F, { u, low: 7.65, half, top: 9.75, frame: 0, bars: [2, 3], sill: false }, detail);
      if (detail > 2) fbox(out, 'trim', F, u - half, u + half, 9.95, 10.3, 0, 0.08, PALE, { bottom: true });
    }
    if (detail < 2) continue;
    const at = us.length > 2 ? [-2.62, -0.88, 0.88, 2.62] : [(us[0] + us[1]) / 2];
    for (const u of at) {
      rib(out, 'trim', F, u - 0.2, u + 0.2, 7.2, 10.5, 0, 0.18, PALE);
      if (detail > 2) for (const [y, Y] of [[7.1, 7.45], [10.2, 10.5]]) fbox(out, 'trim', F, u - 0.29, u + 0.29, y, Y, 0, 0.28, PALE, { bottom: true });
    }
    const [a, b] = [us[0] - half - 0.25, us.at(-1) + half + 0.25];
    if (detail > 2) course(out, F, a, b, 7.28, 7.42, 0.16);
  }
  // Corner piers that rise over the parapet.
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-16.5, -14.7] : [14.7, 16.5];
    fbox(out, 'trim', F, a, b, 1.85, 13.1, -1.4, 0.34, PALE);
    if (detail > 1) fbox(out, 'trim', F, a + 0.15, b - 0.15, 13.1, 13.5, -1.2, 0.2, PALE);
  }
  // Entablature: a white band, the wall with the name, the deep cornice over the middle and a lower one at the ends.
  if (detail > 1) course(out, F, -14.7, 14.7, 10.5, 10.78, 0.28);
  fbox(out, 'wall', F, -11.35, 11.35, 10.78, TOP, -0.6, 0.22, WALL, { bottom: true });
  const G = { ...F, P: (u, y, d = 0) => F.P(u, y, d + 0.22) };
  cornice(out, G, -11.75, 11.75, 11.72, TOP, 0.95, detail, { blocks: 0.6 });
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-16.8, -11.4] : [11.4, 16.8];
    cornice(out, F, a, b, 11, SIDE, 0.62, detail, { blocks: 0 });
    fbox(out, 'trim', F, Math.max(a, -14.7), Math.min(b, 14.7), SIDE - 0.02, 12.7, -0.5, 0.06, WALL);
  }
  if (detail > 2) {
    letters(out, G, 'CASA DE LA LITERATURA PERUANA', -9.4, 9.4, 11.02, 0.52, 0.05, DOOR);
    letters(out, F, 'ESTACION', -2.6, -0.75, 6.72, 0.24, 0.05, DOOR);
    letters(out, F, 'DESAMPARADOS', 0.75, 3, 6.72, 0.24, 0.05, DOOR);
  }
  // The parapet: piers and balustrades.
  fbox(out, 'trim', F, -11, 11, TOP - 0.02, 12.6, -0.9, 0.36, PALE);
  for (const s of [-1, 1]) {
    for (const [a, b] of [[2.9, 4.9], [8.7, 10.6]]) {
      const [p, q] = s < 0 ? [-b, -a] : [a, b];
      fbox(out, 'trim', F, p, q, 12.55, 14, -0.7, 0.3, PALE);
      if (detail > 1) fbox(out, 'trim', F, p - 0.1, q + 0.1, 13.72, 13.95, -0.75, 0.42, PALE, { bottom: true });
      if (detail > 2) flat(out, 'trim', F, p + 0.35, q - 0.35, 12.95, 13.4, 0.33, SHADE);
    }
    const [p, q] = s < 0 ? [-8.7, -4.9] : [4.9, 8.7];
    balustrade(out, F, p, q, 12.58, 13.72, 0.1, detail, { pier: 4, step: 0.42, thick: 0.4 });
  }
  clock(out, F, detail);
}

/** The arched frame of the clock: two piers, the arch with its blocks, the niche, the dial and the two statues. */
function clock(out, F, detail) {
  const n = [3, 5, 9, 18][detail],
    y = 15.95;
  fbox(out, 'trim', F, -2.95, 2.95, TOP, 14.1, -1.7, 0.42, PALE);
  // The round-headed block, its niche set back in it.
  const outer = arc(0, y, 2.62, 2.45, 180, 0, n * 2),
    inner = arc(0, y, 2.05, 1.95, 180, 0, n * 2);
  const wall = [[-2.62, 14], ...outer, [2.62, 14]],
    hole = [[-2.05, 14.1], ...inner, [2.05, 14.1]];
  band(out, 'trim', F, hole, wall, 0.3, PALE);
  reveal(out, 'trim', F, hole, hole, 0.3, -0.45, WALL);
  pane(out, 'wall', F, hole, -0.45, SHADE);
  reveal(out, 'trim', F, wall, wall, -1.7, 0.3, PALE);
  fan(out, 'trim', wall.map(([u, v]) => F.P(u, v, -1.7)), PALE);
  if (detail > 1) {
    // The arch's own cornice, standing out, with blocks under it.
    const a = arc(0, y, 2.55, 2.4, 176, 4, n * 2),
      b = arc(0, y, 2.85, 2.68, 176, 4, n * 2);
    band(out, 'trim', F, a, b, 0.75, PALE);
    reveal(out, 'trim', F, b, b, -0.2, 0.75, PALE);
    reveal(out, 'trim', F, a, a, 0.75, 0.3, PALE);
    if (detail > 2) for (const i of range(21)) {
      const t = ((8 + (164 * i) / 20) * Math.PI) / 180,
        p = [2.13 * Math.cos(t), y + 2.02 * Math.sin(t)],
        q = [2.5 * Math.cos(t), y + 2.36 * Math.sin(t)];
      strip(out, 'trim', F, p, q, 0.42, 0.2, SHADE);
    }
    for (const s of [-1, 1]) {
      const [a0, b0] = s < 0 ? [-2.95, -2.1] : [2.1, 2.95];
      fbox(out, 'trim', F, a0, b0, 14.1, y, -0.6, 0.5, PALE);
      for (const v of [15.3, 15.95]) fbox(out, 'trim', F, a0 - (s < 0 ? 0.3 : 0.05), b0 + (s > 0 ? 0.3 : 0.05), v, v + 0.24, -0.7, 0.78, PALE, { bottom: true });
      if (detail > 2) flat(out, 'trim', F, a0 + 0.25, b0 - 0.25, 12.8, 14.9, 0.53, SHADE);
      // The scrolls that lean on the piers.
      const c = [[2.95, 15.2], [3.35, 14.85], [3.75, 14.35], [4.4, 14.2], [4.6, 13.98]];
      plate(out, 'trim', F, s > 0 ? c : c.map(([u, v]) => [-u, v]).reverse(), 13.95, -0.4, 0.2, PALE);
    }
  }
  // Clock.
  if (detail < 2) fan(out, 'trim', range(8).map((i) => F.P(1.05 * Math.cos((i * Math.PI) / 4), 15.75 + 1.05 * Math.sin((i * Math.PI) / 4), -0.36)), DIAL);
  else {
    const m = detail > 2 ? 28 : 12;
    fan(out, 'trim', range(m).map((i) => F.P(0.92 * Math.cos((i * 2 * Math.PI) / m), 15.75 + 0.92 * Math.sin((i * 2 * Math.PI) / m), -0.1)), DIAL);
    ring(out, F, 0, 15.75, 1.08, 0.02, m, 0.34, PALE);
    const rim = range(m + 1).map((i) => [1.25 * Math.cos(Math.PI - (i * 2 * Math.PI) / m), 15.75 + 1.25 * Math.sin(Math.PI - (i * 2 * Math.PI) / m)]);
    reveal(out, 'trim', F, rim, rim, -0.45, 0.02, WALL);
    for (const i of range(12)) {
      const q = (i * Math.PI) / 6;
      strip(out, 'glass', F, [0.6 * Math.sin(q), 15.75 + 0.6 * Math.cos(q)], [0.84 * Math.sin(q), 15.75 + 0.84 * Math.cos(q)], -0.06, 0.1, DOOR);
    }
    for (const [q, l] of [[-1.05, 0.45], [0.3, 0.72]]) strip(out, 'glass', F, [0, 15.75], [l * Math.sin(q), 15.75 + l * Math.cos(q)], -0.04, 0.07, DOOR);
    plate(out, 'trim', F, [[-0.4, 16.95], [-0.15, 17.35], [0.15, 17.35], [0.4, 16.95]], 16.85, -0.4, 0.2, PALE, { back: false });
  }
  if (detail) for (const s of [-1, 1]) {
    const [x, , z] = F.P(s * 1.52, 0, 0.12);
    if (detail < 2) figure(out, 'trim', [x, z], 14.1, 2.5, PALE, 1);
    else {
      const at = stand([x, z], 14.1, 2.55, -s * 12);
      man(out, 'trim', at, { [s < 0 ? 'rh' : 'lh']: [s < 0 ? 0.26 : -0.26, 0.86, 0.02], [s < 0 ? 're' : 'le']: [s < 0 ? 0.2 : -0.2, 0.72, 0.04] }, PALE, detail, { robe: s > 0 ? 1 : 0, coat: s < 0 ? 0.16 : 0 });
      const f = facade([x, z], [1, 0]);
      if (s > 0) ring(out, f, -0.45, 14.5, 0.3, 0.3, detail > 2 ? 12 : 6, 0.12, PALE);
      else gable(out, f, 0.35, 0.4, 14.1, 0.5, 0.35, PALE, 'trim', 0.05);
    }
  }
  // The plaque.
  if (detail > 1) {
    fbox(out, 'trim', F, -1.95, 1.95, 13.05, 13.75, 0.3, 0.6, PALE, { bottom: true });
    fbox(out, 'trim', F, -2.1, 2.1, 13.95, 14.12, 0.2, 0.75, PALE, { bottom: true });
    if (detail > 2) letters(out, F, 'FERROCARRIL CENTRAL', -1.8, 1.8, 13.27, 0.27, 0.64, DOOR);
  }
}

/** The other walls: two rows of framed windows, a string course and a cornice with a plain parapet. */
function sides(out, detail) {
  for (const i of range(RING.length)) {
    if (i === 0) continue;
    const F = wallFace(RING[i], RING[(i + 1) % RING.length]),
      L = F.length;
    fbox(out, 'dark', F, 0, L, -4, 1.6, -0.05, 0.14, FOOT);
    cornice(out, F, 0, L, 10.95, SIDE, 0.5, detail, { blocks: 0 });
    fbox(out, 'trim', F, 0, L, SIDE - 0.02, 12.7, -0.4, 0.05, WALL);
    if (detail > 1) course(out, F, 0, L, 6.4, 6.7, 0.16);
    if (L < 5) continue;
    const n = Math.max(1, Math.round((L - 2) / 4.3));
    for (const k of range(n)) {
      const u = 1 + ((L - 2) * (k + 0.5)) / n;
      light(out, F, { u, low: 2.6, half: 0.65, top: 5.1, frame: 0.2, bars: [1, 3] }, detail);
      light(out, F, { u, low: 7.6, half: 0.62, top: 9.7, frame: 0.2, bars: [1, 3] }, detail);
    }
    if (detail > 1) for (const u of [0.45, L - 0.45]) flat(out, 'trim', F, u - 0.45, u + 0.45, 1.6, 10.95, 0.07, PALE);
  }
}

/** The flat roof, the glass roof over the hall and the flags. */
function roof(out, detail) {
  // Four panes slope up from a low kerb to a narrow raised lantern.
  const [x0, z0, x1, z1] = [1.5, 7.4, 9, 17.4],
    m = (x0 + x1) / 2;
  abox(out, 'trim', [x0, 11.4, z0], [x1, 12.4, z1], WALL, { bottom: false });
  hip(out, 'glass', [x0, z0, x1, z1], 12.4, [m - 0.9, z0 + 1.6, m + 0.9, z1 - 1.6], 14.2, LIGHTS, { top: true });
  if (detail > 1) {
    for (const [z, s] of [[z0, 1], [z1, -1]]) for (const x of [x0 + 0.1, x1 - 0.1]) limbish(out, [x, 12.42, z + s * 0.1], [x < m ? m - 0.9 : m + 0.9, 14.24, z + s * 1.6]);
    for (const k of range(detail > 2 ? 6 : 3)) {
      const t = (k + 0.5) / (detail > 2 ? 6 : 3),
        z = z0 + 1.6 + (z1 - z0 - 3.2) * t;
      for (const x of [x0, x1]) limbish(out, [x, 12.42, z], [x < m ? m - 0.9 : m + 0.9, 14.24, z]);
    }
  }
  if (!detail) return;
  for (const [x, z, w, d, h] of [[-8, -8, 3, 4, 1.8], [9.5, -12, 4, 5, 2.2], [-7, -25, 5, 3, 1.6], [6, -27, 3, 3, 1.4]]) abox(out, 'wall', [x - w / 2, 11.4, z - d / 2], [x + w / 2, 11.5 + h, z + d / 2], WALL, { bottom: false });
  for (const s of [-1, 1]) {
    const [x, , z] = FRONT.P(s * 6.6, 0, -1.2);
    lathe(out, 'trim', [x, z], [[11.5, 0.08, 0.08], [19.8, 0.04, 0.04]], detail > 2 ? 8 : 4, PALE);
    if (s > 0) continue;
    // The flag of Peru, three upright bands.
    for (const [k, c] of [RED, PALE, RED].entries()) {
      const a = [x + 0.05 + k * 0.6, z + k * 0.12],
        b = [x + 0.65 + k * 0.6, z + 0.12 + k * 0.12];
      quad4(out, 'trim', [a[0], 18.3, a[1]], [b[0], 18.3, b[1]], [b[0], 19.6, b[1]], [a[0], 19.6, a[1]], c);
      quad4(out, 'trim', [b[0], 18.3, b[1] - 0.03], [a[0], 18.3, a[1] - 0.03], [a[0], 19.6, a[1] - 0.03], [b[0], 19.6, b[1] - 0.03], c);
    }
  }
}
const limbish = (out, a, b) => limb(out, 'trim', a, b, 0.07, 0.07, 4, SHADE, 0);

function build(out, detail) {
  extrude(out, 'wall', RING, -4, 11.5, WALL, { topSlot: 'wall', topColor: ROOF });
  front(out, detail);
  sides(out, detail);
  roof(out, detail);
}

export const parts = { front: (o, d) => front(o, d), clock: (o, d) => clock(o, FRONT, d), sides, roof };

/** From kilometers away: the white block, its dark pilasters and doors, the arch of the clock and the glass roof. */
function skyline(out) {
  extrude(out, 'wall', RING, -4, 12.6, WALL, { topSlot: 'wall', topColor: ROOF });
  const F = FRONT;
  fbox(out, 'trim', F, -11.4, 11.4, 11.6, 13.7, -0.8, 0.9, PALE);
  flat(out, 'dark', F, -16.4, 16.4, -1.2, 1.9, 0.3, FOOT);
  for (const u of [-13, -7, 0, 7, 13]) {
    door(out, F, u, 0);
    flat(out, 'glass', F, u - (u ? 1.5 : 2.3), u + (u ? 1.5 : 2.3), 7.65, 9.75, 0.06, GLASS);
  }
  for (const s of [-1, 1]) for (const p of PIERS) pilaster(out, F, s * p, 0);
  clock(out, F, 0);
  for (const i of [1, 7, 3]) {
    const G = wallFace(RING[i], RING[(i + 1) % 8]);
    const n = Math.max(1, Math.round(G.length / 8.6));
    for (const k of range(n)) for (const y of [2.6, 7.6]) flat(out, 'glass', G, (G.length * (k + 0.28)) / n, (G.length * (k + 0.72)) / n, y, y + 1.6, 0.12, SHADE);
  }
  roof(out, 0);
}

const OVER = ['wall', 'trim', 'dark', 'glass'];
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

