/**
 * New York Public Library Main Branch, the Stephen A. Schwarzman Building (Carrère & Hastings, 1911): a
 * Beaux-Arts palace of white Vermont marble round two courts. On Fifth Avenue the triple-arched portico with
 * its coupled Corinthian columns, statues on the attic and long wings of engaged columns between pedimented
 * pavilions, behind a terrace with fountains, urns and the two lions; towards Bryant Park the high
 * reading-room block with nine great arched windows over the tall slits that light the book stacks.
 *
 * Frame (footprint.json): origin between the courts, +X runs to Fifth Avenue and +Z to 40th Street; the
 * middle of the front lies at z = 13. Plan from the mapped parts and state orthophotos, heights from a
 * photograph of 1908 solved against that plan. Levels: 0 skyline … 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  gableRoof,
  lathe,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces = {
  marble: { slot: 'wall', graph: 'stone_marble', roughness: 0.85 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.75 },
  bronze: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};

const MARBLE = rgb('ece8df'),
  PALE = rgb('e6e1d6'),
  STREAK = rgb('cfc9bd'),
  SHADE = rgb('4a4844'),
  NICHE = rgb('a9a398');
const ROOF = rgb('948a80'),
  FLATROOF = rgb('c9c8c3'),
  PAVING = rgb('c4bfb4'),
  STEP = rgb('d3cec3'),
  COURT = rgb('8f8d88');
const GLASS = rgb('333b42'),
  SASH = rgb('4d5350'),
  BRONZE = rgb('4f5a50'),
  DOOR = rgb('4a3a2c'),
  WATER = rgb('6f8a90');

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
function arch({ u = 0, half, low, spring, rise, round }, steps) {
  const head = round ? roundArch(half, steps * 2) : pointedArch(half, rise ?? half * 1.4, steps);
  return [[u - half, low], ...head.map(([a, y]) => [u + a, spring + y]), [u + half, low]];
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
    for (let i = 1; i + 2 < p.length; i++) quad4(out, slot, F.P(...p[i], d), F.P(...p[i + 1], d), F.P(p[i + 1][0], y1, d), F.P(p[i][0], y1, d), color);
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

/** A turned vase h high, r at its widest. */
function vase(out, slot, at, y, h, r, color, detail) {
  const n = [5, 6, 10, 16][detail];
  lathe(out, slot, at, [[y, r * 0.55, r * 0.55], [y + h * 0.08, r * 0.55, r * 0.55], [y + h * 0.16, r * 0.24, r * 0.24], [y + h * 0.3, r * 0.5, r * 0.5], [y + h * 0.5, r * 0.8, r * 0.8], [y + h * 0.88, r * 0.78, r * 0.78], [y + h, r, r]], n, color);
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

// Plan: outer walls, the middle of the front (C) and of the side fronts (M); T is the terrace.
const X0 = -25.6,
  X1 = 55.4,
  Z0 = -45.9,
  Z1 = 71.9,
  C = 13,
  M = 14.9,
  XT = 79;
const FOOT = -1.6,
  T = 1.2,
  WATER_TABLE = 4.5,
  FRIEZE = 15.5,
  CORNICE = 17.9,
  PARAPET = 20.8,
  ATTIC = 23.4;
const RING = 24.2,
  HIGH = 31,
  RIDGE = 36.4;

const E = facade([X1, C], [0, -1]),
  W = facade([X0, C], [0, 1]),
  SIDES = [facade([M, Z0], [-1, 0]), facade([M, Z1], [1, 0])];

/** The entablature a..b along a front whose columns stand `d` out: architrave, frieze and cornice. */
function entablature(out, F, a, b, d, detail, ends = 0) {
  if (detail < 2) {
    fbox(out, 'trim', F, a, b, FRIEZE, CORNICE - 1.1, -0.1, d, MARBLE, { bottom: true });
    return fbox(out, 'trim', F, a - ends, b + ends, CORNICE - 1.1, CORNICE, -0.1, d + 0.95, STREAK, { bottom: true });
  }
  fbox(out, 'trim', F, a, b, FRIEZE, CORNICE - 1, -0.1, d, MARBLE, { bottom: true });
  course(out, F, a - ends * 0.1, b + ends * 0.1, FRIEZE + 0.62, FRIEZE + 0.78, d + 0.12, PALE);
  const G = { ...F, P: (u, y, k) => F.P(u, y, k + d) };
  cornice(out, G, a, b, CORNICE - 1.25, CORNICE, 1.15, detail, { blocks: 0.95, ends, color: STREAK });
}

/** One bay of windows: the arched light of the main floor, its carved keystone, and the square one above. */
function bay(out, F, u, detail, { half = 1.05, upper = 0.92, d = 0.05, pair = false } = {}) {
  light(out, F, { u, low: 5.75, half, top: 10.75, round: true, frame: 0.3, bars: detail === 3 ? [2, 3] : [1, 1], d, sill: false }, detail);
  light(out, F, { u, low: 12.35, half: upper, top: 14.85, frame: 0.3, bars: pair ? [1, 0] : [1, detail === 3 ? 1 : 0], d }, detail);
  if (detail < 2) return;
  if (pair && detail === 3) fbox(out, 'trim', F, u - 0.17, u + 0.17, 12.35, 14.85, 0, d + 0.16, PALE);
  // The mask on the keystone, and the balusters under the sill.
  fbox(out, 'trim', F, u - 0.36, u + 0.36, 10.7, 12, 0, 0.42, PALE, { bottom: true });
  if (detail === 3) {
    fbox(out, 'trim', F, u - 0.62, u + 0.62, 11.25, 11.7, 0, 0.3, PALE, { bottom: true });
    fbox(out, 'trim', F, u - 0.22, u + 0.22, 10.45, 11.75, 0, 0.55, PALE, { bottom: true });
    for (let i = 0; i < 5; i++) flat(out, 'glass', F, u - half + 0.1 + i * half * 0.4, u - half + 0.26 + i * half * 0.4, 4.75, 5.4, d + 0.06, SHADE);
  }
  if (detail === 3) course(out, F, u - half - 0.45, u + half + 0.45, 5.5, 5.75, 0.3, PALE);
}

/** Basement windows below the water table. */
function cellar(out, F, u, y, Y, half, detail, pair = false) {
  if (detail < 2) return;
  for (const s of pair && detail > 1 ? [-1, 1] : [0]) flat(out, 'glass', F, u + s * half * 0.55 - half * (s ? 0.42 : 1), u + s * half * 0.55 + half * (s ? 0.42 : 1), y, Y, 0.08, GLASS);
  if (detail > 2) course(out, F, u - half - 0.2, u + half + 0.2, Y, Y + 0.25, 0.22, PALE);
}

/** Plinth, water table, parapet and corner stones of one front. */
function dress(out, F, a, b, detail, runs) {
  course(out, F, a, b, WATER_TABLE - 0.45, WATER_TABLE, 0.42, PALE, 'marble');
  if (detail > 0) course(out, F, a, b, FOOT, 0.9, 0.3, PALE, 'marble');
  for (const [p, q] of runs) {
    if (detail < 2) fbox(out, 'marble', F, p, q, CORNICE, PARAPET, -0.9, -0.25, MARBLE);
    else {
      fbox(out, 'marble', F, p, q, CORNICE, PARAPET - 1.15, -0.95, -0.2, MARBLE);
      balustrade(out, F, p, q, PARAPET - 1.15, PARAPET, -0.25, detail, { pier: 4.6, step: 0.75, thick: 0.6 });
    }
  }
}

/** The body of the house: four wings round two courts, their roofs, and the high blocks behind. */
function mass(out, detail) {
  const box = (x0, y0, z0, x1, y1, z1, slot = 'marble', color = MARBLE) => abox(out, slot, [x0, y0, z0], [x1, y1, z1], color, { bottom: false });
  // Outer walls with their return into the courts.
  box(X0, FOOT, Z0, X1, CORNICE, -28);
  box(X0, FOOT, 54, X1, CORNICE, Z1);
  box(28.9, FOOT, -28.1, X1, CORNICE, 54.1);
  box(4.8, FOOT, -28.1, 29, 6, -2, 'marble', COURT);
  box(4.8, FOOT, 28, 29, 15, 54.1, 'marble', FLATROOF);
  // The low roofs: a slope behind the parapets up to a pale flat; hipped at the park corners.
  for (const s of [-1, 1]) {
    const z = (v) => C + s * v;
    const P = (x, y, v) => [x, y, z(v)];
    const q = (...p) => fan(out, 'roof', s > 0 ? p : p.slice().reverse(), ROOF);
    const e = CORNICE + 1.3,
      [a, b, c, d] = [X0 + 1, X1 - 1, -16.4, 46.6];
    q(P(a, e, 41), P(a, e, 57.8), P(c, RING, 49.8), P(c, RING, 41));
    q(P(a, e, 57.8), P(b, e, 57.8), P(d, RING, 49.8), P(c, RING, 49.8));
    q(P(b, e, 57.8), P(b, e, 19), P(d, RING, 19), P(d, RING, 49.8));
    // Their kerbs under the eaves, then the flats.
    const f = (x0, v0, x1, v1, y, Y) => box(x0, y, Math.min(z(v0), z(v1)), x1, Y, Math.max(z(v0), z(v1)), 'marble', FLATROOF);
    f(a, 41, b, 57.8, CORNICE - 0.2, e);
    f(29, 19, b, 41.1, CORNICE - 0.2, e);
    f(c, 41, d, 49.8, e - 0.1, RING);
    f(29, 19, d, 41.1, e - 0.1, RING);
    if (detail > 2) for (const [x, v] of [[8, 45], [20, 44], [31, 45], [39, 27]]) box(x - 1, RING, z(v) - 1, x + 1, RING + 1, z(v) + 1, 'roof', ROOF);
  }
  // The north court with its glass lantern; coolers over the south one.
  hip(out, 'glass', [9, -20, 21, -7], 9, [13.5, -15.5, 16.5, -11.5], 11.5, rgb('9fb0b4'));
  box(9, 5.9, -20, 21, 9, -7);
  if (detail > 0)
    for (const x of [6.5, 14, 21.5]) {
      box(x, 14.9, 52, x + 6.4, 18.4, 58, 'bronze', rgb('8d9293'));
    }
  // Reading rooms (park side) and catalogue room (middle).
  box(X0, FOOT, C - 47.5, 3, HIGH - 0.1, C + 47.5);
  hip(out, 'roof', [X0 - 0.9, C - 48.4, 3.9, C + 48.4], HIGH, [-11.3, C - 33.5, -11.3, C + 33.5], RIDGE, ROOF);
  box(2.9, FOOT, C - 14.9, 40.6, HIGH - 0.1, C + 14.9);
  gableRoof(out, 'roof', [-11.3, C], [40.7, C], 31.6, HIGH, RIDGE + 0.05, ROOF, { overhang: 0.02, endSlot: 'marble', endColor: MARBLE });
  // Court walls: rows of plain windows.
  if (detail > 1) {
    const rows = [[7.2, 9.6], [11, 13.4], [14.8, 17]];
    const inner = [[facade([28.9, -15], [0, 1]), 5], [facade([3, -15], [0, -1]), 5], [facade([17, -28], [1, 0]), 5], [facade([17, C - 14.9], [-1, 0]), 5]];
    for (const [F, n] of inner) for (let i = 0; i < n; i++) for (const [y, Y] of rows) flat(out, 'glass', F, (i - (n - 1) / 2) * 4.6 - 0.8, (i - (n - 1) / 2) * 4.6 + 0.8, y, Y, 0.08, GLASS);
  }
}

/** The cornices and windows of the high blocks. */
function high(out, detail) {
  const N = facade([-11.3, C - 47.5], [-1, 0]),
    S = facade([-11.3, C + 47.5], [1, 0]),
    A = facade([3, C], [0, -1]);
  const top = (F, a, b, ends) => {
    cornice(out, F, a, b, HIGH - 1.7, HIGH, 1.25, detail, { blocks: 1.05, ends, color: STREAK });
    if (detail > 1) course(out, F, a, b, HIGH - 2.6, HIGH - 2.35, 0.18, PALE);
  };
  top(W, -47.5, 47.5, 1);
  top(N, -14.3, 14.3, 0);
  top(S, -14.3, 14.3, 0);
  for (const s of [-1, 1]) {
    top(A, s > 0 ? 14.9 : -47.5, s > 0 ? 47.5 : -14.9, 0);
    const F = facade([21.8, C + s * 14.9], [s, 0]);
    top(F, -18.8, 18.8, 0);
    for (let i = 0; i < 4; i++) light(out, F, { u: (i - 1.5) * 8.6, low: 24.4, half: 2, top: 28.2, round: true, frame: 0.4, bars: [3, 1], sill: false }, detail);
    for (let i = 0; i < 3; i++) light(out, A, { u: s * (20.6 + i * 9), low: 21, half: 2, top: 26, round: true, frame: 0.4, bars: [3, 2], sill: false }, detail);
  }
  if (detail > 1) for (const F of [N, S]) for (const s of [-1, 1]) quoins(out, F, s * 14.3, -s, CORNICE + 1.5, HIGH - 2.7, detail, { step: 0.95, color: PALE });
  // The gable over the catalogue room, seen above the entrance.
  const G = facade([40.6, C], [0, -1]);
  pediment(out, G, 0, 16.2, HIGH - 0.25, RIDGE - HIGH - 0.1, { d: 0.1, out: 1.1, back: -0.6, h: 0.95, color: STREAK, field: MARBLE, blocks: 1.15, slot: 'marble' }, detail);
  if (detail > 0) for (const s of [-1, 1]) cornice(out, G, s > 0 ? 12.6 : -16.2, s > 0 ? 16.2 : -12.6, HIGH - 1.7, HIGH, 1.15, detail, { blocks: 1.05, color: STREAK });
}

/** The Fifth Avenue wings: five bays between engaged columns, and the end pavilion under its pediment. */
function wings(out, detail) {
  dress(out, E, -58.9, 58.9, detail, [[20, 58.6], [-58.6, -20]]);
  for (const s of [-1, 1]) {
    const u = (v) => s * v;
    const span = (a, b) => (s > 0 ? [a, b] : [-b, -a]);
    for (let i = 0; i < 5; i++) {
      bay(out, E, u(22.9 + i * 4.56), detail);
      cellar(out, E, u(22.9 + i * 4.56), 1.7, 3.3, 0.62, detail);
    }
    for (let i = 0; i < 6; i++) {
      const [x, , z] = E.P(u(20.62 + i * 4.56), 0, 0.12);
      if (detail < 2) fbox(out, 'trim', E, u(20.62 + i * 4.56) - 0.5, u(20.62 + i * 4.56) + 0.5, WATER_TABLE, FRIEZE, 0, 0.55, PALE);
      else {
        fbox(out, 'trim', E, u(20.62 + i * 4.56) - 0.82, u(20.62 + i * 4.56) + 0.82, WATER_TABLE, 5.6, 0, 0.92, PALE);
        column(out, [x, z], 0.58, 5.6, FRIEZE, detail === 3 ? 2 : 1, { order: 'corinthian', color: PALE });
      }
    }
    entablature(out, E, ...span(19.8, 44), 0.6, detail);
    // The pavilion: rusticated corners, a window between two columns, and the pediment.
    const c = 51.4;
    for (const [a, b] of [[43.6, 47.3], [55.5, 58.9]]) fbox(out, 'marble', E, ...span(a, b), FOOT, FRIEZE, 0, 0.6, MARBLE);
    fbox(out, 'marble', E, ...span(47.3, 55.5), FOOT, WATER_TABLE + 1.1, 0, 0.6, MARBLE);
    entablature(out, E, ...span(43.6, 58.9), 0.75, detail, 0);
    bay(out, E, u(c), detail, { half: 1.25, upper: 1.1 });
    for (const k of [-3.05, 3.05]) {
      const [x, , z] = E.P(u(c + k), 0, 0.12);
      if (detail < 2) fbox(out, 'trim', E, u(c + k) - 0.55, u(c + k) + 0.55, 5.6, FRIEZE, 0, 0.6, PALE);
      else column(out, [x, z], 0.56, 5.6, FRIEZE, detail === 3 ? 2 : 1, { order: 'corinthian', color: PALE });
    }
    const Q = { ...E, P: (a, y, d) => E.P(a, y, d + 0.6) };
    if (detail > 0) course(out, Q, ...span(43.6, 58.9), WATER_TABLE - 0.45, WATER_TABLE, 0.42, PALE, 'marble');
    quoins(out, Q, u(58.9), -s, WATER_TABLE, FRIEZE, detail, { step: 0.9, color: PALE });
    pediment(out, E, u(c - 0.15), 8, CORNICE - 0.05, 3.3, { d: 0.55, out: 1.2, back: -0.4, h: 0.7, color: STREAK, field: MARBLE, blocks: 0.95 }, detail);
    cellar(out, Q, u(c), 1.7, 3.3, 0.7, detail);
  }
}

/** 42nd and 40th Streets: ten bays between shallow piers, a pedimented door in the middle. */
function sides(out, detail) {
  SIDES.forEach((F, k) => {
    const [a, b] = k ? [X0 - M, X1 - M] : [M - X1, M - X0];
    dress(out, F, a, b, detail, [[a, -6.4], [6.4, b]]);
    entablature(out, F, a, b, 0.3, detail, 0);
    for (const s of [-1, 1]) {
      const end = s > 0 ? b : -a;
      const step = (end - 3.4 - 6.4) / 5;
      for (let i = 0; i < 5; i++) {
        const u = s * (6.4 + step * (i + 0.5));
        bay(out, F, u, detail, { half: 0.95, upper: 1.15, pair: true });
        cellar(out, F, u, 1.9, 3.5, 1.1, detail, true);
        if (detail > 2) cellar(out, F, u, -0.1, 0.7, 0.9, 2, true);
        if (detail > 1 && i) fbox(out, 'marble', F, s * (6.4 + step * i) - 0.85, s * (6.4 + step * i) + 0.85, WATER_TABLE, FRIEZE, 0, 0.26, MARBLE);
      }
      if (detail > 0) fbox(out, 'marble', F, s > 0 ? end - 3.2 : -end, s > 0 ? end : -end + 3.2, WATER_TABLE, FRIEZE, 0, 0.22, MARBLE);
      quoins(out, { ...F, P: (u, y, d) => F.P(u, y, d + 0.22) }, s * end, -s, WATER_TABLE, FRIEZE, detail, { step: 0.9, color: PALE });
    }
    // The middle: two columns and the window between them over the street door.
    for (const s of [-1, 1]) fbox(out, 'marble', F, s > 0 ? 3.4 : -6.4, s > 0 ? 6.4 : -3.4, FOOT, FRIEZE, 0, 0.8, MARBLE);
    fbox(out, 'marble', F, -3.4, 3.4, FOOT, 5.5, 0, 0.8, MARBLE);
    fbox(out, 'trim', F, -6.4, 6.4, FRIEZE, CORNICE - 1, 0, 0.95, MARBLE, { bottom: true });
    fbox(out, 'trim', F, -6.9, 6.9, CORNICE - 1.05, CORNICE, 0, 1.9, STREAK, { bottom: true });
    pediment(out, F, 0, 7, CORNICE - 0.05, 3.1, { d: 0.7, out: 1.2, back: -0.5, h: 0.7, color: STREAK, field: MARBLE, blocks: 0.95 }, detail);
    bay(out, F, 0, detail, { half: 1.1, upper: 1.15, pair: true });
    for (const s of [-1, 1]) {
      const [x, , z] = F.P(s * 2.45, 0, 0.2);
      if (detail < 2) fbox(out, 'trim', F, s * 2.45 - 0.5, s * 2.45 + 0.5, 5.5, FRIEZE, 0, 0.65, PALE);
      else column(out, [x, z], 0.52, 5.5, FRIEZE, detail === 3 ? 2 : 1, { order: 'corinthian', color: PALE });
    }
    const D = { ...F, P: (u, y, d) => F.P(u, y, d + 0.8) };
    if (detail > 0) light(out, D, { u: 0, low: 0.3, half: 1.15, top: 3.5, frame: 0.45, bars: [1, 0], glass: DOOR, bar: BRONZE, sill: false, head: 'curve' }, detail);
  });
}

/** Bryant Park: slits of the seven floors of stacks, garlanded frieze, nine great arches, end pavilions. */
function park(out, detail) {
  const step = 8.95;
  dress(out, W, -58.9, -47.5, detail, [[-58.6, -47.6]]);
  dress(out, W, 47.5, 58.9, detail, [[47.6, 58.6]]);
  if (detail > 0) course(out, W, -47.5, 47.5, FOOT, 1.2, 0.3, PALE, 'marble');
  for (let i = 0; i < 27; i++) {
    const u = (i - 13) * (step / 3);
    if (detail === 0) continue;
    flat(out, 'glass', W, u - 0.52, u + 0.52, 1.9, 15.1, 0.1, GLASS);
    if (detail > 2) {
      for (const s of [-1, 1]) fbox(out, 'trim', W, u + s * 0.6 - 0.09, u + s * 0.6 + 0.09, 1.9, 15.1, 0, 0.2, PALE);
      for (let j = 1; j < 7; j++) flat(out, 'bronze', W, u - 0.52, u + 0.52, 1.9 + j * 1.9, 2.2 + j * 1.9, 0.16, BRONZE);
    }
  }
  if (detail > 0) {
    course(out, W, -47.5, 47.5, FRIEZE, FRIEZE + 0.3, 0.3, PALE);
    course(out, W, -47.5, 47.5, CORNICE - 0.55, CORNICE, 0.6, STREAK);
  }
  if (detail === 3)
    for (let i = 0; i < 18; i++) {
      // Swags of the frieze.
      const u = (i - 8.5) * (step / 2);
      for (const [p, q] of [[[-1.9, 1.6], [-0.95, 0.75]], [[-0.95, 0.75], [0.95, 0.75]], [[0.95, 0.75], [1.9, 1.6]]]) strip(out, 'trim', W, [u + p[0], FRIEZE + p[1]], [u + q[0], FRIEZE + q[1]], 0.12, 0.34, STREAK);
      fbox(out, 'trim', W, u + 2.05, u + 2.43, FRIEZE + 0.5, FRIEZE + 1.75, 0, 0.26, PALE, { bottom: true });
    }
  for (let i = 0; i < 9; i++) light(out, W, { u: (i - 4) * step, low: 20.1, half: 2.35, top: 25.6, round: true, frame: 0.85, bars: detail === 3 ? [4, 4] : [3, 2], key: true }, detail);
  if (detail > 0)
    for (let i = 0; i < 8; i++) {
      const u = (i - 3.5) * step;
      light(out, W, { u, low: 18.6, half: 0.5, top: 20.7, frame: 0.28, bars: [0, 0], head: detail === 3 ? 'curve' : undefined }, detail);
      if (detail > 2) fbox(out, 'trim', W, u - 1.05, u + 1.05, CORNICE, 18.5, 0, 0.55, PALE);
    }
  for (const s of [-1, 1]) {
    const span = (a, b) => (s > 0 ? [a, b] : [-b, -a]);
    // The corner piers of the reading room, with small windows one over another.
    if (detail > 0) fbox(out, 'marble', W, ...span(40.9, 47.5), FOOT, HIGH - 1.7, 0, 0.25, MARBLE);
    const Q = { ...W, P: (u, y, d) => W.P(u, y, d + 0.25) };
    for (const v of [40.9, 47.5]) quoins(out, Q, s * v, v < 41 ? s : -s, WATER_TABLE, HIGH - 2.7, detail, { step: 0.95, color: PALE });
    if (detail > 1) for (const [y, Y] of [[6.4, 8.6], [10, 12.2], [13.2, 15], [19.6, 21.8], [23, 25.2]]) flat(out, 'glass', Q, s * 44.2 - 0.5, s * 44.2 + 0.5, y, Y, 0.08, GLASS);
    // End pavilions.
    const c = 53.2;
    for (const [a, b] of [[47.6, 50], [56.4, 58.9]]) fbox(out, 'marble', W, ...span(a, b), FOOT, FRIEZE, 0, 0.5, MARBLE);
    fbox(out, 'marble', W, ...span(50, 56.4), FOOT, 5.6, 0, 0.5, MARBLE);
    if (detail > 0) course(out, W, ...span(47.6, 58.9), WATER_TABLE - 0.45, WATER_TABLE, 0.9, PALE, 'marble');
    entablature(out, W, ...span(47.6, 58.9), 0.6, detail, 0);
    bay(out, W, s * c, detail, { half: 1.1, upper: 1 });
    if (detail > 0)
      for (const k of [-2.45, 2.45]) {
        const [x, , z] = W.P(s * (c + k), 0, 0.12);
        if (detail < 2) fbox(out, 'trim', W, s * (c + k) - 0.5, s * (c + k) + 0.5, 5.6, FRIEZE, 0, 0.5, PALE);
        else column(out, [x, z], 0.5, 5.6, FRIEZE, detail === 3 ? 2 : 1, { order: 'corinthian', color: PALE });
      }
    pediment(out, W, s * c, 6.1, CORNICE - 0.05, 2.9, { d: 0.5, out: 1.1, back: -0.4, h: 0.65, color: STREAK, field: MARBLE, blocks: 0.95 }, detail);
  }
}

const COLUMNS = [2.85, 4.75, 10.35].flatMap((v) => [-v, v]);

/** The entrance: three deep arches behind coupled columns, the attic with its six statues, and the niches. */
function portico(out, detail) {
  const F = facade([61.8, C], [0, -1]);
  // The block behind: attic with a hipped roof, plain bays with a niche and a tablet either side.
  abox(out, 'marble', [40.5, CORNICE - 0.2, C - 20], [56.3, ATTIC, C + 20], MARBLE, { bottom: false });
  hip(out, 'roof', [40.6, C - 19.4, 55.7, C + 19.4], ATTIC, [45.5, C - 13, 46.5, C + 13], 26.4, ROOF);
  for (const s of [-1, 1]) {
    const [a, b] = s > 0 ? [13.9, 20] : [-20, -13.9];
    const K = facade([56.3, C], [0, -1]);
    fbox(out, 'marble', K, a, b, FOOT, CORNICE, -1, 0, MARBLE);
    entablature(out, K, a, b, 0.2, detail, 0);
    if (detail > 0) course(out, K, a, b, WATER_TABLE - 0.45, WATER_TABLE, 0.42, PALE, 'marble');
    const side = facade([48.4, C + s * 20], [s, 0]);
    for (const [f, p, q] of [[K, a, b], [side, -7.9, 7.9]]) if (detail > 0) cornice(out, f, p, q, ATTIC - 0.9, ATTIC, 0.45, detail, { color: STREAK });
    const u = s * 16.6;
    pane(out, 'trim', K, arch({ u, half: 1.35, low: 5.4, spring: 10, round: true }, detail + 1), 0.06, NICHE);
    if (detail > 0) {
      const p = K.P(u, 0, 0.35);
      fbox(out, 'trim', K, u - 1.5, u + 1.5, WATER_TABLE, 6.6, 0, 0.8, PALE);
      if (detail > 1) figure(out, 'trim', [p[0], p[2]], 6.6, 3.5, PALE, detail);
      fbox(out, 'trim', K, u - 1.7, u + 1.7, 12.5, 14.7, 0, 0.18, PALE, { bottom: true });
    }
    if (detail > 1) {
      const o = arch({ u, half: 1.35, low: 5.4, spring: 10, round: true }, 5),
        w = arch({ u, half: 1.65, low: 5.4, spring: 10, round: true }, 5);
      band(out, 'trim', K, o, w, 0.22, PALE);
      flat(out, 'marble', K, u - 1.35, u + 1.35, 12.85, 14.35, 0.24, STREAK);
      quoins(out, K, s * 20, -s, WATER_TABLE, FRIEZE, detail, { step: 0.9, color: PALE });
      quoins(out, K, s * 20, -s, CORNICE + 0.3, ATTIC - 1, detail, { step: 0.9, color: PALE });
    }
  }
  // Platform, end piers, and the wall of arches.
  abox(out, 'marble', [X1 - 0.1, FOOT, C - 13.9], [61.6, WATER_TABLE, C + 13.9], STEP, { bottom: false });
  for (const s of [-1, 1]) {
    abox(out, 'marble', [X1 - 0.1, FOOT, C + s * 12.5 - 1.4], [61.8, FRIEZE, C + s * 12.5 + 1.4], MARBLE, { bottom: false });
    if (detail > 0) abox(out, 'marble', [X1 - 0.1, FOOT, C + s * 12.5 - 1.6], [62.1, 5.6, C + s * 12.5 + 1.6], PALE, { bottom: false });
  }
  const A = facade([59.3, C], [0, -1]);
  const doors = [-7.55, 0, 7.55];
  arcade(out, 'marble', A, -11.1, 11.1, WATER_TABLE, FRIEZE + 0.1, doors.map((u) => ({ u, half: 2.2, spring: 11.7 })), 0, 3.9, detail + 1, MARBLE, PALE);
  for (const u of doors) {
    light(out, E, { u, low: 8.6, half: 1.6, top: 12.9, round: true, frame: 0.35, bars: [2, 2], bar: BRONZE }, detail);
    light(out, E, { u, low: WATER_TABLE, half: 1.05, top: 7.4, frame: 0.36, bars: [1, 0], glass: DOOR, bar: BRONZE, sill: false, head: 'pediment' }, detail);
    if (detail > 1) {
      const o = arch({ u, half: 2.2, low: 11.7, spring: 11.7, round: true }, detail === 3 ? 6 : 3),
        w = arch({ u, half: 2.6, low: 11.7, spring: 11.7, round: true }, detail === 3 ? 6 : 3);
      band(out, 'trim', A, o, w, 0.12, PALE);
      fbox(out, 'trim', A, u - 0.42, u + 0.42, 13.7, 15.2, 0, 0.5, PALE, { bottom: true });
      for (const s of [-1, 1]) fbox(out, 'trim', A, u + s * 2.55 - 0.42, u + s * 2.55 + 0.42, 11.25, 11.7, -3.8, 0.14, PALE, { bottom: true });
    }
    if (detail === 3) {
      const [x, , z] = A.P(u, 0, -1.7);
      lathe(out, 'bronze', [x, z], [[10.9, 0.1, 0.1], [11.1, 0.42, 0.42], [12.1, 0.55, 0.55], [12.5, 0.12, 0.12], [13.8, 0.03, 0.03]], 8, BRONZE, { capBottom: true });
    }
  }
  if (detail > 0) for (const [a, b] of [[-5.6, -2], [2, 5.6], [9.5, 11.2], [-11.2, -9.5]]) fbox(out, 'marble', F, a, b, FOOT, 6.1, -2.5, -0.05, PALE);
  for (const u of COLUMNS) {
    const [x, , z] = F.P(u, 0, -0.95);
    if (detail < 2) lathe(out, 'trim', [x, z], [[5.6, 0.62, 0.62], [FRIEZE, 0.58, 0.58]], detail ? 7 : 5, PALE, { capTop: false });
    else column(out, [x, z], 0.6, 6.1, FRIEZE, detail, { order: 'corinthian', color: PALE });
  }
  abox(out, 'marble', [X1, FRIEZE, C - 13.9], [61.8, CORNICE, C + 13.9], MARBLE);
  entablature(out, F, -13.9, 13.9, 0.12, detail, 1);
  for (const s of [-1, 1]) entablature(out, facade([59, C + s * 13.9], [s, 0]), -2.7, 2.8, 0.12, detail, 0);
  // Attic: end piers, inscription field between statues, crowning cornice.
  abox(out, 'marble', [56.2, CORNICE - 0.1, C - 13.9], [60.9, ATTIC, C + 13.9], MARBLE, { bottom: false });
  const U = facade([60.9, C], [0, -1]);
  for (const s of [-1, 1]) fbox(out, 'marble', U, s > 0 ? 11.4 : -14.05, s > 0 ? 14.05 : -11.4, CORNICE, ATTIC, -4.6, 0.55, MARBLE);
  if (detail > 0) {
    cornice(out, U, -14.05, 14.05, ATTIC - 1, ATTIC + 0.05, 0.9, detail, { blocks: 0, ends: 0.6, color: STREAK });
    for (const s of [-1, 1]) cornice(out, facade([58.5, C + s * 14.05], [s, 0]), -2.3, 2.9, ATTIC - 1, ATTIC + 0.05, 0.9, detail, { color: STREAK });
    course(out, U, -11.4, 11.4, CORNICE, CORNICE + 0.7, 1, PALE);
    for (const u of COLUMNS) {
      const [x, , z] = U.P(u, 0, 0.42);
      figure(out, 'trim', [x, z], CORNICE + 0.7, 3.9, PALE, detail);
    }
  }
  if (detail > 1) for (const [a, b] of [[-9.3, -5.8], [-1.9, 1.9], [5.8, 9.3]]) {
    fbox(out, 'trim', U, a, b, 19.3, 22, 0, 0.12, STREAK, { bottom: true });
    for (let i = 0; i < 4; i++) flat(out, 'trim', U, a + 0.35 + (i % 2) * 0.3, b - 0.35 - (i % 2) * 0.3, 21.4 - i * 0.52, 21.62 - i * 0.52, 0.18, rgb('a39d91'));
  }
}

/** One of the two lions, lying towards Fifth Avenue on its pedestal. */
function lion(out, z, detail) {
  const x = 80.2,
    y = 3.3;
  const box = (x0, y0, w0, x1, y1, w1, color = PALE) => abox(out, 'trim', [x + x0, y0, z + w0], [x + x1, y1, z + w1], color, { bottom: false });
  box(-2.4, FOOT, -1.35, 2.4, y - 0.35, 1.35, MARBLE);
  box(-2.6, y - 0.4, -1.55, 2.6, y, 1.55, STREAK);
  if (detail < 2) {
    if (!detail) return;
    box(-1.7, y, -0.6, 1, y + 1.2, 0.6);
    return box(0.4, y, -0.5, 1.5, y + 2, 0.5);
  }
  const n = detail === 3 ? 12 : 6;
  const lump = (cx, cy, cz, rx, ry, rz) => ball(out, 'trim', [x + cx, cy, z + cz], [rx, ry, rz], n, detail === 3 ? 7 : 4, PALE);
  lump(-0.45, y + 0.62, 0, 1.35, 0.6, 0.55);
  lump(-1.3, y + 0.52, 0, 0.62, 0.62, 0.72);
  lump(0.72, y + 1, 0, 0.62, 0.95, 0.58);
  lump(1, y + 1.55, 0, 0.55, 0.68, 0.66);
  lump(1.45, y + 1.68, 0, 0.46, 0.4, 0.38);
  box(1.6, y + 1.36, -0.22, 2.12, y + 1.66, 0.22);
  for (const s of [-1, 1]) {
    box(0.6, y, s * 0.46 - 0.17, 2.15, y + 0.34, s * 0.46 + 0.17);
    if (detail === 3) box(1.22, y + 1.92, s * 0.34 - 0.08, 1.42, y + 2.1, s * 0.34 + 0.08);
    box(-1.5, y, s * 0.78 - 0.16, -0.4, y + 0.3, s * 0.78 + 0.16);
  }
}

/** The terrace: paving, broad steps, urns, wall fountains, flagpoles and the balustrade to the Avenue. */
function terrace(out, detail) {
  abox(out, 'marble', [X1 - 0.5, FOOT, Z0], [XT, T, Z1], PAVING, { bottom: false });
  // The low railed areas along 40th Street, with the path to the side door between them.
  for (const [a, b, y] of [[X0 + 0.3, 11, 0.8], [11, 19, 0.32], [19, 54.5, 0.8]]) {
    abox(out, 'marble', [a, FOOT, Z1 - 0.2], [b, y, 80], PAVING, { bottom: false });
    if (detail > 0 && y > 0.5) abox(out, 'marble', [a, y - 0.1, 79.6], [b, y + 0.75, 80], MARBLE, { bottom: false });
  }
  const F = facade([61.6, C], [0, -1]),
    G = facade([XT, C], [0, -1]);
  const n = [1, 3, 7, 18][detail];
  flight(out, 'marble', F, -13.6, 13.6, T - 0.1, WATER_TABLE, 0, 7.6, n, STEP, FOOT);
  flight(out, 'marble', G, -14.7, 14.7, 0, T, -0.05, 3, [1, 2, 4, 6][detail], STEP, FOOT);
  for (const s of [-1, 1]) {
    lion(out, C + s * 16.4, detail);
    const [a, b] = s > 0 ? [18, 58.9] : [-58.9, -18];
    if (detail > 0) balustrade(out, G, a, b, T, 2.25, 0, detail, { pier: 5.1, step: 0.7, color: MARBLE });
    if (detail > 1) balustrade(out, facade([67.2, s > 0 ? Z1 : Z0], [s, 0]), -11, 11.8, T, 2.25, 0, detail, { pier: 5.7, step: 0.7, color: MARBLE });
    // Pedestal and urn at the foot of the steps, and the basin against the niche.
    abox(out, 'marble', [62, FOOT, C + s * 14.7 - 1.1], [66.6, 3.4, C + s * 14.7 + 1.1], PALE, { bottom: false });
    if (detail > 1) vase(out, 'trim', [65.4, C + s * 14.7], 3.4, 2.7, 1.05, PALE, detail);
    if (detail > 0) {
      const at = [59.6, C + s * 18];
      lathe(out, 'marble', at, [[FOOT, 3.2, 2.1], [1.9, 3.2, 2.1], [2.05, 3.5, 2.4], [2.4, 3.5, 2.4], [2.4, 3.1, 2], [2.2, 3, 1.9]], [6, 6, 10, 24][detail], PALE, { capTop: false });
      lathe(out, 'glass', at, [[2.1, 3.05, 1.95], [2.24, 3.05, 1.95]], [6, 6, 10, 24][detail], WATER);
    }
    if (detail > 0) {
      const p = [73, C + s * 52];
      if (detail < 2) lathe(out, 'bronze', p, [[T, 1.4, 1.4], [T + 2, 0.9, 0.9], [T + 4.6, 0.25, 0.25], [29, 0.12, 0.12]], 4, BRONZE);
      else lathe(out, 'bronze', p, [[T, 1.5, 1.5], [T + 0.5, 1.5, 1.5], [T + 0.6, 1, 1], [T + 1.8, 0.8, 0.8], [T + 2.1, 1.1, 1.1], [T + 2.4, 0.5, 0.5], [T + 4.6, 0.32, 0.32], [T + 4.8, 0.16, 0.16], [29, 0.07, 0.07], [29.1, 0.22, 0.22], [29.4, 0.22, 0.22], [29.5, 0.02, 0.02]], detail === 3 ? 10 : 5, BRONZE);
    }
  }
}

/** From kilometers away: the white block with its dark windows, the high roofs and the columned entrance. */
function skyline(out) {
  mass(out, 0);
  const box = (x0, y0, z0, x1, y1, z1, slot = 'marble', color = MARBLE) => abox(out, slot, [x0, y0, z0], [x1, y1, z1], color, { bottom: false });
  box(X0 - 0.9, HIGH - 1.4, C - 48.4, 3.9, HIGH, C + 48.4, 'trim', STREAK);
  for (const [F, a, b] of [[E, -58.9, 58.9], [W, -58.9, 58.9], [SIDES[0], -40.5, 40.5], [SIDES[1], -40.5, 40.5]]) {
    fbox(out, 'trim', F, a, b, CORNICE - 1.1, CORNICE, 0, 1.3, STREAK, { bottom: true });
    fbox(out, 'marble', F, a, b, CORNICE, PARAPET, -0.9, -0.2, MARBLE);
  }
  for (const F of SIDES) for (let i = 0; i < 11; i++) flat(out, 'glass', F, (i - 5) * 6.2 - 1, (i - 5) * 6.2 + 1, 5.8, 14.8, 0.15, GLASS);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) flat(out, 'glass', E, s * (22.9 + i * 5.2) - 1, s * (22.9 + i * 5.2) + 1, 5.8, 14.8, 0.15, GLASS);
  for (let i = 0; i < 9; i++) {
    pane(out, 'glass', W, arch({ u: (i - 4) * 8.95, half: 2.35, low: 20.1, spring: 23.2, round: true }, 1), 0.15, GLASS);
    for (const k of [-1, 0, 1]) flat(out, 'glass', W, (i - 4 + k / 3) * 8.95 - 0.55, (i - 4 + k / 3) * 8.95 + 0.55, 1.9, 15.1, 0.15, GLASS);
  }
  const G = facade([40.7, C], [0, -1]);
  gable(out, G, 0, 16.4, HIGH - 0.6, RIDGE - HIGH + 0.9, 0.6, PALE, 'marble', -0.3);
  portico(out, 0);
  terrace(out, 0);
}

function build(out, detail) {
  mass(out, detail);
  high(out, detail);
  wings(out, detail);
  sides(out, detail);
  park(out, detail);
  portico(out, detail);
  terrace(out, detail);
}

const OVER = ['marble', 'roof', 'trim', 'bronze', 'glass'];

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

