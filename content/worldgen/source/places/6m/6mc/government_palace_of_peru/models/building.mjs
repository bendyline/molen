/**
 * The Government Palace of Peru (Palacio de Gobierno, 1926-1938, by Claude Sahut and Ricardo de Jaxa Malachowski) on the Plaza Mayor of
 * Lima: a neo-colonial front of grey-cream stone behind a railed forecourt, its centre and two end pavilions under curved gables, the two
 * wings that close the court and end in corner blocks with a coffered niche between paired columns, and the flat-roofed ranges round
 * three courts behind.
 *
 * Frame (footprint.json, heading -33 degrees): +Z is the front, to the Plaza Mayor, x = 0 is the axis of the main door; Y = 0 is the
 * paving of the forecourt. Levels: 0 skyline … 3 closeup.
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

/** A moulding h high laid along such a skyline. */
function mould(out, slot, F, pts, h, d0, d1, color) {
  for (let i = 0; i + 1 < pts.length; i++) if (pts[i + 1][0] - pts[i][0] > 1e-4) rake(out, slot, F, pts[i], pts[i + 1], h, d0, d1, color);
}

/** The right half of a skyline mirrored to both sides of u. */
const mirror = (u, half) => [...half.slice().reverse().map(([a, y]) => [u - a, y]), ...half.filter(([a]) => a > 1e-6).map(([a, y]) => [u + a, y])];
/** Points of an elliptic arc from angle a to b (degrees, 0 = right, 90 = up). */
const arc = (cu, cy, ru, ry, a, b, n) => range(n + 1).map((i) => { const t = ((a + ((b - a) * i) / n) * Math.PI) / 180; return [cu + ru * Math.cos(t), cy + ry * Math.sin(t)]; });

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.92 },
  plain: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.88 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.45 },
};

const STONE = rgb('c6bd9f'),
  PALE = rgb('cfc7ab'),
  SHADE = rgb('a39b82'),
  FOOT = rgb('a8a397'),
  COURT = rgb('d9d5cb'),
  ROOF = rgb('b3ada0'),
  LIGHTS = rgb('d5d2c9'),
  PAVE = rgb('85857f'),
  LAWN = rgb('66804a'),
  IRON = rgb('2c2d2d'),
  GLASS = rgb('3d454a'),
  SASH = rgb('5a4a40'),
  DOOR = rgb('3f2e25'),
  RED = rgb('b3252b'),
  WHITE = rgb('e9e6dd');

const TOP = 13.4; // cornice of the wings and rear ranges
const HIGH = 17.2; // cornice of the main front
const FRONT = facade([0, 24.3], [1, 0]);
const RING = [[-57.4, 68], [-46.2, 68], [-46.2, 27.7], [-40.7, 27.7], [-40.7, 24.3], [35, 24.3], [35, 27.7], [40.5, 27.7], [40.5, 68], [53.4, 68], [55, 38], [60.2, -60.3], [8.4, -59.6], [-11.8, -59.2], [-54, -57.5], [-55.8, 37.8]];
const COURTS = [
  [[-37.2, -16], [-14.4, -16], [-14.4, -40.4], [-37.2, -40.4]],
  [[14.8, -13.8], [40.6, -13.8], [40.6, -46.5], [14.8, -46.5]],
  [[35.4, 13.3], [44.4, 13.3], [44.4, -1.5], [35.4, -1.5]],
];

/** A small urn or a stone pyramid on its block: what stands on every parapet. */
function finial(out, x, z, y, h, detail, pyramid) {
  const w = h * 0.2;
  if (detail < 2) return hip(out, 'trim', [x - w, z - w, x + w, z + w], y - 0.1, [x, z, x, z], y + h, SHADE);
  abox(out, 'trim', [x - w, y - 0.1, z - w], [x + w, y + h * 0.28, z + w], PALE, { bottom: false });
  if (pyramid) return hip(out, 'trim', [x - w * 1.15, z - w * 1.15, x + w * 1.15, z + w * 1.15], y + h * 0.28, [x, z, x, z], y + h, SHADE);
  lathe(out, 'trim', [x, z], [[y + h * 0.28, w * 0.5, w * 0.5], [y + h * 0.55, w * 0.95, w * 0.95], [y + h * 0.66, w * 0.4, w * 0.4], [y + h * 0.82, w * 0.5, w * 0.5], [y + h, 0, 0]], detail > 2 ? 10 : 5, SHADE);
}

/** The carved strip that runs up both sides of a pavilion. */
function panel(out, F, u, w, y, Y, d, detail) {
  if (detail > 1) fbox(out, 'stone', F, u - w * 0.85, u + w * 0.85, y, Y, -0.1, d, STONE);
  if (detail < 2) return flat(out, 'trim', F, u - w / 2, u + w / 2, y + 0.4, Y - 0.4, 0.12, SHADE);
  const n = Math.round((Y - y) / (detail > 2 ? 1.1 : 2.2));
  for (const i of range(n)) {
    const c = y + 0.5 + ((Y - y - 1) * (i + 0.5)) / n,
      h = (Y - y - 1) / n;
    flat(out, 'trim', F, u - w / 2, u + w / 2, c - h * 0.46, c + h * 0.46, d + 0.05, SHADE);
    if (detail === 3) fan(out, 'trim', [[-0.4, 0], [0, -0.42], [0.4, 0], [0, 0.42]].map(([a, b]) => F.P(u + a * w, c + b * h, d + 0.1)), PALE);
  }
}

