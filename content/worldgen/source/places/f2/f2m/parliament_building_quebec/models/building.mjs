/**
 * Quebec's Parliament Building (Hôtel du Parlement, Eugène-Étienne Taché, 1877-1886), Quebec City.
 *
 * Four Second Empire wings round a courtyard, some 95 m on every side: grey limestone in three storeys under
 * a mansard roof with dormers, a mansarded tower at every corner, a domed pavilion in the middle of three
 * sides, and in the middle of the front the Jacques Cartier tower with its clock and iron crown. Bronze
 * figures from Quebec's history stand in the niches and before the piers of the front.
 *
 * Frame: the origin is the middle of the courtyard's block, +X north-east (the front, towards the old town),
 * +Z south-east (Grande Allée). Y = 0 is the ground at the front, 84.6 m in the World. Plan and roof heights
 * come from Canada's one-metre surface model (HRDEM), storeys from a photograph square to the front.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.92 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.66 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
};

const STONE = rgb('b7b3aa'),
  PALE = rgb('c9c6be'),
  SHADE = rgb('8b8880'),
  PLINTH = rgb('77756f');
const SLOPE = rgb('6d7572'),
  DOME = rgb('748079'),
  DECK = rgb('a9aeae'),
  SPIRE = rgb('93a0ad'),
  IRON = rgb('4b5150');
const GLASS = rgb('3b444c'),
  SASH = rgb('e4e2da'),
  BRONZE = rgb('38352f'),
  DOOR = rgb('7a4a2a'),
  GRANITE = rgb('4a5350'),
  GILT = rgb('cfcabd'),
  BLUE = rgb('1f5fae'),
  WHITE = rgb('f2f2ee');
const OVER = ['stone', 'lead', 'trim', 'glass'];

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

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

/** A clock face: dark dial, ring of hours and two hands. */
function dial(out, F, u, y, r, d, detail, { face = SHADE, gilt = GILT, slot = 'gilt', hour = 1.7 } = {}) {
  const n = [8, 10, 16, 28][detail];
  fan(out, 'glass', Array.from({ length: n }, (_, i) => F.P(u + r * Math.cos((i / n) * 6.28318), y + r * Math.sin((i / n) * 6.28318), d)), face);
  if (detail < 2) return;
  ring(out, F, u, y, r, d + 0.05, n, r * 0.1, gilt, slot);
  for (let i = 0; i < 12; i++) {
    const q = (i / 12) * 6.28318;
    strip(out, slot, F, [u + r * 0.66 * Math.sin(q), y + r * 0.66 * Math.cos(q)], [u + r * 0.88 * Math.sin(q), y + r * 0.88 * Math.cos(q)], d + 0.05, r * 0.08, gilt);
  }
  for (const [q, l] of [[hour, 0.5], [0.4, 0.8]]) strip(out, slot, F, [u, y], [u + r * l * Math.sin(q), y + r * l * Math.cos(q)], d + 0.08, r * 0.08, gilt);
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

/** The outline of an opening from its left foot over the head to its right foot, as [u, y]; `rise` is the height of a segmental head, half a width makes it round. */
function hole(u, half, low, top, rise, n) {
  if (rise < 0.02 || n < 2) return [[u - half, low], [u - half, top], [u + half, top], [u + half, low]];
  const r = (half * half + rise * rise) / (2 * rise),
    a = Math.asin(Math.min(1, half / r));
  const over = Array.from({ length: n + 1 }, (_, i) => {
    const t = -a + (2 * a * i) / n;
    return [u + r * Math.sin(t), top - r + r * Math.cos(t)];
  });
  return [[u - half, low], ...over, [u + half, low]];
}

/**
 * A window or door in a wall: a dark pane from afar; nearby a frame round it, a sill and glazing bars.
 * `row` gives what the windows of one storey share.
 */
function win(out, F, u, { low, top, half, rise = 0, frame = 0.24, proud = 0.16, sill = true, bars = [1, 2], glass = GLASS, trim = PALE, sash = SASH, cap = 0, key = false }, detail, d = 0) {
  if (detail < 2) return flat(out, 'glass', F, u - half, u + half, low, top - rise * 0.35, d + 0.1, glass);
  const n = rise ? (detail === 3 ? (rise > half * 0.8 ? 8 : 4) : rise > half * 0.8 ? 4 : 0) : 0;
  const o = hole(u, half, low, top, rise, n);
  pane(out, 'glass', F, o, d + 0.04, glass);
  if (frame) {
    const w = hole(u, half + frame, low, top + frame, rise, n);
    band(out, 'trim', F, o, w, d + proud, trim);
    if (detail === 3) {
      reveal(out, 'trim', F, o, o, d + proud, d + 0.04, trim);
      reveal(out, 'trim', F, w, w, d, d + proud, trim);
    }
  }
  if (sill && detail === 3) course(out, F, u - half - frame - 0.08, u + half + frame + 0.08, low - 0.22, low, d + proud + 0.1, trim);
  else if (sill) flat(out, 'trim', F, u - half - frame - 0.08, u + half + frame + 0.08, low - 0.22, low, d + proud, trim);
  const t = detail === 3 ? 0.08 : 0.12,
    crown = top - rise;
  for (let i = 1; i <= bars[0]; i++) {
    const m = u - half + (2 * half * i) / (bars[0] + 1);
    flat(out, 'trim', F, m - t / 2, m + t / 2, low, crown + rise * (1 - ((m - u) / half) ** 2) * 0.96, d + 0.09, sash);
  }
  const rows = detail === 3 ? bars[1] : 0;
  for (let i = 1; i <= rows; i++) {
    const y = low + ((crown - low) * i) / (rows + (rise > 0.3 ? 0 : 1));
    flat(out, 'trim', F, u - half, u + half, y - t / 2, y + t / 2, d + 0.11, sash);
  }
  if (key && detail === 3) fbox(out, 'trim', F, u - 0.17, u + 0.17, top - 0.04, top + frame + 0.24, d, d + proud + 0.12, trim, { bottom: true });
  if (!cap) return;
  const w = half + frame + 0.2,
    y = top + frame + (key ? 0.24 : 0.1);
  if (detail === 3) course(out, F, u - w, u + w, y, y + cap, d + proud + 0.2, trim);
  else flat(out, 'trim', F, u - w, u + w, y, y + cap, d + proud + 0.04, trim);
}

/** The faces between two level rings of points (x, z), each turned to the side it is seen from: `up` for a roof, outward from `center` for a wall. */
function skirt(out, slot, a, ya, b, yb, color) {
  a.forEach((_, i) => {
    const j = (i + 1) % a.length;
    const p = [[a[i][0], ya, a[i][1]], [a[j][0], ya, a[j][1]], [b[j][0], yb, b[j][1]], [b[i][0], yb, b[i][1]]];
    const e = [1, 2].map((k) => [0, 1, 2].map((m) => p[k + (k === 2 ? 1 : 0)][m] - p[0][m]));
    const up = e[0][2] * e[1][0] - e[0][0] * e[1][2];
    quad4(out, slot, ...(up >= 0 ? p : p.reverse()), color);
  });
}
const box4 = ([x0, z0, x1, z1], g = 0) => [[x0 - g, z0 - g], [x1 + g, z0 - g], [x1 + g, z1 + g], [x0 - g, z1 + g]];
const grow = ([x0, z0, x1, z1], g, h = g) => [x0 - g, z0 - h, x1 + g, z1 + h];

/** A steep roof of several slopes on a rectangle: `profile` lists [height, how far in]; the top is closed flat. */
function steep(out, slot, rect, profile, color, { topColor = color, topSlot = slot, top = true } = {}) {
  profile.slice(1).forEach(([y, g], i) => {
    const [Y, G] = profile[i];
    const at = (k) => (Array.isArray(k) ? grow(rect, -k[0], -k[1]) : grow(rect, -k));
    hip(out, slot, at(G), Y, at(g), y, color, { top: top && i === profile.length - 2, topColor });
  });
}

/** The four fronts, each with u = 0 in its middle: street (north-east), Grande Allée, back, north-west. */
const EAST = facade([45.6, 0], [0, -1]);
const SOUTH = facade([0, 46.9], [1, 0]);
const WEST = facade([-45.4, 0], [0, 1]);
const NORTH = facade([0, -46.9], [-1, 0]);
const RING = [-45.4, -46.9, 45.6, 46.9];
const COURT = [-28, -29, 28, 29.5];
const EAVE = 21.3,
  TOP = 24.6;

/** What the windows of each storey have in common. */
const ROWS = [
  { low: 2, top: 5.9, half: 0.62, rise: 0.62, frame: 0.3, key: true, bars: [1, 2] },
  { low: 8.6, top: 12, half: 0.62, rise: 0.22, frame: 0.26, key: true, bars: [1, 2], cap: 0.16 },
  { low: 14.5, top: 17.5, half: 0.6, frame: 0.26, bars: [1, 1], cap: 0.2 },
];
const BANDS = [
  [0.95, 1.25, 0.16],
  [7.2, 7.7, 0.22],
  [13.3, 13.75, 0.2],
];

/** The three storeys of windows over one bay. */
function bay(out, F, u, detail, d, from = 0) {
  for (let i = from; i < 3; i++) win(out, F, u, detail === 3 ? ROWS[i] : { ...ROWS[i], cap: 0 }, detail, d);
  if (detail === 3) win(out, F, u, { low: 0.15, top: 0.8, half: 0.6, rise: 0.2, frame: 0, sill: false, bars: [1, 0] }, 2, d + 0.12);
}

/** The mouldings of a stretch of front and its cornice. */
function courses(out, F, a, b, detail, d) {
  if (detail < 2) return;
  for (const [y, Y, t] of BANDS) {
    if (detail === 3) fbox(out, 'trim', F, a, b, y, Y, d - 0.05, d + t, PALE, { bottom: true });
    else flat(out, 'trim', F, a, b, y, Y, d + 0.14, PALE);
  }
}

/** A dormer standing on the wall head: copper cheeks, a round head and a small sash. */
function dormer(out, F, u, detail, d, y = EAVE + 0.15) {
  if (detail === 0) return;
  if (detail === 1) return flat(out, 'trim', F, u - 0.55, u + 0.55, y + 0.3, y + 1.9, d - 0.1, PALE);
  fbox(out, 'lead', F, u - 0.95, u + 0.95, y, y + 1.9, d - 1.4, d - 0.2, SLOPE);
  const F2 = facade(F.P(0, 0, d - 0.2).filter((_, i) => i !== 1), F.along);
  win(out, F2, u, { low: y + 0.3, top: y + 1.8, half: 0.42, frame: 0.16, proud: 0.12, sill: false, bars: detail === 3 ? [1, 1] : [0, 0] }, detail, 0);
  const n = detail === 3 ? 6 : 3,
    p = hole(u, 1.05, y + 1.85, y + 2.5, 0.62, n);
  pane(out, 'lead', F, p, d - 0.12, SLOPE);
  for (let i = 0; i + 1 < p.length; i++) quad4(out, 'lead', F.P(...p[i], d - 0.12), F.P(...p[i + 1], d - 0.12), F.P(...p[i + 1], d - 1.7), F.P(...p[i], d - 1.7), SLOPE);
}

/** A bronze standing on a block before the front, or in a niche. */
function bronze(out, F, u, y, d, h, detail, niche = false) {
  if (detail < 2) return;
  const [x, , z] = F.P(u, 0, d + (niche ? 0.3 : 0.75));
  if (niche) {
    pane(out, 'trim', F, hole(u, 0.55, y - 0.1, y + h + 0.45, 0.55, detail === 3 ? 6 : 0), d + 0.03, SHADE);
    if (detail === 3) band(out, 'trim', F, hole(u, 0.55, y - 0.1, y + h + 0.45, 0.55, 6), hole(u, 0.75, y - 0.1, y + h + 0.65, 0.55, 6), d + 0.12, PALE);
    fbox(out, 'trim', F, u - 0.62, u + 0.62, y - 0.35, y, d - 0.05, d + 0.7, PALE, { bottom: true });
  } else fbox(out, 'trim', F, u - 0.5, u + 0.5, -1.2, y, d, d + 1.25, PALE);
  figure(out, 'lead', [x, z], y, h, BRONZE, detail === 3 ? 3 : 1);
}

function walls(out, detail) {
  extrude(out, 'stone', box4(RING), -3, EAVE, STONE, { holes: [box4(COURT)], top: false });
  // End sections, one bay wide pavilions in them and the middle blocks stand a little forward.
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      const [x0, x1] = x > 0 ? [31.4, 46.2] : [-46, -31.2],
        [z0, z1] = z > 0 ? [31.5, 47.5] : [-47.5, -31.5];
      abox(out, 'stone', [x0, -3, z0], [x1, EAVE, z1], STONE, { bottom: false });
    }
  if (detail) {
    skirt(out, 'stone', box4(grow(RING, 0.12)), 0.95, box4(grow(RING, 0.02)), 0.96, PLINTH);
  }
  for (const [F, w] of [[EAST, 14.7], [SOUTH, 8], [WEST, 7.6], [NORTH, 8]]) {
    fbox(out, 'stone', F, -w, w, -3, TOP + 0.6, -17, 0.6, STONE);
    const ends = F === EAST || F === WEST ? 47.5 : 46.1;
    for (const s of [-1, 1]) {
      const at = (a, b) => (s > 0 ? [a, b] : [-b, -a]);
      if (!detail) continue;
      // The dark foot of the walls.
      fbox(out, 'stone', F, ...at(w, 31.5), -3, 0.95, -0.2, 0.14, PLINTH);
      fbox(out, 'stone', F, ...at(31.5, ends + 0.14), -3, 0.95, -0.2, 0.74, PLINTH);
      courses(out, F, ...at(w, 31.5), detail, 0);
      courses(out, F, ...at(31.5, ends + 0.1), detail, 0.6);
      cornice(out, F, ...at(w, 31.5), EAVE - 1.1, EAVE + 0.1, 0.75, Math.min(detail, 2), { color: PALE });
      cornice(out, F, ...at(31.5, ends + 0.75), EAVE - 1.1, EAVE + 0.1, 0.75 + 0.6, Math.min(detail, 2), { color: PALE });
      if (detail > 1) for (const u of [31.9, 36, 43.6, ends - 0.5]) rib(out, 'stone', F, ...at(u - 0.4, u + 0.4), 0.95, EAVE - 1.1, 0.6, 0.78, PALE);
    }
    if (!detail) continue;
    fbox(out, 'stone', F, -w - 0.1, w + 0.1, -3, 0.95, 0.3, 0.74, PLINTH);
    courses(out, F, -w, w, detail, 0.6);
    cornice(out, F, -w, w, EAVE - 1.1, EAVE + 0.1, 1.2, Math.min(detail, 2), { color: PALE });
    cornice(out, F, -w, w, TOP - 0.2, TOP + 0.75, 1.1, Math.min(detail, 2), { color: PALE, ends: 0.5 });
  }
  if (!detail) return;
  const half = [47.5, 46.1, 47.5, 46.1];
  [EAST, SOUTH, WEST, NORTH].forEach((F, k) => {
    const wing = k === 0 ? [16.5, 19.7, 22.9, 26.1, 29.3] : [9.9, 12.8, 15.7, 18.6, 21.5, 24.4, 27.3, 30.2];
    const end = half[k] - 3;
    for (const s of [-1, 1]) {
      for (const u of wing) {
        bay(out, F, s * u, detail, 0);
        dormer(out, F, s * u, detail, 0);
      }
      for (const u of [33.9, 39.8, end + 0.2]) bay(out, F, s * u, detail, 0.6, k === 0 && u === 39.8 ? 1 : 0);
      for (const u of [33.9, end + 0.2]) dormer(out, F, s * u, detail, 0.6);
    }
    if (k === 0) return;
    // The middle pavilion: three bays and an attic storey.
    for (const u of [-4.6, 0, 4.6]) {
      bay(out, F, u, detail, 0.6, u === 0 ? 1 : 0);
      win(out, F, u, { low: 22.1, top: 24, half: 0.6, frame: 0.2, sill: false, bars: [1, 0] }, detail, 0.6);
    }
    if (detail > 1) win(out, F, 0, { low: 0.3, top: 5.6, half: 1.1, rise: 1.1, frame: 0.5, proud: 0.4, glass: DOOR, sill: false, bars: [1, 0], sash: SHADE }, detail, 0.6);
  });
}

