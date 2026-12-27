/**
 * National Museum of Colombia, Bogota: the former Panoptico, a prison of stone and brick courses of the 1870s on a
 * cross-shaped plan by Thomas Reed. A windowless front with half-round columns and a heavy cornice hides three-storey arms
 * under clay tiles that meet in a square tower with cut corners and a small lantern; low galleries and tall walls close the
 * two garden courts beside the front arm.
 *
 * Frame (footprint.json, heading -115.2): +Z is the way the front faces (west-north-west, to Carrera 7), +X to the right of
 * somebody facing it (south), origin near the middle of the cross, Y = 0 the lawn before the front. The courts lie 3.2 m
 * higher, so walls run down through the ground. Levels: 0 skyline … 3 closeup.
 */
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.92 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.7 },
  white: { slot: 'foundation', graph: 'plaster_lime', roughness: 0.92 },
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
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const WALL = rgb('c3ab84'),
  RUBBLE = rgb('b99a76'), // the arms: more brick between the stones
  PALE = rgb('cdb993'),
  STEP = rgb('9b9486'),
  TILE = rgb('c58a63'),
  TILE_DARK = rgb('b97f5a'),
  WHITE = rgb('ebe7de'),
  SHUTTER = rgb('f2f1ec'),
  POST = rgb('7d7970'),
  EAVE = rgb('3a312b'),
  GLASS = rgb('35332f'),
  PANE = rgb('56615f'),
  SASH = rgb('241f1c'),
  IRON = rgb('2b2724'),
  HAZE = rgb('6b5c4a'),
  BRONZE = rgb('4a4034');

const LOW = -1.5; // walls run down into the ground
const COURT = 3.2;
const BASE = COURT - 1.7; // foot of the walls that stand in the courts
const TOP = 13.1; // the front's cornice
const EAVES = 15.2;
const [CX, CZ] = [2.25, 6]; // middle of the tower, where the arms meet
const range = (n) => Array.from({ length: n }, (_, i) => i);
/** Plain walls by the way they face; u runs along x or z (or against it, for the two that face away). */
const west = (z) => facade([0, z], [1, 0]); // the front, u = x
const east = (z) => facade([0, z], [-1, 0]); // u = -x
const south = (x) => facade([x, 0], [0, -1]); // u = -z
const north = (x) => facade([x, 0], [0, 1]); // u = z

// ------------------------------------------------------------------------------------ vocabulary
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

/** The rows of cell windows: sill, foot of the arch, half width, foot and head of the storey. */
const CELLS = [
  { low: 5.55, spring: 6.4, half: 0.85, y: BASE, Y: 8.1 },
  { low: 9.35, spring: 9.95, half: 0.8, y: 8.1, Y: 11.6 },
  { low: 13.2, spring: 13.35, half: 0.75, y: 11.6, Y: EAVES },
];

/** One storey of a court wall with its round-headed windows: real openings with iron bars close by, dark panes laid on further away. */
function storey(out, F, u0, u1, { low, spring, half, y, Y }, spots, detail) {
  if (detail < 3) {
    flat(out, 'stone', F, u0, u1, y, Y, 0, RUBBLE);
    for (const u of spots) {
      if (detail === 1) {
        flat(out, 'glass', F, u - half * 0.86, u + half * 0.86, low, spring + half * 0.86, 0.06, GLASS);
        continue;
      }
      pane(out, 'glass', F, arch({ u, half, low, spring, round: true }, 2), 0.06, GLASS);
      flat(out, 'trim', F, u - half - 0.15, u + half + 0.15, low - 0.22, low, 0.08, PALE);
    }
    return;
  }
  flat(out, 'stone', F, u0, u1, y, low, 0, RUBBLE);
  arcade(out, 'stone', F, u0, u1, low, Y, spots.map((u) => ({ u, half, spring })), 0, 0.34, 3, RUBBLE, PALE);
  for (const u of spots) {
    pane(out, 'glass', F, arch({ u, half, low, spring, round: true }, 3), -0.32, GLASS);
    const [a, b] = [half, half + 0.3].map((h) => arch({ u, half: h, low: spring, spring, round: true }, 3));
    band(out, 'trim', F, a, b, 0.03, PALE);
    quad4(out, 'trim', F.P(u - half, low, 0), F.P(u + half, low, 0), F.P(u + half, low, -0.34), F.P(u - half, low, -0.34), PALE);
    course(out, F, u - half - 0.12, u + half + 0.12, low - 0.2, low, 0.1);
    for (const k of [-1, 0, 1]) flat(out, 'glass', F, u + k * half * 0.5 - 0.03, u + k * half * 0.5 + 0.03, low, spring + half * (k ? 0.84 : 0.98), -0.2, HAZE);
  }
}