/** A rectangular window with a carved crest over its cornice (the ground floor of the main front). */
function crested(out, F, u, low, half, top, detail, d = 0.05) {
  light(out, F, { u, low, half, top, frame: 0.32, bars: [1, 3], d }, detail);
  if (detail < 2) return flat(out, 'trim', F, u - half - 0.3, u + half + 0.3, top + 0.2, top + 1.7, d + 0.02, SHADE);
  course(out, F, u - half - 0.7, u + half + 0.7, top + 0.42, top + 0.75, 0.5);
  plate(out, 'trim', F, mirror(u, [[0, top + 2.3], [half * 0.45, top + 1.9], [half * 0.9, top + 1.05]]), top + 0.7, -0.05, 0.22, SHADE, { back: false });
  if (detail === 3) for (const s of [-1, 0, 1]) spike(out, F, u + s * (half + 0.45), top + (s ? 0.7 : 2.2), 1.3, 0.25);
}
const spike = (out, F, u, y, h, d) => {
  const [x, , z] = F.P(u, 0, d);
  lathe(out, 'trim', [x, z], [[y, 0.13, 0.13], [y + h * 0.4, 0.17, 0.17], [y + h, 0, 0]], 5, PALE);
};

/** A shell set in a gable: a fan of ribs. */
function shell(out, F, u, y, r, d, detail) {
  const n = detail === 3 ? 10 : 5;
  for (const i of range(n)) {
    const a = (i / n) * Math.PI,
      b = ((i + 1) / n) * Math.PI;
    tri(out, 'trim', F.P(u, y, d + 0.12), F.P(u + r * Math.cos(a), y + r * Math.sin(a), d), F.P(u + r * Math.cos(b), y + r * Math.sin(b), d), i % 2 ? PALE : SHADE);
  }
}

/** The curved gable of a pavilion, half `w` wide, rising from the cornice at y: shoulders, a raised centre and its shell. */
function curvedGable(out, F, u, w, y, h, d, detail, { crest = SHADE } = {}) {
  const n = [1, 1, 3, 9][detail],
    r = w * 0.4;
  const half = [...arc(0, y + h * 0.74, r * 0.8, h * 0.26, 90, 12, n), [w * 0.43, y + h * 0.71], ...arc(w * 0.44, y, w * 0.56, h * 0.63, 88, 0, n)];
  const p = mirror(u, detail < 2 ? [[0, y + h], [w * 0.3, y + h * 0.84], [w * 0.48, y + h * 0.6], [w * 0.86, y + h * 0.34], [w, y]] : half);
  plate(out, 'stone', F, p, y - 0.4, d - 1.3, d, STONE);
  if (detail < 2) return flat(out, 'trim', F, u - r * 0.6, u + r * 0.6, y + h * 0.1, y + h * 0.75, d + 0.08, SHADE);
  mould(out, 'trim', F, p, h * 0.09, d - 1.35, d + 0.55, PALE);
  shell(out, F, u, y + h * 0.7, r * 0.72, d + 0.12, detail);
  fbox(out, 'trim', F, u - r * 0.5, u + r * 0.5, y + h * 0.36, y + h * 0.66, d, d + 0.2, crest);
  for (const s of [-1, 1]) {
    ring(out, F, u + s * w * 0.42, y + h * 0.42, w * 0.085, d + 0.25, detail === 3 ? 10 : 6, w * 0.06, SHADE);
    strip(out, 'trim', F, [u + s * w * 0.42, y + h * 0.3], [u + s * w * 0.44, y - 0.3], d + 0.15, 0.34, SHADE);
  }
}

/** Parapet, cornice and frieze along a wall. */
function crown(out, F, a, b, y, detail, { parapet = 1.5, rail = true, frieze = 1.1, d = 0 } = {}) {
  const G = d ? { ...F, P: (u, v, e = 0) => F.P(u, v, e + d) } : F;
  cornice(out, G, a, b, y - 0.65, y, 0.75, detail, { blocks: 1.3 });
  if (detail > 1) flat(out, 'trim', G, a, b, y - 0.75 - frieze, y - 0.8, 0.04, SHADE);
  if (detail > 2) course(out, G, a, b, y - 0.95 - frieze, y - 0.72 - frieze, 0.18);
  if (!parapet) return;
  if (detail < 2 || !rail) return fbox(out, 'trim', G, a, b, y - 0.02, y + parapet, -0.55, 0.05, PALE);
  balustrade(out, G, a, b, y - 0.02, y + parapet, 0.05, detail, { pier: 5, step: 0.9, thick: 0.5 });
}

/** The rough plinth with its cellar windows. */
function plinth(out, F, a, b, cellars, detail, d = 0) {
  fbox(out, 'stone', F, a, b, -1.2, 1.6, -0.3, d + 0.42, FOOT);
  if (detail < 2) return;
  if (detail > 2 || d) fbox(out, 'stone', F, a, b, 1.6, 3.1, -0.3, d + (detail > 2 ? 0.28 : 0.04), STONE);
  if (detail > 2) course(out, F, a, b, 3.1, 3.35, d + 0.5);
  else flat(out, 'trim', F, a, b, 3.1, 3.4, d + 0.14, PALE);
  for (const u of cellars) flat(out, 'glass', F, u - 1, u + 1, 1.7, 2.7, d + (detail > 2 ? 0.34 : 0.12), GLASS);
}