/** The mansard: steep on both sides, almost flat between. */
function roofs(out, detail) {
  const a = grow(RING, 0.05),
    c = grow(COURT, 0.35);
  hip(out, 'lead', a, EAVE, grow(RING, -1.3), TOP, SLOPE, { top: false });
  skirt(out, 'lead', box4(grow(RING, -1.3)), TOP, box4(grow(RING, -8.6, -8.6)), TOP + 0.5, DECK);
  skirt(out, 'lead', box4(grow(COURT, 8.8, 8.8)), TOP + 0.5, box4(c), TOP - 0.6, DECK);
  extrude(out, 'stone', box4(c), EAVE - 0.5, TOP - 0.6, STONE, { holes: [box4(COURT)], top: false });
  skirt(out, 'trim', box4(c), TOP - 0.59, box4(COURT), TOP - 0.6, PALE);
  abox(out, 'lead', [28.8, TOP + 0.6, -14.5], [45.6, TOP + 0.8, 14.5], DECK, { bottom: false });
  // The ridge flat between the two slopes.
  const r0 = grow(RING, -8.6, -8.6),
    r1 = grow(COURT, 8.8, 8.8);
  if (r0[2] > r1[2] + 0.05) skirt(out, 'lead', box4(r0), TOP + 0.5, box4(r1), TOP + 0.5, DECK);
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      const rect = [x > 0 ? 31.4 : -46, z > 0 ? 31.5 : -47.5, x > 0 ? 46.2 : -31.2, z > 0 ? 47.5 : -31.5];
      steep(out, 'lead', rect, [[EAVE, -0.05], [TOP + 0.05, 1.2]], SLOPE, { topColor: DECK });
      corner(out, x * (x > 0 ? 42.8 : 42.6), z * 39.8, x, z, detail);
      // The bay with a round gable on the side fronts.
      const F = z > 0 ? SOUTH : NORTH,
        u = z > 0 ? x * 39.8 : -x * 39.8;
      gabled(out, F, u, 2.9, detail, 0.75);
    }
}

