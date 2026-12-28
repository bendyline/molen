/**
 * Metropolitan Cathedral of Chihuahua (Catedral de la Santa Cruz, 1725-1760), on the Plaza de Armas.
 *
 * The great baroque church of Mexico's north, in rose-coloured quarry stone: a carved front of two tiers of
 * twisted and fluted columns with the apostles in their niches, an octagonal window and a gable with a clock
 * under an openwork arch, between two plain walls that carry open bell towers of three stages, 39.5 m to
 * their crosses. Behind it stand the nave between lower aisles with balustrades, carved portals on both
 * sides, the white dome over the crossing and the chapel of the Christ of Mapimi with its bell arch.
 *
 * Frame: the origin lies on the church's axis at the middle of its length, +Z out of the front towards the
 * Plaza de Armas (north-east), +X on the right of somebody facing the front (north-west, Calle Libertad).
 * Y = 0 is the paving round the church. The plan is OpenStreetMap's; heights and bays of the front come from
 * a photograph fitted to its mapped width.
 */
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
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.93 },
  lime: { slot: 'roof', graph: 'stucco', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.5 },
  leaf: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.95 },
  paving: { slot: 'trim', graph: 'concrete_plain', roughness: 0.96 },
};

const STONE = rgb('bfa28c'),
  WALL = rgb('c9b098'),
  ROSE = rgb('c0a08d'),
  PALE = rgb('b99a84'),
  SHADE = rgb('8f7362'),
  CARVED = rgb('a88a75');
const LIME = rgb('cdb9a2'),
  ROOF = rgb('b9a893'),
  TILE = rgb('e3e3df');
const GLASS = rgb('3d4347'),
  SASH = rgb('5b5047'),
  DARK = rgb('342c27'),
  WOOD = rgb('84603c'),
  WOODS = rgb('6b4c30'),
  IRON = rgb('3c5147'),
  BRONZE = rgb('4a4a40'),
  GILT = rgb('a98d55');
const PAVE = [rgb('a59c92'), rgb('9e958b'), rgb('aca399')],
  BANDS = rgb('8d847b'),
  LEAF = [rgb('6f8450'), rgb('667a49'), rgb('7a8e58')],
  TRUNK = rgb('78664f');
const OVER = ['stone', 'trim', 'lime', 'glass', 'leaf'];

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
  const n = rise ? (detail === 3 ? (rise > half * 0.8 ? 8 : 4) : rise > half * 0.8 ? 3 : 0) : 0;
  const o = hole(u, half, low, top, rise, n);
  pane(out, 'glass', F, o, d + 0.04, glass);
  if (frame && detail === 2 && !rise) flat(out, 'trim', F, u - half - frame, u + half + frame, low, top + frame, d + 0.02, trim);
  else if (frame) {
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

/** Half the front's width, its plane, and the heights of its wall, aisles and nave. */
const W = 12.85,
  Z = 28.5,
  TOP = 17.8,
  AISLE = 10.2,
  NAVE = 15.6;
const FRONT = facade([0, Z], [1, 0]);
/** The sides seen square on: `u` runs along the wall; `s` is -1 for the south-east side, 1 for the north-west. */
const sideAt = (s, x = W) => facade([s * x, 0], [0, -s]);

/** A column of the portals: base, shaft with a carved lower part under a ring, and capital. */
function post(out, x, z, r, y, Y, detail, { twist = false, color = PALE } = {}) {
  if (detail < 3) return lathe(out, 'trim', [x, z], [[y, r * 1.1, r * 1.1], [Y, r, r]], detail > 1 ? 5 : 4, color, { capTop: false });
  const h = Y - y,
    mid = y + h * 0.36;
  const layers = [[y, r * 1.35, r * 1.35], [y + 0.2, r * 1.35, r * 1.35], [y + 0.28, r * 1.04, r * 1.04], [mid - 0.1, r * 1.04, r * 1.04], [mid, r * 1.24, r * 1.24], [mid + 0.12, r, r]];
  if (twist) for (let i = 1; i < 6; i++) layers.push([mid + 0.12 + (h * 0.52 * i) / 6, r * (i % 2 ? 1.12 : 0.92), r * (i % 2 ? 1.12 : 0.92)]);
  layers.push([Y - h * 0.11, r * 0.94, r * 0.94], [Y - 0.08, r * 1.4, r * 1.4], [Y, r * 1.4, r * 1.4]);
  lathe(out, 'trim', [x, z], layers, 8, color, { capTop: false });
}

/** A field of carved foliage: a darker ground with raised leaves over it. */
function carving(out, F, a, b, y, Y, d, detail, step = 0.55) {
  flat(out, 'trim', F, a, b, y, Y, d, detail > 1 ? SHADE : CARVED);
  if (detail < 3) return;
  const nx = Math.max(1, Math.round((b - a) / step)),
    ny = Math.max(1, Math.round((Y - y) / step)),
    w = ((b - a) / nx) * 0.42,
    h = ((Y - y) / ny) * 0.42;
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < ny; j++) {
      const u = a + ((b - a) * (i + 0.5)) / nx,
        v = y + ((Y - y) * (j + 0.5)) / ny,
        k = (i + j) % 2 ? 1 : 0.62;
      const c = F.P(u, v, d + 0.13),
        p = [F.P(u - w * k, v, d + 0.01), F.P(u, v - h, d + 0.01), F.P(u + w * k, v, d + 0.01), F.P(u, v + h, d + 0.01)];
      for (let q = 0; q < 4; q++) tri(out, 'trim', p[q], p[(q + 1) % 4], c, PALE);
    }
}

/** A round-headed niche with a saint in it. */
function niche(out, F, u, y, h, d, detail, half = 0.55) {
  const o = hole(u, half, y, y + h, half, detail === 3 ? 5 : 2);
  pane(out, 'trim', F, o, d + 0.03, detail > 2 ? SHADE : DARK);
  if (detail < 3) return;
  band(out, 'trim', F, o, hole(u, half + 0.14, y, y + h + 0.14, half + 0.14, 5), d + 0.1, PALE);
  fbox(out, 'trim', F, u - half, u + half, y - 0.28, y, d - 0.05, d + 0.38, PALE, { bottom: true });
  const p = F.P(u, 0, d + 0.18);
  figure(out, 'trim', [p[0], p[2]], y, h * 0.86, CARVED, 2);
}