function mainFront(out, detail) {
  const F = FRONT;
  abox(out, 'stone', [-28.4, -1.2, 5], [28.4, HIGH, 24.3], STONE, { bottom: false });
  quad4(out, 'plain', [-27.8, HIGH + 0.06, 23.7], [27.8, HIGH + 0.06, 23.7], [27.8, HIGH + 0.06, 5.6], [-27.8, HIGH + 0.06, 5.6], ROOF);
  plinth(out, F, -17, 17, [-14.6, -11.9, -9.3, 9.3, 11.9, 14.6], detail);
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-17, -7.5] : [7.5, 17];
    crown(out, F, a, b, HIGH, detail, { parapet: 1.6 });
    for (const [i, u] of [9.3, 12.2, 15.1].entries()) {
      light(out, F, { u: s * u, low: 10.9, half: 0.82, top: 14.05, round: true, frame: 0.36, bars: [1, 3], key: detail > 2, head: detail > 1 && i === 1 ? 'curve' : undefined }, detail);
      if (i !== 1) crested(out, F, s * u, 3.95, 0.72, 6.6, detail);
      else {
        light(out, F, { u: s * u, low: 3.5, half: 0.85, top: 8, round: true, frame: 0.42, bars: [1, 4], head: detail > 1 ? 'curve' : undefined }, detail);
        if (detail > 1) balcony(out, F, s * u, 1.5, 3.4, 0.8, detail);
      }
    }
  }
  for (const s of [-1, 1]) pavilion(out, F, s * 22.7, detail);
  centre(out, F, detail);
  // Back and ends of the raised range, over the roofs of the wings.
  for (const [G, L] of [[wallFace([28.4, 24.3], [28.4, 5]), 19.3], [wallFace([28.4, 5], [-28.4, 5]), 56.8], [wallFace([-28.4, 5], [-28.4, 24.3]), 19.3]]) fbox(out, 'trim', G, 0, L, HIGH - 0.02, HIGH + 1.6, -0.5, 0.06, PALE);
}

/** An iron balcony on a slab. */
function balcony(out, F, u, w, y, d, detail) {
  fbox(out, 'trim', F, u - w, u + w, y - 0.25, y, 0, d, PALE, { bottom: true });
  const n = detail === 3 ? 12 : 5;
  for (const i of range(n + 1)) flat(out, 'glass', F, u - w + 0.05 + ((2 * w - 0.2) * i) / n, u - w + 0.13 + ((2 * w - 0.2) * i) / n, y, y + 1, d - 0.06, IRON);
  fbox(out, 'glass', F, u - w, u + w, y + 1, y + 1.09, d - 0.12, d - 0.02, IRON, { bottom: true });
}

/** An end pavilion of the main front, 11.4 m wide: two carved strips, two arched windows and a curved gable. */
function pavilion(out, F, u, detail, { d = 1.1 } = {}) {
  const a = u - 5.7,
    b = u + 5.7;
  fbox(out, 'stone', F, a, b, -1.2, HIGH, -0.5, d, STONE);
  plinth(out, F, a - 0.1, b + 0.1, [u], detail, d);
  const G = { ...F, P: (p, y, e = 0) => F.P(p, y, e + d) };
  for (const s of [-1, 1]) {
    panel(out, G, u + s * 3.35, 1.05, 7.4, 14.6, 0.3, detail);
    fbox(out, 'stone', G, u + s * 3.35 - 1.15, u + s * 3.35 + 1.15, 3.3, 7.3, -0.1, 0.42, STONE);
    fbox(out, 'trim', G, u + s * 3.35 - 1.3, u + s * 3.35 + 1.3, 14.6, HIGH - 0.6, -0.1, 0.5, PALE);
    if (detail > 1) course(out, G, u + s * 3.35 - 1.3, u + s * 3.35 + 1.3, 7.1, 7.45, 0.62);
    finial(out, G.P(u + s * 5, 0, -0.5)[0], G.P(u, 0, -0.5)[2], HIGH + 1.6, 3.1, detail);
    fbox(out, 'trim', G, u + s * 4.6 - 1.1, u + s * 4.6 + 1.1, HIGH, HIGH + 1.7, -1.1, 0.3, PALE);
  }
  light(out, G, { u, low: 11, half: 1.05, top: 15.1, round: true, frame: 0.5, bars: [2, 4], key: detail > 2 }, detail);
  light(out, G, { u, low: 3.6, half: 1.05, top: 8.1, round: true, frame: 0.45, bars: [2, 4], key: detail > 2 }, detail);
  if (detail > 1) {
    for (const s of [-1, 1]) for (const [y, Y] of [[3.4, 8.4], [10.6, 14.4]]) column(out, [G.P(u + s * 1.85, 0, 0.4)[0], G.P(u, 0, 0.4)[2]], 0.22, y, Y, detail - 1, { color: PALE });
    course(out, G, u - 2.3, u + 2.3, 10.1, 10.6, 0.75);
    balustrade(out, G, u - 1.6, u + 1.6, 10.6, 11.5, 0.7, detail, { pier: 4, step: 0.36, thick: 0.25 });
    if (detail > 2) shell(out, G, u, 8.6, 1.1, 0.16, detail);
  }
  cornice(out, G, a, b, HIGH - 0.65, HIGH, 0.9, detail, { blocks: 1.3, ends: 1 });
  curvedGable(out, G, u, 4.5, HIGH, 5.3, 0.45, detail);
  finial(out, G.P(u, 0, -0.2)[0], G.P(u, 0, -0.2)[2], HIGH + 5.5, 1.9, detail);
}