/** A stone attic with a window under a round pediment, standing on the cornice. */
function gabled(out, F, u, half, detail, d) {
  fbox(out, 'stone', F, u - half, u + half, EAVE, 24.9, d - 2.6, d, STONE);
  const n = [2, 4, 6, 10][detail],
    p = hole(u, half + 0.15, 24.85, 26.3, 1.4, n);
  pane(out, 'stone', F, p, d + 0.1, PALE);
  for (let i = 0; i + 1 < p.length; i++) quad4(out, 'trim', F.P(...p[i], d + 0.1), F.P(...p[i + 1], d + 0.1), F.P(...p[i + 1], d - 2.6), F.P(...p[i], d - 2.6), PALE);
  pane(out, 'stone', facade(F.P(0, 0, d - 2.6).filter((_, i) => i !== 1), F.along.map((v) => -v)), p.map(([a, y]) => [-a, y]).reverse(), 0, PALE);
  if (detail) win(out, F, u, { low: 22, top: 24.2, half: 0.6, rise: 0.3, frame: 0.3, sill: false, bars: [1, 1] }, detail, d);
  if (detail > 1) ring(out, F, u, 25.4, 0.4, d + 0.16, detail === 3 ? 10 : 6, 0.18, SHADE);
}

/** A corner tower: a stone attic, a steep roof and a heavy crest. */
function corner(out, cx, cz, x, z, detail) {
  const r = [cx - 3.5, cz - 3.45, cx + 3.5, cz + 3.45];
  abox(out, 'stone', [r[0], EAVE, r[1]], [r[2], 28.7, r[3]], STONE, { bottom: false });
  if (detail) {
    abox(out, 'trim', [r[0] - 0.4, 28.1, r[1] - 0.4], [r[2] + 0.4, 28.8, r[3] + 0.4], PALE);
    abox(out, 'trim', [r[0] - 0.18, 25.1, r[1] - 0.18], [r[2] + 0.18, 25.5, r[3] + 0.18], PALE);
  }
  const roof = grow(r, 0.15);
  steep(out, 'lead', roof, detail ? [[28.8, 0], [29.3, 0.55], [31.6, 1.05], [34.8, 1.6]] : [[28.7, 0], [35.6, 1.6]], SLOPE);
  if (!detail) return;
  steep(out, 'lead', grow(roof, -1.6), [[34.8, 0], [35, -0.28], [35.75, -0.28]], SLOPE);
  const fronts = [facade([cx, r[3]], [1, 0]), facade([cx, r[1]], [-1, 0]), facade([r[2], cz], [0, -1]), facade([r[0], cz], [0, 1])];
  const out1 = [z > 0 ? 0 : 1, x > 0 ? 2 : 3];
  fronts.forEach((F, i) => {
    // Round pediment and window on the attic, a little dormer in the roof.
    if (detail > 1) {
      const p = hole(0, 2.6, 26, 28.5, 1.9, detail === 3 ? 8 : 4);
      band(out, 'trim', F, p, hole(0, 2.95, 26, 28.85, 1.9, detail === 3 ? 8 : 4), 0.22, PALE);
      fbox(out, 'lead', F, -0.45, 0.45, 29.6, 31.7, -1.4, -0.42, SLOPE);
      flat(out, 'glass', F, -0.25, 0.25, 30, 31.2, -0.38, GLASS);
      if (detail === 3) {
        gable(out, F, 0, 0.6, 31.7, 0.7, -0.36, SLOPE, 'lead', -1.5);
        knob(out, F.P(0, 36, -1.3), 0.42, SLOPE, 'lead');
        for (const s of [-1, 1]) knob(out, F.P(s * 1.9, 36, -1.4), 0.3, SLOPE, 'lead');
      }
    }
    if (out1.includes(i) || detail > 1) win(out, F, 0, { low: 22.6, top: 25, half: 0.55, frame: 0.26, sill: true, bars: [1, 1] }, detail, 0);
    if (detail > 1) for (const s of [-1, 1]) rib(out, 'trim', F, s * 2.9 - 0.4, s * 2.9 + 0.4, 21.4, 28.1, 0, 0.14, PALE);
  });
  if (detail > 1) lathe(out, 'lead', [cx, cz], [[35.75, 0.09, 0.09], [41.3, 0.05, 0.05]], 4, IRON);
}

