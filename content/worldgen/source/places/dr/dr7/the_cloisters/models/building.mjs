/**
 * The Cloisters, Fort Tryon Park (Charles Collens, 1934-1939): the Metropolitan Museum's branch for medieval
 * art, a hilltop monastery of tan granite under terracotta tiles, built round parts of real ones. A square
 * Romanesque tower after Saint-Michel-de-Cuxa rises from the ranges round the Cuxa Cloister; to the south lie
 * the Gothic Chapel, the herb garden of the Bonnefont Cloister on its high wall and the little Trie Cloister;
 * to the north the pale apse of Fuentiduena stands in the upper court behind dark stone ramparts.
 *
 * Frame (footprint.json): +X points up the island (north-north-east), +Z to the east; the origin lies in the
 * Cuxa Cloister. y = 0 is 58 m above the sea, the main floor and upper court stand at y = 2.3 and the garden
 * terrace at y = -3. Plan from state orthophotos, heights from telephotos. Levels: 0 skyline … 3 closeup.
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
  granite: { slot: 'wall', graph: 'stone_granite', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.9 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.85 },
  garden: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.95 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
};

const GRANITE = rgb('c9b9a4'),
  WARM = rgb('d2c0a8'),
  PALE = rgb('d9ccb6'),
  CREAM = rgb('e6d9bd'),
  RAMPART = rgb('a19f9a'),
  COPING = rgb('bdb8ac');
const TILE = rgb('ab6650'),
  TILE_DARK = rgb('935745'),
  PINK = rgb('d3a898'),
  COURT = rgb('a9a59b'),
  BRICK = rgb('a9715c');
const GLASS = rgb('3a4147'),
  SASH = rgb('5a554c'),
  SHADE = rgb('3b3833'),
  LAWN = rgb('7d9155'),
  HERBS = rgb('6c7f49'),
  IRON = rgb('4b4d4c'),
  PANES = rgb('a9bcc2');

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

/** An ellipsoid: heads, haunches, balls. */
function ball(out, slot, [x, y, z], [rx, ry, rz], n, m, color) {
  const layers = Array.from({ length: m }, (_, i) => {
    const t = -Math.PI / 2 + (Math.PI * i) / (m - 1);
    return [y + ry * Math.sin(t), Math.max(0, rx * Math.cos(t)), Math.max(0, rz * Math.cos(t))];
  });
  layers[0][1] = layers[0][2] = layers[m - 1][1] = layers[m - 1][2] = 0;
  lathe(out, slot, [x, z], layers, n, color, { capTop: false });
}

const MAIN = 2.3,
  GARDEN = -3,
  DEEP = -11,
  FOOT = -6;

/** A block of masonry, x0..x1 by z0..z1. */
const block = (out, x0, z0, x1, z1, y, Y, color = GRANITE, slot = 'granite') => abox(out, slot, [x0, y, z0], [x1, Y, z1], color, { bottom: false });

/** A tiled range with its ridge along x or z; `gables` stand the stone coping up at the low and high end. */
function range(out, [x0, z0, x1, z1], y, eave, ridge, axis, detail, { over = 0.4, color = GRANITE, gables = [true, true], tile = TILE } = {}) {
  block(out, x0, z0, x1, z1, y, eave, color);
  const long = axis === 'x',
    c = long ? (z0 + z1) / 2 : (x0 + x1) / 2,
    w = long ? z1 - z0 : x1 - x0;
  const [a, b] = long ? [[x0, c], [x1, c]] : [[c, z0], [c, z1]];
  const F0 = facade(a, long ? [0, 1] : [-1, 0]),
    F1 = facade(b, long ? [0, -1] : [1, 0]);
  // The roof is a closed wedge a little wider than the walls.
  const k = (ridge - eave) / (w / 2),
    h = w / 2 + over;
  gable(out, F0, 0, h, eave - over * k, h * k, 0, tile, 'tile', -(long ? x1 - x0 : z1 - z0));
  [F0, F1].forEach((F, i) => {
    if (!gables[i] || detail === 0) return;
    gable(out, F, 0, w / 2, eave, ridge - eave + 0.12, 0.06, color, 'granite', -0.45);
    if (detail > 1) for (const s of [-1, 1]) rake(out, 'trim', F, [s * (w / 2 + over * 0.6), eave - over * 0.6 * k + 0.02], [0, ridge + 0.02], 0.3, -0.5, 0.14, WARM);
  });
}

/** A sloping slab of tiles leaning on a wall: from depth d0 at height y0 down to d1 at y1. */
function lean(out, F, u0, u1, d0, y0, d1, y1, { cut = [0, 0], thin = false } = {}) {
  const t = 0.24,
    color = TILE;
  const a = F.P(u0 + cut[0], y0, d0),
    b = F.P(u1 - cut[1], y0, d0),
    c = F.P(u1, y1, d1),
    d = F.P(u0, y1, d1);
  if (thin) return quad4(out, 'tile', d, c, b, a, color);
  const low = (p) => [p[0], p[1] - t, p[2]];
  quad4(out, 'tile', d, c, b, a, color);
  quad4(out, 'tile', low(a), low(b), low(c), low(d), color);
  quad4(out, 'tile', low(d), low(c), c, d, color);
  quad4(out, 'tile', low(a), low(d), d, a, color);
  quad4(out, 'tile', low(c), low(b), b, c, color);
}

/** Round-headed or plain windows in one wall: [u, low, top, half]. */
function holes(out, F, list, detail, { round = true, d = 0.05, frame = 0.2 } = {}) {
  for (const [u, low, top, half] of list) light(out, F, { u, low, half, top, round, frame, bars: [0, 0], sill: detail === 3, d }, detail);
}