/** The middle block: steps, the great door, the balcony window and the gable with the national arms. */
function centre(out, F, detail) {
  const d = 1.9,
    G = { ...F, P: (p, y, e = 0) => F.P(p, y, e + d) };
  fbox(out, 'stone', F, -7.5, 7.5, -1.2, HIGH, -0.5, d, STONE);
  for (const s of [-1, 1]) {
    fbox(out, 'stone', F, s * 5.5 - 2.05, s * 5.5 + 2.05, -1.2, 1.6, -0.3, d + 0.9, FOOT);
    fbox(out, 'stone', F, s * 5.5 - 1.95, s * 5.5 + 1.95, 1.6, 3.1, -0.3, d + 0.75, STONE);
    fbox(out, 'stone', G, s * 5.4 - 1.7, s * 5.4 + 1.7, 3.1, 7.3, -0.1, 0.5, STONE);
    panel(out, G, s * 4.75, 1.15, 7.5, 14.6, 0.4, detail);
    fbox(out, 'trim', G, s * 5 - 1.75, s * 5 + 1.75, 14.6, HIGH - 0.6, -0.1, 0.55, PALE);
    fbox(out, 'trim', G, s * 6.2 - 1.3, s * 6.2 + 1.3, HIGH, HIGH + 1.75, -1.3, 0.45, PALE);
    finial(out, G.P(s * 5.6, 0, -0.4)[0], G.P(0, 0, -0.4)[2], HIGH + 1.7, 4, detail, true);
    if (detail > 1) {
      course(out, G, s * 5.4 - 1.8, s * 5.4 + 1.8, 7.05, 7.5, 0.75);
      for (const [y, Y, u] of [[3, 8.4, 2.75], [10.6, 15, 2.35]]) column(out, [G.P(s * u, 0, 0.55)[0], G.P(0, 0, 0.55)[2]], 0.27, y, Y, detail - 1, { color: PALE });
    }
  }
  const door = arch({ u: 0, half: 1.65, low: 2, spring: 6.3, round: true }, [2, 2, 5, 9][detail]);
  pane(out, 'glass', G, door, 0.06, DOOR);
  if (detail > 1) {
    const wide = arch({ u: 0, half: 2.15, low: 2, spring: 6.3, round: true }, [2, 2, 5, 9][detail]);
    band(out, 'trim', G, door, wide, 0.3, PALE);
    reveal(out, 'trim', G, door, door, 0.3, 0.06, PALE);
    reveal(out, 'trim', G, wide, wide, 0, 0.3, PALE);
    course(out, G, -2.9, 2.9, 9.9, 10.5, 0.95);
    balustrade(out, G, -2.1, 2.1, 10.5, 11.5, 0.9, detail, { pier: 5, step: 0.36, thick: 0.25 });
    shell(out, G, 0, 8.7, 1.25, 0.16, detail);
  }
  light(out, G, { u: 0, low: 11.2, half: 1.4, top: 16, round: true, frame: 0.55, bars: [3, 4], key: detail > 2 }, detail);
  flight(out, 'trim', G, -4.6, 4.6, 0, 2, -0.1, 4.2, [1, 3, 6, 9][detail], FOOT, -1.2);
  if (detail > 1) flight(out, 'plain', G, -1, 1, 0.06, 2.06, -0.1, 4.25, [1, 3, 6, 9][detail], RED, -1.2);
  cornice(out, G, -7.5, 7.5, HIGH - 0.65, HIGH, 0.95, detail, { blocks: 1.3, ends: 1 });
  curvedGable(out, G, 0, 5, HIGH, 7, 0.5, detail, { crest: SHADE });
  // The national arms between two flags.
  for (const s of [-1, 1]) {
    quad4(out, 'plain', G.P(s > 0 ? 0.3 : -1.7, 20.6, 0.95), G.P(s > 0 ? 1.7 : -0.3, 20.6, 0.95), G.P(s > 0 ? 1.7 : -0.3, 22.6, 0.95), G.P(s > 0 ? 0.3 : -1.7, 22.6, 0.95), RED);
    if (detail > 1) flat(out, 'plain', G, s * 1 - 0.22, s * 1 + 0.22, 20.6, 22.6, 1.02, WHITE);
  }
  if (detail > 1) fbox(out, 'plain', G, -0.75, 0.75, 20.3, 22.5, 0.5, 1.12, rgb('c9d6d9'), { bottom: true });
  const [x, , z] = G.P(0, 0, -0.6);
  lathe(out, 'plain', [x, z], [[HIGH + 5, 0.16, 0.16], [34, 0.1, 0.1]], detail > 1 ? 8 : 4, WHITE);
  for (const [i, c] of [RED, WHITE, RED].entries()) for (const e of [0.03, -0.03]) {
    const q = [[x + 0.1 + i * 1.35, 29.6 - i * 0.5, z + e], [x + 0.1 + (i + 1) * 1.35, 29.1 - i * 0.5, z + e], [x + 0.1 + (i + 1) * 1.35, 32.1 - i * 0.5, z + e], [x + 0.1 + i * 1.35, 32.6 - i * 0.5, z + e]];
    quad4(out, 'plain', ...(e > 0 ? q : q.reverse()), c);
  }
}

/** Two rows of windows along a wall between a and b, with the cornice and parapet over it. */
function wing(out, F, a, b, n, detail, { bays = range(n).map((i) => a + ((b - a) * (i + 0.5)) / n), plain = false } = {}) {
  if (!plain && detail > 1) plinth(out, F, a, b, bays, detail);
  crown(out, F, a, b, TOP, detail, { rail: !plain, parapet: 1.4 });
  for (const u of bays) {
    light(out, F, { u, low: 4.2, half: 0.8, top: 7.2, frame: plain ? 0 : 0.3, bars: detail > 2 ? [1, 2] : [0, 0], head: !plain && detail > 2 ? 'curve' : undefined }, detail);
    light(out, F, { u, low: 8.9, half: 0.8, top: 11, frame: plain ? 0 : 0.26, bars: detail > 2 ? [1, 1] : [0, 0] }, detail);
  }
}

/** A pavilion of the street fronts: carved strips, an arched window with columns and the curved gable. */
function sidePavilion(out, F, u, detail) {
  const far = detail === 2 ? 1 : detail;
  const d = 0.8,
    G = { ...F, P: (p, y, e = 0) => F.P(p, y, e + d) };
  fbox(out, 'stone', F, u - 5.4, u + 5.4, -1.2, TOP, -0.4, d, STONE);
  if (detail > 1) plinth(out, F, u - 5.5, u + 5.5, [u, u - 3.6, u + 3.6], detail, d);
  for (const s of [-1, 1]) {
    panel(out, G, u + s * 4.7, 0.8, 3.6, 12, 0.25, far);
    light(out, G, { u: u + s * 2.9, low: 4.2, half: 0.62, top: 6.9, frame: 0.26, bars: detail > 2 ? [1, 2] : [0, 0] }, detail);
    light(out, G, { u: u + s * 2.9, low: 8.7, half: 0.62, top: 10.9, frame: 0.26, bars: detail > 2 ? [1, 1] : [0, 0] }, detail);
    if (detail > 1) finial(out, G.P(u + s * 4.8, 0, -0.4)[0], G.P(u + s * 4.8, 0, -0.4)[2], TOP + 1.3, 2.4, far);
  }
  light(out, G, { u, low: 4.1, half: 0.95, top: 7.9, round: true, frame: 0.4, bars: [2, 3] }, detail);
  light(out, G, { u, low: 9.4, half: 0.75, top: 11.8, round: true, frame: 0.36, bars: [1, 2] }, detail);
  cornice(out, G, u - 5.4, u + 5.4, TOP - 0.65, TOP, 0.85, detail, { blocks: 1.3, ends: 1 });
  curvedGable(out, G, u, 4.2, TOP, 4.1, 0.35, far);
}