/** The bulging four-sided domes over the middles of three sides, with their clock and chimneys. */
function domes(out, detail) {
  for (const [rect, F, w] of [
    [[-8, 29.9, 8, 47.5], SOUTH, 8],
    [[-8, -47.5, 8, -29.9], NORTH, 8],
    [[-46, -7.6, -28.4, 7.6], WEST, 7.6],
  ]) {
    const p = detail > 1 ? [[25.3, 0.1], [27, 0.45], [28.7, 1.1], [30.3, 2], [31.7, 3.2], [32.7, 4.5]] : detail ? [[25.3, 0.1], [28.4, 1], [31.2, 2.7], [32.7, 4.5]] : [[25.2, 0.1], [29.5, 1.4], [32.7, 4.5]];
    steep(out, 'lead', rect, p, DOME);
    if (!detail) continue;
    steep(out, 'lead', grow(rect, -4.5), [[32.7, 0], [32.9, -0.3], [33.3, -0.3]], SLOPE);
    for (const s of [-1, 1]) {
      const u = s * (w - 1.4);
      fbox(out, 'lead', F, u - 0.75, u + 0.75, 25.3, 33.6, -11, -7.6, SLOPE);
      fbox(out, 'lead', F, u - 0.95, u + 0.95, 33.2, 34, -11.2, -7.4, SLOPE, { bottom: true });
    }
    // Clock dormer.
    fbox(out, 'lead', F, -1.3, 1.3, 25.4, 28.4, -2.6, 0.2, SLOPE);
    gable(out, F, 0, 1.5, 28.4, 1, 0.3, SLOPE, 'lead', -2.9);
    if (detail > 1) dial(out, F, 0, 27, 0.75, 0.26, detail, { face: WHITE, gilt: SHADE, slot: 'trim' });
    if (detail === 3) for (const s of [-1, 1]) lathe(out, 'trim', F.P(s * (w - 0.5), 0, 0.1).filter((_, i) => i !== 1), [[25.3, 0.5, 0.5], [26, 0.6, 0.6], [26.2, 0.35, 0.35], [27.3, 0.05, 0.05]], 6, PALE);
  }
}