/** A pair of round-headed lights with a column between them. */
function twin(out, F, u, low, top, detail, half = 0.38, step = 0.52) {
  for (const s of [-1, 1]) light(out, F, { u: u + s * step, low, half, top, round: true, frame: detail === 3 ? 0.13 : 0, bars: [0, 0], sill: false, glass: SHADE }, detail);
  if (detail < 2) return;
  const p = F.P(u, 0, 0.1);
  lathe(out, 'trim', [p[0], p[2]], [[low, 0.13, 0.13], [top - half - 0.25, 0.11, 0.11], [top - half, 0.24, 0.24]], detail === 3 ? 8 : 4, PALE);
  if (detail === 3) course(out, F, u - step - half - 0.12, u + step + half + 0.12, low - 0.2, low, 0.2, PALE, 'trim');
}

/** An open cloister walk: a sill, slender columns and round arches under a wall that carries the roof. */
function walk(out, F, u0, u1, y, top, n, detail, { color = PINK, thick = 0.5, sill = 0.7 } = {}) {
  const step = (u1 - u0) / n,
    spring = y + 2.05;
  if (detail === 0) return;
  fbox(out, 'trim', F, u0, u1, y - 0.3, y + sill, -thick, 0, PALE);
  if (detail === 1) {
    fbox(out, 'trim', F, u0, u1, spring + 0.45, top, -thick, 0, PALE, { bottom: true });
    for (let i = 0; i <= n; i += 2) fbox(out, 'trim', F, u0 + step * i - 0.18, u0 + step * i + 0.18, y + sill, spring + 0.5, -0.4, -0.05, color);
    return;
  }
  arcade(out, 'trim', F, u0, u1, spring, top, Array.from({ length: n }, (_, i) => ({ u: u0 + step * (i + 0.5), half: step / 2 - 0.17, spring })), 0, thick, detail === 3 ? 4 : 2, PALE);
  for (let i = 0; i <= n; i++) {
    const p = F.P(Math.min(u1 - 0.17, Math.max(u0 + 0.17, u0 + step * i)), 0, -thick / 2);
    if (detail < 3) lathe(out, 'trim', [p[0], p[2]], [[y + sill, 0.15, 0.15], [spring - 0.3, 0.13, 0.13], [spring, 0.26, 0.26]], 5, color);
    else {
      lathe(out, 'trim', [p[0], p[2]], [[y + sill, 0.22, 0.22], [y + sill + 0.14, 0.22, 0.22], [y + sill + 0.2, 0.14, 0.14], [spring - 0.45, 0.13, 0.13], [spring - 0.4, 0.17, 0.17], [spring - 0.12, 0.27, 0.27], [spring - 0.12, 0.3, 0.3], [spring + 0.02, 0.3, 0.3]], 8, color, { capTop: false });
    }
  }
}

/** A sloped buttress of two steps against a wall. */
function buttress(out, F, u, y, Y, detail, { w = 0.55, d = 1.5, slot = 'granite', color = WARM } = {}) {
  if (detail < 1) return;
  if (detail < 2) return fbox(out, slot, F, u - w, u + w, y, Y - 0.6, -0.05, d * 0.7, color);
  const mid = y + (Y - y) * 0.62;
  for (const [a, b, e, up] of [[y, mid, d, 0.7], [mid, Y - 0.9, d * 0.6, 0.9]]) {
    fbox(out, slot, F, u - w, u + w, a, b, -0.05, e, color);
    const p = (s, h, k) => F.P(u + s * w, h, k);
    const q = e - d * 0.4;
    quad4(out, 'trim', p(-1, b, e), p(1, b, e), p(1, b + up, q > 0.05 ? q : 0), p(-1, b + up, q > 0.05 ? q : 0), PALE);
    tri(out, 'trim', p(1, b, e), p(1, b, q > 0.05 ? q : 0), p(1, b + up, q > 0.05 ? q : 0), PALE);
    tri(out, 'trim', p(-1, b, q > 0.05 ? q : 0), p(-1, b, e), p(-1, b + up, q > 0.05 ? q : 0), PALE);
    fbox(out, slot, F, u - w, u + w, b - 0.02, b + up, -0.05, Math.max(0.02, q - 0.02), color);
  }
}