/** A corner block of the wings: the coffered niche between paired columns, towards the square, under an attic with stone pyramids. */
function corner(out, [x0, x1], [z0, z1], detail, outer) {
  const F = facade([(x0 + x1) / 2, z1], [1, 0]),
    w = (x1 - x0) / 2,
    R = 2.45,
    d = 3;
  const y0 = 4.1,
    spring = 9.1;
  // The mass behind the niche and its two flanks.
  abox(out, 'stone', [x0, -1.2, z0], [x1, 11.8, z1 - 2.6], STONE, { bottom: false });
  for (const s of [-1, 1]) fbox(out, 'stone', F, s > 0 ? R : -w, s > 0 ? w : -R, -1.2, 11.8, -2.6, 0, STONE);
  fbox(out, 'stone', F, -w - 0.3, w + 0.3, -1.2, 1.7, -2.6, 0.5, FOOT);
  fbox(out, 'stone', F, -4.9, 4.9, -1.2, y0 - 0.6, -2.6, d, STONE);
  fbox(out, 'stone', F, -5, 5, -1.2, 1.7, -2.6, d + 0.2, FOOT);
  course(out, F, -5.1, 5.1, y0 - 0.6, y0, d + 0.25);
  if (detail > 1) flat(out, 'glass', F, -1.3, 1.3, 1.9, 3.1, d + 0.06, GLASS);
  const n = [4, 6, 10, 16][detail],
    m = [2, 3, 4, 6][detail];
  // The niche: a half drum and its shell, both seen from the square.
  const at = (i, y, r = R) => { const a = Math.PI * (i / n); return F.P(-r * Math.cos(a), y, d - 0.4 - r * Math.sin(a)); };
  for (const i of range(n)) {
    quad4(out, 'stone', at(i, y0), at(i + 1, y0), at(i + 1, spring), at(i, spring), SHADE);
    for (const j of range(m)) {
      const a = (j / m) * (Math.PI / 2),
        b = ((j + 1) / m) * (Math.PI / 2);
      const q = (k, t) => at(k, spring + R * Math.sin(t), R * Math.cos(t));
      if (j === m - 1) tri(out, 'stone', q(i, a), q(i + 1, a), q(i, b), SHADE);
      else quad4(out, 'stone', q(i, a), q(i + 1, a), q(i + 1, b), q(i, b), (i + j) % 2 && detail > 1 ? STONE : SHADE);
    }
  }
  // The arch in front of it and the wall round it.
  arcade(out, 'stone', F, -4.4, 4.4, y0, 11.8, [{ u: 0, half: R, spring }], d - 0.4, 0.5, [2, 3, 6, 9][detail], STONE, PALE);
  for (const s of [-1, 1]) {
    fbox(out, 'stone', F, s > 0 ? R : -4.4, s > 0 ? 4.4 : -R, y0 - 0.1, 11.8, -0.1, d - 0.42, STONE);
    for (const u of [2.95, 4.05]) column(out, [F.P(s * u, 0, 0)[0], z1 + d + 0.3], 0.36, y0, spring - 0.2, Math.max(0, detail - (detail > 2 ? 0 : 1)), { order: 'corinthian', color: PALE });
    fbox(out, 'trim', F, s * 3.5 - 1.2, s * 3.5 + 1.2, spring - 0.2, 11.2, d - 0.5, d + 0.85, PALE, { bottom: true });
    cornice(out, { ...F, P: (p, y, e = 0) => F.P(p, y, e + d + 0.85) }, s * 3.5 - 1.2, s * 3.5 + 1.2, 11.1, 11.8, 0.6, detail, { ends: 1, blocks: 0.9 });
  }
  pane(out, 'glass', F, [[-0.95, y0], [-0.95, 7], [0.95, 7], [0.95, y0]], d - 0.4 - R + 0.12, DOOR);
  if (detail > 1) {
    course(out, F, -1.6, 1.6, 7.3, 7.75, d - 0.4 - R + 0.7);
    fbox(out, 'plain', F, -0.75, 0.75, 7.8, 9.1, d - 0.4 - R - 0.2, d - 0.4 - R + 0.55, RED);
    fbox(out, 'plain', F, -0.3, 0.3, 7.9, 9, d - R, d - R + 0.25, WHITE);
    balustrade(out, F, -2.7, 2.7, y0, y0 + 1, d + 0.9, detail, { pier: 6, step: 0.4, thick: 0.3 });
    fbox(out, 'trim', F, -2.8, 2.8, y0 - 0.35, y0 + 0.02, d, d + 0.95, PALE, { bottom: true });
    if (detail > 2) for (const u of [-1.9, -0.65, 0.65, 1.9]) fbox(out, 'trim', F, u - 0.2, u + 0.2, y0 - 1.3, y0 - 0.33, d, d + 0.75, SHADE, { bottom: true });
  }
  // Main cornice round the block, then the attic with its balustrade and pyramids.
  abox(out, 'trim', [x0 - 0.7, 11.2, z0], [x1 + 0.7, 11.85, z1 + 0.7], PALE);
  abox(out, 'stone', [(x0 + x1) / 2 - 4.7, 11.8, z0 + 2], [(x0 + x1) / 2 + 4.7, 14.9, z1 + d + 0.2], STONE);
  abox(out, 'trim', [(x0 + x1) / 2 - 5.1, 14.6, z0 + 1.7], [(x0 + x1) / 2 + 5.1, 15, z1 + d + 0.6], PALE);
  const A = facade([(x0 + x1) / 2, z1 + d + 0.2], [1, 0]);
  balustrade(out, A, -4.6, 4.6, 14.98, 16.1, 0.1, detail, { pier: 7, step: 0.7, thick: 0.4 });
  const sides = [[wallFace([(x0 + x1) / 2 + 4.7, z1 + d + 0.2], [(x0 + x1) / 2 + 4.7, z0 + 2]), 1], [wallFace([(x0 + x1) / 2 - 4.7, z0 + 2], [(x0 + x1) / 2 - 4.7, z1 + d + 0.2]), -1]];
  for (const [S] of sides) {
    fbox(out, 'trim', S, 0, S.length, 14.98, 16.1, -0.4, 0.1, PALE);
    if (detail > 1) for (const t of [0.3, 0.7]) light(out, S, { u: S.length * t, low: 12.6, half: 0.55, top: 14.1, round: true, frame: 0.25, bars: [1, 0] }, detail);
  }
  if (detail > 1) for (const s of [-1, 1]) for (const u of [2.9, 4]) lathe(out, 'trim', [F.P(s * u, 0, 0)[0], z1 + d + 0.45], [[11.8, 0.4, 0.4], [13, 0.52, 0.52], [14.2, 0.36, 0.36]], detail > 2 ? 8 : 5, SHADE);
  if (detail > 2) shell(out, A, 0, 13.4, 1.1, 0.12, detail);
  for (const s of [-1, 1]) finial(out, F.P(s * 4.2, 0, 0)[0], z1 + d - 0.5, 16, 2.6, detail, true);
  // Street and court side: one tall arched window between columns, a small gable over it.
  for (const [S, L] of [[wallFace([x1, z1], [x1, z0]), 1], [wallFace([x0, z0], [x0, z1]), -1]]) {
    if (S.length < 6) continue;
    const u = S.length / 2;
    light(out, S, { u, low: 4.4, half: 1.35, top: 9.2, round: true, frame: 0.5, bars: [3, 4], key: detail > 2 }, detail);
    if (detail > 1 && L === outer) for (const s of [-1, 1]) column(out, [S.P(u + s * 2.4, 0, 0.55)[0], S.P(u + s * 2.4, 0, 0.55)[2]], 0.33, 3.9, 10.2, detail - 1, { color: PALE });
    if (detail > 1) fbox(out, 'trim', S, u - 3, u + 3, 10.2, 11.2, 0, 0.95, PALE, { bottom: true });
    if (detail > 1) plinth(out, S, 0, S.length, [u], 1);
    if (detail > 1) flat(out, 'glass', S, u - 1.4, u + 1.4, 1.75, 2.9, 0.36, GLASS);
    if (detail > 1) for (const s of [-1, 1]) light(out, S, { u: u + s * 5, low: 4.4, half: 0.7, top: 7.4, frame: 0.28, bars: [1, 2] }, detail);
    curvedGable(out, S, u, 2.9, 11.7, 3, 0.5, detail > 2 ? 2 : 1);
  }
}

