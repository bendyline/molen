/**
 * Museum of Science and Industry, Chicago: the Palace of Fine Arts of the 1893 World's Columbian Exposition
 * (Charles B. Atwood), rebuilt in Indiana limestone between 1929 and 1940. Four high halls meet under a stepped
 * dome; between them lie low wings behind Ionic colonnades, each hall ending in a pedimented front with four
 * columns in antis (north and south) or a great arched window (east and west). Low links with rounded bays lead to
 * two smaller domed pavilions with caryatid porches; the space center of 1986 with its ribbed dome lies to the
 * south-east, and two low entrance blocks stand on the drive.
 *
 * Frame (footprint.json): the dome stands at the origin, +X runs east and +Z to the Columbia Basin. Plan and
 * heights are read from the USGS lidar survey of 2017. Levels: 0 skyline … 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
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
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.92 },
  copper: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.7 },
  deck: { slot: 'roof', graph: 'membrane', roughness: 0.95 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
};

const STONE = rgb('c3b9a5'),
  PALE = rgb('cbc2af'),
  SHADE = rgb('a89e8b'),
  RELIEF = rgb('b7ad99'),
  STEP = rgb('bdb6a8');
const COPPER = rgb('85aaa0'),
  DOME = rgb('90a47e'),
  LEADED = rgb('a3aaa2'),
  DARKDOME = rgb('5d625f'),
  DECK = rgb('b3aca0');
const GLASS = rgb('39424a'),
  SASH = rgb('8b9488'),
  DOOR = rgb('4a5a52');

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

// Heights over the lawn: podium, column tops, parapet of the low wings; the high halls' attic, eaves and ridge.
const FOOT = -1.2,
  FLOOR = 2.25,
  CAP = 10.1,
  FRIEZE = 12.2,
  PARAPET = 14.65,
  EAVE = 21.65,
  RIDGE = 27;
const HALF = 16.3; // half the width of a high hall

/** The fronts of the four halls: u runs along the front, d out from the dome. */
const NORTH = facade([0, 0], [-1, 0]),
  SOUTH = facade([0, 0], [1, 0]),
  EAST = facade([0, 0], [0, -1]),
  WEST = facade([0, 0], [0, 1]);
/** The same frame with its plane moved `d` out and `u` along. */
const shift = (F, d, u = 0) => ({ ...F, P: (a, y, k = 0) => F.P(a + u, y, k + d) });
const box = (out, slot, F, u0, u1, y0, y1, d0, d1, color, bottom = false) => fbox(out, slot, F, Math.min(u0, u1), Math.max(u0, u1), y0, y1, d0, d1, color, { bottom });

/** An Ionic column, cheap enough to stand in rows: shaft, base, and a capital with its two scrolls. Half columns grow out of the wall at depth d. */
function ionic(out, F, u, d, r, y0, y1, detail, { half = false } = {}) {
  if (half && detail < 2) return flat(out, 'trim', F, u - r, u + r, y0, y1, d + 0.3, PALE);
  const n = half ? [2, 2, 3, 6][detail] : [4, 4, 6, 12][detail];
  const rows = [[[y0, 1], [y1, 0.85]], [[y0, 1], [y1, 0.85]], [[y0, 1], [y1 - r * 0.5, 0.85]], [[y0, 1.25], [y0 + r * 0.5, 1.2], [y0 + r * 0.6, 1], [y1 - r * 0.3, 0.84]]][detail];
  const at = (i, [y, k]) => {
    const a = half ? Math.PI * (1 - i / n) : -Math.PI * 2 * (i / n) + Math.PI / n;
    return F.P(u + r * k * Math.cos(a), y, half && (i === 0 || i === n) ? d - 0.1 : d + r * k * Math.sin(a));
  };
  for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i < n; i++) quad4(out, 'trim', at(i, rows[j]), at(i + 1, rows[j]), at(i + 1, rows[j + 1]), at(i, rows[j + 1]), PALE);
  if (detail < 2) return;
  if (detail === 2) return half ? flat(out, 'trim', F, u - r * 1.4, u + r * 1.4, y1 - r * 0.9, y1, d + r * 1.1, PALE) : box(out, 'trim', F, u - r * 1.4, u + r * 1.4, y1 - r * 0.9, y1, d - r, d + r, PALE, true);
  const back = half ? d - 0.1 : d - r * 1.15;
  box(out, 'trim', F, u - r * 1.45, u + r * 1.45, y1 - r * 0.32, y1, back, d + r * 1.15, PALE, true);
  box(out, 'trim', F, u - r * 1.35, u + r * 1.35, y0 - (half ? 0.3 : 0), y0 + r * 0.3, back, d + r * 1.35, PALE, half);
  const m = half ? 6 : 8,
    q = r * 0.5,
    y = y1 - r * 0.72;
  for (const s of [-1, 1]) {
    const rim = (k) => Array.from({ length: m }, (_, i) => F.P(u + s * r * 1.02 + q * Math.cos((i / m) * 6.28318), y + q * Math.sin((i / m) * 6.28318), k));
    const a = rim(d + r * 1.1),
      b = rim(half ? d - 0.1 : d - r * 1.1);
    fan(out, 'trim', a, PALE);
    if (!half) fan(out, 'trim', b.slice().reverse(), PALE);
    // The upper side of a scroll lies under the abacus.
    for (let i = 0; i < m; i++) if (Math.sin(((i + 0.5) / m) * 6.28318) < 0.6) quad4(out, 'trim', b[i], b[(i + 1) % m], a[(i + 1) % m], a[i], PALE);
  }
}

/** A row of blocks or antefixes standing on an edge. */
function row(out, slot, F, u0, u1, step, w, y0, y1, d0, d1, color) {
  const n = Math.max(1, Math.round((u1 - u0) / step));
  for (let i = 0; i < n; i++) {
    const u = u0 + ((u1 - u0) * (i + 0.5)) / n;
    fbox(out, slot, F, u - w / 2, u + w / 2, y0, y1, d0, d1, color, { bottom: true });
  }
}

/** A moulding, or from afar a strip of its colour. */
const line = (out, F, a, b, y, Y, d, detail, color = PALE) => (detail < 2 ? flat(out, 'trim', F, a, b, y, Y, d, color) : course(out, F, a, b, y, Y, d, color));