/** The square tower: strip pilasters, corbelled arches, twin lights above and slits below, a low tiled pyramid. */
function tower(out, detail) {
  const T = [14.4, 15.25],
    r = 5.35,
    EAVE = 29.3;
  block(out, T[0] - r, T[1] - r, T[0] + r, T[1] + r, FOOT, EAVE - 0.3);
  hip(out, 'tile', [T[0] - r - 0.45, T[1] - r - 0.45, T[0] + r + 0.45, T[1] + r + 0.45], EAVE, [T[0], T[1], T[0], T[1]], 32.8, TILE);
  abox(out, 'tile', [T[0] - r - 0.45, EAVE - 0.3, T[1] - r - 0.45], [T[0] + r + 0.45, EAVE, T[1] + r + 0.45], TILE_DARK);
  if (detail > 1) lathe(out, 'garden', T, [[32.6, 0.16, 0.16], [33.6, 0.1, 0.1]], 4, IRON);
  for (const F of [facade([T[0] + r, T[1]], [0, -1]), facade([T[0] - r, T[1]], [0, 1]), facade([T[0], T[1] + r], [1, 0]), facade([T[0], T[1] - r], [-1, 0])]) {
    for (const s of [-1, 1]) {
      const c = s * 1.93;
      twin(out, F, c, 24.5, 27, detail);
      twin(out, F, c, 20.3, 22.6, detail);
      holes(out, F, [[s * 1.75, 15.2, 16.9, 0.36], [s * 1.75, 11.1, 12.8, 0.36]], detail);
      if (detail > 0) fbox(out, 'granite', F, s > 0 ? r - 1.55 : -r, s > 0 ? r : -r + 1.55, FOOT, EAVE - 0.3, 0, 0.17, WARM);
      if (detail < 2) continue;
      for (const [y, h] of [[28.35, 0.62], [18.1, 0.62], [13.2, 0.25]]) {
        const [a, b] = [Math.min(s * 0.47, s * (r - 1.55)), Math.max(s * 0.47, s * (r - 1.55))];
        fbox(out, 'granite', F, a, b, y, y + 0.65, 0, 0.17, WARM, { bottom: true });
        const n = detail === 3 ? 5 : 3;
        for (let i = 0; i < n; i++) {
          const u = a + 0.12 + ((b - a - 0.24) * i) / (n - 1);
          fbox(out, 'granite', F, u - 0.13, u + 0.13, y - h, y + 0.02, 0, 0.17, WARM, { bottom: true });
        }
      }
    }
    if (detail > 0) {
      fbox(out, 'granite', F, -0.48, 0.48, FOOT, EAVE - 0.3, 0, 0.17, WARM);
      for (const y of [18.85, 13.85]) course(out, F, -r, r, y, y + 0.28, 0.3, PALE, 'trim');
    }
    if (detail === 3) for (let i = 0; i < 16; i++) fbox(out, 'trim', F, -r + 0.2 + i * 0.69, -r + 0.45 + i * 0.69, EAVE - 0.62, EAVE - 0.3, 0, 0.36, PALE, { bottom: true });
  }
}

/** The ranges round the Cuxa Cloister, with its garth, pink arcades and fountain. */
function cuxa(out, detail) {
  // West range over the river, the chapel from Langon with its pale apse, the hall beside the tower.
  range(out, [-18, -23.9, 10.2, -13.2], FOOT - 2, 6, 8.5, 'x', detail, { gables: [true, false] });
  range(out, [10, -24.3, 18.2, -12.3], FOOT, 10, 12.6, 'z', detail, { gables: [true, true] });
  const apse = (list, slot, color, o) => lathe(out, slot, [14.1, -24], list.map(([y, r]) => [y, r, r]), [6, 10, 14, 24][detail], color, o);
  apse([[FOOT, 3.7], [7.8, 3.7], [7.9, 4.05], [8.3, 4.05]], 'trim', CREAM, { capTop: false });
  apse([[8.25, 4.1], [10.3, 0]], 'trim', PALE, { capBottom: true });
  for (const a of [-0.9, 0, 0.9]) {
    const f = facade([14.1 + 3.7 * Math.sin(a), -24 - 3.7 * Math.cos(a)], [-Math.cos(a), -Math.sin(a)]);
    if (detail > 0) holes(out, f, [[0, 4.4, 6.6, 0.42]], detail, { d: 0.16 });
  }
  range(out, [10, -12.6, 19.4, 10.2], FOOT, 8.9, 12, 'z', detail, { gables: [true, false] });
  const V = facade([-4, -23.9], [-1, 0]);
  if (detail > 0) {
    holes(out, V, [[-10.5, 2.6, 4.4, 0.45], [-6.5, 2.6, 4.4, 0.45], [-2.5, 2.6, 4.4, 0.45], [1.5, 2.6, 4.4, 0.45], [6.5, 1.6, 5, 0.75], [10, 1.6, 5, 0.75]], detail);
    for (const u of [4.4, 8.2, 12.2]) buttress(out, V, u, FOOT - 2, 5, detail, { d: 1 });
  }
  // The four walks: roofs lean on the surrounding walls down to the arcades.
  const [x0, z0, x1, z1] = [-13, -8.5, 4.5, 5],
    [a0, b0, a1, b1] = [-17.6, -13.3, 10, 10];
  block(out, a0 - 0.5, b0, a1 + 0.1, b1, FOOT, MAIN - 0.1, COURT);
  const top = 5.45;
  for (const [F, u0, u1, n, d, cut] of [
    [facade([x0, 0], [0, -1]), -z1, -z0, 7, x0 - a0, [b1 - z1, z0 - b0]],
    [facade([x1, 0], [0, 1]), z0, z1, 7, a1 - x1, [z0 - b0, b1 - z1]],
    [facade([0, z0], [1, 0]), x0, x1, 9, z0 - b0, [x0 - a0, a1 - x1]],
    [facade([0, z1], [-1, 0]), -x1, -x0, 9, b1 - z1, [a1 - x1, x0 - a0]],
  ]) {
    walk(out, F, u0, u1, MAIN, top, n, detail);
    // Mitred at the corners: the upper edge is the longer one.
    lean(out, F, u0 - 0.35, u1 + 0.35, -d, 7.5, 0.35, top + 0.08, { cut: [0.35 - cut[0], 0.35 - cut[1]], thin: detail === 0 });
  }
  abox(out, 'garden', [x0 + 0.4, MAIN - 0.4, z0 + 0.4], [x1 - 0.4, MAIN + 0.05, z1 - 0.4], LAWN, { bottom: false });
  if (detail > 0) {
    abox(out, 'trim', [x0, MAIN - 0.2, -2.6], [x1, MAIN + 0.17, -1.2], COPING, { bottom: false });
    abox(out, 'trim', [-5, MAIN - 0.2, z0], [-3.6, MAIN + 0.17, z1], COPING, { bottom: false });
    lathe(out, 'trim', [-4.3, -1.9], [[MAIN, 1.5, 1.5], [MAIN + 0.6, 1.5, 1.5], [MAIN + 0.6, 1.2, 1.2], [MAIN + 0.5, 0.3, 0.3], [MAIN + 1.3, 0.25, 0.25], [MAIN + 1.4, 0.7, 0.7], [MAIN + 1.6, 0.75, 0.75], [MAIN + 1.9, 0.12, 0.12]], [4, 6, 8, 12][detail], COPING);
  }
}