function ranges(out, detail) {
  extrude(out, 'stone', RING, -4, TOP, STONE, { holes: COURTS, topSlot: 'plain', topColor: ROOF });
  for (const c of COURTS) {
    const [[x0, z1], , [x1, z0]] = c;
    quad4(out, 'plain', [x0, 0.35, z1], [x1, 0.35, z1], [x1, 0.35, z0], [x0, 0.35, z0], c === COURTS[2] ? PAVE : LAWN);
    if (detail < 2) continue;
    const ring = outwardRing(c).reverse();
    for (const i of range(4)) {
      const F = wallFace(ring[i], ring[(i + 1) % 4]),
        n = Math.max(2, Math.round(F.length / 4.4));
      flat(out, 'plain', F, 0, F.length, 0.4, TOP, 0.03, COURT);
      fbox(out, 'trim', F, 0, F.length, TOP - 0.02, TOP + 0.9, -0.4, 0.15, COURT, { bottom: true });
      for (const k of range(n)) {
        const u = (F.length * (k + 0.5)) / n;
        light(out, F, { u, low: 1.4, half: 0.8, top: 4.6, round: true, frame: 0, sill: false, bars: [1, 1], d: 0.08 }, detail > 2 ? 3 : 1);
        light(out, F, { u, low: 7, half: 0.75, top: 9.9, round: k % 2 === 0, frame: 0, sill: false, bars: [1, 1], d: 0.08 }, detail > 2 ? 3 : 1);
      }
    }
  }
  // Links between the main front and the wings.
  wing(out, FRONT, 28.4, 35, 1, detail);
  wing(out, FRONT, -40.7, -28.4, 3, detail);
  const L = facade([0, 27.7], [1, 0]);
  wing(out, L, 35, 40.5, 1, detail);
  wing(out, L, -46.2, -40.7, 1, detail);
  // The wings' sides to the forecourt, each with a portal under a curved gable.
  const E = wallFace([40.5, 27.7], [40.5, 56]),
    W = wallFace([-46.2, 56], [-46.2, 27.7]);
  const inner = (F, mid) => {
    wing(out, F, 0, F.length, 0, detail, { bays: [2.2, 6, 21, 25] });
    sidePavilion(out, F, mid, detail);
  };
  inner(E, 14.2);
  inner(W, 14.2);
  // Street fronts.
  const S1 = wallFace([54.05, 56], [55, 38]),
    S2 = wallFace([55, 38], [60.2, -60.3]);
  wing(out, S1, 0, S1.length, 4, detail);
  wing(out, S2, 0, S2.length, 0, detail, { bays: [13.6, 17.8, 22, 26.2, 30.4, 34.6, 52, 56.2, 60.4, 64.6, 68.8, 73, 95.5] });
  for (const u of [5.9, 43.3, 84]) sidePavilion(out, S2, u, detail);
  const N1 = wallFace([-54, -57.5], [-55.8, 37.8]),
    N2 = wallFace([-55.8, 37.8], [-56.9, 56]);
  wing(out, N2, 0, N2.length, 4, detail);
  wing(out, N1, 0, N1.length, 0, detail, { bays: [2.5, 18, 22.2, 26.4, 30.6, 34.8, 39, 56.5, 60.7, 64.9, 69.1, 73.3, 77.5] });
  for (const u of [10, 47.8, 89.4]) sidePavilion(out, N1, u, detail);
  // The rear, to the river.
  const B1 = wallFace([60.2, -60.3], [8.4, -59.6]),
    B2 = wallFace([-11.8, -59.2], [-54, -57.5]);
  wing(out, B1, 0, B1.length, 0, detail, { bays: [15, 19.4, 23.8, 28.2, 32.6, 37, 41.4, 45.8, 49.8] });
  wing(out, B2, 0, B2.length, 0, detail, { bays: [2.2, 6.6, 11, 15.4, 19.8, 24.2, 28.6] });
  sidePavilion(out, B1, 6, detail);
  sidePavilion(out, B2, B2.length - 6, detail);
  extrude(out, 'stone', [[8.4, -58], [8.4, -64.3], [6.4, -72.4], [1.6, -72.4], [0.6, -68.9], [-3.6, -68.9], [-4.6, -72.4], [-8.8, -72.4], [-11.8, -64], [-11.8, -58]], -9, 11.6, STONE, { topSlot: 'plain', topColor: ROOF });
  const B = facade([-1.6, -68.9], [-1, 0]);
  if (detail) {
    light(out, B, { u: 0, low: 5.4, half: 1.1, top: 9.2, round: true, frame: 0.4, bars: [2, 2] }, detail);
    light(out, B, { u: 0, low: 0.2, half: 1.1, top: 3.6, round: true, frame: 0.4, bars: [2, 2] }, detail);
    for (const [a, b] of [[[6.4, -72.4], [1.6, -72.4]], [[-4.6, -72.4], [-8.8, -72.4]]]) {
      const F = wallFace(a, b);
      for (const y of [0.6, 6.2]) light(out, F, { u: F.length / 2, low: y, half: 0.8, top: y + 2.8, frame: 0.3, bars: [1, 2] }, detail);
      fbox(out, 'trim', F, -0.2, F.length + 0.2, 11, 12.8, -1.2, 0.3, PALE, { bottom: true });
    }
  }
}