/** The pierced parapet of the low wings: posts, rails and panels with a star between. */
function lattice(out, F, a, b, y, Y, d, detail) {
  if (detail < 2) return flat(out, 'trim', F, a, b, y, Y, Math.max(d, 0) + 0.1, PALE);
  const n = Math.max(1, Math.round((b - a) / 3.5)),
    w = (b - a) / n;
  if (detail === 2) {
    box(out, 'trim', F, a, b, y, Y, d - 0.5, d, PALE);
    for (let i = 0; i < n; i++) flat(out, 'trim', F, a + w * i + 0.55, a + w * (i + 1) - 0.55, y + 0.55, Y - 0.35, d + 0.06, SHADE);
    return;
  }
  box(out, 'trim', F, a, b, y, y + 0.55, d - 0.5, d, PALE);
  box(out, 'trim', F, a, b, Y - 0.35, Y, d - 0.5, d + 0.08, PALE, true);
  for (let i = 0; i <= n; i++) {
    const u = a + w * i;
    box(out, 'trim', F, Math.max(a, u - 0.55), Math.min(b, u + 0.55), y + 0.5, Y - 0.3, d - 0.5, d + 0.06, PALE);
    if (i === n) break;
    flat(out, 'trim', F, u + 0.55, u + w - 0.55, y + 0.5, Y - 0.3, d - 0.3, SHADE);
    const m = u + w / 2;
    flat(out, 'trim', F, m - 0.1, m + 0.1, y + 0.5, Y - 0.3, d - 0.2, PALE);
    for (const s of [-1, 1])
      for (const t of [-1, 1]) strip(out, 'trim', F, [m + s * 0.65 - 0.5, (y + Y) / 2 + 0.1 - t * 0.7], [m + s * 0.65 + 0.5, (y + Y) / 2 + 0.1 + t * 0.7], d - 0.24, 0.16, PALE);
  }
}

/** Architrave, frieze and cornice of a low range along u0..u1, its face at depth d. */
function entablature(out, F, u0, u1, d, y0, y1, detail, { back = -2.6, ends = 0 } = {}) {
  const h = y1 - y0;
  if (detail < 2) return back > -1 ? flat(out, 'trim', F, u0, u1, y0, y1, d + 0.15, SHADE) : box(out, 'trim', F, u0, u1, y0, y1, d + back, d + 0.15, SHADE, true);
  box(out, 'trim', F, u0, u1, y0, y1 - h * 0.28, d + back, d, PALE, true);
  if (detail === 3) course(out, F, u0, u1, y0 + h * 0.34, y0 + h * 0.4, d + 0.12);
  course(out, F, u0 - ends * 0.5, u1 + ends * 0.5, y1 - h * 0.3, y1 - h * 0.12, d + 0.3);
  course(out, F, u0 - ends * 0.8, u1 + ends * 0.8, y1 - h * 0.12, y1, d + 0.62);
}

/** An open colonnade let into a range: podium, columns, a back wall with reliefs, and the entablature over it. */
function loggia(out, F, u0, u1, count, detail, { floor = FLOOR, cap = CAP, top = FRIEZE, depth = 2.4, r = 0.55, parapet = PARAPET } = {}) {
  box(out, 'stone', F, u0, u1, FOOT, floor, -depth - 0.2, 0, STONE);
  if (detail > 1) course(out, F, u0, u1, floor - 0.3, floor, 0.16);
  flat(out, 'stone', F, u0, u1, floor, cap + 0.1, -depth, detail < 2 ? SHADE : STONE);
  entablature(out, F, u0, u1, 0, cap, top, detail, { back: -depth - 0.2 });
  const w = (u1 - u0) / (count + 1);
  for (let i = 1; i <= count; i++) ionic(out, F, u0 + w * i, -r * 1.5, r, floor, cap, detail);
  if (detail > 1)
    for (let i = 0; i <= count; i++) {
      const u = u0 + w * (i + 0.5);
      flat(out, 'trim', F, u - w * 0.36, u + w * 0.36, cap - 1.9, cap - 0.45, -depth + 0.08, RELIEF);
      if (detail === 3) course(out, shift(F, -depth), u - w * 0.4, u + w * 0.4, cap - 2.15, cap - 1.95, 0.16);
    }
  if (parapet) lattice(out, F, u0, u1, top, parapet, -0.1, detail);
}

/** Half columns on a wall with relief panels between them: the solid corner pavilions. */
function engaged(out, F, u0, u1, count, detail, { floor = FLOOR, cap = CAP, r = 0.52, d = 0 } = {}) {
  const w = (u1 - u0) / count;
  if (detail < 1) return;
  for (let i = 0; i < count; i++) ionic(out, F, u0 + w * (i + 0.5), d + 0.08, r, floor, cap, detail, { half: true });
  if (detail < 2) return;
  for (let i = 0; i + 1 < count; i++) flat(out, 'trim', F, u0 + w * (i + 0.5) + r * 1.3, u0 + w * (i + 1.5) - r * 1.3, cap - 1.9, cap - 0.5, d + 0.07, RELIEF);
}

/** The maidens who carry the porches. */
function maiden(out, F, u, d, y0, y1, detail) {
  const p = F.P(u, 0, d),
    at = [p[0], p[2]],
    h = y1 - y0;
  if (detail < 2) return flat(out, 'trim', F, u - h * 0.12, u + h * 0.12, y0, y1, d, PALE);
  lathe(out, 'trim', at, detail === 3 ? [[y0, h * 0.15, h * 0.15], [y0 + h * 0.4, h * 0.12, h * 0.12], [y0 + h * 0.52, h * 0.125, h * 0.125], [y0 + h * 0.7, h * 0.13, h * 0.13], [y0 + h * 0.76, h * 0.06, h * 0.06], [y0 + h * 0.8, h * 0.08, h * 0.08], [y0 + h * 0.88, h * 0.075, h * 0.075], [y0 + h * 0.92, h * 0.1, h * 0.1], [y1 - 0.12, h * 0.14, h * 0.14]] : [[y0, h * 0.14, h * 0.14], [y0 + h * 0.72, h * 0.12, h * 0.12], [y0 + h * 0.78, h * 0.06, h * 0.06], [y1, h * 0.13, h * 0.13]], detail === 3 ? 10 : 4, PALE, { capTop: false });
  if (detail === 3) box(out, 'trim', F, u - h * 0.16, u + h * 0.16, y1 - 0.14, y1 + 0.02, d - h * 0.16, d + h * 0.16, PALE, true);
}

