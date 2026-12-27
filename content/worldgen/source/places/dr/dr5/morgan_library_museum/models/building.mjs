/**
 * Morgan Library & Museum, New York: a campus of four buildings round a glazed court. Charles McKim's marble
 * library of 1906 on 36th Street, a low Renaissance villa with a serliana porch, relief panels and two
 * lionesses; Benjamin Wistar Morris's plainer annex of 1928 on the corner of Madison Avenue; the brownstone
 * house of 1853 at 37th Street, where J. P. Morgan Jr. lived; and Renzo Piano's three pavilions of painted steel
 * panels and glass (2006) that join them. The lattice fence of iron runs along the front between stone piers.
 *
 * Frame (footprint.json): +X points down 36th Street to Park Avenue, -X to Madison Avenue, +Z to 36th Street; y = 0
 * lies 22.15 m above the sea and the ground rises gently to the north. Plan from the city's map and state orthophotos,
 * heights from photographs scaled by the published widths. Levels: 0 skyline … 3 closeup.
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
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_marble', roughness: 0.85 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.9 },
  brown: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.92 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.6, metallic: 0.05 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.55 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};

const MARBLE = rgb('e6dfd4'),
  PALE = rgb('ece7dd'),
  SHADE = rgb('b7afa3'),
  LAWN = rgb('7f9163'),
  PAVE = rgb('c9c4ba');
const BROWN = rgb('93847a'),
  RED = rgb('a19288');
const WHITE = rgb('dcd9d2'),
  STEEL = rgb('aeb0ae'),
  IRON = rgb('3f4a45'),
  LEAD = rgb('a9aba8'),
  SLATE = rgb('6f7775'),
  LOUVRE = rgb('cdd0cf');
const GLASS = rgb('3a464e'),
  CLEAR = rgb('7f98a3'),
  SASH = rgb('575a57'),
  DARK = rgb('2d2c2a'),
  BRONZE = rgb('3d4a40');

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

const FOOT = -1.6;
/** A block of masonry, x0..x1 by z0..z1. */
const block = (out, x0, z0, x1, z1, y, Y, color = MARBLE, slot = 'stone', topColor = color) => {
  abox(out, slot, [x0, y, z0], [x1, Y, z1], color, { bottom: y > FOOT });
  if (topColor !== color) quad4(out, 'roof', [x0, Y + 0.03, z1], [x1, Y + 0.03, z1], [x1, Y + 0.03, z0], [x0, Y + 0.03, z0], topColor);
};
/** The same wall moved d outward. */
const shift = (F, d) => facade(F.P(0, 0, d).filter((_, i) => i !== 1), F.along);
const S = (x, z) => facade([x, z], [1, 0]),
  N = (x, z) => facade([x, z], [-1, 0]),
  W = (x, z) => facade([x, z], [0, 1]),
  E = (x, z) => facade([x, z], [0, -1]);

/** A sunk or framed panel on a wall. */
function panel(out, F, u, w, y, Y, detail, field = SHADE) {
  if (detail < 2) return;
  const o = [[u - w, y], [u - w, Y], [u + w, Y], [u + w, y], [u - w, y]],
    q = 0.12,
    i = [[u - w + q, y + q], [u - w + q, Y - q], [u + w - q, Y - q], [u + w - q, y + q], [u - w + q, y + q]];
  band(out, 'trim', F, i, o, 0.09, PALE);
  if (field) flat(out, 'trim', F, u - w + q, u + w - q, y + q, Y - q, 0.04, field);
}

const L = [18, 53.4, 3.7],
  MID = 35.7;