/** What stands on the flat roofs: raised halls, long roof lights and stair heads, as mapped. */
function roofs(out, detail) {
  const box = (x0, z0, x1, z1, y, c = LIGHTS) => abox(out, 'plain', [x0, TOP - 0.1, z0], [x1, y, z1], c, { bottom: false });
  box(-7.2, -11.8, 7, 5.2, 16.6);
  hip(out, 'plain', [-5, -10, 3, 3], 16.6, [-1.6, -6, -0.4, -1], 18.4, WHITE);
  box(-42, 0.7, -12, 10.9, 16.2);
  box(-40.6, -13.3, -10.7, -6.7, 16);
  box(46.4, -9.8, 54.4, 18.4, 16);
  hip(out, 'plain', [-3, -35, 6.5, -26], TOP + 0.05, [1, -31.4, 2.5, -29.6], 17.4, LIGHTS);
  hip(out, 'plain', [-4, -48.2, 5, -42.2], TOP + 0.05, [-1.2, -45.6, 2.2, -44.8], 16.6, LIGHTS);
  hip(out, 'plain', [44.6, -55.6, 54.3, -17.1], TOP + 0.05, [49.2, -52, 49.7, -20.7], 17.2, LIGHTS);
  box(23.7, -1.7, 33.3, 5.1, 16);
  if (detail < 1) return;
  for (const [x, z] of [[-44.4, -24.2], [-44, -33.6], [-43, -43], [52, 8], [-0.3, -53.6], [12.6, 7.4]]) box(x - 1.4, z - 1.7, x + 1.4, z + 1.7, 14.6, WHITE);
  for (const k of range(4)) box(10.3, -6.8 + k * 2.5, 15, -5 + k * 2.5, 14.8, WHITE);
}