/** A finial of the parapets: a square foot and a stone flame. */
function flame(out, x, z, y, h, detail, r = 0.42) {
  if (detail === 3) {
    abox(out, 'trim', [x - r, y, z - r], [x + r, y + h * 0.34, z + r], PALE, { bottom: false });
    lathe(out, 'trim', [x, z], [[y + h * 0.34, r * 1.3, r * 1.3], [y + h * 0.42, r * 0.6, r * 0.6], [y + h * 0.62, r * 0.75, r * 0.75], [y + h * 0.8, r * 0.3, r * 0.3], [y + h * 0.88, r * 0.4, r * 0.4], [y + h, 0, 0]], 5, PALE);
  } else lathe(out, 'trim', [x, z], [[y, r * 1.2, r * 1.2], [y + h, 0, 0]], 4, PALE);
}

/** A cross of wrought iron. */
function cross(out, [x, z], y, h, detail, along = [1, 0]) {
  if (!detail) return;
  const w = detail > 1 ? 0.05 : 0.09,
    F = facade([x, z], along);
  fbox(out, 'glass', F, -w, w, y, y + h, -w, w, DARK);
  fbox(out, 'glass', F, -h * 0.27, h * 0.27, y + h * 0.58, y + h * 0.58 + 2 * w, -w, w, DARK, { bottom: true });
  if (detail === 3) for (const s of [-1, 1]) strip(out, 'glass', F, [-h * 0.2 * s, y + h * 0.42], [h * 0.2 * s, y + h * 0.8], 0, 0.05, DARK);
}

/** One stage of a belfry: four walls each with two round-headed openings, columns between them and a cornice. */
function belfry(out, c, half, y, Y, detail, { plinth = 1, bells = false, r = 0.26 }) {
  const t = half * 0.17,
    open = (half - t * 1.6) / 2 - r * 0.7;
  const low = y + plinth,
    spring = Y - 1.05 - open;
  if (detail < 2) {
    abox(out, 'trim', [c[0] - half, y, c[1] - half], [c[0] + half, Y, c[1] + half], PALE, { bottom: false });
    for (const a of [[1, 0], [0, -1], [-1, 0], [0, 1]]) {
      const F = facade([c[0] - a[1] * half, c[1] + a[0] * half], a);
      if (detail) for (const s of [-1, 1]) flat(out, 'glass', F, s * half * 0.42 - open, s * half * 0.42 + open, low, spring + open * 0.7, 0.05, DARK);
    }
    return;
  }
  // The stepped foot, the head and the cornice.
  const slab = (g, a, b, color = PALE) => abox(out, 'trim', [c[0] - half - g, a, c[1] - half - g], [c[0] + half + g, b, c[1] + half + g], color, { bottom: false });
  slab(0.42, y, y + plinth * 0.5);
  slab(0.18, y + plinth * 0.5, low);
  for (const a of [[1, 0], [0, -1], [-1, 0], [0, 1]]) {
    const n = [-a[1], a[0]],
      F = facade([c[0] + n[0] * half, c[1] + n[1] * half], a),
      G = facade([c[0] + n[0] * (half - t), c[1] + n[1] * (half - t)], [-a[0], -a[1]]);
    const holes = [-1, 1].map((s) => ({ u: s * (open + r * 1.5), half: open, spring }));
    if (detail === 3) {
      arcade(out, 'trim', F, -half, half, low, Y - 0.9, holes, 0, t, 3, STONE, SHADE);
      arcade(out, 'trim', G, -half + t, half - t, low, Y - 0.9, holes, 0, 0.01, 3, SHADE);
    } else {
      flat(out, 'trim', F, -half, half, low, Y - 0.9, 0, STONE);
      for (const h of holes) pane(out, 'glass', F, hole(h.u, open, low, spring + open, open, 2), 0.05, DARK);
    }
    for (const u of [0, ...[-1, 1].map((s) => s * (2 * open + r * 3)), ...(detail === 3 ? [-1, 1].map((s) => s * (half - r * 0.8)) : [])]) {
      const p = F.P(u, 0, r * 0.75);
      post(out, p[0], p[2], r, low, Y - 0.95, detail, { twist: true });
    }
    if (detail === 3) for (const h of holes) for (const v of [0.35, 0.95]) fbox(out, 'glass', F, h.u - open, h.u + open, low + v, low + v + 0.05, -t * 0.5, -t * 0.5 + 0.05, DARK, { bottom: true });
    if (detail === 3 && bells)
      for (const h of holes) {
        const p = F.P(h.u, 0, -t * 0.6),
          b = spring + open * 0.5;
        lathe(out, 'glass', [p[0], p[2]], [[b - 1.5, 0.56, 0.56], [b - 1.25, 0.42, 0.42], [b - 0.5, 0.3, 0.3], [b - 0.3, 0.1, 0.1], [b + 0.3, 0.05, 0.05]], 8, BRONZE, { capBottom: true });
      }
  }
  slab(0.12, Y - 0.95, Y - 0.6);
  slab(0.62, Y - 0.6, Y - 0.32);
  slab(0.42, Y - 0.32, Y, SHADE);
  if (detail === 3) {
    fan(out, 'trim', [[-1, -1], [-1, 1], [1, 1], [1, -1]].map(([a, b]) => [c[0] + a * (half - 0.1), low + 0.02, c[1] + b * (half - 0.1)]), SHADE);
    for (const a of [-1, 1]) for (const b of [-1, 1]) flame(out, c[0] + a * (half + 0.1), c[1] + b * (half + 0.1), Y, 1.05, 2, 0.26);
  }
}