/** A long court wall in three storeys: windows every 3.4 m, string courses and rain pipes between them. */
function court(out, F, u0, u1, detail) {
  if (detail < 1) {
    flat(out, 'stone', F, u0, u1, BASE, EAVES, 0, RUBBLE);
    return;
  }
  const n = Math.floor((u1 - u0 - 4) / 3.4) + 1,
    step = (u1 - u0 - 4) / (n - 1);
  const spots = range(n).map((i) => u0 + 2 + i * step);
  for (const r of CELLS) storey(out, F, u0, u1, r, spots, detail);
  for (const y of [8.1, 11.6]) {
    if (detail > 1) course(out, F, u0, u1, y - 0.12, y + 0.12, 0.12);
    else flat(out, 'trim', F, u0, u1, y - 0.15, y + 0.15, 0.05, PALE);
  }
  if (detail > 1) for (let i = 0; i < n - 1; i += 2) fbox(out, 'glass', F, spots[i] + step / 2 - 0.07, spots[i] + step / 2 + 0.07, BASE, EAVES - 0.4, -0.02, 0.14, IRON);
}

/** Eaves round a block: a white board under the dark edge of the tiles. */
function eaves(out, [x0, z0, x1, z1], y, detail, over = 0.65) {
  if (detail < 1) return;
  abox(out, 'glass', [x0 - over, y - 0.22, z0 - over], [x1 + over, y, z1 + over], EAVE, { bottom: true });
  abox(out, 'white', [x0 - 0.16, y - 0.72, z0 - 0.16], [x1 + 0.16, y - 0.2, z1 + 0.16], WHITE);
}

/** A little tiled louvre house astride a ridge. */
function louvre(out, [x, z], y, h, w, over, detail) {
  abox(out, 'white', [x - w, y - 1.2, z - w], [x + w, y + h, z + w], WHITE);
  if (detail > 1) for (const [F, u] of [[west(z + w), x], [east(z - w), -x], [south(x + w), -z], [north(x - w), z]]) flat(out, 'glass', F, u - w * 0.62, u + w * 0.62, y + h * 0.18, y + h * 0.82, 0.04, POST);
  const r = [x - w - over, z - w - over, x + w + over, z + w + over];
  if (detail > 1) abox(out, 'glass', [r[0], y + h - 0.12, r[1]], [r[2], y + h, r[3]], EAVE, { bottom: true });
  hip(out, 'tile', r, y + h, [x, z, x, z], y + h + 1.1, TILE);
}

// ------------------------------------------------------------------------------------ the four arms and the tower
const OVER_EAVES = 0.65;
/** One side of a tiled roof: from the eaves line a-b up to the ridge line c-d, turned upward. */
const slope = (out, a, b, c, d, color = TILE) => {
  const up = (b[2] - a[2]) * (d[0] - a[0]) - (b[0] - a[0]) * (d[2] - a[2]);
  if (up > 0) quad4(out, 'tile', a, b, c, d, color);
  else quad4(out, 'tile', b, a, d, c, color);
};

function arms(out, detail) {
  const o = OVER_EAVES;
  // The front arm, hipped behind the attic of the front; its lower storeys show only in the courts.
  const tall = [42.6, 38.3, 34.6, 27.1, 23.5, 19.8];
  for (const [F, s] of [[south(8.97), -1], [north(-4.46), 1]]) {
    const [a, b] = s < 0 ? [-45, -13] : [13, 45];
    flat(out, 'stone', F, a, b, BASE, EAVES, 0, RUBBLE);
    if (detail < 1) continue;
    for (const u of tall) {
      if (detail === 1) flat(out, 'glass', F, s * u - 0.5, s * u + 0.5, 11.7, 13.6, 0.06, GLASS);
      else light(out, F, { u: s * u, low: 11.7, half: 0.55, top: 13.75, round: true, frame: 0.2, bars: [1, 2] }, detail);
    }
    if (detail < 2) continue;
    for (const u of [16.6, 19.8]) for (const low of [4.6, 8.4]) light(out, F, { u: s * u, low, half: 0.55, top: low + 1.8, frame: 0.18, bars: [1, 2] }, detail);
    fbox(out, 'glass', F, s * 30.7 - 0.07, s * 30.7 + 0.07, 11, EAVES - 0.4, -0.02, 0.14, IRON);
  }
  eaves(out, [-4.46, 12, 8.97, 44.9], EAVES, detail);
  hip(out, 'tile', [-4.46 - o, 12, 8.97 + o, 44.9 + o], EAVES, [CX, 12, CX, 41], 18.1, TILE, { top: false, sides: 'esw' });

  // The northern and the eastern arm: gables at their ends, three louvres on each ridge.
  court(out, west(12), -48.6, -5.9, detail);
  court(out, east(-0.4), 5.9, 48.6, detail);
  eaves(out, [-48.4, -0.4, -4, 12], EAVES, detail);
  slope(out, [-49, EAVES, 12 + o], [-2, EAVES, 12 + o], [-2, 18.3, 5.8], [-49, 18.3, 5.8]);
  slope(out, [-49, EAVES, -0.4 - o], [-2, EAVES, -0.4 - o], [-2, 18.3, 5.8], [-49, 18.3, 5.8]);
  gableEnd(out, north(-48.6), -0.4, 12, 5.8);
  court(out, south(8.99), 2, 45.7, detail);
  court(out, north(-4.46), -45.7, -2, detail);
  eaves(out, [-4.46, -45.5, 8.99, -2], EAVES, detail);
  slope(out, [8.99 + o, EAVES, 0], [8.99 + o, EAVES, -46.1], [CX, 18.3, -46.1], [CX, 18.3, 0]);
  slope(out, [-4.46 - o, EAVES, 0], [-4.46 - o, EAVES, -46.1], [CX, 18.3, -46.1], [CX, 18.3, 0]);
  gableEnd(out, east(-45.7), -8.99, 4.46, -CX);
  if (detail > 0) {
    for (const x of [-19, -30.4, -43]) louvre(out, [x, 5.8], 18.3, 0.8, 1.05, 0.85, detail);
    for (const z of [-13.4, -26.7, -40]) louvre(out, [CX, z], 18.3, 0.8, 1.05, 0.85, detail);
  }
  nave(out, detail);
}