/** Gothic Chapel with its three-sided apse, and the bell-cote with its iron cage. */
function chapel(out, detail) {
  const ring = [[-18, -13.4], [-31.7, -13.4], [-34.9, -15.7], [-34.9, -18.9], [-32.2, -21.3], [-18, -21.3]];
  const eave = 5.2,
    r = [[-18, -17.35], [-31.2, -17.35]];
  extrude(out, 'trim', ring, -9, eave, CREAM);
  const big = [[-18, -13], [-31.85, -13], [-35.3, -15.5], [-35.3, -19.1], [-32.4, -21.7], [-18, -21.7]];
  const at = (p, y) => [p[0], y, p[1]];
  const R0 = at(r[0], 7.7),
    R1 = at(r[1], 7.7);
  fan(out, 'tile', [at(big[0], eave), at(big[1], eave), R1, R0], TILE);
  for (const i of [1, 2, 3]) tri(out, 'tile', at(big[i], eave), at(big[i + 1], eave), R1, TILE);
  fan(out, 'tile', [at(big[4], eave), at(big[5], eave), R0, R1], TILE);
  extrude(out, 'tile', big, eave - 0.25, eave, TILE_DARK, { bottom: true, top: false });
  const window = (F, u) => {
    const o = arch({ u, half: 0.62, low: -0.9, spring: 2.6, rise: 1.15 }, [1, 1, 3, 5][detail]);
    pane(out, 'glass', F, o, 0.06, GLASS);
    if (detail < 2) return;
    band(out, 'trim', F, o, arch({ u, half: 0.84, low: -0.9, spring: 2.6, rise: 1.5 }, [1, 1, 3, 5][detail]), 0.16, PALE);
    flat(out, 'trim', F, u - 0.08, u + 0.08, -0.9, 2.8, 0.13, PALE);
    if (detail === 3) {
      ring3(F, u, 3);
      course(out, F, u - 0.95, u + 0.95, -1.15, -0.9, 0.26, PALE, 'trim');
      for (const y of [0.3, 1.5]) flat(out, 'trim', F, u - 0.62, u + 0.62, y, y + 0.08, 0.11, SASH);
    }
  };
  const ring3 = (F, u, y) => {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.28318,
        b = ((i + 1) / 8) * 6.28318;
      quad4(out, 'trim', F.P(u + 0.42 * Math.cos(a), y + 0.42 * Math.sin(a), 0.14), F.P(u + 0.42 * Math.cos(b), y + 0.42 * Math.sin(b), 0.14), F.P(u + 0.3 * Math.cos(b), y + 0.3 * Math.sin(b), 0.14), F.P(u + 0.3 * Math.cos(a), y + 0.3 * Math.sin(a), 0.14), PALE);
    }
  };
  const faces = [[1, 2], [2, 3], [3, 4]].map(([a, b]) => {
    const [p, q] = [ring[a], ring[b]];
    const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    let F = facade(m, [q[0] - p[0], q[1] - p[1]]);
    if (F.normal[0] > 0) F = facade(m, [p[0] - q[0], p[1] - q[1]]);
    return F;
  });
  faces.forEach((F) => window(F, 0));
  const V = facade([-25, -21.3], [-1, 0]);
  if (detail > 0) for (const u of [-4.6, -0.6, 3.6]) window(V, u);
  if (detail > 0) {
    for (const u of [-2.6, 1.6, 6.2]) buttress(out, V, u, -9, 3.6, detail, { d: 1.2, slot: 'trim', color: CREAM });
    for (const i of [1, 2, 3, 4]) {
      const d = [ring[i][0] + 27, ring[i][1] + 17.35],
        n = Math.hypot(...d);
      const f = facade(ring[i], [d[1] / n, -d[0] / n]);
      buttress(out, f.normal[0] * d[0] + f.normal[1] * d[1] > 0 ? f : facade(ring[i], [-d[1] / n, d[0] / n]), 0, -9, 3.8, detail, { d: 1.1, w: 0.42, slot: 'trim', color: CREAM });
    }
  }
  // Bell-cote.
  block(out, -20.1, -19.4, -17.8, -15, -9, 11.4, CREAM, 'trim');
  range(out, [-20.1, -19.4, -17.8, -15], 11.3, 11.6, 12.8, 'z', Math.min(detail, 1), { over: 0.2, color: CREAM });
  if (detail > 0) {
    for (const F of [facade([-20.1, -17.2], [0, 1]), facade([-17.8, -17.2], [0, -1])]) holes(out, F, [[0, 8.6, 10.6, 0.5]], detail);
    const c = [-18.95, -17.2];
    for (const [x, z] of [[-0.55, -0.55], [0.55, -0.55], [0.55, 0.55], [-0.55, 0.55]]) abox(out, 'garden', [c[0] + x - 0.08, 12, c[1] + z - 0.08], [c[0] + x + 0.08, 15, c[1] + z + 0.08], IRON);
    abox(out, 'garden', [c[0] - 0.63, 14.9, c[1] - 0.63], [c[0] + 0.63, 15.05, c[1] + 0.63], IRON);
    lathe(out, 'garden', c, [[15, 0.6, 0.6], [15.6, 0.12, 0.12], [16.8, 0.08, 0.08]], 4, IRON);
    if (detail > 1) lathe(out, 'garden', c, [[13.1, 0.4, 0.4], [13.5, 0.28, 0.28], [13.8, 0.05, 0.05]], 6, IRON, { capBottom: true });
  }
}