/** The high halls: walls, attic lights, roof with its raised middle, and the front at depth L. */
function hall(out, F, L, detail, columns) {
  const G = shift(F, L);
  if (detail === 0) {
    box(out, 'stone', F, -HALF, HALF, FOOT, EAVE, 15, L, STONE);
    gable(out, G, 0, HALF + 0.5, EAVE, RIDGE - EAVE, 0.5, COPPER, 'copper', 15 - L);
    tri(out, 'stone', G.P(-HALF, EAVE, 0.62), G.P(HALF, EAVE, 0.62), G.P(0, RIDGE - 0.4, 0.62), STONE);
    if (!columns) return pane(out, 'glass', G, arch({ half: 6.1, low: 8.6, spring: 12.6, round: true }, 2), 0.3, GLASS);
    flat(out, 'glass', G, -11, 11, FLOOR, 14.6, 0.3, DOOR);
    for (let i = 0; i < 6; i++) flat(out, 'trim', G, i * 4.2 - 11.4, i * 4.2 - 9.6, FLOOR, 14.6, 0.6, PALE);
    return box(out, 'stone', G, -14, 14, FOOT, FLOOR, 0, 4, STEP);
  }
  const inner = 11;
  if (columns) {
    for (const s of [-1, 1]) box(out, 'stone', F, s * inner, s * HALF, FOOT, 14.6, 15, L, STONE);
    box(out, 'stone', F, -inner, inner, FOOT, 14.7, 15, L - 4.4, detail < 2 ? SHADE : STONE);
    box(out, 'stone', F, -inner - 0.1, inner + 0.1, FOOT, FLOOR, 16, L, STEP);
    box(out, 'stone', F, -HALF, HALF, 14.6, EAVE - 0.9, 15, L, STONE, true);
    const step = (2 * inner) / 5;
    for (let i = 0; i < 6; i++) ionic(out, G, Math.max(-inner + 0.5, Math.min(inner - 0.5, -inner + step * i)), -1.15, i % 5 ? 0.93 : 0.8, FLOOR, 14.6, detail);
    if (detail > 0) for (const u of [-step * 2, -step, 0, step, step * 2]) flat(out, 'glass', shift(G, -4.4), u - 1.15, u + 1.15, FLOOR + 0.3, detail < 2 ? 9.5 : 7.4, 0.08, u ? GLASS : DOOR);
    if (detail > 1) for (const u of [-step * 2, -step, 0, step, step * 2]) course(out, shift(G, -4.4), u - 1.5, u + 1.5, 7.4, 7.9, 0.4);
    // Steps between cheek blocks.
    flight(out, 'stone', G, -13.6, 13.6, 0, FLOOR, -0.1, 6.2, [1, 2, 5, 13][detail], STEP, FOOT);
    for (const s of [-1, 1]) box(out, 'stone', G, s * 13.6, s * 16.4, FOOT, FLOOR, -0.1, 4.2, PALE);
  } else {
    box(out, 'stone', F, -HALF, HALF, FOOT, EAVE - 0.9, 15, L, STONE);
    const w = arch({ half: 6.1, low: 8.6, spring: 12.6, round: true }, [2, 4, 7, 12][detail]);
    pane(out, 'glass', G, w, 0.06, GLASS);
    if (detail > 0) {
      const o = arch({ half: 7, low: 8.6, spring: 12.6, round: true }, [2, 4, 7, 12][detail]);
      band(out, 'trim', G, w, o, 0.24, PALE);
      if (detail === 3) reveal(out, 'trim', G, o, o, 0, 0.24, PALE);
      if (detail > 1) {
        for (const u of [-3.6, -1.2, 1.2, 3.6]) flat(out, 'trim', G, u - 0.13, u + 0.13, 8.6, 12.6 + Math.sqrt(36 - u * u), 0.16, SASH);
        for (const y of [10.6, 12.6, 15.2]) flat(out, 'trim', G, -(y > 12.7 ? 5.4 : 6), y > 12.7 ? 5.4 : 6, y - 0.12, y + 0.12, 0.19, SASH);
      }
      for (const s of [-1, 1]) {
        ionic(out, G, s * 8.4, 0.2, 0.8, 5.2, 14.6, detail, { half: true });
        ionic(out, G, s * 14.9, 0.2, 0.8, 5.2, 14.6, detail, { half: true });
        if (detail > 1) flat(out, 'trim', G, s * 11.65 - 1.6, s * 11.65 + 1.6, 6.4, 13, 0.07, RELIEF);
      }
      flat(out, 'glass', G, -2.2, 2.2, 2.7, 7, 0.08, DOOR);
    }
    box(out, 'stone', G, -11, 11, FOOT, 2.65, -0.1, 6.8, STEP);
    box(out, 'stone', G, -8, 8, FOOT, 1.3, 6.8, 8.6, STEP);
  }
  // Entablature over the front, the attic with its figures and medallions, cornice and pediment.
  if (detail > 0) {
    line(out, G, -HALF - 0.1, HALF + 0.1, 15.9, 16.6, detail < 2 ? 0.3 : 0.6, detail);
    if (detail === 3) {
      course(out, G, -HALF, HALF, 15.2, 15.36, 0.14);
      row(out, 'trim', G, -HALF, HALF, 0.75, 0.36, 15.6, 15.9, 0, 0.36, PALE);
      for (const s of [-1, 1]) course(out, facade(s > 0 ? xz(F, HALF, L) : xz(F, -HALF, 17), s > 0 ? neg(F.normal) : F.normal), s > 0 ? 0 : 0, L - 17, 15.9, 16.6, 0.45);
    }
    if (columns && detail > 1) {
      for (let i = 0; i < 6; i++) {
        const u = -11.6 + (23.2 * i) / 5;
        box(out, 'trim', G, u - 0.6, u + 0.6, 16.6, 17, -0.1, 0.62, PALE);
        const p = G.P(u, 0, 0.26);
        if (detail < 3) flat(out, 'trim', G, u - 0.5, u + 0.5, 17, 19.9, 0.3, PALE);
        else figure(out, 'trim', [p[0], p[2]], 17, 3, PALE, 2);
        if (i === 5) break;
        const c = u + 2.32;
        flat(out, 'trim', G, c - 1.35, c + 1.35, 17.2, 19.9, 0.06, RELIEF);
        ring(out, G, c, 18.55, 0.95, 0.13, detail === 3 ? 12 : 8, 0.3, PALE);
      }
    }
  }
  box(out, 'trim', F, -HALF - 0.5, HALF + 0.5, EAVE - 0.95, EAVE, 15, L + 0.6, PALE, true);
  if (detail > 1) box(out, 'trim', F, -HALF - 0.2, HALF + 0.2, EAVE - 1.35, EAVE - 0.95, 15, L + 0.3, PALE, true);
  // The last seven metres are a plain gable, behind it the glazed middle of the roof stands up.
  const E = 7,
    w = HALF + 0.5,
    k = 10.2,
    v = (u, y, d) => G.P(u, y, d),
    B = 16 - L;
  for (const s of [-1, 1]) {
    const q = (a, b, c, d) => (s > 0 ? quad4(out, 'copper', a, b, c, d, COPPER) : quad4(out, 'copper', d, c, b, a, COPPER));
    q(v(s * w, EAVE, -0.4), v(s * w, EAVE, -E), v(0, RIDGE, -E), v(0, RIDGE, -0.4));
    q(v(s * w, EAVE, -E), v(s * w, EAVE, B), v(s * k, 22.5, B), v(s * k, 22.5, -E));
    q(v(s * k, 22.5, -E), v(s * k, 22.5, B), v(s * k, 23.85, B), v(s * k, 23.85, -E));
    q(v(s * (k + 0.35), 23.75, -E + 0.4), v(s * (k + 0.35), 23.75, B), v(0, RIDGE + 0.15, B), v(0, RIDGE + 0.15, -E + 0.4));
    if (detail > 1) q(v(s * k, 23.4, -E + 0.4), v(s * k, 23.4, B), v(s * (k + 0.35), 23.75, B), v(s * (k + 0.35), 23.75, -E + 0.4));
    fan(out, 'copper', s > 0 ? [v(s * k, 22.5, -E), v(s * k, 23.65, -E), v(s * w, EAVE, -E)].reverse() : [v(s * k, 22.5, -E), v(s * k, 23.65, -E), v(s * w, EAVE, -E)], COPPER);
    fan(out, 'copper', s > 0 ? [v(0, RIDGE - 0.4, -E + 0.4), v(k + 0.35, 23.4, -E + 0.4), v(k + 0.35, 23.75, -E + 0.4), v(0, RIDGE + 0.15, -E + 0.4)] : [v(-k - 0.35, 23.4, -E + 0.4), v(0, RIDGE - 0.4, -E + 0.4), v(0, RIDGE + 0.15, -E + 0.4), v(-k - 0.35, 23.75, -E + 0.4)], COPPER);
  }
  pediment(out, G, 0, w + 0.1, EAVE, RIDGE - EAVE + 0.25, { d: -0.1, out: 0.75, back: -1, h: 0.55, field: STONE }, detail);
  if (detail > 1) {
    for (const [u, y, h] of [[0, RIDGE + 0.6, 1.5], [-w + 0.6, EAVE + 0.5, 1.2], [w - 0.6, EAVE + 0.5, 1.2]]) box(out, 'trim', G, u - 0.45, u + 0.45, y - 0.6, y + h - 0.5, -0.5, 0.4, PALE);
    ring(out, G, 0, 23.7, 0.95, 0.02, detail === 3 ? 16 : 8, 0.35, PALE);
    if (detail === 3) for (const s of [-1, 1]) for (let i = 0; i < 4; i++) flat(out, 'trim', G, s * (2.4 + i * 1.9) - 0.75, s * (2.4 + i * 1.9) + 0.75, 22.35, 24.4 - i * 0.55, 0, RELIEF);
  }
  // Small lights in threes under the eaves of the side walls, and antefixes along the gutters.
  const len = L - 17;
  for (const s of [-1, 1]) {
    const S = facade(xz(F, s * HALF, s > 0 ? L : 17), s > 0 ? neg(F.normal) : F.normal);
    const from = 17,
      n = Math.round((L - from - 5) / 6.2);
    for (let i = 0; i < n; i++) {
      const d = from + 2.6 + ((L - from - 7) * (i + 0.5)) / n,
        u = s > 0 ? L - d : d - 17;
      if (detail === 1) {
        flat(out, 'glass', S, u - 1.9, u + 1.9, 18.1, 19.5, 0.12, GLASS);
        continue;
      }
      for (const t of [-1.45, 0, 1.45]) {
        flat(out, 'glass', S, u + t - 0.5, u + t + 0.5, 18.1, 19.4, 0.06, GLASS);
        if (detail === 3) ringBox(out, S, u + t, 18.1, 19.4, 0.5);
      }
    }
    if (detail > 1) course(out, S, 0, len, 16.9, 17.25, 0.22);
    if (detail === 3) row(out, 'trim', S, 0, len, 2.4, 0.4, EAVE - 0.05, EAVE + 0.45, 0.2, 0.42, PALE);
  }
}
const neg = (v) => v.map((n) => -n);
const xz = (F, u, d) => {
  const p = F.P(u, 0, d);
  return [p[0], p[2]];
};
/** A plain raised frame round a small light. */
function ringBox(out, F, u, y0, y1, h) {
  const p = [[u - h, y0], [u - h, y1], [u + h, y1], [u + h, y0]],
    o = [[u - h - 0.16, y0 - 0.16], [u - h - 0.16, y1 + 0.16], [u + h + 0.16, y1 + 0.16], [u + h + 0.16, y0 - 0.16]];
  for (let i = 0; i < 4; i++) quad4(out, 'trim', F.P(...o[i], 0.14), F.P(...p[i], 0.14), F.P(...p[(i + 1) % 4], 0.14), F.P(...o[(i + 1) % 4], 0.14), PALE);
}