/** The end wall of an arm with its gable up to the ridge. */
function gableEnd(out, F, u0, u1, um) {
  flat(out, 'stone', F, u0, u1, BASE, EAVES, 0, RUBBLE);
  tri(out, 'stone', F.P(u0, EAVES, 0), F.P(u1, EAVES, 0), F.P(um, 18.15, 0), RUBBLE);
}

/** The southern arm: a raised nave with a row of white shutters over two aisles, and a white shouldered gable. */
function nave(out, detail) {
  const [z0, z1, m] = [-0.5, 12.94, 6.2],
    [xa, xb] = [8, 53.6],
    end = xb - 0.3;
  court(out, west(z1), 9.9, xb, detail);
  court(out, east(z0), -xb, -9.9, detail);
  eaves(out, [xa, z0, xb - 0.7, z1], EAVES, detail);
  for (const s of [-1, 1]) {
    const zo = s > 0 ? z1 + OVER_EAVES : z0 - OVER_EAVES,
      zi = m + s * 3.3,
      ze = m + s * 3.9;
    const F = s > 0 ? west(zi) : east(zi),
      span = s > 0 ? [xa, end] : [-end, -xa];
    slope(out, [xa, EAVES, zo], [end, EAVES, zo], [end, 16.8, zi], [xa, 16.8, zi]);
    slope(out, [xa, 17.95, ze], [end, 17.95, ze], [end, 19.25, m], [xa, 19.25, m]);
    flat(out, 'glass', F, ...span, 16.7, 18.05, 0, detail > 1 ? POST : rgb('a9a59c'));
    if (detail < 2) continue;
    fbox(out, 'glass', F, ...span, 17.75, 17.95, 0, 0.6, EAVE, { bottom: true });
    for (const i of range(34)) flat(out, 'white', F, s * (12 + 1.22 * i) - 0.3, s * (12 + 1.22 * i) + 0.3, 16.95, 17.7, 0.05, SHUTTER);
  }
  // The end wall, its grey cornice and the white parapet gable.
  const F = south(xb);
  flat(out, 'stone', F, -z1, -z0, BASE, 14.6, 0, RUBBLE);
  fbox(out, 'glass', F, -z1 - 0.3, -z0 + 0.3, 14.55, 14.95, -0.6, 0.35, POST, { bottom: true });
  const edge = [[-6.95, 14.95], [6.95, 14.95], [6.75, 16.1], [6.2, 17.05], [5.3, 17.75], [0, 20.1], [-5.3, 17.75], [-6.2, 17.05], [-6.75, 16.1]].map(([a, y]) => [a - m, y]);
  const P = (d) => edge.map(([u, y]) => F.P(u, y, d));
  fan(out, 'white', P(0.05), WHITE);
  fan(out, 'white', P(-0.5).reverse(), WHITE);
  for (let i = 1; i < edge.length; i++) {
    const [a, b] = [edge[i], edge[(i + 1) % edge.length]];
    quad4(out, 'white', F.P(...a, 0.05), F.P(...a, -0.5), F.P(...b, -0.5), F.P(...b, 0.05), detail > 1 ? PALE : WHITE);
  }
  if (detail < 1) return;
  flat(out, 'glass', F, -m - 0.22, -m + 0.22, 15.6, 17.6, 0.1, GLASS);
  if (detail > 1) light(out, F, { u: -m, low: 9.9, half: 0.6, top: 11.6, round: true, frame: 0.22, bars: [1, 2] }, detail);
  else flat(out, 'glass', F, -m - 0.55, -m + 0.55, 9.9, 11.5, 0.06, GLASS);
}