/** The low roof round three sides of the Trie Cloister, hipped at its two outer corners. */
function trieRoof(out) {
  const E = 1.78,
    R = 3.4;
  const at = (x, y, z) => [x, y, z];
  // Ring points from the river end round to the park side: outer eave, ridge, inner eave.
  const O = [[-29.8, 4.75], [-47.55, 4.75], [-47.55, 26.45], [-18, 26.45]],
    M = [[-29.8, 8.1], [-44.4, 8.1], [-44.4, 23.05], [-18, 23.05]],
    I = [[-29.8, 11.55], [-41.25, 11.55], [-41.25, 19.65], [-18, 19.65]];
  for (let i = 0; i < 3; i++) {
    const [o0, o1, m0, m1, n0, n1] = [O[i], O[i + 1], M[i], M[i + 1], I[i], I[i + 1]];
    quad4(out, 'tile', at(o0[0], E, o0[1]), at(o1[0], E, o1[1]), at(m1[0], R, m1[1]), at(m0[0], R, m0[1]), TILE);
    quad4(out, 'tile', at(n1[0], E, n1[1]), at(n0[0], E, n0[1]), at(m0[0], R, m0[1]), at(m1[0], R, m1[1]), TILE);
    quad4(out, 'tile', at(o1[0], E, o1[1]), at(o0[0], E, o0[1]), at(n0[0], E, n0[1]), at(n1[0], E, n1[1]), TILE_DARK);
  }
  tri(out, 'granite', at(-29.8, E, 11.55), at(-29.8, E, 4.75), at(-29.8, R, 8.1), GRANITE);
  tri(out, 'granite', at(-18, E, 26.45), at(-18, E, 19.65), at(-18, R, 23.05), GRANITE);
}