/** The courtyard: plain walls of windows, a rear wing behind the tower and the low hall between them. */
function court(out, detail) {
  abox(out, 'stone', [17.6, -3, -6.4], [28.6, TOP - 0.8, 6.4], STONE, { bottom: false });
  abox(out, 'lead', [17.4, TOP - 0.8, -6.6], [28.6, TOP - 0.45, 6.6], DECK);
  abox(out, 'stone', [-11.8, -3, -19.6], [-2, 14.2, 14.5], STONE, { bottom: false });
  abox(out, 'lead', [-12, 14.2, -19.8], [-2, 14.6, 14.7], DECK);
  abox(out, 'stone', [-2, -3, -13.6], [13.6, 16.6, 14.3], STONE, { bottom: false });
  abox(out, 'lead', [-2.2, 16.6, -13.8], [13.8, 17.1, 14.5], DECK);
  abox(out, 'stone', [13.6, -3, -5], [17.6, 13.4, 5], STONE, { bottom: false });
  abox(out, 'lead', [13.6, 13.4, -5.2], [17.6, 13.8, 5.2], DECK);
  abox(out, 'stone', [-4.6, -3, -30], [-1.8, 12.4, -19.6], STONE, { bottom: false });
  // The covered bridge to the next building.
  abox(out, 'stone', [-3.4, -3, -60.3], [2.6, 13.4, -47], STONE, { bottom: false });
  hip(out, 'lead', [-3.7, -60.4, 2.9, -47], 13.4, [-0.6, -60.4, -0.2, -47], 14.9, DOME, { sides: 'ew' });
  for (const [z, s] of [[-60.3, -1], [-47.2, 1]]) if (s < 0) gable(out, facade([-0.4, z], [-1, 0]), 0, 3, 13.4, 1.45, 0, STONE, 'stone', -0.3);
  if (!detail) return;
  for (const [x, s] of [[-3.4, 1], [2.6, -1]]) {
    const F = facade([x, -53.6], [0, s]);
    flat(out, 'glass', F, -2.6, 2.6, 0, 5.4, 0.06, SHADE);
    for (const u of [-3.2, 0, 3.2]) win(out, F, u, { low: 8.6, top: 11.8, half: 0.62, frame: 0.26, bars: [1, 1] }, detail, 0);
  }
  for (const [F, half] of [
    [facade([0, 29.5], [-1, 0]), 28],
    [facade([0, -29], [1, 0]), 28],
    [facade([28, 0], [0, 1]), 29],
    [facade([-28, 0], [0, -1]), 29],
  ]) {
    const n = 16;
    for (let i = 0; i < n; i++) {
      const u = -half + 1.9 + ((2 * half - 3.8) * i) / (n - 1);
      if (F.normal[0] < -0.5 && Math.abs(u) < 7.4) continue;
      for (const [k, r] of ROWS.entries())
        if (detail > 2) win(out, F, u, { ...r, frame: 0.18, cap: 0, key: false, sill: false }, 2, 0);
        else if (k || detail > 1) win(out, F, u, r, 1, 0);
    }
  }
  if (detail < 3) return;
  for (const [F, half, y] of [
    [facade([-11.8, -2.5], [0, 1]), 15.5, 14],
    [facade([-7, 14.5], [1, 0]), 4, 14],
    [facade([6, 14.3], [1, 0]), 6.5, 16],
    [facade([6, -13.6], [-1, 0]), 6.5, 16],
  ])
    for (let u = -half + 1.2; u < half - 0.5; u += 2.9) for (const low of [2, 8.2]) win(out, F, u, { low, top: Math.min(y - 1, low + 3), half: 0.6, frame: 0.18, sill: false, bars: [1, 1] }, 2, 0);
}