/** The square tower with cut corners in the middle of the cross, its pyramid of tiles and the white lantern. */
function tower(out, detail) {
  const ring = (h, k) => [[h, h - k], [h - k, h], [k - h, h], [-h, h - k], [-h, k - h], [k - h, -h], [h - k, -h], [h, k - h]].map(([a, b]) => [CX + a, CZ + b]);
  const r = outwardRing(ring(8.5, 1.75));
  extrude(out, 'stone', r, BASE, 18.1, RUBBLE, { top: false, bottom: false });
  if (detail > 0) extrude(out, 'white', outwardRing(ring(8.62, 1.8)), 17.55, 18.15, WHITE, { top: false, bottom: false });
  const lo = ring(9.05, 1.95),
    hi = ring(1.3, 0.28);
  if (detail > 0) extrude(out, 'glass', outwardRing(lo), 18.1, 18.35, EAVE, { top: false, bottom: true });
  for (const i of range(8)) {
    const j = (i + 1) % 8;
    slope(out, [lo[i][0], 18.35, lo[i][1]], [lo[j][0], 18.35, lo[j][1]], [hi[j][0], 22.1, hi[j][1]], [hi[i][0], 22.1, hi[i][1]], i % 2 ? TILE : TILE_DARK);
  }
  abox(out, 'white', [CX - 1.5, 20.6, CZ - 1.5], [CX + 1.5, 23.2, CZ + 1.5], WHITE);
  if (detail > 1) abox(out, 'glass', [CX - 2.2, 23.08, CZ - 2.2], [CX + 2.2, 23.2, CZ + 2.2], EAVE, { bottom: true });
  hip(out, 'tile', [CX - 2.2, CZ - 2.2, CX + 2.2, CZ + 2.2], 23.2, [CX, CZ, CX, CZ], 24.7, TILE);
  if (detail < 1) return;
  // A tall window in every cut corner, one over another down to the courts.
  for (const i of range(8)) {
    const F = wallFace(r[i], r[(i + 1) % 8]);
    if (F.length > 4) continue;
    const u = F.length / 2;
    if (detail === 1) flat(out, 'glass', F, u - 0.5, u + 0.5, 14.7, 17, 0.06, GLASS);
    else for (const low of [5, 9.6, 14.7]) light(out, F, { u, low, half: 0.5, top: low + 2.5, round: true, frame: 0.2, bars: [1, 3] }, detail);
  }
}

// ------------------------------------------------------------------------------------ the front
const FRONT = 45.5;
const MID = 1.2; // the door

/** Half-round columns on a wall, each carrying a block of the cornice. */
function engaged(out, F, spots, y0, top, detail) {
  for (const u of spots) {
    if (detail < 1) {
      flat(out, 'trim', F, u - 0.5, u + 0.5, y0, top - 0.6, 0.25, PALE);
      continue;
    }
    const [x, , z] = F.P(u, 0, 0.12);
    const n = [0, 6, 10, 16][detail];
    if (detail < 2) lathe(out, 'stone', [x, z], [[y0, 0.55, 0.55], [top - 1.3, 0.5, 0.5]], n, PALE);
    else {
      fbox(out, 'trim', F, u - 0.68, u + 0.68, y0 - 0.02, y0 + 0.3, -0.05, 0.82, PALE);
      lathe(out, 'stone', [x, z], [[y0 + 0.3, 0.64, 0.64], [y0 + 0.5, 0.62, 0.62], [y0 + 0.56, 0.53, 0.53], [top - 2, 0.48, 0.48], [top - 1.95, 0.55, 0.55], [top - 1.82, 0.55, 0.55], [top - 1.78, 0.48, 0.48], [top - 1.6, 0.48, 0.48], [top - 1.35, 0.64, 0.64]], n, PALE);
    }
    fbox(out, 'trim', F, u - 0.7, u + 0.7, top - 1.36, top - 0.5, -0.05, 0.72, PALE, { bottom: true });
    fbox(out, 'trim', F, u - 0.88, u + 0.88, top - 0.5, top + 0.02, -0.05, 0.98, PALE, { bottom: true });
  }
}