/** The southern side: herb garden on its wall, the walks of Bonnefont and Trie, and the treasury range. */
function south(out, detail) {
  // The range between the garden and the Cuxa Cloister: a row of square windows above the walk.
  block(out, -26.6, -13.5, -17.6, 10.3, -9, 6.5);
  block(out, -18.1, -13.3, -17.5, 10.2, 5, 9, GRANITE);
  const G = facade([-26.6, 0], [0, 1]);
  lean(out, G, -13.6, 10.1, -8.7, 9.1, 0.45, 6.45, { thin: detail === 0 });
  if (detail > 0) holes(out, G, [-11.5, -8.7, -5.9, -3.1, -0.3, 2.5].map((u) => [u, 3.9, 5.5, 0.6]), detail, { round: false });
  lean(out, facade([-30.4, 0], [0, 1]), -13.6, 5, -3.85, 3.7, 0.35, 1.75, { thin: detail === 0 });
  // Terrace.
  block(out, -47.2, -15.8, -26.5, 5.2, DEEP, GARDEN, BRICK, 'garden');
  for (const [x0, z0, x1, z1] of [[-47.4, -15.9, -46.7, 5], [-47.4, -15.9, -34.5, -15.2]]) {
    block(out, x0, z0, x1, z1, DEEP, GARDEN + 1, WARM);
    abox(out, 'trim', [x0 - 0.08, GARDEN + 1, z0 - 0.08], [x1 + 0.08, GARDEN + 1.18, z1 + 0.08], COPING);
  }
  if (detail > 0)
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const x = -44.6 + i * 3.3,
        z = -11.4 + j * 3.2;
      abox(out, 'garden', [x, GARDEN - 0.1, z], [x + 2.3, GARDEN + 0.35, z + 2.2], (i + j) % 3 ? HERBS : LAWN, { bottom: false });
      if (detail > 1 && (i * 3 + j * 5) % 4 === 1) ball(out, 'garden', [x + 1.1, GARDEN + 1.5, z + 1.1], [1.1, 1.3, 1.1], detail === 3 ? 8 : 5, detail === 3 ? 6 : 4, HERBS);
    }
  if (detail > 1) lathe(out, 'trim', [-39.4, -4.9], [[GARDEN, 0.9, 0.9], [GARDEN + 0.9, 0.75, 0.75], [GARDEN + 0.95, 0.95, 0.95], [GARDEN + 1.15, 0.95, 0.95]], detail === 3 ? 10 : 6, CREAM);
  const A = facade([-30.5, 0], [0, 1]),
    B = facade([-38.5, 5.1], [-1, 0]);
  walk(out, A, -13.3, 5, GARDEN, 1.7, 9, detail, { color: CREAM });
  walk(out, B, -8, 8, GARDEN, 1.7, 8, detail, { color: CREAM });
  // The low ranges round the Trie Cloister, closed towards the park.
  block(out, -47.3, 5, -46.7, 26.2, DEEP, 1.8, WARM);
  block(out, -47.2, 25.5, -18, 26.2, DEEP, 1.8, WARM);
  block(out, -47, 5.1, -29.6, 26, DEEP, GARDEN, BRICK, 'garden');
  block(out, -47, 5.1, -45.5, 11, GARDEN - 1, 1.8, WARM);
  trieRoof(out);
  const [x0, z0, x1, z1] = [-41.6, 11.2, -30.3, 20];
  walk(out, facade([x0, 0], [0, -1]), -z1, -z0, GARDEN, 1.75, 5, detail, { color: CREAM });
  walk(out, facade([0, z0], [1, 0]), x0, x1, GARDEN, 1.75, 6, detail, { color: CREAM });
  walk(out, facade([0, z1], [-1, 0]), -x1, -x0, GARDEN, 1.75, 6, detail, { color: CREAM });
  abox(out, 'garden', [x0 + 0.3, GARDEN - 0.2, z0 + 0.3], [x1 - 0.2, GARDEN + 0.12, z1 - 0.3], LAWN, { bottom: false });
  if (detail > 0) lathe(out, 'trim', [-35.8, 15.7], [[GARDEN, 1.1, 1.1], [GARDEN + 0.9, 1.1, 1.1], [GARDEN + 0.9, 0.35, 0.35], [GARDEN + 3, 0.3, 0.3], [GARDEN + 4, 0.05, 0.05]], [4, 6, 8, 8][detail], PALE);
  const S = facade([-47.3, 0], [0, 1]),
    E = facade([0, 26.2], [1, 0]);
  if (detail > 0) {
    const lancet = (F, u) => light(out, F, { u, low: -1.4, half: 0.34, top: 0.9, round: true, frame: 0.24, bars: [0, 0] }, detail);
    for (const u of [8.6, 13.4, 18.2, 23]) lancet(S, u);
    if (detail > 1) for (const u of [6.2, 11, 15.8, 20.6, 25.4]) buttress(out, S, u, DEEP, 1.4, detail);
    for (const u of [-44, -39, -34, -29, -24]) lancet(E, u);
    if (detail > 1) for (const u of [-41.5, -36.5, -31.5, -26.5, -21]) buttress(out, E, u, DEEP, 1.4, detail);
  }
  // Treasury range up to the tower, its gable with two groups of three lancets.
  range(out, [-29.8, 10, 9.2, 20.4], DEEP, 7.6, 11.4, 'x', detail, { gables: [true, false] });
  const T = facade([-29.8, 15.2], [0, 1]);
  if (detail > 0) holes(out, T, [-3, -2, -1, 1, 2, 3].map((u) => [u, 4.3, 7.3, 0.33]), detail, { frame: 0.12, d: 0.12 });
  if (detail > 1) holes(out, T, [[-0.35, 9.2, 10.1, 0.17], [0.35, 9.2, 10.1, 0.17]], detail, { frame: 0.1, d: 0.12 });
  const H = facade([-10, 20.4], [1, 0]);
  if (detail > 0) {
    holes(out, H, [-15, -11, -7, -3, 1, 5, 9, 13, 17].map((u) => [u, 4.3, 6.2, 0.42]), detail);
    // Lean-to roofs and the small terrace beside the tower.
    block(out, -18, 20.3, 9.1, 24, DEEP, 1.8);
    lean(out, H, -8.3, 19, 0, 3.6, 3.9, 1.75, { thin: detail === 1 });
  }
  block(out, -0.2, 23.8, 9.1, 31.1, DEEP + 2, MAIN, COURT);
  block(out, -0.2, 30.6, 9.1, 31.2, DEEP + 2, MAIN + 1, WARM);
  block(out, -0.4, 23.9, 0.2, 31.2, DEEP + 2, MAIN + 1, WARM);
}