/** The crossing: a square base with a pediment on each side, the stepped drum and the green dome. */
function dome(out, detail) {
  const n = [8, 12, 20, 48][detail],
    b = 17.2;
  abox(out, 'stone', [-b, 13, -b], [b, 27.2, b], STONE, { bottom: false });
  abox(out, 'trim', [-b - 0.5, 27.2, -b - 0.5], [b + 0.5, 28.2, b + 0.5], PALE);
  for (const F of [NORTH, SOUTH, EAST, WEST]) {
    const G = shift(F, b);
    gable(out, G, 0, b + 0.5, 28.1, 2.4, 0.6, PALE, 'trim', -5);
    if (detail > 0) tri(out, 'stone', G.P(-b + 1.6, 28.35, 0.66), G.P(b - 1.6, 28.35, 0.66), G.P(0, 30.05, 0.66), SHADE);
  }
  if (detail < 2) lathe(out, 'stone', [0, 0], [[27, 15.6, 15.6], [32.6, 15.6, 15.6], [33.5, 16.1, 16.1], [33.6, 14.4, 14.4], [36.4, 13.4, 13.4]], n, STONE, { capTop: false });
  else {
    const few = (rows, keep) => (detail === 3 ? rows : keep.map((i) => rows[i]));
    lathe(out, 'stone', [0, 0], [[27, 15.6, 15.6], [32, 15.6, 15.6]], n, STONE, { capTop: false });
    lathe(out, 'trim', [0, 0], few([[32, 15.6, 15.6], [32.02, 15.8, 15.8], [32.7, 15.85, 15.85], [32.75, 16.3, 16.3], [33.35, 16.4, 16.4], [33.5, 14.7, 14.7], [34.1, 14.6, 14.6], [34.15, 14.3, 14.3], [36, 14.1, 14.1], [36.1, 14.5, 14.5], [36.5, 14.5, 14.5], [36.55, 13.4, 13.4]], [0, 3, 4, 5, 8, 10, 11]), n, PALE, { capTop: false });
    // The arcade of small lights round the drum and the palmettes on both cornices.
    const m = detail === 3 ? 40 : 24;
    for (let i = 0; i < m; i++) {
      const a = (i / m) * 6.283185,
        F = facade([Math.sin(a) * 14.12, Math.cos(a) * 14.12], [Math.cos(a), -Math.sin(a)]);
      flat(out, 'glass', F, -0.62, 0.62, 34.5, 35.7, 0.22, GLASS);
      if (detail < 3) continue;
      const E = facade([Math.sin(a + 0.04) * 16.2, Math.cos(a + 0.04) * 16.2], [Math.cos(a + 0.04), -Math.sin(a + 0.04)]);
      box(out, 'trim', E, -0.3, 0.3, 33.3, 34.05, -0.25, 0, PALE);
      const D = facade([Math.sin(a) * 15.56, Math.cos(a) * 15.56], [Math.cos(a), -Math.sin(a)]);
      flat(out, 'trim', D, -0.75, 0.75, 30.6, 31.7, 0.14, RELIEF);
    }
  }
  const rings = [[36.4, 13.4], [37, 12.4], [37.9, 11.2], [38.5, 10.6]].map(([y, r]) => [y, r, r]);
  lathe(out, 'copper', [0, 0], detail < 2 ? [rings[0], [38.5, 10.7, 10.7]] : detail === 2 ? [[36.55, 13.4, 13.4], [37.1, 13.1, 13.1], [37.2, 12, 12], [37.9, 11.8, 11.8], [38.5, 10.7, 10.7]] : [[36.55, 13.4, 13.4], [36.9, 13.35, 13.35], [36.95, 12.8, 12.8], [37.4, 12.7, 12.7], [37.45, 12.1, 12.1], [37.95, 12, 12], [38, 11.3, 11.3], [38.5, 10.7, 10.7]], n, LEADED, { capTop: false });
  const shell = [[38.5, 10.7], [39.9, 9], [41.2, 7], [42.2, 5], [42.85, 3], [43.2, 1.4]].map(([y, r]) => [y, r, r]);
  lathe(out, 'copper', [0, 0], detail === 0 ? [shell[0], shell[2], shell[5]] : detail === 1 ? [shell[0], shell[1], shell[3], shell[5]] : shell, n, DOME);
  finial(out, [0, 0], 43.1, 3.1, detail, COPPER);
}