/** A tower: a plain wall with two small windows, and the open belfry over it. */
function tower(out, s, detail) {
  const x0 = 3.6,
    c = [s * 8.2, Z - 4.65];
  abox(out, 'stone', [Math.min(s * x0, s * W), 0, Z - 9.3], [Math.max(s * x0, s * W), TOP, Z], ROSE, { bottom: false });
  belfry(out, c, 3.35, TOP, 25.6, detail, { plinth: 1.7, bells: true, r: 0.32 });
  belfry(out, c, 2.65, 25.6, 32, detail, { plinth: 1.1, r: 0.26 });
  belfry(out, c, 1.9, 32, 36, detail, { plinth: 0.7, r: 0.18 });
  lathe(out, 'lime', c, [[36, 1.75, 1.75], [36.9, 1.45, 1.45], [37.4, 0.6, 0.6]], [4, 6, 8, 12][detail], TILE);
  if (detail) lathe(out, 'trim', c, [[37.3, 0.45, 0.45], [38.1, 0.38, 0.38], [38.2, 0.55, 0.55], [38.7, 0, 0]], detail > 1 ? 8 : 4, PALE);
  cross(out, c, 38.5, 1.9, detail);
  if (!detail) return;
  const side = sideAt(s),
    back = facade([s * 8.2, Z - 9.3], [-1, 0]);
  if (detail === 1) return flat(out, 'trim', FRONT, Math.min(s * x0, s * W) - (s < 0 ? 0.3 : 0), Math.max(s * x0, s * W) + (s > 0 ? 0.3 : 0), 17, TOP, 0.35, PALE);
  for (const [F, a, b] of [[FRONT, s < 0 ? -W : 7.7, s < 0 ? -7.7 : W], [side, -s * (Z - 4.65) - 4.65, -s * (Z - 4.65) + 4.65], [back, -4.6, 4.6]]) {
    cornice(out, F, a, b, 17, 17.85, 0.6, detail === 3 ? 2 : 1, { blocks: 0, ends: 0.3 });
    if (F !== back) course(out, F, a, b, 0, 1.05, 0.18, PALE);
  }
  win(out, FRONT, s * 10.4, { low: 9.8, top: 11.1, half: 0.48, frame: 0.22, proud: 0.12, bars: [2, 2], glass: DARK }, detail);
  win(out, FRONT, s * 10.7, { low: 2.6, top: 4, half: 0.65, frame: 0.3, proud: 0.14, bars: [2, 2], glass: DARK }, detail);
}