/** The block east of the tower: gable with its round light, gateway to the upper court, round stair turret. */
function gatehouse(out, detail) {
  range(out, [9.1, 20.5, 19.5, 32.6], DEEP + 2, 7.7, 10.6, 'z', detail, { gables: [false, true] });
  const F = facade([14.3, 32.6], [1, 0]),
    L = facade([14.3, 38.2], [1, 0]),
    N = facade([19.5, 29], [0, -1]);
  block(out, 9.1, 32.5, 19.5, 38.2, DEEP + 2, 3.9, WARM);
  lean(out, F, -5.45, 5.45, 0, 6.7, 6, 3.7);
  // The cheeks under the lean-to.
  for (const s of [-1, 1]) {
    const x = 14.3 + s * 5.2,
      p = [[x, 3.85, 32.6], [x, 3.85, 38.2], [x, 6.5, 32.6]];
    tri(out, 'granite', ...(s > 0 ? [p[1], p[0], p[2]] : p), WARM);
  }
  const m = [6, 8, 12, 20][detail];
  const round = Array.from({ length: m }, (_, i) => F.P(0.75 * Math.cos((i / m) * 6.28318), 8.5 + 0.75 * Math.sin((i / m) * 6.28318), 0.14));
  fan(out, 'glass', round, GLASS);
  if (detail > 1) for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 6.28318,
      b = ((i + 1) / 12) * 6.28318,
      p = (r, q, d) => F.P(r * Math.cos(q), 8.5 + r * Math.sin(q), d);
    quad4(out, 'trim', p(1, a, 0.22), p(1, b, 0.22), p(0.75, b, 0.22), p(0.75, a, 0.22), PALE);
  }
  if (detail > 0) {
    for (const u of [-5, 0, 5]) buttress(out, L, u, DEEP + 2, 2.6, detail, { d: 1.6, w: 0.7 });
    holes(out, L, [[-3, -0.9, 0.9, 0.36], [-1.9, -0.9, 0.9, 0.36], [1.9, -0.9, 0.9, 0.36], [3, -0.9, 0.9, 0.36]], detail);
    holes(out, L, [[-3, 2.3, 3.2, 0.3], [-2, 2.3, 3.2, 0.3], [2.4, 2.3, 3.2, 0.3]], detail, { round: false });
    // Gateway and the triple light over it.
    light(out, N, { u: 2, low: MAIN, half: 1.45, top: 5, round: true, frame: 0.45, bars: [0, 0], glass: SHADE, sill: false }, detail);
    holes(out, N, [[1, 5.7, 7.2, 0.33], [1.9, 5.7, 7.2, 0.33], [2.8, 5.7, 7.2, 0.33], [6.2, 5.5, 6.9, 0.3], [7, 5.5, 6.9, 0.3]], detail, { frame: 0.12 });
    holes(out, N, [[-2, 4, 5.6, 0.34]], detail, { round: false });
    holes(out, N, [[-6, 2.4, 3.6, 0.5]], detail);
  }
  const c = [20.8, 21.6];
  lathe(out, 'granite', c, [[FOOT, 2.4, 2.4], [9.2, 2.4, 2.4]], [6, 10, 14, 24][detail], WARM);
  lathe(out, 'tile', c, [[9, 2.75, 2.75], [9.3, 2.75, 2.75], [11.2, 0, 0]], [6, 10, 14, 24][detail], TILE, { capBottom: true });
  if (detail > 0) holes(out, facade([c[0] + 2.4 * 0.707, c[1] + 2.4 * 0.707], [0.707, -0.707]), [[0, 2.8, 4.9, 0.42]], detail, { d: 0.12 });
  // The low building between turret and chapel.
  block(out, 19.3, 7.9, 25.4, 20.5, FOOT, 5);
  lean(out, facade([19.4, 14.2], [0, -1]), -6.3, 6.3, 0, 7, 6, 5);
  range(out, [25.2, 7.8, 31.4, 22.4], FOOT, 6.4, 8, 'z', detail, { gables: [false, true] });
  if (detail > 0) {
    twin(out, facade([28.3, 22.4], [1, 0]), 0, 4.1, 6, detail, 0.42, 0.6);
    holes(out, facade([31.4, 15], [0, -1]), [-5.6, -4.4, -1.9, -0.8, 0.3, 2.8, 4].map((u) => [u, 4.4, 5.6, 0.32]), detail, { round: false });
  }
}