/** The bronze tripod on a dome. */
function finial(out, at, y, h, detail, color) {
  if (detail < 2) return lathe(out, 'copper', at, [[y, h * 0.4, h * 0.4], [y + h, h * 0.3, h * 0.3]], 4, color);
  lathe(out, 'copper', at, [[y, h * 0.42, h * 0.42], [y + h * 0.12, h * 0.42, h * 0.42], [y + h * 0.16, h * 0.16, h * 0.16], [y + h * 0.7, h * 0.18, h * 0.18], [y + h * 0.74, h * 0.4, h * 0.4], [y + h, h * 0.44, h * 0.44]], detail === 3 ? 10 : 6, color);
  if (detail === 3) for (let i = 0; i < 3; i++) {
    const a = i * 2.0944;
    beam(out, 'copper', [at[0] + h * 0.36 * Math.cos(a), y + h * 0.1, at[1] + h * 0.36 * Math.sin(a)], [at[0] + h * 0.34 * Math.cos(a), y + h * 0.78, at[1] + h * 0.34 * Math.sin(a)], 0.2, 0.2, color);
  }
}

/** One of the four low wings between the halls; sx, sz name its quarter. */
function wing(out, sx, sz, detail) {
  const X = (a, b) => (sx > 0 ? [a, b] : [-b, -a]),
    Z = (a, b) => (sz > 0 ? [a, b] : [-b, -a]);
  const block = (slot, x, z, y0, y1, color, bottom = false) => abox(out, slot, [X(...x)[0], y0, Z(...z)[0]], [X(...x)[1], y1, Z(...z)[1]], color, { bottom });
  const F = sz > 0 ? SOUTH : NORTH,
    E = sx > 0 ? EAST : WEST;
  // u along the long front grows eastwards on the south side, westwards on the north side; likewise on the ends.
  const s = sx * sz,
    span = (a, b) => (s > 0 ? [a, b] : [-b, -a]),
    side = (a, b) => (-s > 0 ? [a, b] : [-b, -a]);
  const roof = detail < 2 ? PARAPET - 0.05 : 13.15;
  block('stone', [15, 74.2], [15, 46.7], FOOT, roof, DECK);
  block('deck', [16, detail < 2 ? 76.5 : 74.3], [16, detail < 2 ? 49 : 46.8], roof - 0.5, roof + 0.05, DECK, detail < 2);
  // The bay beside the portico and the solid corner.
  block('stone', [15, 25.6], [40, 54.6], FOOT, PARAPET - 0.7, STONE);
  block('trim', [15, 25.8], [46.6, 54.9], PARAPET - 0.72, PARAPET, PALE, true);
  block('stone', [60, 76.5], [36.5, 49], FOOT, 13.2, STONE);
  const L = shift(F, 49),
    R = shift(E, 76.5);
  loggia(out, L, ...span(25.6, 60), [0, 6, 9, 9][detail], detail, { depth: 2.4 });
  const ends = sz > 0 ? 5 : 4;
  loggia(out, R, ...side(16.3, 36.5), [0, 3, ends, ends][detail], detail, { depth: 2.4 });
  for (const [G, [a, b], n] of [[L, span(60, 76.5), 4], [R, side(36.5, 49), 3]]) {
    entablature(out, G, a, b, 0, CAP, FRIEZE, detail, { back: -0.4, ends: 0 });
    if (detail > 1) course(out, G, a, b, FLOOR - 0.3, FLOOR, 0.16);
    if (G === R && sz < 0) continue;
    engaged(out, G, a + 1.6, b - 1.6, n, detail);
    if (detail === 0) continue;
    lattice(out, G, a, b, FRIEZE, PARAPET, -0.1, Math.min(detail, 1));
    if (G === L || sz > 0) {
      if (detail < 2) tri(out, 'trim', G.P(a + 0.4, FRIEZE, 0.3), G.P(b - 0.4, FRIEZE, 0.3), G.P((a + b) / 2, PARAPET, 0.3), PALE);
      else pediment(out, G, (a + b) / 2, (b - a) / 2 - 0.2, FRIEZE, 2.7, { d: 0.05, out: 0.5, back: -0.2, h: 0.4 }, 2);
      if (detail > 1) box(out, 'trim', G, (a + b) / 2 - 0.4, (a + b) / 2 + 0.4, PARAPET + 0.2, PARAPET + 1.4, -0.3, 0.2, PALE);
    }
  }
  if (detail === 0) for (const [G, [a, b]] of [[L, span(60, 76.5)], [R, side(36.5, 49)]]) lattice(out, G, a, b, FRIEZE, PARAPET, -0.1, 0);
  // The bay's window between two maidens, under a small gable.
  const B = shift(F, 54.6),
    [p, q] = span(16.4, 25.6),
    m = (p + q) / 2;
  if (detail > 0) {
    line(out, B, p, q, FRIEZE - 0.5, FRIEZE, 0.45, detail);
    flat(out, 'glass', B, m - 0.95, m + 0.95, 4.4, 8, 0.1, GLASS);
  }
  if (detail > 1) {
    box(out, 'trim', B, m - 2.4, m + 2.4, 2.9, 3.9, -0.1, 1.3, PALE, true);
    for (const t of [-1.75, 1.75]) maiden(out, B, m + t, 0.7, 3.9, 7.9, detail);
    box(out, 'trim', B, m - 2.4, m + 2.4, 7.9, 8.6, -0.1, 1.3, PALE, true);
    gable(out, B, m, 2.6, 8.6, 1.1, 1.4);
    course(out, B, p, q, FLOOR - 0.3, FLOOR, 0.16);
    if (detail === 3) for (let i = 1; i < 4; i++) flat(out, 'trim', B, m - 0.95 + i * 0.475 - 0.04, m - 0.95 + i * 0.475 + 0.04, 4.4, 8, 0.15, SASH);
  }
  // The little dome in the corner of the crossing.
  const n = [6, 6, 10, 22][detail];
  lathe(out, 'stone', [sx * 21, sz * 21], [[13, 4.9, 4.9], [16.6, 4.9, 4.9], [16.8, 4.6, 4.6]], n, PALE, { capTop: false });
  lathe(out, 'copper', [sx * 21, sz * 21], (detail < 2 ? [[16.8, 4.6], [19.5, 2.8], [20.5, 0.6]] : [[16.8, 4.6], [17.9, 4.2], [19.1, 3.2], [20, 1.9], [20.5, 0.6]]).map(([y, r]) => [y, r, r]), n, LEADED);
}

