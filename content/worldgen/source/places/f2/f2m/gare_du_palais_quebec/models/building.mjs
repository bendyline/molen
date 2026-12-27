/**
 * Gare du Palais, Quebec City (Harry Edward Prindle for the Canadian Pacific Railway, 1913-1916).
 *
 * A railway station built like a château: brown brick with grey stone trim under steep copper roofs. In the
 * middle a pavilion with a great window of seven lights, two round turrets, a stone clock gable and a curved
 * iron canopy; on either side two storeys under a hipped roof. Two long wings run back at an angle, the
 * concourse to the north and the lower restaurant wing to the west.
 *
 * Frame: the origin is the middle of the whole plan, in the yard between the wings; +Z is the front (Rue de la
 * Gare-du-Palais, south-south-east), +X east. Y = 0 is the World's ground before the doors, 6.9 m. Plan and
 * roofs come from Canada's one-metre surface model (HRDEM), storeys and details from photographs of the front.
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
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.93 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.94 },
  copper: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.7 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.75 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};

const PALE = rgb('b9b6ac'),
  ASHLAR = rgb('aeaca3'),
  BRICK = rgb('735f4b'),
  SHADE = rgb('6c6a63');
const COPPER = rgb('8b9b98'),
  CREST = rgb('9ab0a9'),
  DECK = rgb('8d9795'),
  LOUVRE = rgb('5d6764');
const TEAL = rgb('4b7d76'),
  SASH = rgb('5d8a82'),
  GLASS = rgb('38434a'),
  DARK = rgb('262b2c'),
  BRASS = rgb('b98f3c'),
  WHITE = rgb('ecebe4'),
  YELLOW = rgb('f0b400'),
  RED = rgb('c8322b'),
  GILT = rgb('2d3136');
const GRASS = rgb('6a8059'),
  LEAF = rgb('52663f'),
  LILAC = rgb('8d7aa6'),
  BENCH = rgb('c9a13c');
const OVER = ['copper', 'stone', 'trim', 'glass'];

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

const grow = ([x0, z0, x1, z1], g, h = g) => [x0 - g, z0 - h, x1 + g, z1 + h];

const DEEP = -2.6,
  EAVE = 7.25;

/** Whatever is drawn into the result lands turned and moved: its origin at `at`, its X axis along `along`. */
function placed(out, [ox, oz], [cx, cz]) {
  const P = ([x, y, z]) => [ox + cx * x - cz * z, y, oz + cz * x + cx * z],
    N = ([x, y, z]) => [cx * x - cz * z, y, cz * x + cx * z];
  return {
    addTriangle: (s, r, p, n, uv, c) => out.addTriangle(s, r, p.map(P), N(n), uv, c),
    addQuad: (s, r, p, n, uv, c) => out.addQuad(s, r, p.map(P), N(n), uv, c),
    addConvexPolygon: (s, r, p, n, uv, c) => out.addConvexPolygon(s, r, p.map(P), N(n), uv, c),
  };
}
const FRONT = [[10.4, 32.7], [1, 0]];
const NORTH = [[14.1, 9.6], [0.4955, -0.8686]];
const WEST = [[-4.5, 13.5], [-0.866, -0.5]];
const HALF = 22.05,
  BACK = -20.4;

/** A roof through a list of [height, x0, z0, x1, z1]. */
function hips(out, levels, color, topColor = DECK) {
  levels.slice(1).forEach((b, i) => {
    const a = levels[i];
    hip(out, 'copper', a.slice(1), a[0], b.slice(1), b[0], color, { top: i === levels.length - 2, topColor });
  });
}

/** Blocks of stone at the two sides of a window group, every other one longer: they bite into the brick. */
function teeth(out, F, a, b, y, Y, detail, d) {
  if (detail < 2) return;
  const n = Math.max(2, Math.round((Y - y) / 0.42)),
    h = (Y - y) / n;
  for (let i = 0; i < n; i += 2)
    for (const [p, q] of [[a - 0.36, a + 0.05], [b - 0.05, b + 0.36]]) flat(out, 'stone', F, p, q, y + h * i, y + h * (i + 1), d, PALE);
}

/** Several upright windows in one stone frame. */
function group(out, F, u, { n = 2, low, top, half = 0.5, gap = 0.34, rows = 1, side = 0.34, head = 0.36, transom = 0 }, detail, d = 0) {
  const w = (n * 2 * half + (n - 1) * gap) / 2;
  if (detail < 2) {
    if (detail) flat(out, 'stone', F, u - w - side, u + w + side, low - 0.25, top + head, d + 0.12, PALE);
    return flat(out, 'glass', F, u - w, u + w, low, top, d + (detail ? 0.24 : 0.14), GLASS);
  }
  flat(out, 'stone', F, u - w - side, u + w + side, low - 0.25, top + head, d + 0.06, PALE);
  teeth(out, F, u - w - side, u + w + side, low, top + head, detail, d + 0.065);
  if (detail === 3) course(out, F, u - w - side - 0.1, u + w + side + 0.1, low - 0.22, low - 0.02, d + 0.2, PALE, 'stone');
  for (let i = 0; i < n; i++) {
    const c = u - w + half + i * (2 * half + gap);
    flat(out, 'glass', F, c - half, c + half, low, top, d + 0.12, GLASS);
    if (detail < 3) continue;
    for (const s of [-1, 1]) flat(out, 'trim', F, c + s * half - 0.045, c + s * half + 0.045, low, top, d + 0.17, SASH);
    for (let k = 0; k <= rows; k++) {
      const y = low + 0.045 + ((top - low - 0.09) * k) / rows;
      flat(out, 'trim', F, c - half, c + half, y - 0.045, y + 0.045, d + 0.18, SASH);
    }
    if (transom) rib(out, 'stone', F, c - half, c + half, transom - 0.13, transom + 0.13, d + 0.1, d + 0.22, PALE);
  }
  if (detail === 3) for (let i = 1; i < n; i++) {
    const c = u - w - gap / 2 + i * (2 * half + gap);
    rib(out, 'stone', F, c - gap / 2, c + gap / 2, low, top, d + 0.06, d + 0.24, PALE);
  }
}