/** A plain wall's mouldings: plinth and string at the foot, architrave and cornice at the top. */
function dress(out, F, u0, u1, top, detail) {
  if (detail < 1) return;
  if (detail < 2) {
    fbox(out, 'trim', F, u0, u1, top - 0.5, top, -0.05, 0.5, PALE, { bottom: true });
    flat(out, 'trim', F, u0, u1, 3.05, 3.35, 0.1, PALE);
    return;
  }
  fbox(out, 'stone', F, u0, u1, LOW, 3.05, -0.05, 0.2, WALL);
  course(out, F, u0, u1, 3.05, 3.33, 0.32);
  course(out, F, u0, u1, top - 1.36, top - 1.14, 0.2);
  course(out, F, u0, u1, top - 0.5, top - 0.24, 0.34);
  course(out, F, u0, u1, top - 0.24, top, 0.55);
}

/** A flat pilaster with a sunk panel at a corner. */
function corner(out, F, u0, u1, top, detail) {
  if (detail < 1) return;
  fbox(out, 'stone', F, u0, u1, 3.33, top - 1.36, -0.05, 0.28, PALE);
  fbox(out, 'trim', F, u0 - 0.1, u1 + 0.1, top - 1.36, top + 0.02, -0.05, 0.62, PALE, { bottom: true });
  if (detail < 2) return;
  const [a, b, y, Y] = [u0 + 0.35, u1 - 0.35, 4, top - 1.9];
  for (const [p, q, r, s] of [[a, a + 0.12, y, Y], [b - 0.12, b, y, Y], [a, b, y, y + 0.12], [a, b, Y - 0.12, Y]]) flat(out, 'glass', F, p, q, r, s, 0.3, HAZE);
}

/** Strokes of the capitals on a grid one unit high, after each letter's width. */
const LETTER = {
  M: [0.95, [[0, 0], [0.12, 1], [0.47, 0.2], [0.83, 1], [0.95, 0]]],
  U: [0.75, [[0, 1], [0, 0.25], [0.2, 0], [0.55, 0], [0.75, 0.25], [0.75, 1]]],
  S: [0.55, [[0.53, 0.9], [0.3, 1], [0.04, 0.85], [0.06, 0.62], [0.5, 0.4], [0.52, 0.15], [0.27, 0], [0, 0.12]]],
  E: [0.52, [[0.52, 1], [0, 1], [0, 0], [0.52, 0]], [[0, 0.52], [0.42, 0.52]]],
  O: [0.95, [[0.47, 1], [0.14, 0.86], [0, 0.5], [0.14, 0.14], [0.47, 0], [0.81, 0.14], [0.95, 0.5], [0.81, 0.86], [0.47, 1]]],
  N: [0.8, [[0, 0], [0, 1], [0.8, 0], [0.8, 1]]],
  A: [0.85, [[0, 0], [0.42, 1], [0.85, 0]], [[0.16, 0.36], [0.69, 0.36]]],
  C: [0.8, [[0.8, 0.82], [0.47, 1], [0.14, 0.86], [0, 0.5], [0.14, 0.14], [0.47, 0], [0.8, 0.18]]],
  I: [0.1, [[0.05, 0], [0.05, 1]]],
  L: [0.5, [[0, 1], [0, 0], [0.5, 0]]],
};
/** Bronze capitals fixed to a wall, `width` wide round u and h high. */
function words(out, F, text, u, y, width, h, d) {
  const size = (c) => (c === ' ' ? 0.5 : LETTER[c][0] + 0.3);
  const k = width / ([...text].reduce((t, c) => t + size(c), 0) - 0.3);
  let at = u - width / 2;
  for (const c of text) {
    const lines = c === ' ' ? [] : LETTER[c].slice(1);
    for (const p of lines) for (let i = 0; i + 1 < p.length; i++) strip(out, 'glass', F, [at + p[i][0] * k, y + p[i][1] * h], [at + p[i + 1][0] * k, y + p[i + 1][1] * h], d, 0.12, BRONZE);
    at += size(c) * k;
  }
}