function forecourt(out, detail) {
  abox(out, 'plain', [-46.2, -1.6, 24.4], [40.5, 0.02, 72.2], PAVE, { bottom: false });
  if (detail > 1) for (const x of [-30, -14, 14, 28]) quad4(out, 'plain', [x - 0.4, 0.09, 71], [x + 0.4, 0.09, 71], [x + 0.4, 0.09, 30], [x - 0.4, 0.09, 30], rgb('9b9a92'));
  if (!detail) return;
  const F = facade([0, 72.2], [1, 0]);
  const gates = [-18.2, 15.9];
  const runs = [[-46.2, gates[0] - 2], [gates[0] + 2, gates[1] - 2], [gates[1] + 2, 40.5]];
  for (const [a, b] of runs) {
    fbox(out, 'trim', F, a, b, -1.6, 0.9, -0.6, 0, PALE);
    rails(out, F, a, b, 0.9, 4.2, detail);
  }
  for (const g of gates) {
    rails(out, F, g - 1.8, g + 1.8, 0.1, 4, detail);
    for (const s of [-1, 1]) {
      const [x, , z] = F.P(g + s * 2, 0, -0.35);
      abox(out, 'trim', [x - 0.65, -1.6, z - 0.65], [x + 0.65, 4.4, z + 0.65], PALE, { bottom: false });
      hip(out, 'trim', [x - 0.85, z - 0.85, x + 0.85, z + 0.85], 4.4, [x - 0.25, z - 0.25, x + 0.25, z + 0.25], 5.1, SHADE);
      if (detail > 1) lathe(out, 'glass', [x, z], [[5.1, 0.08, 0.08], [6, 0.08, 0.08], [6.1, 0.28, 0.28], [6.8, 0.36, 0.36], [7.3, 0, 0]], 6, IRON);
    }
  }
  if (detail > 1) for (const x of [-45.4, -38.5, -31.8, -25, 22.3, 28.2, 34, 39.7]) {
    const [px, , pz] = F.P(x, 0, -0.35);
    abox(out, 'trim', [px - 0.55, -1.6, pz - 0.55], [px + 0.55, 4.5, pz + 0.55], PALE, { bottom: false });
  }
  if (detail > 1) for (const x of [-12, 12, -24, 24]) lamp(out, x, 32);
}
const lamp = (out, x, z) => lathe(out, 'glass', [x, z], [[0, 0.4, 0.4], [0.5, 0.2, 0.2], [0.6, 0.1, 0.1], [4.4, 0.08, 0.08], [4.5, 0.3, 0.3], [5.3, 0.4, 0.4], [5.9, 0, 0]], 6, IRON);

/** Tall iron railings: two rails and upright bars, seen from both sides. */
function rails(out, F, a, b, y, Y, detail) {
  const step = detail > 2 ? 0.55 : detail > 1 ? 1.4 : 5,
    w = detail > 2 ? 0.06 : detail > 1 ? 0.11 : 0.2,
    n = Math.round((b - a) / step);
  const both = (u0, u1, y0, y1) => {
    flat(out, 'glass', F, u0, u1, y0, y1, -0.28, IRON);
    quad4(out, 'glass', F.P(u1, y0, -0.32), F.P(u0, y0, -0.32), F.P(u0, y1, -0.32), F.P(u1, y1, -0.32), IRON);
  };
  for (const v of [y + 0.35, Y - 0.6]) both(a, b, v, v + 0.12);
  if (detail > 1) for (const i of range(n + 1)) both(a + ((b - a) * i) / n - w / 2, a + ((b - a) * i) / n + w / 2, y, Y);
}

function build(out, detail) {
  ranges(out, detail);
  mainFront(out, detail);
  roofs(out, detail);
  corner(out, [-57.4, -46.2], [56, 68.4], detail, -1);
  corner(out, [40.5, 53.6], [56, 68], detail, 1);
  forecourt(out, detail);
}

export const parts = { ranges, mainFront, roofs, corner: (o, d) => corner(o, [40.5, 53.6], [56, 68], d, 1), forecourt };

/** From kilometers away: the ranges round their courts, the raised front with its three gables, the corner blocks. */
function skyline(out) {
  extrude(out, 'stone', RING, -4, TOP + 1.2, STONE, { holes: COURTS.slice(0, 2), topSlot: 'plain', topColor: ROOF });
  for (const [[x0, z1], , [x1, z0]] of COURTS.slice(0, 2)) quad4(out, 'plain', [x0, 0.35, z1], [x1, 0.35, z1], [x1, 0.35, z0], [x0, 0.35, z0], LAWN);
  abox(out, 'stone', [-28.4, -1.2, 5], [28.4, HIGH + 1.5, 24.3], STONE, { bottom: false });
  quad4(out, 'plain', [-27.8, HIGH + 1.6, 23.7], [27.8, HIGH + 1.6, 23.7], [27.8, HIGH + 1.6, 5.6], [-27.8, HIGH + 1.6, 5.6], ROOF);
  for (const [u, w, h, d] of [[-22.7, 5.7, 5.3, 1.1], [0, 7.5, 7, 1.9], [22.7, 5.7, 5.3, 1.1]]) {
    fbox(out, 'stone', FRONT, u - w, u + w, -1.2, HIGH + 1.2, -0.5, d, STONE);
    curvedGable(out, { ...FRONT, P: (p, y, e = 0) => FRONT.P(p, y, e + d) }, u, w * 0.75, HIGH + 1.1, h, 0.1, 0);
    for (const y of [4, 11]) flat(out, 'glass', FRONT, u - 1.3, u + 1.3, y, y + 4, d + 0.12, GLASS);
  }
  for (const u of [-15, -12, -9.4, 9.4, 12, 15]) for (const y of [4, 11]) flat(out, 'glass', FRONT, u - 0.8, u + 0.8, y, y + 2.8, 0.12, GLASS);
  for (const [a, b] of [[[55, 38], [60.2, -60.3]], [[-54, -57.5], [-55.8, 37.8]], [[60.2, -60.3], [8.4, -59.6]], [[-11.8, -59.2], [-54, -57.5]]]) {
    const F = wallFace(a, b);
    for (const y of [4.2, 8.9]) flat(out, 'glass', F, 2, F.length - 2, y, y + 2, 0.12, SHADE);
  }
  for (const [x0, x1] of [[-57.4, -46.2], [40.5, 53.6]]) {
    const m = (x0 + x1) / 2;
    abox(out, 'stone', [x0, -1.2, 56], [x1, 11.8, 68], STONE, { bottom: false });
    abox(out, 'stone', [m - 4.7, -1.2, 58], [m + 4.7, 16.1, 71], STONE, { bottom: false });
    flat(out, 'trim', facade([m, 71], [1, 0]), -2.4, 2.4, 4.1, 12, 0.12, SHADE);
  }
  abox(out, 'plain', [-46.2, -1.6, 24.4], [40.5, 0.02, 72.2], PAVE, { bottom: false });
  roofs(out, 0);
}

const OVER = ['stone', 'plain', 'trim', 'glass'];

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