const RAIN = [[-7.75, 16.2], [-6, 16.9], [-3.55, 20.3]];
/** The carved front: two tiers of six columns with saints between, the octagonal window, the gable and its clock. */
function portal(out, detail) {
  const F = FRONT;
  fbox(out, 'trim', F, -7.7, 7.7, 0, 16.2, -0.4, 0.3, STONE);
  // The gable: a slope up either side to a square shoulder, and the openwork arch over the clock.
  for (const s of [-1, 1])
    for (let i = 0; i + 1 < RAIN.length; i++) {
      const [[a, y], [b, Y]] = [RAIN[i], RAIN[i + 1]];
      for (const e of [0.3, -1]) quad4(out, 'trim', F.P(s * a, 16, e), F.P(s * b, 16, e), F.P(s * b, Y, e), F.P(s * a, y, e), STONE);
      quad4(out, 'trim', F.P(s * a, y, 0.55), F.P(s * b, Y, 0.55), F.P(s * b, Y, -1), F.P(s * a, y, -1), SHADE);
    }
  fbox(out, 'trim', F, -3.55, 3.55, 16, 19.5, -1, 0.3, STONE);
  const n = [3, 5, 8, 14][detail],
    arc = (r, k) => [r * Math.cos((k / n) * Math.PI), 19.3 + r * Math.sin((k / n) * Math.PI)];
  for (let k = 0; k < n; k++) {
    for (const e of [0.25, -0.75]) {
      if (detail > 1) quad4(out, 'trim', F.P(...arc(2.85, k), e), F.P(...arc(3.4, k), e), F.P(...arc(3.4, k + 1), e), F.P(...arc(2.85, k + 1), e), STONE);
      tri(out, 'trim', F.P(0, 19.3, e), F.P(...arc(detail > 1 ? 2.05 : 3.4, k), e), F.P(...arc(detail > 1 ? 2.05 : 3.4, k + 1), e), STONE);
    }
    for (const r of detail > 1 ? [3.4, 2.85, 2.05] : [3.4]) quad4(out, 'trim', F.P(...arc(r, k), 0.25), F.P(...arc(r, k + 1), 0.25), F.P(...arc(r, k + 1), -0.75), F.P(...arc(r, k), -0.75), r === 2.85 ? SHADE : PALE);
    if (detail === 3 && k) {
      // The little piers of the openwork.
      const q = (k / n) * Math.PI,
        [a, b] = [arc(2, k), arc(2.9, k)],
        w = 0.13;
      for (const e of [0.2, -0.7]) quad4(out, 'trim', F.P(a[0] - w * Math.sin(q), a[1] + w * Math.cos(q), e), F.P(b[0] - w * Math.sin(q), b[1] + w * Math.cos(q), e), F.P(b[0] + w * Math.sin(q), b[1] - w * Math.cos(q), e), F.P(a[0] + w * Math.sin(q), a[1] - w * Math.cos(q), e), PALE);
      for (const s of [-1, 1]) quad4(out, 'trim', F.P(a[0] - s * w * Math.sin(q), a[1] + s * w * Math.cos(q), 0.2), F.P(b[0] - s * w * Math.sin(q), b[1] + s * w * Math.cos(q), 0.2), F.P(b[0] - s * w * Math.sin(q), b[1] + s * w * Math.cos(q), -0.7), F.P(a[0] - s * w * Math.sin(q), a[1] + s * w * Math.cos(q), -0.7), SHADE);
    }
  }
  // The angel on the arch.
  const p = F.P(0, 0, -0.25);
  if (detail > 1) {
    abox(out, 'trim', [-0.45, 22.5, p[2] - 0.45], [0.45, 23.1, p[2] + 0.45], PALE, { bottom: false });
    figure(out, 'trim', [0, p[2]], 23.1, 2.2, CARVED, detail);
    for (const s of [-1, 1]) for (const e of [0.02, -0.02]) tri(out, 'trim', [s * 0.12, 24.2, p[2] - 0.2 + e], [s * 0.75, 25.4, p[2] - 0.35 + e], [s * 0.3, 24, p[2] - 0.25 + e], PALE);
    limb(out, 'glass', [0, 23, p[2] - 0.4], [0, 27.4, p[2] - 0.4], 0.04, 0.03, 4, IRON);
  } else lathe(out, 'trim', [0, p[2]], [[22.4, 0.5, 0.5], [25.2, 0, 0]], 4, PALE);
  dial(out, F, 0, 20.15, 0.95, 0.34, detail, { face: DARK, gilt: TILE, slot: 'glass' });
  const door = { low: 0.4, top: 6.7, half: 1.8, rise: 1.8, frame: 0.55, proud: 0.35, sill: false, bars: [0, 0], glass: WOODS };
  if (detail < 2) {
    flat(out, 'glass', F, -1.8, 1.8, 0, 6, 0.4, DARK);
    if (!detail) return;
    fan(out, 'glass', Array.from({ length: 6 }, (_, i) => F.P(1.3 * Math.cos(i * 1.0472), 12.6 + 1.3 * Math.sin(i * 1.0472), 0.4)), DARK);
    for (const s of [-1, 1]) for (const u of [2.9, 4.95, 7]) flat(out, 'trim', F, s * u - 0.4, s * u + 0.4, 0, 16, 0.75, PALE);
    for (const y of [8.4, 15.4]) fbox(out, 'trim', F, -7.8, 7.8, y, y + 0.7, 0, 1, SHADE, { bottom: true });
    return;
  }
  win(out, F, 0, door, detail, 0.3);
  if (detail === 3) {
    // The leaves of the door: panels, and the two wickets that stand open.
    for (const s of [-1, 1]) {
      flat(out, 'glass', F, s * 0.98 - 0.72, s * 0.98 + 0.72, 0.45, 2.9, 0.37, DARK);
      for (const y of [3.2, 4.3]) fbox(out, 'glass', F, s * 0.95 - 0.7, s * 0.95 + 0.7, y, y + 0.8, 0.3, 0.42, WOOD, { bottom: true });
    }
    fbox(out, 'glass', F, -0.09, 0.09, 0.4, 6.6, 0.3, 0.44, WOOD);
    const c = F.P(0, 7.35, 0.7);
    knob(out, c, 0.42, CARVED);
  }
  // The octagonal window.
  const oct = (r) => Array.from({ length: 8 }, (_, i) => [r * Math.cos(((i + 0.5) * Math.PI) / 4), 12.6 + r * Math.sin(((i + 0.5) * Math.PI) / 4)]);
  carving(out, F, -2.3, 2.3, 10.4, 14.9, 0.32, detail, 0.62);
  fan(out, 'glass', oct(1.32).map(([u, y]) => F.P(u, y, 0.52)), DARK);
  const [i1, i2] = [oct(1.32), oct(1.95)];
  for (let k = 0; k < 8; k++) {
    const q = (k + 1) % 8;
    quad4(out, 'trim', F.P(...i1[k], 0.55), F.P(...i2[k], 0.7), F.P(...i2[q], 0.7), F.P(...i1[q], 0.55), PALE);
    if (detail === 3) quad4(out, 'trim', F.P(...i2[k], 0.7), F.P(...i2[k], 0.3), F.P(...i2[q], 0.3), F.P(...i2[q], 0.7), PALE);
  }
  // Tiers: pedestals, columns, saints, panels, and the entablature breaking forward over each column.
  for (const [y0, y1, y2, twist] of [[0, 1.5, 8.1, false], [9.2, 10.4, 15.1, true]]) {
    for (const s of [-1, 1])
      for (const [i, u] of [2.9, 4.95, 7].entries()) {
        fbox(out, 'trim', F, s * u - 0.5, s * u + 0.5, y0, y1, 0.2, 1.35, PALE, { bottom: y0 > 0 });
        if (detail === 3) flat(out, 'trim', F, s * u - 0.3, s * u + 0.3, y0 + 0.35, y1 - 0.3, 1.38, SHADE);
        const c = F.P(s * u, 0, 0.82);
        post(out, c[0], c[2], 0.36, y1, y2, detail, { twist });
        fbox(out, 'trim', F, s * u - 0.52, s * u + 0.52, y2, y2 + 0.75, 0.2, 1.3, PALE, { bottom: true });
        fbox(out, 'trim', F, s * u - 0.68, s * u + 0.68, y2 + 0.75, y2 + 1.05, 0.2, 1.6, SHADE, { bottom: true });
        if (y0) flame(out, c[0], c[2] - 0.1, y2 + 1.05, i === 0 ? 1 : 1.35, detail, 0.3);
        if (i === 2) continue;
        const m = u + 1.02;
        niche(out, F, s * m, y1 + (y0 ? 0.6 : 1.1), y0 ? 2.5 : 2.9, 0.32, detail, 0.5);
        if (detail === 3) {
          carving(out, F, s * m - 0.55, s * m + 0.55, y0 ? y1 + 3.3 : y1 + 4.6, y2 - 0.2, 0.32, detail, 0.5);
          carving(out, F, s * m - 0.5, s * m + 0.5, y0 + 0.3, y1 - 0.2, 0.32, detail, 0.5);
        }
      }
    fbox(out, 'trim', F, -7.6, 7.6, y2, y2 + 0.75, 0.2, 0.75, PALE, { bottom: true });
    fbox(out, 'trim', F, -7.75, 7.75, y2 + 0.75, y2 + 1.05, 0.2, 1.05, SHADE, { bottom: true });
    carving(out, F, -2.3, 2.3, y2 + 0.1, y2 + 0.65, 0.78, detail, 0.46);
  }
  if (detail === 3) for (const s of [-1, 1]) carving(out, F, s * 2.05 - 0.36, s * 2.05 + 0.36, 5.4, 7.9, 0.32, detail, 0.4);
  // The gable's saints and the Trinity in the middle.
  for (const s of [-1, 1]) {
    for (const [u, y, h] of [[1.95, 17, 1.75], [4.4, 16.6, 1.6]]) niche(out, F, s * u, y, h, 0.32, detail, 0.42);
    const c = F.P(s * 3.1, 0, 0.62);
    post(out, c[0], c[2], 0.26, 16.4, 19.3, detail, { twist: true });
    fbox(out, 'trim', F, s * 3.1 - 0.45, s * 3.1 + 0.45, 19.3, 19.75, -0.9, 1, PALE, { bottom: true });
    flame(out, c[0], c[2] - 0.4, 19.75, 1.5, detail, 0.3);
  }
  carving(out, F, -1.35, 1.35, 16.5, 18.8, 0.32, detail, 0.5);
  if (detail === 3) for (const [u, y, h] of [[0, 17, 1.7], [-0.75, 16.8, 1.2], [0.75, 16.8, 1.2]]) figure(out, 'trim', [u, F.P(0, 0, 0.62)[2]], y, h, CARVED, 2);
  course(out, F, -3.5, 3.5, 18.9, 19.25, 0.75, SHADE);
}