function front(out, detail) {
  const F = west(FRONT);
  // Walls 0.8 m thick round two roofs that fall away behind the parapet.
  for (const [a, b] of [[-29.66, -5.1], [7.5, 29.53]]) {
    const [p, q] = a < 0 ? [a, -4.46] : [8.97, b],
      e = a < 0 ? a : b - 0.8,
      [r, s] = a < 0 ? [a + 0.8, -4.46] : [8.97, b - 0.8];
    abox(out, 'stone', [a, LOW, FRONT - 0.8], [b, TOP, FRONT], WALL, { bottom: false });
    abox(out, 'stone', [e, LOW, a < 0 ? 30.39 : 32.74], [e + 0.8, TOP, FRONT - 0.8], WALL, { bottom: false });
    abox(out, 'stone', [p, 7, 32.6], [q, TOP - 0.15, 33.1], WALL, { bottom: false });
    slope(out, [r, 10.5, 33.1], [s, 10.5, 33.1], [s, 12.4, FRONT - 0.8], [r, 12.4, FRONT - 0.8]);
  }
  dress(out, F, -29.66, -5.2, TOP, detail);
  dress(out, F, 7.6, 29.53, TOP, detail);
  engaged(out, F, [-9.65, -13.47, -17.95, -22.36, 12.08, 16.24, 19.92, 24.21], 3.33, TOP, detail);
  for (const [a, b] of [[-29.66, -27.5], [27.4, 29.53]]) corner(out, F, a, b, TOP, detail);
  // The two ends.
  dress(out, north(-29.66), 30.39, FRONT, TOP, detail);
  corner(out, north(-29.66), FRONT - 2.1, FRONT, TOP, detail);
  dress(out, south(29.53), -FRONT, -32.74, TOP, detail);
  corner(out, south(29.53), -FRONT, 2.1 - FRONT, TOP, detail);

  // The frontispiece: its wall with the arched door, two stepped piers and the attic between them.
  const steps = [2, 3, 5, 8][detail],
    [u0, u1] = [-5.1, 7.5];
  arcade(out, 'stone', F, u0, u1, 2.55, TOP + 0.9, [{ u: MID, half: 1.25, spring: 4.7 }], 0.4, 0.5, steps, WALL, PALE);
  flat(out, 'stone', F, u0, u1, LOW, 2.55, 0.4, WALL);
  abox(out, 'stone', [u0 + 0.2, TOP - 1, FRONT - 0.6], [u1 - 0.2, TOP + 0.9, FRONT + 0.36], WALL, { bottom: false });
  for (const s of [-1, 1]) {
    const u = MID + s * 5.7;
    fbox(out, 'stone', F, u - 0.95, u + 0.95, LOW, TOP - 1.3, 0, 0.75, PALE);
    fbox(out, 'trim', F, u - 1.05, u + 1.05, TOP - 1.36, TOP - 0.4, 0, 1.05, PALE, { bottom: true });
    fbox(out, 'trim', F, u - 1.3, u + 1.3, TOP - 0.4, TOP + 0.2, 0, 1.35, PALE, { bottom: true });
    if (detail < 2) continue;
    fbox(out, 'stone', F, u - 0.65, u + 0.65, 3.4, TOP - 1.36, 0.7, 0.95, PALE);
    fbox(out, 'trim', F, u - 1.06, u + 1.06, 2.95, 3.4, 0, 1.08, PALE, { bottom: true });
  }
  const [a, b] = [MID - 4.75, MID + 4.75];
  if (detail > 0) {
    fbox(out, 'trim', F, a, b, TOP - 0.4, TOP + 0.05, 0.35, 0.95, PALE, { bottom: true });
    fbox(out, 'trim', F, a - 0.4, b + 0.4, TOP + 0.75, TOP + 0.98, -0.65, 0.5, PALE, { bottom: true });
  }
  // The door: a dark passage behind a splayed arch, with an iron fanlight.
  const door = (half) => arch({ u: MID, half, low: 2.55, spring: 4.7, round: true }, steps);
  pane(out, 'glass', F, door(1.25), -0.08, IRON);
  if (detail < 2) return;
  course(out, F, a, b, TOP - 1.36, TOP - 1.14, 0.58);
  course(out, F, a, b, TOP - 0.62, TOP - 0.4, 0.72);
  for (const [p, q] of [[a, MID - 1.7], [MID + 1.7, b]]) course(out, F, p, q, 3.05, 3.33, 0.6);
  band(out, 'trim', F, door(1.25), door(1.6), 0.44, PALE);
  for (const i of range(7)) {
    const q = (Math.PI * (i + 0.5)) / 7;
    strip(out, 'glass', F, [MID + 0.3 * Math.cos(q), 4.7 + 0.3 * Math.sin(q)], [MID + 1.2 * Math.cos(q), 4.7 + 1.2 * Math.sin(q)], 0, 0.06, HAZE);
  }
  strip(out, 'glass', F, [MID - 1.25, 4.7], [MID + 1.25, 4.7], 0, 0.1, HAZE);
  for (const s of [-1, 1]) {
    // An iron lantern on a bracket.
    const u = MID + s * 3.3,
      [x, , z] = F.P(u, 0, 0.85);
    fbox(out, 'glass', F, u - 0.05, u + 0.05, 5.2, 5.3, 0.38, 0.9, IRON, { bottom: true });
    lathe(out, 'glass', [x, z], [[5.3, 0.14, 0.14], [5.95, 0.26, 0.26], [6, 0.3, 0.3], [6.25, 0.08, 0.08], [6.4, 0.02, 0.02]], detail > 2 ? 6 : 4, IRON, { capBottom: true });
  }
  words(out, F, 'MUSEO NACIONAL', MID, 9.4, 8.4, 0.72, 0.46);
  // The arms in relief: a shield on a dark scrolled ground.
  const oval = range(12).map((i) => F.P(MID + 0.52 * Math.cos((i / 6) * Math.PI), 8.02 + 0.62 * Math.sin((i / 6) * Math.PI), 0.45));
  fan(out, 'glass', oval, BRONZE);
  fan(out, 'trim', [[-0.3, 0.36], [-0.3, -0.12], [0, -0.42], [0.3, -0.12], [0.3, 0.36]].map(([p, q]) => F.P(MID + p, 8.02 + q, 0.5)), PALE);
}