/** The link from a wing to a side pavilion with the corner lodge and its rounded bays; s = 1 east, -1 west. */
function link(out, s, detail) {
  const X = (a, b) => (s > 0 ? [a, b] : [-b, -a]);
  const block = (slot, x, z, y0, y1, color, bottom = false) => abox(out, slot, [X(...x)[0], y0, z[0]], [X(...x)[1], y1, z[1]], color, { bottom });
  const cap = 7.4,
    top = 8.7,
    par = 9.85;
  const roof = detail < 2 ? par : 9.3;
  block('stone', [76.4, 102.5], [-46.6, -36.4], FOOT, roof, detail < 2 ? DECK : STONE);
  block('stone', [102, 115], [-59, -47], FOOT, roof, detail < 2 ? DECK : STONE);
  if (detail > 1) {
    block('deck', [76.6, 102.4], [-46.5, -36.5], 9.25, 9.36, DECK);
    block('deck', [102.1, 114.9], [-58.5, -47.5], 9.25, 9.36, DECK);
  }
  block('stone', [101.5, 117.5], [-48.5, -32.9], FOOT, top + 0.5, STONE);
  const lodge = X(102, 117);
  hip(out, 'copper', [lodge[0], -48, lodge[1], -33.4], par, [(lodge[0] + lodge[1]) / 2 - 0.4, -41.1, (lodge[0] + lodge[1]) / 2 + 0.4, -40.3], 13.2, COPPER);
  const runs = [
    [shift(NORTH, 46.6), s > 0 ? [-101.5, -76.5] : [76.5, 101.5], 7],
    [shift(SOUTH, -36.4), X(76.5, 101.5), 7],
    [shift(EAST, s > 0 ? 115 : -102), [48.5, 58], 2],
    [shift(WEST, s > 0 ? -102 : 115), [-58, -48.5], 2],
  ];
  for (const [F, [a, b], n] of runs) {
    line(out, F, a, b, top - 0.6, top, 0.4, detail, detail < 2 ? SHADE : PALE);
    if (detail > 1) {
      course(out, F, a, b, 1.75, 2, 0.14);
      course(out, F, a, b, cap, cap + 0.3, 0.12);
    }
    engaged(out, F, a + 0.6, b - 0.6, detail < 2 ? Math.ceil(n / 2) : n, detail, { floor: 2, cap, r: 0.42 });
    lattice(out, F, a, b, top, par, 0, detail);
  }
  for (const F of [NORTH, SOUTH, EAST, WEST]) {
    const c = F === NORTH ? 48.5 : F === SOUTH ? -32.9 : F === EAST ? (s > 0 ? 117.5 : -101.5) : s > 0 ? -101.5 : 117.5;
    const [a, b] = F === NORTH ? (s > 0 ? [-117.5, -101.5] : [101.5, 117.5]) : F === SOUTH ? X(101.5, 117.5) : F === EAST ? [32.9, 48.5] : [-48.5, -32.9];
    line(out, shift(F, c), a, b, top, par, 0.12, detail);
    if (detail > 1) course(out, shift(F, c), a, b, top - 0.6, top, 0.42);
  }
  // Rounded bays with half columns, one outwards and one to the south.
  const bay = (cx, cz, ax, az) => {
    const n = [3, 4, 6, 14][detail],
      r = 5.4;
    const pt = (i, rad) => {
      const a = -Math.PI / 2 + (Math.PI * i) / n;
      const c = Math.cos(a) * rad * 0.8,
        t = Math.sin(a) * rad;
      return [cx + ax * c - az * t, cz + az * c + ax * t];
    };
    const wall = (rad, y0, y1, slot, color) => {
      for (let i = 0; i < n; i++) {
        const [p, q] = [pt(i, rad), pt(i + 1, rad)];
        quad4(out, slot, [q[0], y0, q[1]], [p[0], y0, p[1]], [p[0], y1, p[1]], [q[0], y1, q[1]], color);
      }
    };
    wall(r, FOOT, cap, 'stone', STONE);
    wall(r + 0.35, cap, par, 'trim', PALE);
    fan(out, 'trim', Array.from({ length: n + 1 }, (_, i) => [pt(n - i, r + 0.35)[0], par, pt(n - i, r + 0.35)[1]]).reverse(), PALE);
    fan(out, 'trim', Array.from({ length: n + 1 }, (_, i) => [pt(i, r + 0.35)[0], cap, pt(i, r + 0.35)[1]]).reverse(), PALE);
    if (detail < 1) return;
    for (const a of detail < 2 ? [-0.6, 0.6] : [-1.15, -0.4, 0.4, 1.15]) {
      const c = Math.cos(a) * r * 0.8,
        t = Math.sin(a) * r,
        F = facade([cx + ax * c - az * t, cz + az * c + ax * t], [az * Math.cos(a) + ax * Math.sin(a), -ax * Math.cos(a) + az * Math.sin(a)]);
      ionic(out, F, 0, 0.1, 0.42, 2, cap, detail, { half: true });
    }
  };
  bay(s * 117.3, -40.7, s, 0);
  bay(s * 109.5, -33.1, 0, 1);
}