/** McKim's library: the porch, the plain wings with niche and window, frieze of panels, cornice and parapet. */
function library(out, detail) {
  const [x0, x1, zf] = L,
    F = S(MID, zf),
    [string, crown, cap, par] = [6.9, 10.2, 11.4, 12.5];
  // Masses: two front wings, the middle behind the porch, the back wing.
  if (detail < 2) block(out, x0, -8.8, x1, zf, FOOT, cap);
  else {
    block(out, x0, -8.8, MID - 5.6, zf, FOOT, crown);
    block(out, MID + 5.6, -8.8, x1, zf, FOOT, crown);
    block(out, MID - 5.7, -8.8, MID + 5.7, zf - 4, FOOT, crown);
    block(out, x0, -8.8, x1, zf, crown - 0.05, cap);
  }
  block(out, 30.5, -12.5, x1, -8.7, FOOT, cap);
  block(out, 30.5, -19, 41, -12.4, FOOT, 10.6, MARBLE, 'stone', LEAD);
  quad4(out, 'roof', [x0, cap + 0.04, zf], [x1, cap + 0.04, zf], [x1, cap + 0.04, -8.8], [x0, cap + 0.04, -8.8], LEAD);
  porch(out, F, detail);
  const w = (x1 - x0) / 2;
  const sides = [[W(x0, -2.55), 6.25], [E(x1, -4.4), 8.1], [N(24.2, -8.8), 6.2]];
  if (detail === 0) {
    for (const [G, d] of [[F, w], ...sides]) fbox(out, 'trim', G, -d, d, crown, par, -0.3, 0.6, PALE);
    return;
  }
  for (const s of [-1, 1]) {
    // Window with its bronze grille, shell niche, pilasters and relief panels.
    const b = s * 8.15,
      n = s * 12.9;
    flat(out, 'glass', F, b - 0.52, b + 0.52, 2.8, 6.2, 0.05, BRONZE);
    pane(out, 'stone', F, arch({ u: n, half: 0.85, low: 2.9, spring: 5.35, round: true }, detail), 0.05, SHADE);
    if (detail < 2) continue;
    if (detail === 3) {
      const o = [[b - 0.52, 2.8], [b - 0.52, 6.2], [b + 0.52, 6.2], [b + 0.52, 2.8]],
        q = [[b - 0.66, 2.8], [b - 0.66, 6.34], [b + 0.66, 6.34], [b + 0.66, 2.8]];
      band(out, 'trim', F, o, q, 0.12, PALE);
      for (let i = 1; i < 4; i++) flat(out, 'paint', F, b - 0.52 + i * 0.26 - 0.03, b - 0.52 + i * 0.26 + 0.03, 2.8, 6.2, 0.09, IRON);
      for (let i = 1; i < 9; i++) flat(out, 'paint', F, b - 0.52, b + 0.52, 2.8 + i * 0.38 - 0.03, 2.8 + i * 0.38 + 0.03, 0.1, IRON);
      const r = arch({ u: n, half: 0.85, low: 2.9, spring: 5.35, round: true }, 5),
        R = arch({ u: n, half: 0.98, low: 2.9, spring: 5.35, round: true }, 5);
      band(out, 'trim', F, r, R, 0.12, PALE);
      for (let i = 1; i < 6; i++) strip(out, 'trim', F, [n, 5.4], [n + 0.8 * Math.cos((i * Math.PI) / 6), 5.4 + 0.8 * Math.sin((i * Math.PI) / 6)], 0.09, 0.07, PALE);
      const m = 7;
      for (let i = 0; i < m; i++) {
        const p = F.P(n - 1.5 + (3 * i) / (m - 1), 0, 0.02);
        figure(out, 'trim', [p[0], p[2]], 8.3, 1.45 - (i % 3) * 0.12, PALE, 2);
      }
    }
    panel(out, F, n, 1.9, 8.15, 9.95, detail);
    for (const [u, h] of [[s * 9.65, 1], [s * 16.1, 1]]) panel(out, F, u, h, 8.15, 9.95, detail, null);
    for (const u of [7.05, 9.6, 16.2, 17.35]) fbox(out, 'stone', F, s * u - 0.34, s * u + 0.34, 0.6, string, 0, 0.08, PALE);
    fbox(out, 'stone', F, s * 12.2 - 5.55, s * 12.2 + 5.55, FOOT, 1.9, 0, 0.16, MARBLE);
    // Parapet: solid ends, a run of balusters over each relief.
    fbox(out, 'trim', F, s * 8.9 - 2, s * 8.9 + 2, cap, par, -0.4, 0.05, PALE);
    fbox(out, 'trim', F, s * 16.25 - 1.45, s * 16.25 + 1.45, cap, par, -0.4, 0.05, PALE);
    balustrade(out, F, Math.min(s * 10.8, s * 14.9), Math.max(s * 10.8, s * 14.9), cap, par, 0, detail, { pier: 9, step: 0.42, thick: 0.35 });
  }
  if (detail === 1) fbox(out, 'trim', F, -w, w, cap, par, -0.4, 0.05, PALE);
  for (const [G, d, front] of [[F, w, 1], ...sides]) {
    if (front) for (const s of [-1, 1]) {
      const [a, b] = [Math.min(s * 6.65, s * w), Math.max(s * 6.65, s * w)];
      cornice(out, G, a, b, crown, cap, 0.95, detail, { blocks: 0.55, ends: 0 });
      cornice(out, G, a, b, string, 7.7, 0.3, Math.min(detail, 2), { blocks: 0 });
    } else {
      cornice(out, G, -d, d, crown, cap, 0.95, detail, { blocks: 0.55, ends: 1 });
      cornice(out, G, -d, d, string, 7.7, 0.3, Math.min(detail, 2), { blocks: 0, ends: 1 });
      if (detail < 3) fbox(out, 'trim', G, -d, d, cap, par, -0.4, 0.05, PALE);
      else {
        for (const s of [-1, 1]) fbox(out, 'trim', G, s * (d - 1.2) - 1.2, s * (d - 1.2) + 1.2, cap, par, -0.4, 0.05, PALE);
        balustrade(out, G, -d + 2.4, d - 2.4, cap, par, 0, 3, { pier: 4, step: 0.42, thick: 0.35 });
      }
      if (d === 6.2) continue;
      for (const s of [-1, 1]) {
        light(out, G, { u: s * 1.9, low: 1.9, half: 0.72, top: 6.3, bars: [1, 5], frame: 0.16, glass: BRONZE, bar: IRON }, detail);
        panel(out, G, s * 1.9, 1, 8.25, 9.85, detail);
        if (detail > 1) for (const u of [s * (d - 0.4), s * 0.36]) fbox(out, 'stone', G, u - 0.3, u + 0.3, 0.6, string, 0, 0.08, PALE);
        panel(out, G, s * (d - 1.7), 0.95, 8.15, 9.95, detail, null);
      }
    }
  }
}