/** Steps on three sides of the landing before the door. */
function stairs(out, detail) {
  const n = [1, 3, 13, 13][detail],
    rise = 2.21 / n,
    go = 3.9 / n;
  for (let i = n; i >= 0; i--) {
    const w = 4.2 + go * i,
      y = 2.55 - rise * i;
    abox(out, 'trim', [MID - w, i === n ? LOW : y - rise - 0.02, FRONT], [MID + w, y, 48.6 + go * i], STEP, { bottom: false });
  }
}

// ------------------------------------------------------------------------------------ galleries, walls and yard
/** A gallery's court side: tall glazed arches between stone piers, a little window over every second one. */
function gallery(out, F, u0, u1, detail) {
  const top = 8.3,
    low = COURT - 0.2;
  if (detail < 3) flat(out, 'stone', F, u0, u1, BASE, top, 0, RUBBLE);
  if (detail < 1) return;
  const n = Math.round((u1 - u0) / 3.4),
    step = (u1 - u0) / n;
  const spots = range(n).map((i) => u0 + (i + 0.5) * step);
  if (detail === 3) {
    flat(out, 'stone', F, u0, u1, BASE, low, 0, RUBBLE);
    arcade(out, 'stone', F, u0, u1, low, top, spots.map((u) => ({ u, half: 1.05, spring: 5 })), 0, 0.4, 4, RUBBLE, PALE);
  }
  spots.forEach((u, i) => {
    if (detail === 1) {
      flat(out, 'glass', F, u - 0.95, u + 0.95, low, 5.9, 0.06, PANE);
      return;
    }
    const d = detail > 2 ? -0.36 : 0.05;
    pane(out, 'glass', F, arch({ u, half: 1.05, low, spring: 5, round: true }, detail > 2 ? 4 : 2), d, PANE);
    if (i % 2) flat(out, 'glass', F, u - 0.28, u + 0.28, 6.7, 7.4, 0.05, GLASS);
    if (detail < 3) return;
    for (const k of [-0.35, 0.35]) flat(out, 'glass', F, u + k - 0.035, u + k + 0.035, low, 5.95, d + 0.05, SASH);
    flat(out, 'glass', F, u - 1.05, u + 1.05, 4.97, 5.04, d + 0.05, SASH);
  });
}