/** The Jacques Cartier tower in the middle of the front. */
function tower52(out, detail) {
  const cx = 46.25,
    h = 4.75;
  const box = (g, y, Y, slot = 'stone', color = STONE, bottom = true) => abox(out, slot, [cx - h - g, y, -h - g], [cx + h + g, Y, h + g], color, { bottom });
  box(0, -3, 43.8, 'stone', STONE, false);
  box(0.14, -3, 0.95, 'stone', PLINTH, false);
  const fronts = [facade([cx + h, 0], [0, -1]), facade([cx, h], [1, 0]), facade([cx, -h], [-1, 0]), facade([cx - h, 0], [0, 1])];
  for (const [y, Y, g] of detail > 1 ? [[7.2, 7.7, 0.25], [13.3, 13.75, 0.2], [18.9, 19.3, 0.2], [21.3, 22.3, 0.7], [27, 27.9, 0.7], [32.7, 33.2, 0.4], [37.2, 38, 0.7], [43.2, 44, 0.7]] : detail ? [[21.4, 22.3, 0.6], [27, 27.9, 0.6], [37.2, 38, 0.6], [43.2, 44, 0.6]] : [[27, 27.9, 0.5], [43, 44, 0.6]]) box(g, y, Y, 'trim', PALE);
  box(-0.1, 43.9, 46.6);
  // Roof, crest and crown.
  const roof = [cx - h - 0.1, -h - 0.1, cx + h + 0.1, h + 0.1];
  steep(out, 'lead', grow(roof, -0.45), detail > 1 ? [[46.6, 0], [47.2, 0.45], [50.4, 1.15], [54, 1.95]] : [[46.6, 0], [54, 1.95]], SPIRE);
  steep(out, 'lead', grow(roof, -2.4), [[54, 0], [54.3, -0.3], [55.4, -0.3]], SPIRE);
  const turrets = [-1, 1].flatMap((a) => [-1, 1].map((b) => [cx + a * (h - 0.15), b * (h - 0.15)]));
  for (const c of turrets) {
    const n = [4, 4, 7, 14][detail];
    lathe(out, 'stone', c, detail > 2 ? [[33.4, 0.3, 0.3], [35.2, 1, 1], [35.8, 1.2, 1.2], [37.2, 1.2, 1.2], [37.21, 1.45, 1.45], [38, 1.45, 1.45], [38.01, 1.1, 1.1], [43.2, 1.1, 1.1], [43.21, 1.4, 1.4], [44, 1.4, 1.4], [44.01, 1.1, 1.1], [46.2, 1.1, 1.1], [46.21, 1.25, 1.25], [46.8, 1.25, 1.25], [47.8, 0.85, 0.85], [48.8, 0.28, 0.28], [49, 0.3, 0.3], [50, 0.04, 0.04]] : detail ? [[34, 0.4, 0.4], [35.4, 1.15, 1.15], [37.2, 1.15, 1.15], [37.3, 1.4, 1.4], [38, 1.1, 1.1], [43.2, 1.1, 1.1], [44, 1.4, 1.4], [44.1, 1.1, 1.1], [46.8, 1.15, 1.15], [49.6, 0, 0]] : [[34, 0.4, 0.4], [35.4, 1.15, 1.15], [46.8, 1.15, 1.15], [49.6, 0, 0]], n, PALE);
  }
  if (!detail) {
    lathe(out, 'lead', [cx, 0], [[55.4, 1.7, 1.7], [59, 1.6, 1.6], [60.8, 0.2, 0.2]], 6, IRON, { capBottom: false });
    beam(out, 'lead', [cx, 60.5, 0], [cx, 69.3, 0], 0.4, 0.4, IRON);
    return;
  }
  crown(out, cx, detail);
  fronts.forEach((F, k) => {
    const wide = { half: 0.72, frame: 0.3, bars: [1, 2] };
    if (k < 3) {
      if (k) win(out, F, k === 1 ? 2 : -2, { ...wide, low: 2.2, top: 5.8, rise: 0.72 }, detail);
      const u = k === 0 ? 0 : k === 1 ? 2 : -2;
      win(out, F, u, { ...wide, low: k ? 8.7 : 8.2, top: k ? 12 : 12.8, rise: 0.3 }, detail);
      win(out, F, u, { ...wide, low: 14.5, top: 17.7 }, detail);
      win(out, F, u, { ...wide, low: 23.1, top: 25.8 }, detail);
      if (detail > 1 && k) win(out, F, -u, { ...wide, low: 23.1, top: 25.8 }, detail);
    }
    win(out, F, 0, { ...wide, low: 28.8, top: 32, rise: 0.7 }, detail);
    if (detail > 1) for (const s of [-1.9, 1.9]) win(out, F, s, { low: 28.9, top: 31.6, half: 0.5, rise: 0.5, frame: 0.2, bars: [1, 1] }, detail);
    win(out, F, 0, { low: 39.2, top: 42.2, half: 0.62, rise: 0.62, frame: 0.3, bars: [1, 2], cap: detail === 3 ? 0.2 : 0 }, detail);
    dial(out, F, 0, 35.2, 1.05, 0.18, detail, { face: SHADE, gilt: WHITE, slot: 'trim' });
    if (detail > 1) {
      ring(out, F, 0, 35.2, 1.3, 0.24, detail === 3 ? 16 : 8, 0.3, PALE);
      for (const s of [-1, 1]) rib(out, 'stone', F, s * 4.2 - 0.5, s * 4.2 + 0.5, 0.95, 33, 0, 0.16, PALE);
      for (const s of [-1, 1]) flat(out, 'trim', F, s * 2.3 - 0.6, s * 2.3 + 0.6, 39.4, 42, 0.1, PALE);
      // The shield over each front and a dormer in the roof behind it.
      const p = hole(0, 1.7, 44, 48.2, 1.6, detail === 3 ? 8 : 4);
      pane(out, 'trim', F, p, 0.3, PALE);
      for (let i = 0; i + 1 < p.length; i++) quad4(out, 'trim', F.P(...p[i], 0.3), F.P(...p[i + 1], 0.3), F.P(...p[i + 1], -0.8), F.P(...p[i], -0.8), PALE);
      dial(out, F, 0, 45.9, 0.8, 0.36, Math.min(2, detail), { face: SHADE, gilt: WHITE, slot: 'trim' });
      fbox(out, 'lead', F, -0.55, 0.55, 48.4, 51, -2.2, -1, SPIRE);
      flat(out, 'glass', F, -0.3, 0.3, 49.2, 50.6, -0.94, GLASS);
      gable(out, F, 0, 0.75, 51, 0.8, -0.9, SPIRE, 'lead', -2.4);
    }
  });
  const F = fronts[0];
  if (detail > 1) {
    // The porch: two pairs of dark granite columns under a balcony, a bronze group before the door.
    fbox(out, 'trim', F, -3.6, 3.6, 6.4, 7.7, -0.05, 1.7, PALE, { bottom: true });
    fbox(out, 'trim', F, -3.9, 3.9, 7.4, 7.8, -0.05, 2, PALE, { bottom: true });
    fbox(out, 'trim', F, -3.8, 3.8, -2, 0.9, -0.05, 1.9, SHADE);
    flight(out, 'trim', F, -2, 2, -1.2, 0.9, 1.9, 4.4, detail === 3 ? 5 : 3, SHADE);
    for (const s of [-1, 1]) for (const q of [1.75, 2.75]) column(out, F.P(s * q, 0, 1.15).filter((_, i) => i !== 1), 0.3, 0.9, 6.4, detail === 3 ? 2 : 1, { order: 'doric', color: GRANITE, slot: 'lead', cap: PALE });
    win(out, F, 0, { low: 0.9, top: 5.4, half: 1.1, rise: 1.1, frame: 0.35, sill: false, glass: DOOR, sash: SHADE, bars: [1, 0] }, detail, 0);
    for (const s of [-1, 1]) for (const [y, h] of [[8.4, 2.9], [14.7, 3]]) bronze(out, F, s * 2.1, y, 0, h, detail, true);
  } else flat(out, 'glass', F, -1.2, 1.2, 0.9, 5.4, 0.1, GRANITE);
}