/** The porch: an arch on paired Ionic columns between two square-headed openings, with steps and the lionesses. */
function porch(out, F, detail) {
  const [floor, string, cap] = [1.5, 6.9, 11.4];
  if (detail < 2) {
    const B = shift(F, 0.35);
    fbox(out, 'stone', F, -6.65, 6.65, FOOT, cap, -0.2, 0.35, MARBLE);
    for (const s of [-1, 1]) flat(out, 'glass', B, s * 4.2 - 1.35, s * 4.2 + 1.35, floor, string, 0.08, DARK);
    pane(out, 'glass', B, arch({ u: 0, half: 2.13, low: floor, spring: 7.7, round: true }, detail + 1), 0.08, DARK);
    fbox(out, 'trim', F, -6.7, 6.7, 10.3, cap, 0, 1.3, PALE, { bottom: true });
    if (detail) for (const s of [-1, 1]) lathe(out, 'trim', [MID + s * 2.65, L[2] + 0.45], [[floor, 0.34, 0.34], [string, 0.3, 0.3]], 6, PALE);
    fbox(out, 'trim', F, -4.6, 4.6, cap, 13.6, -0.6, 0.35, PALE);
    if (detail) fbox(out, 'trim', F, -3.2, 3.2, FOOT, 1, 0.3, 2.4, PALE);
    return;
  }
  const back = -4;
  fbox(out, 'stone', F, -5.7, 5.7, FOOT, floor, back, 0.45, PALE);
  for (const s of [-1, 1]) {
    fbox(out, 'stone', F, s * 6.12 - 0.53, s * 6.12 + 0.53, FOOT, 7.7, -4.2, 0.45, MARBLE);
    fbox(out, 'trim', F, s * 6.12 - 0.42, s * 6.12 + 0.42, floor, string - 0.1, 0.4, 0.55, PALE);
    fbox(out, 'trim', F, Math.min(s * 2.13, s * 5.7), Math.max(s * 2.13, s * 5.7), string, 7.7, back - 0.1, 0.45, PALE, { bottom: true });
    course(out, shift(F, 0.45), Math.min(s * 2, s * 6.75), Math.max(s * 2, s * 6.75), 7.35, 7.72, 0.3);
    for (const d of [0.05, -1.5]) {
      const p = F.P(s * 2.66, 0, d);
      column(out, [p[0], p[2]], 0.33, floor, string, detail, { color: PALE, along: [1, 0] });
    }
    balustrade(out, F, Math.min(s * 3.1, s * 5.6), Math.max(s * 3.1, s * 5.6), floor, 2.4, 0.2, detail, { pier: 9, step: 0.32, thick: 0.25 });
    // Roundel beside the arch, tablet and lioness on her plinth.
    const G = shift(F, 0.45);
    ring(out, G, s * 3.9, 8.95, 0.72, 0.12, detail === 3 ? 18 : 10, 0.16);
    ring(out, G, s * 3.9, 8.95, 0.3, 0.1, 8, 0.56, SHADE);
    panel(out, G, s * 3.9, 1.1, 7.95, 9.95, detail, null);
    panel(out, G, s * 5.95, 0.42, 8.0, 9.9, detail);
    lioness(out, F, s, detail);
  }
  arcade(out, 'stone', F, -6.65, 6.65, 7.7, 10.25, [{ u: 0, half: 2.13, spring: 7.7 }], 0.45, 4.45, detail === 3 ? 8 : 4, MARBLE, SHADE);
  const G = shift(F, 0.45),
    o = arch({ u: 0, half: 2.13, low: 7.7, spring: 7.7, round: true }, detail === 3 ? 8 : 4),
    O = arch({ u: 0, half: 2.55, low: 7.7, spring: 7.7, round: true }, detail === 3 ? 8 : 4);
  band(out, 'trim', G, o, O, 0.16, PALE);
  reveal(out, 'trim', G, O, O, 0, 0.16, PALE);
  fbox(out, 'trim', G, -0.26, 0.26, 9.75, 10.5, 0, 0.42, PALE, { bottom: true });
  cornice(out, G, -6.65, 6.65, 10.2, cap, 0.95, detail, { blocks: 0.55, ends: 1 });
  // Back of the porch: bronze door in its marble frame.
  const D = shift(F, back);
  flat(out, 'paint', D, -0.95, 0.95, floor, 5.2, 0.12, BRONZE);
  for (const s of [-1, 1]) {
    fbox(out, 'trim', D, s * 1.15 - 0.2, s * 1.15 + 0.2, floor, 5.4, 0, 0.2, PALE);
    if (detail === 3) for (let i = 0; i < 5; i++) flat(out, 'paint', D, s * 0.48 - 0.32, s * 0.48 + 0.32, floor + 0.15 + i * 0.72, floor + 0.72 + i * 0.72, 0.16, rgb('55654f'));
  }
  course(out, D, -1.6, 1.6, 5.4, 5.9, 0.35);
  // Attic over the porch.
  fbox(out, 'trim', G, -4.5, 4.5, cap, 13.6, -1, 0.1, PALE);
  fbox(out, 'trim', G, -4.7, 4.7, 13.35, 13.6, -1.1, 0.25, PALE, { bottom: true });
  panel(out, shift(G, 0.1), 0, 1.4, 11.9, 13.1, detail, null);
  for (const s of [-1, 1]) {
    fbox(out, 'trim', G, s * 5.7 - 1.2, s * 5.7 + 1.2, cap, 12.6, -0.8, 0.05, PALE);
    tri(out, 'trim', ...(s > 0 ? [G.P(4.5, 12.6, 0.05), G.P(5.3, 12.6, 0.05), G.P(4.5, 13.3, 0.05)] : [G.P(-5.3, 12.6, 0.05), G.P(-4.5, 12.6, 0.05), G.P(-4.5, 13.3, 0.05)]), PALE);
  }
  flight(out, 'trim', F, -3, 3, 0.45, floor, 0.45, 3.1, 6, PALE, FOOT);
}