/** The chapel from Fuentiduena: granite nave, golden limestone apse with shafts, slit windows and corbels; the glass-roofed hall. */
function fuentiduena(out, detail) {
  const z = 2.65;
  range(out, [19.2, -2.7, 36.6, 8], FOOT, 8, 10.6, 'x', detail, { gables: [false, true] });
  for (const s of [-1, 1]) if (detail > 0) holes(out, facade([31, z + s * 5.35], [s, 0]), [[s * 1.2, 5.9, 7.2, 0.3], [s * 3.6, 5.9, 7.2, 0.3]], detail);
  // Apse: straight bays, then the half round.
  const r = 5.2,
    n = [5, 8, 12, 24][detail],
    c = 39.4;
  const outline = (k, back = 36.5) => [[back, z + k], ...Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI / 2 - (i / n) * Math.PI; return [c + k * Math.cos(a), z + k * Math.sin(a)]; }), [back, z - k]];
  extrude(out, 'trim', outline(r), FOOT, 7.2, CREAM);
  extrude(out, 'trim', outline(r + 0.42), 6.9, 7.3, PALE, { bottom: true });
  const e = outline(r + 0.5).map(([x, w]) => [x, 7.3, w]);
  for (let i = 0; i + 1 < e.length; i++) tri(out, 'tile', e[i], e[i + 1], [36.5, 9.3, z], TILE);
  if (detail > 0) {
    if (detail > 1) for (const y of [4.1, 2.9]) for (let i = 0; i < n; i++) {
      const a = Math.PI / 2 - (i / n) * Math.PI,
        b = Math.PI / 2 - ((i + 1) / n) * Math.PI;
      const F = wallFace([c + r * Math.cos(a), z + r * Math.sin(a)], [c + r * Math.cos(b), z + r * Math.sin(b)]);
      course(out, F, 0, F.length, y, y + 0.16, 0.14, PALE, 'trim');
    }
    for (const a of [-0.62, 0.62, -1.5, 1.5]) lathe(out, 'trim', [c + (r + 0.1) * Math.cos(a), z + (r + 0.1) * Math.sin(a)], [[FOOT, 0.3, 0.3], [6.5, 0.26, 0.26], [6.95, 0.42, 0.42]], detail === 3 ? 10 : 6, CREAM);
    for (const a of [-1.06, 0, 1.06]) holes(out, facade([c + r * Math.cos(a), z + r * Math.sin(a)], [Math.sin(a), -Math.cos(a)]), [[0, 3.4, 5.3, 0.3]], detail, { d: 0.14, frame: 0.3 });
    for (const s of [-1, 1]) holes(out, facade([38, z + s * r], [s, 0]), [[-0.65, 3.2, 4.9, 0.5], [0.65, 3.2, 4.9, 0.5]].map(([u, ...v]) => [u, ...v]), detail, { frame: 0.12 });
  }
  if (detail === 3)
    for (let i = 0; i < 26; i++) {
      const a = Math.PI / 2 - ((i + 0.5) / 26) * Math.PI;
      const F = facade([c + r * Math.cos(a), z + r * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
      fbox(out, 'trim', F, -0.12, 0.12, 6.5, 6.95, -0.05, 0.36, PALE, { bottom: true });
    }
  // The hall with its glass roof inside a wall of blind arches.
  block(out, 19.3, -14.7, 35.3, -2.6, FOOT, 4.9);
  block(out, 19.3, -12.9, 33, -2.6, 4.8, 6);
  hip(out, 'tile', [19.3, -13.2, 33.4, -2.6], 6, [21, -11, 31, -3.4], 7.2, TILE);
  hip(out, 'glass', [21, -11, 31, -3.4], 7.21, [23.4, -8.4, 28.6, -6], 8.3, PANES, { topColor: PANES });
  if (detail > 2) for (let i = 0; i < 5; i++) abox(out, 'garden', [21.4 + i * 2.25, 7.15, -11.02], [21.6 + i * 2.25, 7.4, -3.38], IRON);
  if (detail > 0)
    for (const [F, len] of [[facade([27.3, -14.7], [-1, 0]), 16], [facade([35.3, -8.7], [0, -1]), 12]]) {
      const m = Math.round(len / 3.9);
      course(out, F, -len / 2, len / 2, 4.9, 5.15, 0.14, PALE, 'trim');
      for (let i = 0; i <= m; i++) {
        const u = Math.min(len / 2 - 0.3, Math.max(-len / 2 + 0.3, -len / 2 + (len * i) / m));
        fbox(out, 'granite', F, u - 0.3, u + 0.3, FOOT, 4.9, 0, 0.16, WARM);
        if (i === m || detail < 2) continue;
        fbox(out, 'granite', F, u, u + len / m, 4.1, 4.9, 0, 0.16, WARM, { bottom: true });
        for (let k = 1; k < 4; k++) fbox(out, 'granite', F, u + (len / m) * (k / 4) - 0.12, u + (len / m) * (k / 4) + 0.12, 3.5, 4.15, 0, 0.16, WARM, { bottom: true });
      }
    }
}

const COURTYARD = [[19.4, -20.2], [38.6, -20.2], [38.8, -15.4], [54, -13.8], [66.2, -7], [66.8, 13], [64.2, 23.5], [55.4, 30.8], [42.2, 36.9], [19.4, 37.6]];

/** The paved upper court in its dark ramparts, with the postern where visitors come in and three round bastions. */
function ramparts(out, detail) {
  extrude(out, 'granite', COURTYARD, FOOT - 2, MAIN, RAMPART, { topColor: COURT });
  const top = MAIN + 1.1;
  for (let i = 0; i + 1 < COURTYARD.length; i++) {
    const F = wallFace(COURTYARD[i + 1], COURTYARD[i]),
      O = wallFace(COURTYARD[i], COURTYARD[i + 1]);
    // The normal that points away from the court's middle is the outside.
    const m = O.P(O.length / 2, 0, 1);
    const G = Math.hypot(m[0] - 43, m[2] - 8) > Math.hypot(O.P(O.length / 2, 0, 0)[0] - 43, O.P(O.length / 2, 0, 0)[2] - 8) ? O : F;
    if (detail === 0) continue;
    fbox(out, 'granite', G, 0, G.length, MAIN - 0.5, top, -0.7, 0.02, RAMPART);
    fbox(out, 'trim', G, -0.05, G.length + 0.05, top, top + 0.2, -0.8, 0.12, COPING, { bottom: true });
    if (i === 6) postern(out, G, detail);
  }
  for (const [x, z, r, h] of [[38.7, -20.1, 2.2, top], [71.6, -4, 3.4, 2], [73, 18.8, 2.5, 2]]) {
    const n = [6, 8, 14, 24][detail];
    if (detail < 2) {
      lathe(out, 'granite', [x, z], [[FOOT - 2, r, r], [h + 0.1, r, r]], n, RAMPART);
      continue;
    }
    lathe(out, 'granite', [x, z], [[FOOT - 2, r, r], [h - 0.02, r, r]], n, RAMPART, { capTop: false });
    lathe(out, 'trim', [x, z], [[h - 0.05, r + 0.1, r + 0.1], [h + 0.15, r + 0.1, r + 0.1], [h + 0.15, r - 0.6, r - 0.6], [h - 0.9, r - 0.6, r - 0.6]], n, COPING);
  }
  // The outer walk between two of the bastions.
  block(out, 66, -5.5, 72.6, 18.5, FOOT - 2, 1, COURT);
  block(out, 72.2, -3, 72.9, 18, FOOT - 2, 2, RAMPART);
}

/** The arched entrance in the rampart with its ring of long voussoirs. */
function postern(out, F, detail) {
  const u = F.length / 2,
    o = arch({ u, half: 1.4, low: -4, spring: -1, round: true }, [1, 2, 4, 7][detail]);
  pane(out, 'glass', F, o, 0.12, SHADE);
  if (detail < 1) return;
  band(out, 'granite', F, arch({ u, half: 1.4, low: -1, spring: -1, round: true }, [1, 2, 4, 7][detail]), arch({ u, half: 2.2, low: -1, spring: -1, round: true }, [1, 2, 4, 7][detail]), 0.2, rgb('9b9b99'));
  if (detail > 1) for (const s of [-1, 1]) fbox(out, 'granite', F, u + s * 1.75 - 0.25, u + s * 1.75 + 0.25, -4.5, -1, 0, 0.2, rgb('9b9b99'));
}

function build(out, detail) {
  cuxa(out, detail);
  tower(out, detail);
  chapel(out, detail);
  south(out, detail);
  gatehouse(out, detail);
  fuentiduena(out, detail);
  ramparts(out, detail);
}

/** From kilometers away: tiled ranges round two courts, the tower and the ramparts. */
function skyline(out) {
  build(out, 0);
}

const OVER = ['granite', 'garden', 'trim', 'tile', 'glass'];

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