/** A stone dormer standing on the wall: a gable with a shield, pinnacles, and a little copper roof running back. */
function gabled(out, F, u, half, y, Y, rise, back, detail, d = 0.1, slot = 'stone') {
  fbox(out, slot, F, u - half, u + half, y, Y, -back, d, PALE);
  // Its roof, ridge at right angles to the wall.
  const a = [u - half, Y], b = [u + half, Y], c = [u, Y + rise];
  tri(out, slot, F.P(...a, d), F.P(...b, d), F.P(...c, d), PALE);
  const D = -back - rise / 1.75;
  quad4(out, 'copper', F.P(...b, d), F.P(...b, -back), F.P(...c, D), F.P(...c, d), COPPER);
  quad4(out, 'copper', F.P(...a, -back), F.P(...a, d), F.P(...c, d), F.P(...c, D), COPPER);
  if (detail < 2) return;
  course(out, F, u - half - 0.16, u + half + 0.16, Y - 0.16, Y + 0.1, d + 0.16, PALE, slot);
  for (const s of [-1, 1]) rake(out, slot, F, [u + s * (half + 0.12), Y + 0.02], [u, Y + rise + 0.12], 0.3, d - 0.5, d + 0.14, PALE);
  if (detail < 3) return;
  knob(out, F.P(u, Y + rise + 0.62, d - 0.15), 0.19, PALE, slot);
  for (const s of [-1, 1]) knob(out, F.P(u + s * (half + 0.05), Y + 0.4, d - 0.05), 0.17, PALE, slot);
  for (const [x, v, w] of [[0, 0.42, 0.2], [-0.2, 0.18, 0.1], [0.2, 0.18, 0.1]]) flat(out, 'glass', F, u + x - w / 3, u + x + w / 3, Y + rise * v - w / 2, Y + rise * v + w / 2, d + 0.05, SHADE);
}

/** A small louvred dormer in the roof slope with a pyramid roof and a spike. */
function louvre(out, F, u, y, d, detail) {
  if (detail < 1) return;
  if (detail < 2) return flat(out, 'copper', F, u - 0.55, u + 0.55, y, y + 1.5, d + 0.1, LOUVRE);
  const c = F.P(u, 0, d - 0.6),
    turned = facade([c[0], c[2]], F.along);
  fbox(out, 'copper', turned, -0.55, 0.55, y, y + 1.35, -1.2, 0.6, COPPER);
  const P = (a, h, b) => turned.P(a, h, b),
    top = P(0, y + 2.6, 0);
  for (const [a, b] of [[[-0.68, 0.72], [0.68, 0.72]], [[0.68, 0.72], [0.68, -0.8]], [[0.68, -0.8], [-0.68, -0.8]], [[-0.68, -0.8], [-0.68, 0.72]]]) tri(out, 'copper', P(a[0], y + 1.32, a[1]), P(b[0], y + 1.32, b[1]), top, CREST);
  flat(out, 'glass', turned, -0.4, 0.4, y + 0.2, y + 1.2, 0.65, LOUVRE);
  if (detail < 3) return;
  for (let i = 0; i < 4; i++) flat(out, 'trim', turned, -0.4, 0.4, y + 0.3 + i * 0.24, y + 0.38 + i * 0.24, 0.7, DARK);
  lathe(out, 'copper', [top[0], top[2]], [[y + 2.45, 0.05, 0.05], [y + 4, 0.02, 0.02]], 4, LOUVRE);
}

/** A small three-cornered air vent lying in a roof slope. */
function vent(out, F, u, y, d, detail) {
  if (detail < 3) return;
  tri(out, 'glass', F.P(u - 0.42, y, d + 0.42), F.P(u + 0.42, y, d + 0.42), F.P(u, y + 0.5, d + 0.36), DARK);
  quad4(out, 'copper', F.P(u + 0.42, y, d + 0.42), F.P(u + 0.42, y, d), F.P(u, y + 0.75, d - 0.42), F.P(u, y + 0.5, d + 0.36), CREST);
  quad4(out, 'copper', F.P(u - 0.42, y, d), F.P(u - 0.42, y, d + 0.42), F.P(u, y + 0.5, d + 0.36), F.P(u, y + 0.75, d - 0.42), CREST);
}

/** An arched opening of the ground floor with a stone arch and teal joinery. */
const DOORWAY = { low: 0.35, top: 2.85, half: 1.3, rise: 0.42, frame: 0.36, sill: false, bars: [3, 1], sash: TEAL };

/** How far in from the wall the slope of the front block's roof lies at height y. */
const inset = (y) => -(y - 7.9) / 1.75 - 0.1;