/** A lioness lying on a plinth beside the steps, facing the street. */
function lioness(out, F, s, detail) {
  const u = s * 3.7;
  fbox(out, 'trim', F, u - 0.62, u + 0.62, FOOT, 1.75, 0.45, 3.2, PALE);
  fbox(out, 'trim', F, u - 0.7, u + 0.7, 1.6, 1.85, 0.4, 3.3, PALE, { bottom: true });
  const at = (d, y) => F.P(u, y, d),
    [n, m] = detail === 3 ? [10, 7] : [6, 5];
  ball(out, 'trim', at(1.5, 2.32), [0.36, 0.42, 0.95], n, m, PALE);
  ball(out, 'trim', at(0.95, 2.35), [0.44, 0.45, 0.5], n, m, PALE);
  ball(out, 'trim', at(2.3, 2.62), [0.33, 0.44, 0.4], n, m, PALE);
  ball(out, 'trim', at(2.62, 3.02), [0.24, 0.27, 0.3], n, m, PALE);
  ball(out, 'trim', at(2.88, 2.94), [0.13, 0.13, 0.16], 6, 4, PALE);
  for (const q of [-1, 1]) {
    fbox(out, 'trim', F, u + q * 0.25 - 0.1, u + q * 0.25 + 0.1, 1.85, 2.1, 2.2, 3.15, PALE);
    if (detail === 3) knob(out, F.P(u + q * 0.18, 3.24, 2.5), 0.1);
  }
}

/** The annex on the corner: a plain marble box under a low hipped roof. */
function annex(out, detail) {
  const [x0, x1, z0, z1] = [-21.9, 6.7, -10.6, 8.6],
    [string, top] = [6.4, 10.9];
  block(out, x0, z0, x1, z1, FOOT, 10.4);
  block(out, -12.9, -14.4, -3, z0 + 0.1, FOOT, 10.4);
  hip(out, 'roof', [x0 - 0.75, z0 - 0.75, x1 + 0.75, z1 + 0.75], top, [-17.2, -6.2, 2, 4], 13, LEAD, { topColor: SLATE });
  hip(out, 'roof', [-13.4, -15, -2.5, -8], top, [-10, -11, -6, -8], 12.6, LEAD);
  block(out, -12, -5.4, -3.6, 3, 12.9, 13.5, SLATE, 'roof');
  hip(out, 'roof', [-12, -5.4, -3.6, 3], 13.5, [-8.5, -1.2, -7, -1.2], 14.6, LEAD, { top: false });
  const fronts = [[S(-7.6, z1), 14.3], [W(x0, -1), 9.6], [N(-7.6, z0), 14.3], [E(x1, -1), 9.6]];
  if (detail === 0) {
    for (const [F, w] of fronts.slice(0, 2)) flat(out, 'trim', F, -w, w, 9.9, 10.9, 0.5, PALE);
    return;
  }
  for (const [F, w] of fronts) {
    cornice(out, F, -w, w, 9.7, top, 0.75, detail, { blocks: 0.5, ends: 1 });
    course(out, F, -w - 0.1, w + 0.1, string, string + 0.25, 0.14);
    if (detail > 1) course(out, F, -w - 0.16, w + 0.16, string + 0.25, string + 0.5, 0.2);
    if (detail > 1) fbox(out, 'stone', F, -w - 0.12, w + 0.12, FOOT, 1.4, 0, 0.12, MARBLE);
  }
  const [F, w] = fronts[0];
  const small = (G, u) => light(out, G, { u, low: 7.25, half: 0.75, top: 9.1, frame: detail === 3 ? 0.1 : 0, bars: [1, 2] }, detail);
  for (const u of [-9.4, -3.6, 0, 3.6, 9.4]) small(F, u);
  for (const u of [-9.4, 9.4]) light(out, F, { u, low: 2.2, half: 0.9, top: 5.9, frame: 0.1, bars: [1, 4] }, detail);
  // The carved doorway with its tall overpanel and the bronze lanterns.
  fbox(out, 'trim', F, -1.55, 1.55, 0.6, 5.9, 0, 0.3, PALE);
  const D = shift(F, 0.3);
  flat(out, 'paint', D, -0.95, 0.95, 0.9, 3.7, 0.05, BRONZE);
  if (detail > 1) {
    course(out, D, -1.75, 1.75, 5.9, 6.25, 0.35);
    panel(out, D, 0, 1.1, 4.1, 5.6, detail);
    for (const s of [-1, 1]) fbox(out, 'paint', F, s * 3.3 - 0.28, s * 3.3 + 0.28, 2.1, 4.3, 0.05, 0.4, BRONZE, { bottom: true });
    flight(out, 'trim', F, -2.2, 2.2, -0.5, 0.9, 0.3, 2.6, 5, PALE, FOOT);
  }
  const [G] = fronts[1];
  for (const u of [-4.2, 0.5, 5.1]) {
    small(G, u);
    panel(out, G, u, 1.2, 1.9, 5.8, detail, rgb('cfc7bb'));
  }
  for (const u of [-5, 1]) small(fronts[2][0], u - 4.4);
  small(fronts[3][0], -4);
}