/** The carved portal in the side of the church: paired columns round an arched door, a panel of foliage under a curved gable. */
function sidePortal(out, s, detail) {
  const F = facade([s * W, 4], [0, -s]),
    g = [[4.2, 9.4], [3.9, 10.6], [3.3, 11], [3.2, 12], [2.2, 12.8], [1.2, 13.2], [0, 13.6]];
  fbox(out, 'trim', F, -4.3, 4.3, 0, 9.4, -0.3, 0.45, PALE);
  const h = detail > 1 ? g : [g[0], g[3], g[6]];
  for (const q of [-1, 1])
    for (let i = 0; i + 1 < h.length; i++) {
      const [[a, y], [b, Y]] = [h[i], h[i + 1]];
      for (const e of [0.35, -0.5]) quad4(out, 'trim', F.P(q * a, 9.2, e), F.P(q * b, 9.2, e), F.P(q * b, Y, e), F.P(q * a, y, e), PALE);
      quad4(out, 'trim', F.P(q * a, y, 0.6), F.P(q * b, Y, 0.6), F.P(q * b, Y, -0.5), F.P(q * a, y, -0.5), SHADE);
    }
  if (detail < 2) return void flat(out, 'glass', F, -1.5, 1.5, 0, 5.6, 0.55, DARK);
  win(out, F, 0, { low: 0, top: 6, half: 1.6, rise: 1.6, frame: 0.6, proud: 0.35, sill: false, bars: [0, 0], glass: WOODS }, detail, 0.45);
  if (detail === 3) {
    for (const q of [-1, 1]) {
      flat(out, 'glass', F, q * 0.85 - 0.62, q * 0.85 + 0.62, 0.05, 2.5, 0.52, DARK);
      for (const y of [2.8, 3.8]) fbox(out, 'glass', F, q * 0.82 - 0.6, q * 0.82 + 0.6, y, y + 0.75, 0.45, 0.57, WOOD, { bottom: true });
    }
    knob(out, F.P(0, 6.7, 0.85), 0.4, CARVED);
  }
  for (const q of [-1, 1]) {
    for (const u of [2.75, 3.95]) {
      fbox(out, 'trim', F, q * u - 0.42, q * u + 0.42, 0, 1.7, 0.4, 1.3, PALE);
      const c = F.P(q * u, 0, 0.85);
      post(out, c[0], c[2], 0.32, 1.7, 7.6, detail);
    }
    niche(out, F, q * 3.35, 3.9, 2, 0.47, detail, 0.3);
    const c = F.P(q * 2.6, 0, 0.62);
    post(out, c[0], c[2], 0.22, 9.5, 12, detail);
    flame(out, c[0], c[2], 12.1, 1.2, detail, 0.26);
  }
  fbox(out, 'trim', F, -4.45, 4.45, 7.6, 8.4, 0.3, 1.25, PALE, { bottom: true });
  fbox(out, 'trim', F, -4.65, 4.65, 8.4, 8.8, 0.3, 1.6, SHADE, { bottom: true });
  carving(out, F, -4.3, 4.3, 7.7, 8.3, 1.28, detail, 0.55);
  carving(out, F, -2.3, 2.3, 9.4, 12, 0.38, detail, 0.55);
  for (const q of [-1, 1]) carving(out, F, q * 3.35 - 0.55, q * 3.35 + 0.55, 9.4, 10.9, 0.38, detail, 0.55);
  niche(out, F, 0, 9.7, 2.1, 0.5, detail, 0.5);
}