/** The two-storey block of the front, both sides of the pavilion. */
function block(out, detail) {
  abox(out, 'brick', [-HALF, DEEP, BACK], [HALF, EAVE, 0], BRICK, { bottom: false });
  const rect = [-HALF, BACK, HALF, 0];
  hips(out, detail ? [[EAVE - 0.05, ...grow(rect, 0.6)], [7.9, ...grow(rect, -0.1)], [14.4, ...grow(rect, -3.85)]] : [[EAVE - 0.05, ...grow(rect, 0.5)], [14.4, ...grow(rect, -3.85)]], COPPER);
  if (!detail) return;
  for (const [y, Y, g, c] of [[DEEP, 2.35, 0.08, ASHLAR], [4.3, 4.56, 0.14, PALE], [6.95, 7.3, 0.35, SHADE]]) abox(out, 'stone', [-HALF - g, y, BACK - g], [HALF + g, Y, g], c);
  const front = facade([0, 0], [1, 0]),
    east = facade([HALF, BACK / 2], [0, -1]),
    west = facade([-HALF, BACK / 2], [0, 1]);
  const pair = { low: 4.76, top: 6.62, rows: 2 };
  const tall = { low: 4.76, top: 8, rows: 3, transom: 6.95 };
  for (const s of [-1, 1]) {
    group(out, front, s * 9.9, pair, detail);
    group(out, front, s * 18.6, pair, detail);
    gabled(out, front, s * 14.2, 1.75, 6.9, 9.75, 2.75, 2, detail);
    group(out, front, s * 14.2, { ...tall, side: 0.5 }, detail, 0.1);
    for (const u of [9.9, 18.6]) louvre(out, front, s * u - s * (u > 12 ? 0.6 : -0.6), 8.7, inset(8.7), detail);
    for (const u of [9, 12.3, 16]) vent(out, front, s * u, 13.1, inset(13.1), detail);
    for (const u of [14.1, 18.6]) win(out, front, s * u, DOORWAY, detail, 0.08);
    if (detail > 1) for (const F of [front]) quoins(out, F, s * HALF, -s, 2.35, 7, detail, { step: 0.45, color: PALE });
  }
  // The east side whole; the west side only as far as the restaurant wing.
  const sides = [
    [east, [-7.6, 7.4], [-2.5, 2.5], [-7.4, -2.6, 2.4, 7.2]],
    [west, [8.2], [0.9, 4.7], [3.3, 7.6]],
  ];
  for (const [F, pairs, dormers, doors] of sides) {
    for (const u of pairs) {
      group(out, F, u, { ...pair, n: 3, half: 0.42 }, detail);
      louvre(out, F, u * 0.86, 8.7, inset(8.7), detail);
    }
    for (const u of dormers) {
      gabled(out, F, u, 1.6, 6.9, 9.6, 2.6, 2, detail);
      group(out, F, u, { ...tall, side: 0.4 }, detail, 0.1);
    }
    for (const u of doors) win(out, F, u, { ...DOORWAY, half: 1.15 }, detail, 0.08);
    if (detail > 1) {
      const c = F === east ? [-1, 1] : [1];
      for (const s of c) quoins(out, F, s * -BACK / 2, -s, 2.35, 7, detail, { step: 0.45, color: PALE });
    }
    for (const u of [-1.6, 1.6]) vent(out, F, F === east ? u * 2 : u + 3, 13.1, inset(13.1), detail);
  }
}