/** Piano's pavilions: painted steel panels over a glass ground floor, the glazed court behind, the gallery cube and offices. */
function piano(out, detail) {
  const [x0, x1, z0, z1, top] = [-15.5, 25.4, -28, -16.3, 15.6];
  // The entrance block and court share one flat louvred roof.
  block(out, x0 + 0.3, z0 + 0.3, x1 - 0.2, z1 - 0.3, FOOT, 5, CLEAR, 'glass');
  block(out, x0, z0, -3.5, z1, 4.9, top, WHITE, 'paint');
  block(out, -3.6, z0 + 0.15, x1 - 0.1, z1 - 0.15, 4.9, top, CLEAR, 'glass');
  abox(out, 'roof', [x0 - 0.25, top, z0 - 0.25], [x1 + 0.25, top + 0.35, z1 + 0.25], LOUVRE);
  // Glass links to the house and to the older marble buildings.
  block(out, -11.6, -33.1, x1 - 0.4, z0 + 0.2, FOOT, 13, CLEAR, 'glass', LOUVRE);
  block(out, -11.7, z1 - 0.2, 28.4, -12.2, FOOT, 11.4, CLEAR, 'glass', LOUVRE);
  // The gallery cube on 36th Street with its little glass stair.
  block(out, 8.5, -12.5, 16, -4.7, FOOT, 8.7, WHITE, 'paint', LOUVRE);
  block(out, 6.6, -4.8, 11, 1.2, FOOT, 5, CLEAR, 'glass');
  // Offices on 37th Street.
  block(out, 17.8, -45.7, 25.3, -31, FOOT, 19.6, WHITE, 'paint', LOUVRE);
  block(out, 14, -44.7, 17.9, -31, FOOT, 16.4, WHITE, 'paint', LOUVRE);
  block(out, 7, -39.4, 14.2, -31, 8, 18.6, WHITE, 'paint', LOUVRE);
  if (detail === 0) return;
  const F = W(x0, (z0 + z1) / 2),
    w = (z1 - z0) / 2,
    O = N(21.55, -45.7);
  flat(out, 'glass', O, -3.2, 3.2, 1, 17.8, 0.06, CLEAR);
  if (detail === 1) return;
  // Ribs and joints of the steel panels.
  const ribs = (G, a, b, n, y, Y, joints) => {
    for (let i = 0; i <= n; i++) {
      const u = a + ((b - a) * i) / n;
      if (detail === 3) rib(out, 'paint', G, u - 0.05, u + 0.05, y, Y, 0, 0.16, WHITE);
      else flat(out, 'paint', G, u - 0.06, u + 0.06, y, Y, 0.1, STEEL);
    }
    for (const h of joints) flat(out, 'paint', G, a, b, h - 0.05, h + 0.05, 0.07, STEEL);
  };
  ribs(F, -w, w, 6, 4.9, top, [10.3, 4.98]);
  ribs(S(-9.5, z1), -6, 6, 6, 11.4, top, []);
  ribs(N(-9.5, z0), -6, 6, 6, 13, top, []);
  ribs(S(12.25, -4.7), -3.75, 3.75, 4, 0, 8.7, [2.6]);
  ribs(E(16, -8.6), -3.9, 3.9, 4, 0, 8.7, [2.6]);
  ribs(W(8.5, -8.6), -3.9, 3.9, 4, 5, 8.7, []);
  ribs(E(25.3, -38.35), -7.3, 7.3, 8, 0, 19.6, [4, 8, 12, 16]);
  // Steel frame of the glass: ground floor, court, links.
  const mullions = (G, a, b, n, y, Y, bars) => {
    for (let i = 0; i <= n; i++) {
      const u = a + ((b - a) * i) / n;
      if (detail === 3) rib(out, 'paint', G, u - 0.06, u + 0.06, y, Y, 0, 0.14, STEEL);
      else flat(out, 'paint', G, u - 0.07, u + 0.07, y, Y, 0.06, STEEL);
    }
    for (const h of bars) flat(out, 'paint', G, a, b, h - 0.06, h + 0.06, 0.08, STEEL);
  };
  mullions(W(x0 + 0.3, (z0 + z1) / 2), -w + 0.3, w - 0.3, 6, 0, 4.9, [3]);
  flat(out, 'paint', W(x0 + 0.3, (z0 + z1) / 2), -1.7, 1.7, 0.35, 2.9, 0.1, rgb('56666c'));
  mullions(E(x1 - 0.1, (z0 + z1) / 2), -w + 0.2, w - 0.2, 6, 0, top, [4, 8, 12]);
  mullions(S(12.4, -12.2), -15, 15.9, 12, 0, 11.4, [4, 8]);
  mullions(W(-11.7, -14.2), -2, 2, 2, 0, 11.4, [4, 8]);
  mullions(W(-11.6, -30.4), -2.6, 2.6, 2, 0, 13, [4, 8.5]);
  mullions(O, -3.2, 3.2, 4, 1, 17.8, [1, 4.4, 7.8, 11.2, 14.6, 17.8]);
  mullions(S(8.8, 1.2), -2.2, 2.2, 3, 0, 5, [2.6, 5]);
  mullions(E(11, -1.8), -3, 3, 4, 0, 5, [2.6, 5]);
  if (detail === 3) for (let i = 0; i < 24; i++) abox(out, 'roof', [x0 + 0.6 + i * 1.68, top + 0.34, z0 + 0.6], [x0 + 1.1 + i * 1.68, top + 0.5, z1 - 0.6], WHITE, { bottom: false });
  fbox(out, 'paint', N(10.6, -39.4), -2.6, 2.6, 10.4, 16.6, 0, 0.1, STEEL);
}