function galleries(out, detail) {
  // South: a hipped and gabled roof beside the front, then a lower lean-to as far as the corner.
  const W = west(32.74);
  for (const [a, b, top] of [[29.53, 44.3, 11.7], [44.3, 64.6, 11]]) {
    abox(out, 'stone', [a, LOW, 32.14], [b, top, 32.74], WALL, { bottom: false });
    dress(out, W, a, b, top, detail);
  }
  engaged(out, W, [34.17, 39.46, 44.28], 3.33, 11.7, detail);
  engaged(out, W, [48.9, 53.6, 58.43], 3.33, 11, detail);
  corner(out, W, 62.5, 64.6, 11, detail);
  if (detail > 1) light(out, W, { u: 31.6, low: 7.6, half: 0.35, top: 9.6, frame: 0.16, bars: [0, 2] }, detail);
  gallery(out, east(21.35), -62.6, -9, detail);
  slope(out, [9, 8.2, 20.8], [44.3, 8.2, 20.8], [44.3, 12.5, 28.2], [11.5, 12.5, 28.2]);
  slope(out, [9, 11.4, 32.6], [44.3, 11.4, 32.3], [44.3, 12.5, 28.2], [11.5, 12.5, 28.2]);
  tri(out, 'tile', [9, 8.2, 20.8], [9, 11.4, 32.6], [11.5, 12.5, 28.2], TILE);
  const G = south(44.3);
  fan(out, 'stone', [[-32.3, 9], [-21.35, 7], [-21.35, 8.5], [-28.2, 12.45], [-32.3, 11.35]].map(([u, y]) => G.P(u, y, 0)), RUBBLE);
  if (detail > 1) fan(out, 'glass', range(8).map((i) => G.P(-28.2 + 0.4 * Math.cos((i / 4) * Math.PI), 11.1 + 0.4 * Math.sin((i / 4) * Math.PI), 0.05)), GLASS);
  slope(out, [44.3, 8, 20.8], [62.9, 8, 20.8], [62.9, 10.6, 32.14], [44.3, 10.6, 32.14]);
  fan(out, 'stone', [[-32.14, BASE], [-21.35, BASE], [-21.35, 8.1], [-32.14, 10.55]].map(([u, y]) => south(62.6).P(u, y, 0)), RUBBLE);

  // North: one long roof falling to the court.
  const N = west(30.39);
  abox(out, 'stone', [-64.3, LOW, 29.79], [-29.66, 11, 30.39], WALL, { bottom: false });
  dress(out, N, -64.3, -29.66, 11, detail);
  engaged(out, N, [-34, -39.3, -44.6, -49.9, -55.2, -60], 3.33, 11, detail);
  corner(out, N, -64.4, -62.3, 11, detail);
  gallery(out, east(22.55), 6.9, 62.6, detail);
  slope(out, [-63.8, 8.2, 22], [-4.46, 8.2, 22], [-4.46, 10.7, 29.8], [-63.8, 10.7, 29.8]);
  slope(out, [-29.66, 10.7, 29.8], [-4.46, 10.7, 29.8], [-4.46, 11.6, 32.6], [-29.66, 11.6, 32.6]);

  // The tall walls round the courts, stone caps on the corners, the yard gate in the south.
  const S = south(64.6),
    E = north(-64.4);
  abox(out, 'stone', [64, LOW, -3.2], [64.6, 11, 32.14], WALL, { bottom: false });
  abox(out, 'stone', [64, LOW, -9.8], [64.6, 11, -6.8], WALL, { bottom: false });
  abox(out, 'stone', [64, 5.6, -6.8], [64.6, 11, -3.2], WALL, { bottom: true });
  abox(out, 'glass', [64.2, LOW, -6.8], [64.4, 5.6, -3.2], IRON);
  dress(out, S, -32.74, 3.2, 11, detail);
  if (detail > 0) for (const u of [-24, -15.5, -7, 1.4]) fbox(out, 'stone', S, u - 0.6, u + 0.6, LOW, 11.15, -0.05, 0.4, PALE);
  corner(out, S, -32.74, -30.7, 11, detail);
  hip(out, 'trim', [62.5, 30.6, 64.7, 32.8], 11.05, [63.6, 31.7, 63.6, 31.7], 12.7, PALE);
  abox(out, 'stone', [-64.4, LOW, 12], [-63.8, 11, 30.39], WALL, { bottom: false });
  dress(out, E, 12, 30.39, 11, detail);
  corner(out, E, 28.3, 30.39, 11, detail);
  engaged(out, E, [15.5, 20, 24.5], 3.33, 11, detail);
  hip(out, 'trim', [-64.5, 28.3, -62.3, 30.5], 11.05, [-63.4, 29.4, -63.4, 29.4], 12.7, PALE);

  // The lower block at the end of the northern arm and the small house by the yard gate.
  house(out, [-64.4, -0.5, -48.6, 12], 11.4, [-57.6, 5.8, -48.7, 5.8], 15.2, detail, [[west(12), [-61.5, -57.5, -53.5]], [east(-0.5), [53.5, 57.5, 61.5]], [north(-64.4), [2.5, 8.5]]], 'nsw');
  house(out, [55.6, -2.4, 63.9, 8], 7, [59.7, 1.5, 59.7, 4], 8.9, detail, [[west(8), [57.5, 58.9, 60.3]], [north(55.6), [0, 5]], [east(-2.4), [-60]]], 'nesw');
}

/** A tiled house with plain windows. */
function house(out, [x0, z0, x1, z1], eave, ridge, top, detail, lights, sides) {
  const x2 = sides === 'nesw' ? x1 + 0.1 : x1;
  abox(out, 'stone', [x0, LOW, z0], [x1, eave, z1], RUBBLE, { bottom: false });
  if (detail > 0) abox(out, 'glass', [x0 - 0.4, eave - 0.18, z0 - 0.4], [x2, eave, z1 + 0.4], EAVE, { bottom: true });
  hip(out, 'tile', [x0 - 0.4, z0 - 0.4, x2, z1 + 0.4], eave, ridge, top, TILE, { top: false, sides });
  if (detail < 1) return;
  for (const [F, spots] of lights) for (const u of spots) {
    if (detail === 1) flat(out, 'glass', F, u - 0.5, u + 0.5, eave - 2.2, eave - 1, 0.05, GLASS);
    else light(out, F, { u, low: eave - 2.3, half: 0.5, top: eave - 0.9, frame: 0.14, bars: [1, 1] }, detail);
  }
}

function build(out, detail) {
  front(out, detail);
  stairs(out, detail);
  galleries(out, detail);
  arms(out, detail);
  tower(out, detail);
}
const skyline = (out) => build(out, 0);
const OVER = [], GROUND = [];

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles, ground: GROUND }), { over: OVER });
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