/** The iron crown on the tower, its flagpole and the Fleurdelisé. */
function crown(out, cx, detail) {
  const y = 55.4,
    n = 8;
  const at = (i, r, h) => {
    const a = ((i + 0.5) / n) * 2 * Math.PI;
    return [cx + r * Math.cos(a), h, r * Math.sin(a)];
  };
  const t = detail === 3 ? 0.13 : detail === 2 ? 0.17 : 0.3;
  for (let i = 0; i < n; i++) {
    if (detail === 1 && i % 2) continue;
    beam(out, 'lead', at(i, 2, y), at(i, 2, y + 3.6), t, t, IRON);
    beam(out, 'lead', at(i, 1.9, y + 2.4), at(i, 1.45, y + 4.4), t, t, IRON);
    beam(out, 'lead', at(i, 1.45, y + 4.4), [cx, y + 5.4, 0], t, t, IRON);
    if (detail === 3) knob(out, at(i, 2, y + 3.8), 0.24, IRON, 'lead');
  }
  for (const h of detail > 1 ? [0.5, 1.3, 2.4] : [2.2])
    for (let i = 0; i < n; i++) beam(out, 'lead', at(i, 2, y + h), at(i + 1, 2, y + h), t, t, IRON);
  lathe(out, 'lead', [cx, 0], [[y, 0.16, 0.16], [69.3, 0.08, 0.08]], detail > 1 ? 6 : 4, IRON);
  if (detail < 2) return;
  const F = facade([cx, 0], [0, 1]);
  const L = 3.4,
    [a, b] = [65.6, 68];
  for (const [u, U, v, V, c] of [[0.1, L * 0.38, a, a + 0.9, BLUE], [L * 0.62, L, a, a + 0.9, BLUE], [0.1, L * 0.38, b - 0.9, b, BLUE], [L * 0.62, L, b - 0.9, b, BLUE], [0.1, L, a + 0.9, b - 0.9, WHITE], [L * 0.38, L * 0.62, a, a + 0.9, WHITE], [L * 0.38, L * 0.62, b - 0.9, b, WHITE]]) {
    flat(out, 'trim', F, u, U, v, V, 0.02, c);
    quad4(out, 'trim', F.P(U, v, -0.02), F.P(u, v, -0.02), F.P(u, V, -0.02), F.P(U, V, -0.02), c);
  }
}