/** One storey of the house: windows along a front. */
const row = (out, F, us, o, detail) => {
  for (const u of us) light(out, F, { u, half: 0.72, frame: 0.3, bars: [2, 3], trim: RED, ...o }, detail);
};

/** The brownstone house at 37th Street. */
function house(out, detail) {
  const [x0, x1, z0, z1] = [-20.3, 14.1, -47.8, -33.2],
    [eave, par] = [16.4, 18.6];
  block(out, x0, z0, x1, z1, FOOT, eave, BROWN, 'brown');
  block(out, x0 + 0.25, z0 + 0.25, x1 - 0.1, z1 - 0.25, eave - 0.1, par, BROWN, 'brown', SLATE);
  extrude(out, 'brown', [[-14.9, z1 - 0.1], [-13.3, -31.7], [-9.6, -31.7], [-8, z1 - 0.1]], FOOT, 11.8, BROWN, { topColor: SLATE });
  hip(out, 'roof', [-13.6, -46.6, -2.2, -42.2], par, [-13, -44.4, -2.8, -44.4], par + 1.1, CLEAR, { top: false });
  const Wf = W(x0, (z0 + z1) / 2),
    Nf = N((x0 + x1) / 2, z0),
    Sf = S(-14.15, z1),
    w = (z1 - z0) / 2,
    l = (x1 - x0) / 2;
  if (detail === 0) {
    for (const [F, h] of [[Wf, w], [Nf, l]]) flat(out, 'trim', F, -h, h, eave - 0.6, eave, 0.5, RED);
    return;
  }
  const us = [-4.6, 0, 4.6];
  row(out, Wf, [us[0], us[2]], { low: 3.2, half: 0.8, top: 6.3, head: true }, detail);
  row(out, Wf, us, { low: 8.3, top: 10.9, head: true }, detail);
  row(out, Wf, us, { low: 12.7, top: 15 }, detail);
  row(out, Sf, [-4.4], { low: 3.4, top: 6.2 }, detail);
  row(out, Sf, [-4.4], { low: 8.3, top: 10.9 }, detail);
  row(out, Sf, [-4.4, 2.7], { low: 12.7, top: 15 }, detail);
  for (const [a, b] of [[[-13.3, -31.7], [-9.6, -31.7]], [[-14.9, z1], [-13.3, -31.7]]]) {
    const G = wallFace(a, b);
    for (const y of [3.2, 8.2]) row(out, G, [G.length / 2], { low: y, top: y + 2.8, half: G.length * 0.3, sill: false, frame: 0.18 }, detail);
  }
  // 37th Street: single lights at the corner, coupled ones under the curved gables, oval windows between.
  const n = (x) => (x0 + x1) / 2 - x;
  const pair = (x, o) => row(out, Nf, [n(x) - 0.85, n(x) + 0.85], { half: 0.62, ...o }, detail);
  for (const x of [-8.8, 2.2]) {
    pair(x, { low: 8.3, top: 10.9, head: true });
    pair(x, { low: 12.7, top: 15 });
    pair(x, { low: 3.2, top: 6.2 });
  }
  for (const [y, Y] of [[3.2, 6.2], [8.3, 10.9], [12.7, 15]]) row(out, Nf, [n(-18), n(8.6), n(12)], { low: y, top: Y }, detail);
  if (detail > 1)
    for (const [x, y] of [[-14.2, 9.5], [-3.3, 13.9]]) {
      fan(out, 'glass', Array.from({ length: 10 }, (_, i) => Nf.P(n(x) + 0.42 * Math.cos(i * 0.62832), y + 0.68 * Math.sin(i * 0.62832), 0.06)), GLASS);
      ring(out, Nf, n(x), y, 0.68, 0.18, 10, 0.24, RED, 'brown');
    }
  for (const [F, h] of [[Wf, w], [Nf, l], [Sf, 6.1]]) {
    cornice(out, F, -h, h, eave - 0.9, eave, 0.8, Math.min(detail, 2), { color: RED, slot: 'brown', ends: F === Sf ? 0 : 1, blocks: 0 });
    if (detail > 1) {
      course(out, F, -h - 0.1, h + 0.1, 7.1, 7.4, 0.14, RED, 'brown');
      course(out, F, -h - 0.1, h + 0.1, 2.1, 2.4, 0.16, RED, 'brown');
      course(out, F, -h, h, par - 0.25, par + 0.05, 0.1, RED, 'brown');
    }
  }
  // Attic: little windows in threes between colonnettes, curved gables over them.
  const attic = (F, u, curved) => {
    const A = shift(F, -0.25);
    for (let i = -1; i <= 1; i++) flat(out, 'glass', A, u + i * 0.95 - 0.3, u + i * 0.95 + 0.3, 16.75, 17.85, 0.05, GLASS);
    if (detail > 1) for (const q of [-1.42, -0.47, 0.47, 1.42]) fbox(out, 'brown', A, u + q - 0.13, u + q + 0.13, 16.5, 17.95, 0, 0.2, RED);
    if (!curved) return;
    const m = detail === 3 ? 10 : 5,
      p = (i) => [u - 2.3 + (4.6 * i) / m, 18.05 + 1.05 * Math.sin((i / m) * Math.PI)];
    for (let i = 0; i < m; i++) {
      const [a, b] = [p(i), p(i + 1)];
      quad4(out, 'brown', A.P(a[0], 18, 0.35), A.P(b[0], 18, 0.35), A.P(...b, 0.35), A.P(...a, 0.35), BROWN);
      quad4(out, 'brown', A.P(...a, 0.35), A.P(...b, 0.35), A.P(...b, -0.5), A.P(...a, -0.5), RED);
      quad4(out, 'brown', A.P(b[0], 18, -0.5), A.P(a[0], 18, -0.5), A.P(...a, -0.5), A.P(...b, -0.5), BROWN);
      if (detail === 3) quad4(out, 'brown', A.P(a[0], a[1] - 0.22, 0.45), A.P(b[0], b[1] - 0.22, 0.45), A.P(b[0], b[1] + 0.03, 0.45), A.P(a[0], a[1] + 0.03, 0.45), RED);
    }
  };
  for (const [u, c] of [[-4.6, 1], [0, 0], [4.6, 1]]) attic(Wf, u, c);
  for (const [x, c] of [[-8.8, 1], [-3.3, 0], [2.2, 1], [8.6, 0]]) attic(Nf, n(x), c);
  stoop(out, Wf, detail);
}