/** One round turret: a corbelled foot, brick, a stone head on small arches and a flared cone. */
function turret(out, x, z, detail) {
  const n = [6, 8, 12, 24][detail];
  if (detail < 2) {
    lathe(out, 'brick', [x, z], [[6.6, 0.8, 0.8], [8, 2.1, 2.1], [12, 2.15, 2.15]], n, BRICK, { capTop: false });
    lathe(out, 'stone', [x, z], [[11.6, 2.25, 2.25], [13.8, 2.25, 2.25]], n, PALE, { capTop: false });
    return lathe(out, 'copper', [x, z], detail ? [[13.75, 2.6, 2.6], [14.7, 1.85, 1.85], [18.5, 0.1, 0.1], [19.5, 0, 0]] : [[13.75, 2.6, 2.6], [18.9, 0, 0]], n, COPPER);
  }
  lathe(out, 'stone', [x, z], [[6.35, 0.6, 0.6], [6.7, 1.35, 1.35], [6.9, 1.4, 1.4], [7.25, 1.85, 1.85], [7.5, 1.9, 1.9], [7.75, 2.25, 2.25], [8, 2.25, 2.25], [8.05, 2.08, 2.08]], n, PALE, { capTop: false });
  lathe(out, 'brick', [x, z], [[8, 2.1, 2.1], [11.5, 2.1, 2.1]], n, BRICK, { capTop: false, capBottom: false });
  lathe(out, 'stone', [x, z], [[11.35, 2.12, 2.12], [11.5, 2.2, 2.2], [12.05, 2.2, 2.2], [12.06, 2.42, 2.42], [12.35, 2.42, 2.42], [12.4, 2.28, 2.28], [13.85, 2.28, 2.28]], n, PALE, { capTop: false });
  lathe(out, 'copper', [x, z], [[13.62, 2.3, 2.3], [13.7, 2.62, 2.62], [13.85, 2.6, 2.6], [14.2, 2.2, 2.2], [14.9, 1.75, 1.75], [16.6, 0.98, 0.98], [18, 0.4, 0.4], [18.5, 0.18, 0.18], [18.6, 0.24, 0.24], [18.75, 0.08, 0.08], [19.5, 0.05, 0.05]], n, COPPER);
  if (detail < 3) return;
  const top = facade([x, z], [1, 0]);
  fbox(out, 'copper', top, -0.3, 0.3, 19.2, 19.32, -0.06, 0.06, LOUVRE, { bottom: true });
  fbox(out, 'copper', top, -0.06, 0.06, 19.2, 19.32, -0.3, 0.3, LOUVRE, { bottom: true });
  // Blocks of the little arches, and slits with stone corners.
  for (let i = 0; i < 24; i++) {
    const a = ((i + 0.5) / 24) * 2 * Math.PI,
      F = facade([x + 2.2 * Math.cos(a), z + 2.2 * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
    fbox(out, 'stone', F, -0.13, 0.13, 11.5, 12.06, -0.05, 0.2, PALE, { bottom: true });
    flat(out, 'glass', F, 0.16, 0.4, 11.62, 11.98, 0.03, SHADE);
  }
  const s = Math.sign(x);
  for (const a of [0.12, 1.25]) {
    const q = Math.PI / 2 - s * a,
      F = facade([x + 2.1 * Math.cos(q), z + 2.1 * Math.sin(q)], [Math.sin(q), -Math.cos(q)]);
    fbox(out, 'stone', F, -0.36, 0.36, 9.75, 11.15, -0.3, 0.1, PALE, { bottom: true });
    flat(out, 'glass', F, -0.13, 0.13, 10, 10.95, 0.15, DARK);
  }
}

/** Letters as strokes on a 4 by 6 grid. */
const LETTERS = {
  G: [[4, 5, 3, 6, 1, 6, 0, 5, 0, 1, 1, 0, 3, 0, 4, 1, 4, 3, 2.4, 3]],
  A: [[0, 0, 2, 6, 4, 0], [0.8, 2.2, 3.2, 2.2]],
  R: [[0, 0, 0, 6, 3, 6, 4, 5, 4, 4, 3, 3, 0, 3], [2, 3, 4, 0]],
  E: [[4, 0, 0, 0, 0, 6, 4, 6], [0, 3, 3, 3]],
  D: [[0, 0, 0, 6, 2.6, 6, 4, 4.6, 4, 1.4, 2.6, 0, 0, 0]],
  U: [[0, 6, 0, 1, 1, 0, 3, 0, 4, 1, 4, 6]],
  P: [[0, 0, 0, 6, 3, 6, 4, 5, 4, 4, 3, 3, 0, 3]],
  L: [[0, 6, 0, 0, 3.6, 0]],
  I: [[2, 0, 2, 6]],
  S: [[4, 5, 3, 6, 1, 6, 0, 5, 0, 4, 1, 3.2, 3, 2.8, 4, 2, 4, 1, 3, 0, 1, 0, 0, 1]],
  V: [[0, 6, 2, 0, 4, 6]],
};
function letters(out, at, text, u, y, h, color, t = 0.13) {
  const k = h / 6;
  let x = u - (text.length * 5.6 * k) / 2;
  for (const c of text) {
    for (const line of LETTERS[c] ?? []) for (let i = 0; i + 3 < line.length; i += 2) {
      const F = at(x + 2 * k);
      strip(out, 'trim', F, [x + line[i] * k, y + line[i + 1] * k], [x + line[i + 2] * k, y + line[i + 3] * k], 0, t, color);
    }
    x += 5.6 * k;
  }
}

/** The pavilion in the middle of the front. */
function pavilion(out, detail) {
  const Z = 3;
  abox(out, 'brick', [-7.7, DEEP, BACK], [7.7, 13.1, Z], BRICK, { bottom: false });
  const F = facade([0, Z], [1, 0]);
  fbox(out, 'stone', F, -4.95, 4.95, DEEP, 13.1, -1, 0.12, PALE);
  // The roof and its ridge with a finial at either end.
  hips(out, detail ? [[13.1, -8.1, -22.4, 8.1, Z + 0.55], [14.6, -6.4, -22.2, 6.4, 1], [25.2, -0.05, -15.4, 0.05, -4.9]] : [[13.1, -7.6, -22.4, 7.6, Z], [25.2, -0.05, -15.4, 0.05, -4.9]], COPPER);
  for (const s of [-1, 1]) turret(out, s * 5.9, 1.15, detail);
  if (!detail) {
    flat(out, 'glass', F, -3.8, 3.8, 4.4, 11.1, 0.3, GLASS);
    return fbox(out, 'stone', F, -1.7, 1.7, 13, 16.2, -2, 0.6, PALE);
  }
  for (const z of [-15.4, -4.9]) lathe(out, 'copper', [0, z], detail > 1 ? [[24.7, 0.5, 0.5], [25.5, 0.2, 0.2], [26.3, 0.14, 0.14], [26.35, 0.2, 0.2], [26.9, 0.14, 0.14], [26.95, 0.02, 0.02]] : [[24.9, 0.4, 0.4], [26.9, 0.05, 0.05]], detail > 1 ? 8 : 4, CREST);
  for (const [x, a] of [[7.7, [0, -1]], [-7.7, [0, 1]]]) {
    const G = facade([x, 0], a),
      e = Math.sign(x);
    // Stone cornice along the two sides, the skylights in the slopes above.
    fbox(out, 'stone', G, e > 0 ? -Z : -4, e > 0 ? 4 : Z, 11.5, 13.1, -0.2, 0.3, PALE);
    const slope = (u, y) => {
      const k = (y - 14.6) / 10.6;
      return G.P(u, y, -1.3 - 6.35 * k + 0.12);
    };
    for (const [u, w, y, Y] of [[8, 2, 20.6, 22.8], [12.6, 2, 20.6, 22.8], [8, 2, 15.6, 17.6]]) {
      const c = e * u;
      quad4(out, 'glass', slope(c - w, y), slope(c + w, y), slope(c + w, Y), slope(c - w, Y), rgb('9fb0b4'));
      if (detail === 3) for (let i = 0; i <= 5; i++) {
        const p = c - w + (2 * w * i) / 5;
        const up = ([a1, b1, c1]) => [a1 + e * 0.05, b1 + 0.03, c1];
        quad4(out, 'trim', up(slope(p - 0.05, y)), up(slope(p + 0.05, y)), up(slope(p + 0.05, Y)), up(slope(p - 0.05, Y)), SASH);
      }
    }
  }
  // The great window: seven lights under a flat arch, seven small round-headed ones over it.
  const crown = (u) => 9.15 + 0.85 * (1 - (u / 3.85) ** 2),
    step = 1.09;
  if (detail === 1) {
    const p = [[-3.85, 4.4], ...[-3.85, -2, 0, 2, 3.85].map((u) => [u, crown(u)]), [3.85, 4.4]];
    pane(out, 'glass', F, p, 0.24, GLASS);
    flat(out, 'glass', F, -3.8, 3.8, 10.6, 11.2, 0.24, GLASS);
    for (let i = 0; i < 6; i++) flat(out, 'stone', F, (i - 2.5) * step - 0.17, (i - 2.5) * step + 0.17, 4.4, 11.2, 0.36, PALE);
  } else {
    for (let i = -3; i <= 3; i++) {
      const u = i * step,
        a = u - 0.4,
        b = u + 0.4;
      pane(out, 'glass', F, [[a, 4.4], [a, crown(a)], [b, crown(b)], [b, 4.4]], 0.16, GLASS);
      pane(out, 'glass', F, arch({ u, half: 0.37, low: crown(u) + 0.42 + Math.abs(i) * 0.02, spring: 10.83, round: true }, detail === 3 ? 4 : 2), 0.16, GLASS);
      if (detail === 3) {
        for (let k = 0; k <= 9; k++) flat(out, 'trim', F, a, b, 4.42 + k * 0.52, 4.47 + k * 0.52, 0.2, SASH);
        flat(out, 'trim', F, u - 0.03, u + 0.03, 4.4, crown(u), 0.21, SASH);
        for (const s of [-1, 1]) flat(out, 'trim', F, u + s * 0.4 - 0.04, u + s * 0.4 + 0.04, 4.4, crown(u + s * 0.4) - 0.02, 0.205, TEAL);
        const o = arch({ u, half: 0.37, low: crown(u) + 0.4, spring: 10.83, round: true }, 4);
        band(out, 'stone', F, o, arch({ u, half: 0.5, low: crown(u) + 0.4, spring: 10.83, round: true }, 4), 0.26, PALE);
      }
      if (i < 3) rib(out, 'stone', F, u + step / 2 - 0.15, u + step / 2 + 0.15, 4.4, crown(u + step / 2), 0.1, 0.5, PALE);
    }
    // The arch between the two rows.
    const N = detail === 3 ? 10 : 5;
    for (let i = 0; i < N; i++) {
      const a = -4.1 + (8.2 * i) / N,
        b = -4.1 + (8.2 * (i + 1)) / N;
      quad4(out, 'stone', F.P(a, crown(a), 0.42), F.P(b, crown(b), 0.42), F.P(b, crown(b) + 0.36, 0.42), F.P(a, crown(a) + 0.36, 0.42), PALE);
      quad4(out, 'stone', F.P(a, crown(a) + 0.36, 0.42), F.P(b, crown(b) + 0.36, 0.42), F.P(b, crown(b) + 0.36, 0.1), F.P(a, crown(a) + 0.36, 0.1), PALE);
      quad4(out, 'stone', F.P(b, crown(b), 0.42), F.P(a, crown(a), 0.42), F.P(a, crown(a), 0.1), F.P(b, crown(b), 0.1), PALE);
    }
    course(out, F, -4.5, 4.5, 4.12, 4.4, 0.4, PALE, 'stone');
    for (const s of [-1, 1]) {
      quoins(out, F, s * 5, s, 2.4, 11, detail, { step: 0.45, color: PALE, d: 0.1 });
      quoins(out, F, s * 7.7, -s, 2.4, 6.6, detail, { step: 0.45, color: PALE, d: 0.1 });
      fbox(out, 'stone', F, s > 0 ? 4.9 : -7.8, s > 0 ? 7.8 : -4.9, DEEP, 2.4, -0.2, 0.14, ASHLAR);
    }
  }
  // Cornice on small arches.
  fbox(out, 'stone', F, -5, 5, 12.05, 12.95, -0.3, 0.55, PALE, { bottom: true });
  fbox(out, 'copper', F, -5.2, 5.2, 12.95, 13.2, -0.3, 0.8, LOUVRE, { bottom: true });
  if (detail === 3) for (let i = 0; i < 15; i++) {
    const u = -4.55 + (9.1 * i) / 14;
    fbox(out, 'stone', F, u - 0.13, u + 0.13, 11.5, 12.08, 0.1, 0.42, PALE, { bottom: true });
    if (i < 14) flat(out, 'glass', F, u + 0.17, u + 0.48, 11.6, 12, 0.15, SHADE);
  }
  // The clock gable.
  fbox(out, 'stone', F, -1.45, 1.45, 12.3, 15.35, -3, 0.75, PALE, { bottom: true });
  gable(out, F, 0, 1.5, 15.3, 1.75, 0.65, PALE, 'stone', -0.4);
  const D = -4.4;
  quad4(out, 'copper', F.P(1.5, 15.3, 0.4), F.P(1.5, 15.3, D + 0.6), F.P(0, 17, D - 0.4), F.P(0, 17, 0.4), COPPER);
  quad4(out, 'copper', F.P(-1.5, 15.3, D + 0.6), F.P(-1.5, 15.3, 0.4), F.P(0, 17, 0.4), F.P(0, 17, D - 0.4), COPPER);
  dial(out, F, 0, 13.95, 1.02, 0.84, detail, { face: rgb('8d9093'), gilt: GILT, slot: 'trim', hour: 5.2 });
  for (const s of [-1, 1]) {
    lathe(out, 'stone', F.P(s * 1.55, 0, 0.55).filter((_, i) => i !== 1), detail > 1 ? [[12, 0.12, 0.12], [12.6, 0.42, 0.42], [15.2, 0.42, 0.42], [15.21, 0.5, 0.5], [15.4, 0.5, 0.5], [15.8, 0.04, 0.04]] : [[12.3, 0.4, 0.4], [15.7, 0.35, 0.35]], detail === 3 ? 10 : detail > 1 ? 7 : 4, PALE);
    if (detail > 1) rake(out, 'stone', F, [s * 1.5, 15.32], [0, 17.05], 0.28, 0, 0.85, PALE);
  }
  if (detail === 3) {
    fbox(out, 'stone', F, -0.32, 0.32, 15.55, 16.25, 0.6, 0.82, PALE);
    knob(out, F.P(0, 17.5, 0.5), 0.16, PALE, 'stone');
    for (const [u, y] of [[-2.9, 16.2], [2.9, 16.2], [-1.75, 18.8], [1.75, 18.8], [0, 21.4]]) vent(out, F, u, y, -2 - ((y - 14.6) * 5.9) / 10.6 - 0.05, detail);
  }
  canopy(out, F, detail);
}

/** Seven doors under the curved canopy of iron and glass. */
function canopy(out, F, detail) {
  const N = [2, 4, 8, 12][detail],
    W = 5.05,
    reach = (u) => 2.7 + 1.7 * Math.cos((u / W) * 1.25);
  const at = Array.from({ length: N + 1 }, (_, i) => -W + (2 * W * i) / N);
  flat(out, 'glass', F, -4, 4, 0, 3.1, 0.18, DARK);
  for (let i = 0; i < N; i++) {
    const [a, b] = [at[i], at[i + 1]];
    const E = (u, y) => F.P(u, y, reach(u));
    quad4(out, 'copper', F.P(a, 4.15, 0.1), E(a, 3.85), E(b, 3.85), F.P(b, 4.15, 0.1), COPPER);
    quad4(out, 'trim', E(a, 3.35), E(b, 3.35), E(b, 3.86), E(a, 3.86), TEAL);
    quad4(out, 'trim', F.P(a, 3.6, 0.1), F.P(b, 3.6, 0.1), E(b, 3.36), E(a, 3.36), TEAL);
  }
  for (const s of [-1, 1]) {
    const p = [F.P(s * W, 3.6, 0.1), F.P(s * W, 3.35, reach(W)), F.P(s * W, 3.86, reach(W)), F.P(s * W, 4.15, 0.1)];
    fan(out, 'trim', s > 0 ? p.reverse() : p, TEAL);
  }
  if (detail < 2) return;
  for (const s of [-1, 1]) fbox(out, 'stone', F, s * 4.6 - 0.45, s * 4.6 + 0.45, DEEP, 3.5, 0, 0.9, ASHLAR);
  for (let i = 0; i <= 7; i++) rib(out, 'trim', F, i * 1.12 - 3.99, i * 1.12 - 3.85, 0, 3.15, 0.18, 0.4, TEAL);
  rib(out, 'trim', F, -4, 4, 2.35, 2.5, 0.18, 0.36, TEAL);
  if (detail < 3) return;
  for (let i = 0; i < 7; i++) {
    const u = i * 1.12 - 3.36;
    flat(out, 'trim', F, u - 0.46, u + 0.46, 0.08, 0.48, 0.24, BRASS);
    flat(out, 'trim', F, u - 0.03, u + 0.03, 0.05, 2.35, 0.23, TEAL);
  }
  // Ribs under the canopy and the name along its edge.
  for (let i = 1; i < N; i++) {
    const u = at[i];
    beam(out, 'trim', F.P(u, 3.1, 0.2), F.P(u, 3.28, reach(u) - 0.1), 0.1, 0.3, TEAL);
  }
  const edge = (u) => facade(F.P(0, 0, reach(u) + 0.06).filter((_, i) => i !== 1), F.along);
  letters(out, edge, 'GARE DU PALAIS', 0, 3.46, 0.3, GILT, 0.06);
  // The railway's sign on the left-hand pier.
  const W2 = () => facade(F.P(0, 0, 0.3).filter((_, i) => i !== 1), F.along);
  letters(out, W2, 'VIA', -6.5, 5.5, 0.72, YELLOW, 0.24);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * 2 * Math.PI + Math.PI / 2;
    strip(out, 'trim', W2(), [-5.3, 5.86], [-5.3 + 0.36 * Math.cos(a), 5.86 + 0.36 * Math.sin(a)], 0, 0.2, RED);
  }
}

/** The concourse wing: tall narrow lights in threes, stone gables over every other group. */
function north(out, detail) {
  const L = 49.6,
    B = 11.4;
  abox(out, 'brick', [-7, DEEP, -B], [L, EAVE, B], BRICK, { bottom: false });
  const roof = [[EAVE - 0.05, -9, -B - 0.55, L + 0.55, B + 0.55], [7.9, -9, -B + 0.1, L - 0.1, B - 0.1], [14.2, -9, -6.2, 44.9, 6.2]];
  hips(out, detail ? roof : [roof[0], roof[2]], COPPER);
  if (!detail) return;
  for (const [y, Y, g, c] of [[DEEP, 0.35, 0.1, ASHLAR], [2.45, 2.7, 0.14, PALE], [6.95, 7.3, 0.35, SHADE]]) abox(out, 'stone', [-7, y, -B - g], [L + g, Y, B + g], c);
  const east = facade([0, B], [1, 0]),
    west = facade([0, -B], [-1, 0]),
    end = facade([L, 0], [0, -1]);
  const three = { n: 3, half: 0.36, gap: 0.3, low: 2.72, top: 6.55, rows: 5 };
  for (const u of [5.4, 17.3, 29.4, 41.6]) group(out, east, u, three, detail);
  for (const u of [11.3, 23.4, 35.5]) {
    gabled(out, east, u, 1.85, 6.9, 8.9, 2.6, 2, detail);
    group(out, east, u, { ...three, half: 0.42, top: 8.1, rows: 6, side: 0.45 }, detail, 0.1);
    if (detail > 1) for (const s of [-1, 1]) flat(out, 'stone', east, u + s * 1.7 - 0.25, u + s * 1.7 + 0.25, 0.3, 2.5, 0.08, PALE);
  }
  for (const u of [7, 15.4, 19.3, 27.4, 31.4, 39.6, 43]) louvre(out, east, u, 8.7, inset(8.7), detail);
  for (const u of [14.5, 22.5, 30.5, 38.5, 45.5]) group(out, west, -u, three, detail);
  for (const u of [14.5, 30.5]) louvre(out, west, -u - 4, 8.7, inset(8.7), detail);
  for (const u of [-6.5, 6.5]) group(out, end, u, three, detail);
  gabled(out, end, 0, 1.85, 6.9, 8.9, 2.6, 2, detail);
  group(out, end, 0, { ...three, half: 0.42, top: 8.1, rows: 6, side: 0.45 }, detail, 0.1);
  if (detail > 1) {
    quoins(out, east, L, -1, 0.35, 7, detail, { step: 0.45, color: PALE });
    quoins(out, west, -L, 1, 0.35, 7, detail, { step: 0.45, color: PALE });
    for (const s of [-1, 1]) quoins(out, end, s * B, -s, 0.35, 7, detail, { step: 0.45, color: PALE });
  }
  // Tie the roof to the pavilion: low ventilators on the flat.
  if (detail > 1) for (const [x, z, w, h] of [[11, 3, 1, 0.8], [19, -3, 1.4, 1.1], [32.5, 0.5, 1.1, 0.7], [44, -4, 0.9, 1]]) abox(out, 'trim', [x - w, 14.1, z - w], [x + w, 14.2 + h, z + w], DECK, { bottom: false });
}

/** The restaurant wing: one storey under a roof that comes down low, with five small dormers and a taller end. */
function west(out, detail) {
  const L = 43.6;
  abox(out, 'brick', [-6, DEEP, -8.3], [L - 0.6, 4, 8.3], BRICK, { bottom: false });
  const eave = 3.2;
  hips(out, detail ? [[eave, -13, -9.7, L + 0.8, 9.7], [3.75, -13, -8.2, L - 0.4, 8.6], [6, -13, -6, 42, 7.4], [12, -13, -1.1, 38.7, 3.4]] : [[eave, -13, -9.7, L + 0.8, 9.7], [12, -13, -1.1, 38.7, 3.4]], COPPER);
  abox(out, 'copper', [-13, eave - 0.1, -9.6], [L + 0.7, eave + 0.03, 9.6], LOUVRE);
  // The end pavilion with its pointed roof.
  hips(out, detail ? [[eave - 0.1, 28.6, -10.8, L + 1.1, 9.9], [3.75, 30, -9.2, L - 0.2, 8.4], [13.2, 36.2, 0.6, 38, 1]] : [[eave, 28.6, -10.8, L + 1.1, 9.9], [13.2, 36.2, 0.6, 38, 1]], COPPER);
  if (!detail) return;
  abox(out, 'copper', [28.7, eave - 0.2, -10.7], [L + 1, eave - 0.07, 9.8], LOUVRE);
  abox(out, 'brick', [29.6, DEEP, -9.4], [L, 3.3, 8.4], BRICK, { bottom: false });
  abox(out, 'stone', [-6, DEEP, -8.4], [L + 0.1, 0.45, 8.5], ASHLAR, { bottom: false });
  const front = facade([0, -8.3], [-1, 0]),
    tip = facade([37, -9.4], [-1, 0]),
    end = facade([L, 0], [0, -1]),
    rear = facade([0, 8.3], [1, 0]);
  const door = { low: 0.2, top: 2.7, half: 1.25, rise: 0.35, frame: 0.34, sill: false, bars: [3, 1], sash: TEAL };
  for (const u of [6.5, 11.5, 16.5, 21.5, 26.5]) win(out, front, -u, door, detail, 0);
  for (const u of [-3.7, 3.7]) win(out, tip, u, door, detail, 0);
  for (const u of [-5.5, 0, 5.5]) win(out, end, u, door, detail, 0);
  for (const u of [8, 16, 24, 32, 40]) win(out, rear, u, { ...door, low: 0.9, half: 0.9, sill: true }, detail, 0);
  if (detail > 1) for (const s of [-1, 1]) quoins(out, tip, s * 6.7, -s, 0.45, 3, detail, { step: 0.4, color: PALE });
  const slope = (y) => (y < 6 ? -8.2 + ((y - 3.75) / 2.25) * 2.2 : -6 + ((y - 6) / 6) * 4.9);
  for (const u of [5.5, 10.6, 15.7, 20.8, 25.9]) {
    const F = facade([0, slope(4.5) + 0.1], [-1, 0]);
    gabled(out, F, -u, 0.85, 4.2, 7.1, 1.5, 1.6, detail);
    if (detail) win(out, F, -u, { low: 4.9, top: 6.7, half: 0.42, frame: 0.12, proud: 0.05, sill: false, bars: [1, 1] }, detail, 0.1);
    louvre(out, facade([0, slope(7.7)], [-1, 0]), -u - 2.55, 7.7, 0.1, u < 25 ? detail : 0);
  }
  const G = facade([37, -8], [-1, 0]);
  gabled(out, G, 0, 1.5, 4.2, 8, 2.1, 1.7, detail);
  win(out, G, 0, { low: 5, top: 7.4, half: 0.62, frame: 0.2, proud: 0.05, sill: false, bars: [1, 1] }, detail, 0.1);
  if (detail > 1) {
    lathe(out, 'copper', [37, 0.8], [[13, 0.2, 0.2], [14.6, 0.03, 0.03]], 5, CREST);
    for (const [x, z, w, h] of [[4, 1.5, 0.9, 1.3], [12.5, 2, 0.6, 1], [27, 1, 0.7, 0.8], [32.6, 1.5, 0.7, 1.1]]) abox(out, 'trim', [x - w, 11.9, z - w], [x + w, 12 + h, z + w], DECK, { bottom: false });
  }
}

/** Shrub beds and lawns between the walls and the pavement, benches and lamps. */
function garden(out, detail) {
  const bed = (points) => {
    extrude(out, 'stone', points, -1, 0.2, ASHLAR, { top: false });
    const cx = points.reduce((s, p) => s + p[0], 0) / points.length,
      cz = points.reduce((s, p) => s + p[1], 0) / points.length;
    fan(out, 'trim', outwardRing(points).map(([x, z]) => [x + (x > cx ? -0.02 : 0.02), 0.2, z + (z > cz ? -0.02 : 0.02)]).reverse(), GRASS);
  };
  const [fx, fz] = FRONT[0];
  for (const s of [-1, 1]) bed([[fx + s * 6.2, fz + 3.3], [fx + s * 21.4, fz + 0.3], [fx + s * 21.4, fz + 5], [fx + s * 6.2, fz + 5]]);
  bed([[-43.5, 9.5], [-43.2, 6.2], [-13.6, 23], [-13.6, 38], [-24, 38.6], [-28, 32.5], [-31, 25], [-36.5, 17]]);
  if (detail < 2) return;
  const n = detail === 3 ? 9 : 6,
    m = detail === 3 ? 6 : 4;
  for (const [x, z, r, h, c] of [[8.6, 3.6, 1.5, 3.2, LILAC], [11, 3, 1.4, 2.8, LILAC], [13.6, 3.2, 1.1, 2.2, LEAF], [20.4, 2.9, 1.3, 2.4, LEAF], [-8.4, 3.6, 1.5, 3.1, LILAC], [-10.8, 3, 1.3, 2.7, LILAC], [-13.2, 2.8, 0.9, 1.4, LEAF], [-20, 3, 1.6, 2.9, LEAF], [17, 3, 0.9, 1.3, LEAF], [-16.6, 3, 0.9, 1.2, LEAF]]) {
    ball(out, 'trim', [fx + x, 0.15 + h * 0.5, fz + z], [r, h * 0.52, r], n, m, c === LILAC ? LEAF : c);
    if (c === LILAC && detail === 3) for (let i = 0; i < 14; i++) {
      const a = i * 2.4,
        q = 0.25 + ((i * 7) % 10) / 14;
      knob(out, [fx + x + r * 0.95 * Math.cos(a) * Math.sqrt(1 - (q - 0.35) ** 2), 0.15 + h * q, fz + z + r * 0.95 * Math.sin(a) * Math.sqrt(1 - (q - 0.35) ** 2)], 0.26, LILAC, 'trim');
    }
  }
  // A clipped hedge along the restaurant's terrace.
  const w = placed(out, ...WEST);
  abox(w, 'trim', [6, 0.1, -12.6], [30, 1.2, -11.8], LEAF, { bottom: false });
  for (const u of [-19.5, -14.8, 14.8, 19.5]) {
    const F = facade([fx + u, fz + 6.4], [1, 0]);
    fbox(out, 'trim', F, -1.1, 1.1, 0.62, 0.7, -0.3, 0.25, BENCH, { bottom: true });
    fbox(out, 'trim', F, -1.1, 1.1, 0.8, 1.15, -0.38, -0.3, BENCH, { bottom: true });
    if (detail === 3) for (const s of [-1, 1]) fbox(out, 'trim', F, s * 0.85 - 0.05, s * 0.85 + 0.05, -0.3, 0.63, -0.3, 0.2, GILT);
  }
  for (const [x, z] of [[fx - 9.4, fz + 5.8], [fx + 9.4, fz + 5.8], [-29.5, 21.5], [-18, 38]]) {
    lathe(out, 'trim', [x, z], [[-0.6, 0.2, 0.2], [0.9, 0.18, 0.18], [1.1, 0.09, 0.09], [3.5, 0.07, 0.07]], detail === 3 ? 8 : 5, GILT);
    beam(out, 'trim', [x - 0.55, 3.4, z], [x + 0.55, 3.4, z], 0.07, 0.07, GILT);
    for (const [a, y] of [[-0.55, 3.62], [0.55, 3.62], [0, 3.8]]) ball(out, 'glass', [x + a, y, z], [0.24, 0.24, 0.24], detail === 3 ? 8 : 5, detail === 3 ? 6 : 4, WHITE);
  }
}

function build(out, detail) {
  const front = placed(out, ...FRONT);
  block(front, detail);
  pavilion(front, detail);
  north(placed(out, ...NORTH), detail);
  west(placed(out, ...WEST), detail);
  garden(out, detail);
}

function skyline(out) {
  build(out, 0);
  const front = placed(out, ...FRONT);
  for (const s of [-1, 1]) {
    const F = facade([0, 0], [1, 0]);
    flat(front, 'glass', F, s * 14.2 - 5.5, s * 14.2 + 5.5, 4.8, 6.6, 0.15, rgb('5b5148'));
    flat(front, 'stone', F, s > 0 ? 7.7 : -HALF, s > 0 ? HALF : -7.7, 0, 2.3, 0.15, ASHLAR);
    fbox(front, 'stone', F, s * 14.2 - 1.75, s * 14.2 + 1.75, 6.9, 11, -3, 0.2, PALE);
  }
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