/** A side pavilion round its own small dome. */
function pavilion(out, s, detail) {
  const cx = s * 136.9,
    cz = -79.2;
  const at = (F) => ({ ...F, P: (u, y, d = 0) => { const p = F.P(u, y, d); return [p[0] + cx, p[1], p[2] + cz]; } });
  const N = at(NORTH),
    S = at(SOUTH),
    E = at(EAST),
    W = at(WEST);
  const ab = (slot, x, z, y0, y1, color, bottom = false) => abox(out, slot, [cx - x, y0, cz - z], [cx + x, y1, cz + z], color, { bottom });
  const floor = 2,
    cap = 7.9,
    top = 9.8,
    par = 11.4;
  const roof = detail < 2 ? par : 10.4;
  ab('stone', 34.8, 20.8, FOOT, roof, STONE);
  ab('deck', 34.6, 20.6, roof - 0.3, roof + 0.1, DECK);
  // Low corner pyramids of the skylights.
  if (detail > 0) for (const [dx, dz] of [[-28, -14], [28, -14], [-28, 14], [28, 14]]) {
    const c = [cx + dx, cz + dz];
    if (Math.abs(c[0]) < 112 && c[1] > -70) continue;
    hip(out, 'copper', [c[0] - 4.2, c[1] - 4.2, c[0] + 4.2, c[1] + 4.2], 10.45, [c[0] - 0.3, c[1] - 0.3, c[0] + 0.3, c[1] + 0.3], 13.1, COPPER);
  }
  // The long and the short hall.
  ab('stone', 25.2, 9.6, 10, 12.7, STONE);
  for (const s2 of [-1, 1]) {
    const G = shift(s2 > 0 ? E : W, 25.2);
    gable(out, G, 0, 7, 12.7, 2.7, -0.4, COPPER, 'copper', -18);
    if (detail > 1) box(out, 'trim', G, -9.8, 9.8, 12.5, 12.85, -25, 0.2, PALE);
  }
  for (const F of [N, S]) {
    const G = shift(F, 24.9);
    const inner = 5.6;
    for (const t of [-1, 1]) box(out, 'stone', F, t * inner, t * 8.6, FOOT, 9.4, 8, 24.9, STONE);
    box(out, 'stone', F, -inner, inner, FOOT, 9.4, 8, 22.2, detail < 2 ? SHADE : STONE);
    box(out, 'stone', F, -inner, inner, FOOT, floor, 21, 24.9, STEP);
    box(out, 'stone', F, -8.6, 8.6, 9.3, 12.2, 8, 24.9, STONE, true);
    box(out, 'trim', F, -9, 9, 12.2, 12.8, 8, 25.3, PALE, true);
    for (let i = 0; i < 4; i++) ionic(out, G, -inner + 0.45 + ((2 * inner - 0.9) * i) / 3, -0.8, 0.58, floor, 9.3, detail);
    if (detail > 0) flat(out, 'glass', shift(G, -2.7), -1.1, 1.1, floor + 0.1, 6, 0.08, DOOR);
    if (detail > 1) course(out, G, -8.7, 8.7, 10, 10.5, 0.35);
    // Roof and pediment.
    const v = (u, y, d) => G.P(u, y, d);
    for (const t of [-1, 1]) {
      const p = [v(t * 9, 12.8, -0.3), v(t * 9, 12.8, -17.5), v(0, 15.6, -17.5), v(0, 15.6, -0.3)];
      quad4(out, 'copper', ...(t > 0 ? p : p.reverse()), COPPER);
    }
    pediment(out, G, 0, 9.1, 12.8, 2.85, { d: -0.1, out: 0.55, back: -0.8, h: 0.4, field: STONE }, Math.min(detail, 2));
    if (detail > 1) box(out, 'trim', G, -0.35, 0.35, 15.4, 16.6, -0.4, 0.2, PALE);
    flight(out, 'stone', G, -6.6, 6.6, 0, floor, -0.1, 6, [1, 2, 4, 12][detail], STEP, FOOT);
    if (detail > 1) for (const t of [-1, 1]) box(out, 'stone', G, t * 6.6, t * 8.4, FOOT, floor, -0.1, 3, PALE);
  }
  // Parapet, cornice and half columns of the four sides.
  const sides = [
    [N, 20.8, [[-34.8, -8.6], [8.6, 34.8]]],
    [S, 20.8, [[-34.8, -8.6], [8.6, 34.8]]],
    [E, 34.8, [[-20.8, 20.8]]],
    [W, 34.8, [[-20.8, 20.8]]],
  ];
  for (const [F, d, runs] of sides) {
    const G = shift(F, d);
    for (const [a, b] of runs) {
      line(out, G, a, b, top - 0.7, top, 0.5, detail, detail < 2 ? SHADE : PALE);
      lattice(out, G, a, b, top, par, 0, detail);
      if (detail > 1) {
        course(out, G, a, b, floor - 0.3, floor, 0.14);
        course(out, G, a, b, cap, cap + 0.3, 0.12);
      }
      if (runs.length === 2) engaged(out, G, a < 0 ? a + 4.5 : a + 9, a < 0 ? b - 9 : b - 4.5, detail < 2 ? 3 : 5, detail, { floor, cap, r: 0.45 });
      else for (const t of [-1, 1]) engaged(out, G, t * 12.6 - 4.6, t * 12.6 + 4.6, 3, detail, { floor, cap, r: 0.45 });
    }
    if (runs.length === 1) {
      // The porch of the maidens.
      box(out, 'stone', G, -4.7, 4.7, FOOT, 2.25, -0.1, 3.2, STONE);
      box(out, 'trim', G, -4.8, 4.8, 6.6, 7.7, -0.1, 3.4, PALE, true);
      if (detail > 1) course(out, G, -5.1, 5.1, 7.35, 7.7, 3.7);
      for (const u of [-3.9, -1.3, 1.3, 3.9]) maiden(out, G, u, 2.55, 2.25, 6.6, detail);
      if (detail > 0) flat(out, 'glass', G, -0.8, 0.8, 2.3, 5.6, 0.07, DOOR);
    }
  }
  const n = [8, 8, 16, 32][detail];
  lathe(out, 'stone', [cx, cz], [[12, 8.5, 8.5], [16.9, 8.5, 8.5], [17, 8.9, 8.9], [17.6, 8.9, 8.9], [17.7, 8.2, 8.2], [18.4, 8, 8]].slice(...(detail < 2 ? [0, 2] : [0, 6])), n, PALE, { capTop: false });
  lathe(out, 'copper', [cx, cz], (detail < 2 ? [[16.9, 8.5], [19.8, 5.8], [21.7, 1]] : [[18.4, 8], [19.1, 7.2], [20.1, 5.9], [21, 4], [21.6, 2.2], [21.8, 0.9]]).map(([y, r]) => [y, r, r]), n, detail < 2 ? DOME : DOME);
  if (detail > 1) finial(out, [cx, cz], 21.7, 2.2, detail, COPPER);
}