/** Beside the tower: an attic with niches under round gables, doors in the end pavilions, bronzes along the front. */
function front(out, detail) {
  for (const s of [-1, 1]) {
    for (const u of [7.2, 11.7]) {
      if (detail) bay(out, EAST, s * u, detail, 0.6);
      if (detail) win(out, EAST, s * u, { low: 21.9, top: 24.1, half: 0.55, frame: 0.2, bars: [1, 1] }, detail, 0.6);
    }
    for (const [y, h] of [[2.2, 2.4], [8.7, 2.5], [14.6, 2.4], [21.9, 2]]) bronze(out, EAST, s * 9.45, y, 0.6, h, detail, true);
    // Round gable and allegorical bronze group over the attic.
    const p = hole(s * 9.5, 1.9, 25.3, 26.6, 1.25, [2, 3, 5, 8][detail]);
    pane(out, 'trim', EAST, p, 0.9, PALE);
    for (let i = 0; i + 1 < p.length; i++) quad4(out, 'trim', EAST.P(...p[i], 0.9), EAST.P(...p[i + 1], 0.9), EAST.P(...p[i + 1], -0.6), EAST.P(...p[i], -0.6), PALE);
    if (detail > 1) for (const q of [-0.9, 0, 0.9]) figure(out, 'lead', EAST.P(s * 9.5 + q, 0, 0.1).filter((_, i) => i !== 1), q ? 26 : 26.5, q ? 1.6 : 2.1, BRONZE, 2);
    if (detail === 3) lathe(out, 'trim', EAST.P(s * 14, 0, 0).filter((_, i) => i !== 1), [[25.3, 0.45, 0.45], [26, 0.45, 0.45], [27, 0.05, 0.05]], 6, PALE);
    // The end pavilions' doors.
    if (detail > 1) {
      fbox(out, 'trim', EAST, s * 39.8 - 1.9, s * 39.8 + 1.9, -1.2, 6.9, 0.5, 1, PALE);
      win(out, EAST, s * 39.8, { low: 0.9, top: 5.6, half: 0.95, rise: 0.95, frame: 0.35, sill: false, glass: DOOR, sash: SHADE, bars: [1, 0] }, detail, 1);
      flight(out, 'trim', EAST, s * 39.8 - 2.2, s * 39.8 + 2.2, -1.2, 0.8, 1, 3, detail === 3 ? 4 : 2, SHADE);
    }
    // Bronzes standing before the piers between the windows.
    for (const u of [18.1, 21.3, 24.5, 27.7]) bronze(out, EAST, s * u, 2, 0, 2.5, detail);
  }
}

function skyline(out) {
  walls(out, 0);
  roofs(out, 0);
  domes(out, 0);
  court(out, 0);
  tower52(out, 0);
  // The storeys, as one dark strip each between the projecting parts.
  const WINDOWS = rgb('96938b');
  for (const [F, w] of [[EAST, 15], [SOUTH, 8.4], [WEST, 8], [NORTH, 8.4]])
    for (const r of ROWS) for (const s of [-1, 1]) flat(out, 'glass', F, s > 0 ? w : -31.3, s > 0 ? 31.3 : -w, r.low, r.top, 0.12, WINDOWS);
}

function build(out, detail) {
  walls(out, detail);
  roofs(out, detail);
  domes(out, detail);
  court(out, detail);
  tower52(out, detail);
  front(out, detail);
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