/** The body behind the towers: aisles with balustrades and vault ends, the nave, transept and chancel. */
function body(out, detail) {
  const [z0, z1, zt] = [-28.6, Z - 9.3, -3];
  if (!detail) {
    abox(out, 'stone', [-W, 0, zt], [W, AISLE + 1.2, z1], WALL, { bottom: false });
    abox(out, 'stone', [-6.2, AISLE, zt], [6.2, NAVE, Z - 1], WALL, { bottom: false });
    return abox(out, 'stone', [-W, 0, z0], [W, NAVE, zt], WALL, { bottom: false });
  }
  abox(out, 'stone', [-W, 0, zt], [W, AISLE, z1], WALL, { bottom: false });
  abox(out, 'stone', [-6.2, AISLE, zt], [6.2, NAVE, Z - 1], LIME, { bottom: false });
  abox(out, 'stone', [-W, 0, z0], [W, NAVE, zt], WALL, { bottom: false });
  quad4(out, 'lime', [-6.2, NAVE + 0.02, zt], [-6.2, NAVE + 0.02, Z - 1], [6.2, NAVE + 0.02, Z - 1], [6.2, NAVE + 0.02, zt], ROOF);
  quad4(out, 'lime', [-W, NAVE + 0.02, z0], [-W, NAVE + 0.02, zt], [W, NAVE + 0.02, zt], [W, NAVE + 0.02, z0], ROOF);
  // The nave's vault, seen over the parapets.
  const n = detail === 3 ? 8 : 4;
  for (let i = 0; i < n; i++) {
    const p = (k, z) => [-5 * Math.cos((k / n) * Math.PI), NAVE + 1.1 * Math.sin((k / n) * Math.PI), z];
    quad4(out, 'lime', p(i, zt), p(i, Z - 9.4), p(i + 1, Z - 9.4), p(i + 1, zt), LIME);
  }
  if (detail === 1) return;
  for (const s of [-1, 1]) {
    const F = sideAt(s),
      G = sideAt(s, 6.2),
      u = (z) => -s * z;
    const seg = (a, b) => [Math.min(u(a), u(b)), Math.max(u(a), u(b))];
    // Aisle wall.
    course(out, F, ...seg(zt, z1), 0, 1.05, 0.2, PALE);
    course(out, F, ...seg(zt, z1), AISLE - 0.5, AISLE, 0.35, PALE);
    balustrade(out, F, ...seg(8.6, 14.9), AISLE, AISLE + 1.25, 0.1, detail, { pier: 6.3, step: 0.72, color: PALE });
    balustrade(out, F, ...seg(zt, -0.5), AISLE, AISLE + 1.25, 0.1, detail, { pier: 6, step: 0.72, color: PALE });
    // The small gabled bay beside the tower, pierced round a cross.
    const [a, b] = seg(15, z1),
      m = (a + b) / 2;
    fbox(out, 'stone', F, a, b, AISLE, AISLE + 1.9, -0.9, 0.05, WALL);
    course(out, F, a, b, AISLE + 1.9, AISLE + 2.2, 0.25, PALE);
    for (const e of [0.05, -0.9]) quad4(out, 'trim', F.P(a + 0.1, AISLE + 2.2, e), F.P(b - 0.1, AISLE + 2.2, e), F.P(m + 0.8, AISLE + 3.9, e), F.P(m - 0.8, AISLE + 3.9, e), PALE);
    for (const q of [-1, 1]) {
      const e = q < 0 ? a + 0.1 : b - 0.1;
      quad4(out, 'trim', F.P(e, AISLE + 2.2, 0.2), F.P(m + q * 0.8, AISLE + 3.9, 0.2), F.P(m + q * 0.8, AISLE + 3.9, -0.95), F.P(e, AISLE + 2.2, -0.95), SHADE);
    }
    quad4(out, 'trim', F.P(m - 0.8, AISLE + 3.9, 0.2), F.P(m + 0.8, AISLE + 3.9, 0.2), F.P(m + 0.8, AISLE + 3.9, -0.95), F.P(m - 0.8, AISLE + 3.9, -0.95), SHADE);
    if (detail === 3) {
      for (const q of [-1.2, -0.75, 0.75, 1.2]) pane(out, 'glass', F, hole(m + q, 0.14, AISLE + 0.45 + (Math.abs(q) < 1 ? 0.45 : 0), AISLE + 1 + (Math.abs(q) < 1 ? 0.45 : 0), 0.14, 2), 0.08, DARK);
      fbox(out, 'trim', F, m - 0.07, m + 0.07, AISLE + 0.35, AISLE + 1.65, 0, 0.14, PALE);
      fbox(out, 'trim', F, m - 0.4, m + 0.4, AISLE + 1.1, AISLE + 1.24, 0, 0.14, PALE, { bottom: true });
      carving(out, F, m - 1.1, m + 1.1, AISLE + 2.4, AISLE + 3.3, 0.08, detail, 0.5);
    }
    // Vault ends over the aisle bays: half drums from the nave's wall out to the balustrade.
    for (const z of [16.9, 10.8, 4.6, -0.4]) {
      const r = z < 0 ? 1.9 : 2.5,
        c = detail === 3 ? 8 : 4;
      for (let i = 0; i < c; i++) {
        const p = (k, x) => [s * x, AISLE + r * Math.sin((k / c) * Math.PI), z - r * Math.cos((k / c) * Math.PI)];
        quad4(out, 'lime', p(i, 6.2), p(i, 11.4), p(i + 1, 11.4), p(i + 1, 6.2), LIME);
        tri(out, 'lime', [s * 11.4, AISLE, z], p(i, 11.4), p(i + 1, 11.4), WALL);
      }
    }
    // Nave wall over the aisles.
    course(out, G, ...seg(zt, Z - 9.4), NAVE - 0.45, NAVE + 0.35, 0.35, PALE);
    for (const z of [14, 7.7, 1.4]) win(out, G, u(z), { low: 12.9, top: 14.5, half: 0.5, frame: 0.2, bars: [1, 1] }, detail);
    for (const z of [17.5, 11, 4.4]) flame(out, s * 6.3, z, NAVE + 0.35, 1.9, detail);
    // Transept and chancel.
    course(out, F, ...seg(z0, zt), NAVE - 0.55, NAVE + 0.3, 0.45, PALE);
    if (s > 0) course(out, F, ...seg(z0, zt), 0, 1.05, 0.2, PALE);
    for (const z of [-3.6, -10, -16.4, -22.4, -28]) flame(out, s * (W - 0.3), z, NAVE + 0.3, 1.9, detail);
    for (const z of [-10, -19]) win(out, F, u(z), { low: 11, top: 13, half: 0.7, frame: 0.3, bars: [2, 2] }, detail);
    const H = facade([s * 9.5, zt], [1, 0]);
    course(out, H, -3.3, 3.3, NAVE - 0.55, NAVE + 0.3, 0.45, PALE);
  }
  const B = facade([0, z0], [-1, 0]);
  course(out, B, -W, W, NAVE - 0.55, NAVE + 0.3, 0.45, PALE);
  course(out, B, -W, W, 0, 1.05, 0.2, PALE);
  for (const u of [-8.5, 0, 8.5]) win(out, B, u, { low: 9.4, top: 11.8, half: 0.8, rise: 0.8, frame: 0.3, bars: [2, 2] }, detail);
  for (const x of [-6.4, 0, 6.4]) flame(out, x, z0 + 0.3, NAVE + 0.3, 1.9, detail);
}