/** The space center of 1986 with its dome, the passage to it, and the two entrance blocks on the drive. */
function modern(out, detail) {
  const n = [8, 14, 24, 48][detail];
  abox(out, 'stone', [118.6, FOOT, -0.4], [171, 6.7, 48.3], STONE, { bottom: false });
  if (detail > 0) abox(out, 'deck', [119.3, 6, 0.3], [170.3, 6.72, 47.6], DECK, { bottom: false });
  abox(out, 'stone', [105.6, FOOT, -31], [110.6, 3.45, 14.5], STONE, { bottom: false });
  abox(out, 'stone', [105.4, FOOT, 14], [119, 5.4, 25.8], STONE, { bottom: false });
  if (detail > 0) abox(out, 'stone', [105.6, FOOT, 35.4], [119, 6.6, 36.8], STONE, { bottom: false });
  const c = [153.2, 31];
  lathe(out, 'copper', c, [[6.6, 15.9], [10, 15.7], [10.2, 15.9], [13.3, 13.4], [16.6, 10.2], [18.6, 7], [19.6, 4.8]].filter((_, i) => detail > 1 || (detail ? i % 2 === 0 : i % 3 === 0)).map(([y, r]) => [y, r, r]), n, DARKDOME, { capTop: false });
  lathe(out, 'copper', c, (detail < 2 ? [[19.6, 4.8], [20.5, 0.8]] : [[19.6, 4.8], [20.1, 3], [20.5, 0.8]]).map(([y, r]) => [y, r, r]), n, COPPER);
  if (detail > 2) for (let i = 0; i < 24; i++) {
    const a = (i / 24) * 6.283185,
      p = (r, y) => [c[0] + r * Math.cos(a), y, c[1] + r * Math.sin(a)];
    const pts = [p(15.95, 10.2), p(13.45, 13.35), p(10.25, 16.65), p(7, 18.65), p(4.8, 19.65)];
    for (let k = 0; k < 4; k++) beam(out, 'copper', pts[k], pts[k + 1], 0.22, 0.2, LEADED);
  }
  for (const s of [-1, 1]) {
    const x0 = s > 0 ? 11.6 : -32.4,
      x1 = s > 0 ? 32.4 : -11.6;
    abox(out, 'stone', [x0, -2.6, -115.6], [x1, 2.65, -103.4], STONE, { bottom: false });
    if (detail < 1) continue;
    abox(out, 'trim', [x0 - 0.2, 2.2, -115.9], [x1 + 0.2, 2.75, -103.2], PALE);
    const F = facade([(x0 + x1) / 2, -115.6], [-1, 0]);
    box(out, 'copper', F, -5, 5, 0.9, 1.5, -0.2, 3.6, DOOR, true);
    flat(out, 'glass', F, -4.4, 4.4, -1.9, 0.9, 0.08, GLASS);
    if (detail > 1) for (const u of [-4.4, -2.2, 0, 2.2, 4.4]) flat(out, 'copper', F, u - 0.09, u + 0.09, -1.9, 0.9, 0.14, DOOR);
  }
}

function skyline(out) {
  hall(out, NORTH, 59, 0, true);
  hall(out, SOUTH, 59, 0, true);
  hall(out, EAST, 86.7, 0, false);
  hall(out, WEST, 86.7, 0, false);
  dome(out, 0);
  const b = (slot, lo, hi, color) => abox(out, slot, lo, hi, color, { bottom: false });
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) {
      const X = s > 0 ? [15, 76.5] : [-76.5, -15],
        Z = t > 0 ? [15, 49] : [-49, -15];
      b('stone', [X[0], FOOT, Z[0]], [X[1], 13.6, Z[1]], STONE);
      b('trim', [X[0], 13.6, Z[0]], [X[1], PARAPET, Z[1]], DECK);
      const F = t > 0 ? shift(SOUTH, 49) : shift(NORTH, 49);
      flat(out, 'trim', F, ...(s * t > 0 ? [26, 59] : [-59, -26]), FLOOR, CAP, 0.2, SHADE);
      for (let i = 0; i < 4; i++) flat(out, 'trim', F, s * t * (30 + i * 8) - 1, s * t * (30 + i * 8) + 1, FLOOR, CAP, 0.4, PALE);
      b('stone', [s > 0 ? 15 : -25.6, FOOT, t > 0 ? 45 : -54.6], [s > 0 ? 25.6 : -15, PARAPET, t > 0 ? 54.6 : -45], STONE);
      lathe(out, 'copper', [s * 21, t * 21], [[14, 4.9, 4.9], [17, 4.6, 4.6], [20.4, 0.6, 0.6]], 6, LEADED);
    }
    const X = (p, q) => (s > 0 ? [p, q] : [-q, -p]);
    b('stone', [X(76, 118)[0], FOOT, -47], [X(76, 118)[1], 9.85, -35], STONE);
    b('stone', [X(102, 115)[0], FOOT, -59], [X(102, 115)[1], 9.85, -46], STONE);
    const c = [s * 136.9, -79.2];
    b('stone', [c[0] - 34.8, FOOT, c[1] - 20.8], [c[0] + 34.8, 11.2, c[1] + 20.8], STONE);
    b('stone', [c[0] - 25.2, 11, c[1] - 9.6], [c[0] + 25.2, 12.8, c[1] + 9.6], STONE);
    b('stone', [c[0] - 8.6, FOOT, c[1] - 24.9], [c[0] + 8.6, 12.8, c[1] + 24.9], STONE);
    gable(out, facade([c[0], c[1] + 24.9], [1, 0]), 0, 9, 12.8, 2.8, 0.3, COPPER, 'copper', -50);
    gable(out, facade([c[0] + 25.2, c[1]], [0, -1]), 0, 7, 12.8, 2.6, -0.4, COPPER, 'copper', -50);
    for (const [F, d] of [[facade(c, [1, 0]), 25.2], [facade(c, [-1, 0]), 25.2]]) flat(out, 'trim', F, -5.4, 5.4, 2, 9.4, d, SHADE);
    lathe(out, 'copper', c, [[12, 8.5, 8.5], [17.4, 8.5, 8.5], [20.4, 5, 5], [22.6, 0.8, 0.8]], 8, DOME);
  }
  modern(out, 0);
}

function build(out, detail) {
  hall(out, NORTH, 59, detail, true);
  hall(out, SOUTH, 59, detail, true);
  hall(out, EAST, 86.7, detail, false);
  hall(out, WEST, 86.7, detail, false);
  dome(out, detail);
  for (const x of [-1, 1]) for (const z of [-1, 1]) wing(out, x, z, detail);
  for (const s of [-1, 1]) {
    link(out, s, detail);
    pavilion(out, s, detail);
  }
  modern(out, detail);
}

const OVER = ['stone', 'deck', 'copper', 'trim', 'glass'];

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