/** The portico on Madison Avenue, with a flight of steps down along the front. */
function stoop(out, F, detail) {
  fbox(out, 'brown', F, -1.9, 2.9, FOOT, 2.6, 0, 3, BROWN);
  fbox(out, 'brown', F, -1.9, 1.9, 6.1, 6.95, -0.05, 2.1, RED, { bottom: true });
  pane(out, 'glass', F, arch({ u: 0, half: 0.85, low: 2.6, spring: 4.9, round: true }, detail + 1), 0.08, DARK);
  for (const s of [-1, 1]) {
    const p = F.P(s * 1.45, 0, 1.7);
    column(out, [p[0], p[2]], 0.24, 2.6, 6.1, detail, { order: detail === 3 ? 'corinthian' : 'doric', color: RED, slot: 'brown', along: [0, 1] });
    if (detail > 1) fbox(out, 'brown', F, s * 1.45 - 0.25, s * 1.45 + 0.25, 2.6, 6.1, 0, 0.3, RED);
  }
  const n = detail > 1 ? 7 : 1;
  for (let i = 0; i < n; i++) fbox(out, 'brown', F, -1.9 - (3.4 * (i + 1)) / n, -1.85 - (3.4 * i) / n, FOOT, 2.6 - (1.9 * (i + 1)) / (n + 1), 1.4, 3, RED);
  if (detail < 2) return;
  course(out, F, -2.1, 2.1, 6.75, 7.05, 2.35, RED, 'brown');
  balustrade(out, F, -1.9, 2.9, 2.6, 3.55, 3, detail, { pier: 9, color: RED, slot: 'brown', step: 0.4, thick: 0.3 });
  balustrade(out, E(F.P(2.9, 0, 0)[0] - 1.5, F.P(2.9, 0, 0)[2]), 0, 0.01, 2.6, 2.7, 0, 1, { color: RED, slot: 'brown' });
}