/** The dome over the crossing: an eight-sided drum with windows, white tiles between stone ribs, and the lantern. */
function dome(out, detail) {
  const c = [0, -10],
    r = 5.4,
    n = detail > 1 ? 8 : 6,
    turn = Math.PI / 8;
  lathe(out, 'stone', c, [[NAVE - 0.1, r, r], [19.3, r, r]], n, LIME, { capTop: false, rotation: turn });
  lathe(out, 'trim', c, [[19.1, r + 0.4, r + 0.4], [19.8, r + 0.4, r + 0.4]], n, PALE, { rotation: turn });
  const m = [2, 3, 4, 6][detail],
    prof = Array.from({ length: m + 1 }, (_, i) => {
      const q = (i / m) * 1.29;
      return [19.8 + 4.5 * Math.sin(q), (r - 0.15) * Math.cos(q), (r - 0.15) * Math.cos(q)];
    });
  lathe(out, 'lime', c, prof, detail === 3 ? 16 : n, TILE, { rotation: turn });
  const top = prof.at(-1)[0];
  lathe(out, 'trim', c, [[top - 0.1, 1.55, 1.55], [top + 0.35, 1.55, 1.55], [top + 0.36, 1.15, 1.15], [top + 2.5, 1.15, 1.15], [top + 2.6, 1.5, 1.5], [top + 2.9, 1.5, 1.5]], detail > 1 ? 8 : 4, PALE, { rotation: turn });
  if (!detail) return;
  lathe(out, 'lime', c, [[top + 2.9, 1.2, 1.2], [top + 3.4, 0.7, 0.7], [top + 3.6, 0, 0]], 8, PALE);
  cross(out, c, top + 3.5, 2.6, detail, [1, 0]);
  if (detail < 2) return;
  for (let k = 0; k < 8; k++) {
    const a = k * (Math.PI / 4),
      d = r * Math.cos(turn);
    const face = (q) => facade([c[0] + q * Math.cos(a), c[1] + q * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
    if (k % 2 === 0) win(out, face(d), 0, { low: 16.7, top: 18.5, half: 0.65, frame: 0.3, bars: [2, 2] }, detail);
    pane(out, 'glass', face(1.15 * Math.cos(turn)), hole(0, 0.26, top + 0.6, top + 2.2, 0.26, 3), 0.03, DARK);
    const b = a + turn,
      at = ([y, q], s, g) => [c[0] + (q + g) * Math.cos(b) - s * 0.42 * Math.sin(b), y + g * 0.4, c[1] + (q + g) * Math.sin(b) + s * 0.42 * Math.cos(b)];
    // Ribs over the corners, each ending in a finial on the drum.
    for (let i = 0; i < m; i++) {
      quad4(out, 'trim', at(prof[i], -1, 0.2), at(prof[i + 1], -1, 0.2), at(prof[i + 1], 1, 0.2), at(prof[i], 1, 0.2), STONE);
      if (detail === 3) for (const s of [-1, 1]) quad4(out, 'trim', at(prof[i], s, -0.1), at(prof[i + 1], s, -0.1), at(prof[i + 1], s, 0.2), at(prof[i], s, 0.2), PALE);
    }
    flame(out, c[0] + (r + 0.05) * Math.cos(b), c[1] + (r + 0.05) * Math.sin(b), 19.8, 1.6, detail, 0.34);
  }
}

/** The chapel of the Christ of Mapimi on the south-east side, with its small portal and bell arch. */
function chapel(out, detail) {
  const [x0, z0, z1, h] = [-18.8, -28.6, -1.8, 7.4];
  abox(out, 'stone', [x0, 0, z0], [-W, h, z1], WALL, { bottom: false });
  if (!detail) return;
  quad4(out, 'lime', [x0, h + 0.02, z0], [x0, h + 0.02, z1], [-W, h + 0.02, z1], [-W, h + 0.02, z0], ROOF);
  const F = facade([-15.7, z1], [1, 0]),
    half = [[2.3, 6.6], [2.2, 7.6], [1.7, 8.2], [1.5, 9.4], [0.8, 10.2], [0, 10.4]];
  const S = facade([x0, 0], [0, 1]);
  const hs = detail > 1 ? half : [half[0], half[3], half[5]];
  for (const q of [-1, 1])
    for (let i = 0; i + 1 < hs.length; i++) {
      const [[a, y], [b, Y]] = [hs[i], hs[i + 1]];
      for (const e of [0.4, -0.5]) quad4(out, 'trim', F.P(q * a, 6, e), F.P(q * b, 6, e), F.P(q * b, Y, e), F.P(q * a, y, e), PALE);
      quad4(out, 'trim', F.P(q * a, y, 0.5), F.P(q * b, Y, 0.5), F.P(q * b, Y, -0.5), F.P(q * a, y, -0.5), SHADE);
    }
  if (detail < 2) return void flat(out, 'glass', F, -1.2, 1.2, 0, 4.4, 0.1, DARK);
  win(out, F, 0, { low: 0, top: 4.7, half: 1.25, rise: 1.25, frame: 0.5, proud: 0.35, sill: false, bars: [0, 0], glass: WOODS }, detail);
  course(out, F, -2.4, 2.4, 5.7, 6.2, 0.75, SHADE);
  carving(out, F, -1.35, 1.35, 6.4, 9.2, 0.42, detail, 0.5);
  if (detail === 3) for (const [u, y, k] of [[0, 7.2, 1.9], [-0.95, 6.7, 1.2], [0.95, 6.7, 1.2]]) figure(out, 'trim', [F.P(u, 0, 0.55)[0], F.P(u, 0, 0.55)[2]], y, k, CARVED, 2);
  // The bell arch.
  for (const q of [-1, 1]) fbox(out, 'trim', F, q * 0.95 - 0.3, q * 0.95 + 0.3, 9.8, 12.2, -0.45, 0.3, PALE);
  const n = detail === 3 ? 8 : 4,
    p = (r, k) => [r * Math.cos((k / n) * Math.PI), 12.2 + r * Math.sin((k / n) * Math.PI)];
  for (let k = 0; k < n; k++) {
    for (const e of [0.3, -0.45]) quad4(out, 'trim', F.P(...p(0.7, k), e), F.P(...p(1.25, k), e), F.P(...p(1.25, k + 1), e), F.P(...p(0.7, k + 1), e), PALE);
    for (const r of [0.7, 1.25]) quad4(out, 'trim', F.P(...p(r, k), 0.3), F.P(...p(r, k + 1), 0.3), F.P(...p(r, k + 1), -0.45), F.P(...p(r, k), -0.45), SHADE);
  }
  const b = F.P(0, 0, -0.07);
  lathe(out, 'glass', [b[0], b[2]], [[11, 0.42, 0.42], [11.2, 0.32, 0.32], [11.75, 0.22, 0.22], [11.9, 0.06, 0.06], [12.8, 0.04, 0.04]], detail === 3 ? 8 : 5, BRONZE, { capBottom: true });
  const [a, c] = [z0, z1];
  course(out, S, a, c, h - 0.35, h + 0.3, 0.3, PALE);
  course(out, S, a, c, 0, 0.95, 0.2, PALE);
  course(out, F, -3.1, -2.4, h - 0.35, h + 0.3, 0.3, PALE);
  for (const z of [-8, -15, -22]) win(out, S, z, { low: 3.6, top: 5.4, half: 0.55, frame: 0.28, bars: [1, 2] }, detail);
  for (const z of [-2.3, -28.2]) flame(out, x0 + 0.4, z, h + 0.3, 1.5, detail);
}

/** The sacristy on the north-west side. */
function sacristy(out, detail) {
  const [x1, z0, z1, h] = [21.2, -28.6, -10.9, 7.6];
  abox(out, 'stone', [W, 0, z0], [x1, h, z1], WALL, { bottom: false });
  if (!detail) return;
  quad4(out, 'lime', [W, h + 0.02, z0], [W, h + 0.02, z1], [x1, h + 0.02, z1], [x1, h + 0.02, z0], ROOF);
  if (detail < 2) return;
  const E = facade([x1, -19.75], [0, -1]),
    N = facade([17, z1], [1, 0]),
    B = facade([17, z0], [-1, 0]);
  for (const [F, w, at] of [[E, 8.85, [-5.5, 0, 5.5]], [N, 4.15, [0]], [B, 4.15, [0]]]) {
    course(out, F, -w, w, h - 0.4, h + 0.35, 0.3, PALE);
    course(out, F, -w, w, 0, 0.95, 0.2, PALE);
    for (const u of at) win(out, F, u, { low: 2.4, top: 4.9, half: 0.7, frame: 0.3, bars: [1, 3] }, detail);
  }
}

const TREES = [[24, 45], [30.4, 42], [-13, 47], [-20, 45], [-26, 41], [-29, 28], [-30, 21], [-30.4, 12], [-30.6, 1], [-30.8, -10], [-30.8, -21], [30.6, 20], [30.6, 9], [30.6, -1], [30.6, -14]];

function tree(out, [x, z], h, r, detail, k) {
  if (detail > 1) lathe(out, 'leaf', [x, z], [[-0.1, 0.18, 0.18], [h * 0.45, 0.13, 0.13]], 5, TRUNK, { capTop: false });
  const n = [3, 4, 6, 9][detail];
  lathe(out, 'leaf', [x, z], [[h * 0.34, r * 0.55, r * 0.55], [h * 0.56, r, r], [h * 0.82, r * 0.74, r * 0.74], [h, r * 0.15, r * 0.15]], n, LEAF[k % 3], { capBottom: detail > 1, rotation: k });
}

/** The iron fence between stone posts, with lamp standards. */
function fence(out, a, b, detail) {
  const F = wallFace(a, b),
    n = Math.max(1, Math.round(F.length / 4.5));
  fbox(out, 'trim', F, 0, F.length, 0, 0.45, -0.25, 0.25, PALE);
  for (let i = 0; i <= n; i++) {
    const u = (F.length * i) / n;
    fbox(out, 'glass', F, u - 0.12, u + 0.12, 0.45, 2.05, -0.12, 0.12, IRON);
  }
  for (const y of [0.6, 1.65]) fbox(out, 'glass', F, 0, F.length, y, y + 0.06, -0.03, 0.03, IRON, { bottom: true });
  const m = Math.round(F.length / (detail === 3 ? 0.42 : 1.2));
  for (let i = 0; i < m; i++) {
    const u = (F.length * (i + 0.5)) / m,
      w = detail === 3 ? 0.03 : 0.06;
    for (const e of [0.01, -0.01]) flat(out, 'glass', F, u - w, u + w, 0.45, 1.85, e, IRON);
  }
}

function lamp(out, [x, z], detail) {
  limb(out, 'glass', [x, 0, z], [x, 4.2, z], 0.13, 0.08, detail === 3 ? 6 : 4, IRON);
  for (const [a, b, y] of [[0, 0, 4.2], [0.55, 0, 3.6], [-0.55, 0, 3.6]]) {
    lathe(out, 'glass', [x + a, z + b], [[y, 0.12, 0.12], [y + 0.45, 0.24, 0.24], [y + 0.6, 0.06, 0.06]], detail === 3 ? 6 : 4, TILE, { capBottom: true });
    if (a) limb(out, 'glass', [x, y - 0.25, z], [x + a, y, z + b], 0.04, 0.04, 4, IRON);
  }
}

/** The paving, the raised step before the front, fences, lamps, trees and the founder's statue. */
function yard(out, detail) {
  const [x0, z0, x1, z1] = [-32, -30.8, 32, 54.5];
  if (detail < 2) quad4(out, 'paving', [x0, 0.05, z1], [x1, 0.05, z1], [x1, 0.05, z0], [x0, 0.05, z0], PAVE[0]);
  else {
    const nx = detail === 3 ? 10 : 4,
      nz = detail === 3 ? 13 : 5;
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++) {
        const [a, b, c, d] = [x0 + ((x1 - x0) * i) / nx, x0 + ((x1 - x0) * (i + 1)) / nx, z0 + ((z1 - z0) * j) / nz, z0 + ((z1 - z0) * (j + 1)) / nz];
        quad4(out, 'paving', [a, 0.05, d], [b, 0.05, d], [b, 0.05, c], [a, 0.05, c], PAVE[(i * 2 + j * 3 + ((i * j) % 3)) % 3]);
      }
    for (let i = 1; i < nx; i++) {
      const x = x0 + ((x1 - x0) * i) / nx;
      quad4(out, 'paving', [x - 0.25, 0.09, z1], [x + 0.25, 0.09, z1], [x + 0.25, 0.09, z0], [x - 0.25, 0.09, z0], BANDS);
    }
  }
  if (detail) TREES.forEach((p, k) => {
    tree(out, p, 5.4 + ((k * 7) % 5) * 0.35, 1.9 + ((k * 3) % 4) * 0.15, detail, k);
  });
  if (detail < 2) return;
  for (let i = 0; i < 3; i++) abox(out, 'stone', [-13.2 - i * 0.35, 0, Z - 0.5], [13.2 + i * 0.35, 0.45 - i * 0.15, 38 + i * 0.4], WALL, { bottom: false });
  for (const s of [-1, 1]) {
    fence(out, s < 0 ? [-29, 38] : [14.6, 38], s < 0 ? [-14.6, 38] : [29, 38], detail);
    lamp(out, [s * 14.2, 38.6], detail);
    lamp(out, [s * 28.6, 39], detail);
  }
  // Antonio Deza y Ulloa, founder of the city, on his white pedestal.
  const at = [2.6, 51];
  abox(out, 'lime', [at[0] - 2, 0, at[1] - 2], [at[0] + 2, 0.45, at[1] + 2], WALL, { bottom: false });
  hip(out, 'lime', [at[0] - 1.1, at[1] - 1.1, at[0] + 1.1, at[1] + 1.1], 0.45, [at[0] - 0.8, at[1] - 0.8, at[0] + 0.8, at[1] + 0.8], 2.2, TILE);
  abox(out, 'lime', [at[0] - 1, 2.2, at[1] - 1], [at[0] + 1, 2.45, at[1] + 1], TILE);
  const q = stand(at, 2.45, 2.7, 20);
  man(out, 'glass', q, { rh: [0.34, 0.6, 0.2], re: [0.24, 0.64, 0.06] }, BRONZE, detail, { coat: 0.12, hat: 0.05 });
  const hat = q([0, 0.99, 0.01]);
  lathe(out, 'glass', [hat[0], hat[2]], [[hat[1], 0.42, 0.42], [hat[1] + 0.05, 0.4, 0.4], [hat[1] + 0.06, 0.2, 0.2], [hat[1] + 0.3, 0.15, 0.15]], 8, BRONZE, { capBottom: true });
}

function build(out, detail) {
  yard(out, detail);
  body(out, detail);
  for (const s of [-1, 1]) tower(out, s, detail);
  portal(out, detail);
  dome(out, detail);
  chapel(out, detail);
  sacristy(out, detail);
  if (detail) for (const s of [-1, 1]) sidePortal(out, s, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles, ground: ['paving'] }), { over: OVER });
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