/** Garden, stone kerb and the lattice fence of iron between piers. */
function fence(out, detail) {
  const z = 10.3,
    x = -24.5;
  const deck = (x0, z0, x1, z1, y, color) => block(out, x0, z0, x1, z1, FOOT, y, color, 'trim');
  deck(18, 3.6, 54.4, z, 0.4, LAWN);
  deck(x, 8.5, 18.1, z, 0.4, LAWN);
  deck(x, -12.6, -21.8, 8.6, 0.45, LAWN);
  deck(6.6, 1, 18.1, 8.6, 0.42, PAVE);
  if (detail === 0) return;
  deck(29.2, 6.6, 42.2, z + 0.16, 0.5, PAVE);
  // Runs as [wall, from, to, stone]: brownstone round the annex, marble before the library.
  const runs = [[S(0, z), -24.6, -9.9, 'brown'], [S(0, z), -5.3, 17.9, 'brown'], [S(0, z), 17.9, 29.1, 'trim'], [S(0, z), 42.3, 54.6, 'trim'], [S(0, z), 29.1, 33.9, 'trim', 1], [S(0, z), 37.5, 42.3, 'trim', 1], [W(x, 0), -12.7, z, 'brown']];
  for (const [F, a, b, slot, step] of runs) {
    const color = slot === 'brown' ? BROWN : PALE,
      n = step ? 1 : Math.max(1, Math.round((b - a) / 5.2));
    fbox(out, slot, F, a, b, FOOT, 0.55, -0.35, 0.12, color);
    for (let i = 0; i <= n; i++) {
      const u = a + 0.3 + ((b - a - 0.6) * i) / n;
      fbox(out, slot, F, u - 0.3, u + 0.3, FOOT, 1.95, -0.42, 0.18, color);
      if (detail > 1) fbox(out, slot, F, u - 0.38, u + 0.38, 1.85, 2.1, -0.5, 0.26, color, { bottom: true });
      if (i === n) break;
      const p = u + 0.3,
        q = u + (b - a - 0.6) / n - 0.3,
        d = -0.12;
      if (detail === 1) {
        for (const y of [0.62, 1.62]) fbox(out, 'paint', F, p, q, y, y + 0.14, d - 0.05, d + 0.05, IRON);
        continue;
      }
      for (const y of [0.6, 1.62]) fbox(out, 'paint', F, p, q, y, y + 0.13, d - 0.06, d + 0.06, IRON, { bottom: true });
      const m = Math.max(2, Math.round((q - p) / (detail === 3 ? 0.55 : 1.1))),
        h = [0.7, 1.64];
      for (let k = 0; k < m; k++) {
        const [e, g] = [p + ((q - p) * k) / m, p + ((q - p) * (k + 1)) / m];
        for (const c of [1, -1]) {
          strip(out, 'paint', F, [e, c > 0 ? h[0] : h[1]], [g, c > 0 ? h[1] : h[0]], d + 0.015, 0.065, IRON);
          const back = shift(F, d - 0.015),
            B = { P: (u2, y2, d2) => back.P(-u2, y2, -d2) };
          const R = facade(F.P(0, 0, d - 0.015).filter((_, j) => j !== 1), F.along.map((v) => -v));
          strip(out, 'paint', R, [-g, c > 0 ? h[1] : h[0]], [-e, c > 0 ? h[0] : h[1]], 0, 0.065, IRON);
        }
      }
    }
  }
  // Steps up from the sidewalk: before the library's gate and the annex's door.
  if (detail > 1) flight(out, 'trim', S(MID, z), -6.2, 6.2, -0.75, 0.5, 0.16, 1.9, 5, PALE, FOOT);
  if (detail < 3) return;
  for (const s of [-1, 1]) {
    // The gate stands open: two leaves folded back.
    const G = S(MID, z);
    fbox(out, 'paint', G, s * 1.75 - 0.05, s * 1.75 + 0.05, 0.6, 2.3, -1.6, -0.3, IRON);
  }
}

function build(out, detail) {
  library(out, detail);
  annex(out, detail);
  piano(out, detail);
  house(out, detail);
  fence(out, detail);
}

/** From kilometers away: four low blocks, white, brown and steel. */
function skyline(out) {
  build(out, 0);
}

const OVER = ['stone', 'brown', 'trim', 'roof', 'paint', 'glass'];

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

