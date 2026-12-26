/**
 * Auckland War Memorial Museum, on its hill in the Domain: the Portland stone museum of 1929 (Grierson, Aimer and
 * Draffin) with a Greek Doric portico of eight columns, a stepped attic with a bronze crest, the range of the 1950s that
 * closes it in a half round at the back, and the copper and glass dome of 2006 with its waving edge. The cenotaph stands
 * on the axis before the steps.
 *
 * Frame (footprint.json): origin on the axis, +Z to the north (the portico and the cenotaph), +X to the west; Y = 0 is the
 * ground at the foot of the walls. The plan follows the mapped outline. Heights are scaled from a photograph taken square
 * on from the lawn, with the mapped front of 87 m for scale and the horizon found from the three planes of the cornice;
 * the back and the dome from one taken on Mount Eden.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { quad4, rgb, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { write } from './letters.mjs';
import { DOWN, SIDES, TAU, UP, alongOf, bars, block, face, faces, flat, gabled, hipped, lid, looking, mould, ngon, pane, pick, range, rect, stairs, strip, stud, turn, wall } from './parts.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.9 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.88 },
  base: { slot: 'foundation', graph: 'stone_basalt', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.9 },
  copper: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.6 },
  paint: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.65 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.22 },
};
const STONE = rgb('ddd6c9'),
  PALE = rgb('e4ddd1'),
  SHADE = rgb('cbc3b5'),
  ATTIC = rgb('d2cabc'),
  GREY = rgb('c2baac'),
  PLINTH = rgb('b4b2a4'),
  ROCK = rgb('77786f'),
  STEP = rgb('9b9a93'),
  FLOOR = rgb('b9b2a5'),
  DECK = rgb('b3b2ac'),
  VERDIGRIS = rgb('93ad9d'),
  CREST = rgb('2f3a35'),
  BRONZE = rgb('453f3a'),
  DARK = rgb('2d3032'),
  BLIND = rgb('9db3b9'),
  PANE = rgb('6c8792'),
  TEAL = rgb('5c9f92'),
  COPPER = rgb('5f4d49'),
  COPPER2 = rgb('685650'),
  SEAGLASS = rgb('7394a0'),
  SEAGLASS2 = rgb('698b98'),
  CANOPY = rgb('9db0b0'),
  BAR = rgb('c9d2d0'),
  RIM = rgb('5a4c47'),
  KAURI = rgb('a4693a'),
  WHITE = rgb('e9e8e3'),
  LETTER = rgb('b7a98f'),
  GREENROOF = rgb('86a997'),
  BLUEGLASS = rgb('5f7f99');

const FOOT = -2,
  FL = 1.85, // floor of the portico
  CAP = 12.55, // top of columns and pilasters
  CORN = 15.55, // top of the cornice
  PAR = 18.7, // top of the parapet
  PX = 43.5, // half the front
  FZ = 63, // front wall
  YX = 18.8, // outer edge of the pylons beside the portico
  YZ = 65.6,
  TX = 14.85, // half the portico
  TZ = 69.2,
  BZ = 63.2, // back wall of the portico
  SX = 38.65, // side ranges
  RZ = 45, // back of the front pavilions
  RR = 30.4, // the half round
  RC = -29.8,
  BAYS = 19,
  DC = -27.75; // middle of the dome
const ARC = (75.05 * Math.PI) / 180;
const onArc = (r, a) => [r * Math.sin(a), RC - r * Math.cos(a)];
/** Corners of the half round from +x to -x. */
const HALFROUND = range(BAYS + 1).map((i) => onArc(RR, ARC - (2 * ARC * i) / BAYS));
/** A ring from its half on the +x side. */
const mirrored = (half) => [...half, ...half.slice().reverse().map(([x, z]) => [-x, z])];
/** Half outlines from the axis at the front round the +x side to the half round. */
const SIDE = [[PX, FZ], [PX, RZ], [SX, RZ], [SX, 3.5], [SX - 1.1, 3.5], [SX - 1.1, -1.6], [SX, -1.6], [SX, -38]];
const back = (d) => (d > 1 ? HALFROUND.slice(1, -1) : range(d ? 9 : 5).map((i) => onArc(RR, ARC * (1 - (2 * (i + 1)) / (d ? 10 : 6)))));
const ring = (half, d) => { const m = half.slice().reverse().map(([x, z]) => [-x, z]); return [...half, HALFROUND[0], ...back(d), HALFROUND.at(-1), ...m]; };
const OUTER = (d) => ring([[TX, TZ], [TX, YZ], [YX, YZ], [YX, FZ], ...SIDE], d);
const WALLS = (d) => ring([[TX - 0.1, BZ], [TX - 0.1, YZ], [YX, YZ], [YX, FZ], ...SIDE], d);
const TOP = (d) => ring([[TX - 0.2, TZ - 0.25], [TX - 0.2, YZ - 0.25], [YX - 0.25, YZ - 0.25], [YX - 0.25, FZ - 0.25], [PX - 0.25, FZ - 0.25], [PX - 0.25, RZ + 0.25], [35.7, RZ + 0.25], [35.7, -26], [SX - 0.25, -26], [SX - 0.25, -38]], d);
const COLUMNS = [2.08, 6.24, 10.4, 14.05];
const SPACES = COLUMNS.flatMap((x) => [-x, x]);

// ------------------------------------------------------------------------------------------------ entablature and attics

function entablature(out, d) {
  const R = OUTER(d);
  if (d < 2) mould(out, 'stone', R, [[0, CAP], [0, 14.8], [0.8, 15.1, SHADE], [0.85, CORN, PALE], [-0.2, CORN + 0.05, PALE]], STONE);
  else
    mould(out, 'stone', R, [[0, CAP], [0, 13.6], [0.09, 13.61, PALE, 'trim'], [0.09, 13.76, PALE, 'trim'], [0, 13.77, SHADE, 'trim'], [0, 14.72, STONE], [0.1, 14.76, PALE, 'trim'], [0.12, 14.92, PALE, 'trim'], [0.74, 14.98, SHADE, 'trim'], [0.74, 15.32, PALE, 'trim'], [0.88, 15.42, PALE, 'trim'], [0.9, 15.52, VERDIGRIS, 'trim'], [-0.3, 15.62, PALE, 'trim']], STONE);
  if (d > 0) lid(out, 'roof', R, CORN + 0.04, SHADE);
  // Far away only the walks beside the parapets of the side ranges, where the attic stands back.
  else for (const s of SIDES) for (const [x, X, z, Z] of [[35.6, SX - 1.1, -26, RZ], [SX - 1.1, SX, 3.5, RZ], [SX - 1.1, SX, -26, -1.6]]) face(out, 'roof', [[s * x, CORN + 0.04, z], [s * X, CORN + 0.04, z], [s * X, CORN + 0.04, Z], [s * x, CORN + 0.04, Z]], UP, SHADE);
  if (d < 2) return;
  // Triglyphs over the columns and between them, guttae below and mutules above.
  for (const F of faces(R)) {
    if (F.length < 1) continue;
    const curved = Math.abs(F.along[0]) > 0.02 && Math.abs(F.along[1]) > 0.02,
      front = Math.abs(F.length - 2 * TX) < 0.2,
      n = curved ? 2 : front ? 14 : Math.max(1, Math.round((F.length - 0.9) / 2.2)),
      w = 0.86,
      at = front ? null : (F.length - w) / n;
    const us = curved ? [F.length * 0.25, F.length * 0.75] : front ? [...COLUMNS, 0, 4.16, 8.32, 12.3].flatMap((x) => (x ? [TX - x, TX + x] : [TX])) : range(n + 1).map((i) => w / 2 + i * at);
    for (const u of us) {
      if (d === 2) { flat(out, 'trim', F, u - w / 2, u + w / 2, 13.78, 14.72, 0.03, PALE); continue; }
      for (const k of [-1, 0, 1]) stud(out, 'trim', F, u + k * 0.3 - 0.115, u + k * 0.3 + 0.115, 13.78, 14.66, 0, 0.07, PALE, { top: false });
      stud(out, 'trim', F, u - w / 2, u + w / 2, 14.62, 14.73, 0, 0.09, PALE, { bottom: true, top: false });
      stud(out, 'trim', F, u - w / 2, u + w / 2, 13.5, 13.6, 0, 0.07, PALE, { bottom: true, top: false });
      stud(out, 'trim', F, u - w / 2, u + w / 2, 14.86, 14.96, 0.12, 0.62, SHADE, { bottom: true, top: false });
    }
  }
}

function attics(out, d) {
  const R = TOP(d);
  if (d < 2) mould(out, 'stone', R, [[0, CORN], [0, PAR], [-0.6, PAR, PALE]], ATTIC);
  else mould(out, 'stone', R, [[0.22, CORN], [0.22, 16.05], [0.12, 16.2, PALE], [0, 16.42, PALE], [0, 18.18, ATTIC], [0.14, 18.28, PALE, 'trim'], [0.2, 18.5, PALE, 'trim'], [0.2, 18.62, VERDIGRIS, 'trim'], [-0.6, PAR, PALE, 'trim'], [-0.6, 17.6, SHADE]], ATTIC);
  lid(out, 'roof', R, d < 2 ? PAR - 0.05 : 17.7, DECK);
  // The attic over the portico with the inscription, and three low steps behind its edge.
  const x = TX - 0.2,
    z = TZ - 0.25;
  const A = rect(-x, 60, x, z);
  mould(out, 'stone', A, d < 2 ? [[0, PAR - 0.2], [0, 19.6]] : [[0, 18.1], [0, 19.05], [0.12, 19.15, PALE, 'trim'], [0.2, 19.4, PALE, 'trim'], [0.2, 19.52, VERDIGRIS, 'trim'], [0, 19.6, PALE, 'trim']], ATTIC, { top: true, topColor: GREY });
  if (d > 1) stud(out, 'stone', looking.front(z), -x - 0.21, x + 0.21, 16.42, 19.05, -3.5, 0.21, ATTIC, { bottom: true });
  for (const [w, y, q] of [[14.0, 20.35, 68.2], [11.3, 20.85, 67.4], [7.1, 21.3, 66.5]]) if (d > 0) block(out, 'stone', -w, 60, w, q, 19.55, y, GREY);
  if (d === 3) {
    const F = looking.front(z);
    write(out, 'trim', F, 'MCMXIV-MCMXVIII', 0, 18.68, 0.26, 0.225, LETTER, { w: 0.045 });
    const lines = [['THE WHOLE EARTH IS THE SEPULCHRE OF FAMOUS MEN', 12.9], ['THEY ARE COMMEMORATED NOT ONLY BY COLUMNS AND INSCRIPTIONS IN THEIR OWN COUNTRY', 21.8], ['BUT IN FOREIGN LANDS ALSO BY MEMORIALS GRAVEN NOT ON STONE', 15.8], ['BUT ON THE HEARTS OF MEN', 6.8]];
    lines.forEach(([text, wide], i) => write(out, 'trim', F, text, 0, 18.2 - i * 0.47, 0.27, 0.225, LETTER, { w: 0.045, wide }));
  }
  // The great attic: a wide block with a narrower one breaking forward and back, crowned with a bronze crest.
  {
    const half = [[10.9, 63.9], [10.9, 60.5], [19.15, 60.5], [19.15, 43.9], [10.9, 43.9], [10.9, 41.5]],
      q = mirrored(half);
    if (d < 2) mould(out, 'stone', q, [[0, 17.5], [0, 24.9]], GREY, { top: true, topColor: DECK, topSlot: 'roof' });
    else mould(out, 'stone', q, [[0, 17.5], [0, 23.2], [0.1, 23.28, PALE, 'trim'], [0.1, 23.42, PALE, 'trim'], [0, 23.5, GREY], [0, 24.45, GREY], [0.18, 24.6, PALE, 'trim'], [0.26, 24.82, PALE, 'trim'], [0.1, 24.9, VERDIGRIS, 'trim']], GREY, { top: true, topColor: DECK, topSlot: 'roof' });
    crest(out, q, d);
  }
  // Skylight over the hall behind it.
  if (d > 0) {
    block(out, 'trim', -6.4, 47, 6.4, 57.5, 24.8, 25.5, GREENROOF, { topSlot: 'copper' });
    hipped(out, 'glass', -6.4, 47, 6.4, 57.5, 25.5, 27.1, BLUEGLASS, { over: 0.15, thick: 0, run: 1.6, tint: GREENROOF });
  }
  // Roof lanterns of the front wings with their strips of windows, and lower blocks beside the attic.
  for (const s of SIDES) {
    const [a, b] = s < 0 ? [-37.6, -19.1] : [19.1, 37.6];
    block(out, 'stone', a, 49.9, b, 57.7, 17.6, 20.55, ATTIC, { topSlot: 'roof', topColor: DECK });
    if (d < 1) continue;
    block(out, 'stone', s < 0 ? -30 : 19.1, 40.4, s < 0 ? -19.1 : 30, 47.4, 17.6, 20.1, GREY, { topSlot: 'roof', topColor: DECK });
    if (d > 1) {
      for (const [q, y, Y] of [[0.12, 19.0, 19.2], [0.2, 20.3, 20.6]]) mould(out, 'trim', rect(a, 49.9, b, 57.7), [[0, y], [q, y], [q, Y], [0, Y]], PALE);
      const F = looking.back(49.9);
      for (const i of range(9)) { const u = -(a + b) / 2 - 8 + i * 2; pane(out, 'glass', F, [[u - 0.6, 19.35], [u - 0.6, 20.1], [u + 0.6, 20.1], [u + 0.6, 19.35]], 0.04, DARK); }
    }
  }
  courts(out, d);
}
/** Bronze cresting: a low rail with leaves, taller at the corners. */
function crest(out, q, d) {
  if (d === 0) return;
  for (const F of faces(q)) {
    const S = { ...F, P: (u, y, e = 0) => F.P(u, y, e + 0.05) };
    stud(out, 'paint', S, -0.08, F.length + 0.08, 24.88, 25.22, -0.18, 0.02, CREST);
    flat(out, 'paint', S, F.length, 0, 24.88, 25.22, -0.18, CREST);
    if (d < 2) continue;
    const n = Math.max(1, Math.round(F.length / 4.2)),
      leaf = (u, h, w) => { for (const k of [1, -1]) face(out, 'paint', [[-w, 25.2], [w, 25.2], [w * 0.8, 25.2 + h * 0.55], [0, 25.2 + h], [-w * 0.8, 25.2 + h * 0.55]].map(([a, y]) => S.P(u + a, y, -0.08 + k * 0.05)), [F.normal[0] * k, 0, F.normal[1] * k], CREST); };
    for (const i of range(n + 1)) leaf((F.length * i) / n, i === 0 || i === n ? 0.62 : 0.34, 0.3);
    if (d === 3) for (const i of range(Math.round(F.length / 0.7))) leaf((i + 0.5) * 0.7, 0.14, 0.24);
  }
  if (d === 3) for (const F of faces(q)) { const n = Math.max(1, Math.round(F.length / 4.1)); for (const i of range(n + 1)) { const u = Math.min(F.length - 0.7, Math.max(0.7, (F.length * i) / n)); stud(out, 'trim', F, u - 0.22, u + 0.22, 23.55, 24.05, 0, 0.16, PALE, { bottom: true }); } }
}
/** Roofs of the halls between the side ranges, and the small copper dome behind the attic. */
function courts(out, d) {
  if (d === 0) return;
  turn(out, 'stone', [0, 38.6], [[17.6, 5.1], [21, 5.1], [21, 5.35], [21.2, 5.35]], pick(d, 0, 10, 16, 28), GREY, { capTop: false });
  turn(out, 'copper', [0, 38.6], [[21.2, 5.35], [22.4, 3.6], [23, 2], [23, 1.7], [23.5, 1.6], [23.8, 0]], pick(d, 0, 10, 16, 28), GREENROOF);
  for (const [z0, z1, y] of [[22, 34, 19.9], [6.5, 14.5, 19.3]]) {
    block(out, 'trim', -21, z0, 21, z1, 17.6, 18, ATTIC, { top: false });
    if (d > 1) hipped(out, 'roof', -21, z0, 21, z1, 18, y, rgb('c5c9c9'), { over: 0.1, thick: 0.05, run: 3 });
    else hipped(out, 'roof', -21, z0, 21, z1, 18, y, rgb('c5c9c9'), { over: 0.1, thick: 0, run: 3 });
  }
  for (const s of SIDES) block(out, 'trim', s * 9 - 2.6, 16, s * 9 + 2.6, 20.6, 17.6, 19.6, ATTIC);
}

// ------------------------------------------------------------------------------------------------ walls

/** A dark metal window with a wide middle light, set `deep` in its hole [u0, u1] x [y0, y1]. */
function sash(out, F, u, half, y, Y, d, { deep = 0.38, glass = BLIND, lights = [0.36, 0.36], frameColor = BRONZE } = {}) {
  const [a, b] = [u - half, u + half];
  if (d < 2) return flat(out, 'glass', F, a, b, y, Y, 0.05, d && glass !== BLIND ? glass : PANE); // without its frame the pale glass is lost in the wall
  const line = [[a, y], [a, Y], [b, Y], [b, y]];
  strip(out, 'stone', F, [...line, line[0]], [...line, line[0]], 0, -deep, SHADE);
  flat(out, 'glass', F, a, b, y, Y, -deep, glass);
  if (d < 3) { for (const v of [a + lights[0], b - lights[1]]) flat(out, 'paint', F, v - 0.05, v + 0.05, y, Y, -deep + 0.03, frameColor); return; }
  const put = (p, q, r, s) => stud(out, 'paint', F, p, q, r, s, -deep, -deep + 0.09, frameColor, { bottom: true });
  for (const [p, q] of [[a, a + 0.07], [b - 0.07, b], [a + lights[0] - 0.04, a + lights[0] + 0.04], [b - lights[1] - 0.04, b - lights[1] + 0.04]]) put(p, q, y, Y);
  for (const r of [y, Y - 0.07, y + 0.28, Y - 0.36, Y - 0.66]) stud(out, 'paint', F, a, b, r, r + 0.06, -deep, -deep + 0.075, frameColor, { bottom: true });
}
const LOW = [2.95, 6.45],
  HIGH = [8.85, 12.1];
/** Window bays between flat pilasters: `us` middles of the bays, `ends` the outermost edges, pilasters halfway. */
function bays(out, F, a, b, us, d, piers) {
  const w = 0.92;
  wall(out, 'stone', F, a, b, 1.5, CAP, d > 1 ? us.flatMap((u) => [LOW, HIGH].map(([y, Y]) => ({ u, half: w, low: y, spring: Y, rise: 0, kind: 'flat' }))) : [], STONE);
  for (const u of us) {
    for (const [y, Y] of [LOW, HIGH]) sash(out, F, u, w, y, Y, d);
    if (d < 1) continue;
    // The panel under the upper window with its round vent, brackets and sill.
    if (d === 1) { flat(out, 'trim', F, u - 1.4, u + 1.4, 7.4, 8.65, 0.06, SHADE); continue; }
    stud(out, 'trim', F, u - 1.22, u + 1.22, 7.42, 8.45, 0, 0.09, STONE, { bottom: true });
    stud(out, 'trim', F, u - 1.45, u + 1.45, 8.45, 8.66, 0, 0.4, PALE, { bottom: true });
    stud(out, 'trim', F, u - 1.42, u + 1.42, 7.28, 7.42, 0, 0.16, PALE, { bottom: true });
    stud(out, 'trim', F, u - 1.42, u + 1.42, 2.42, 2.62, 0, 0.13, PALE, { bottom: true });
    if (d < 3) { flat(out, 'paint', F, u - 0.17, u + 0.17, 7.78, 8.12, 0.1, DARK); continue; }
    for (const s of SIDES) stud(out, 'trim', F, u + s * 1.28 - 0.13, u + s * 1.28 + 0.13, 7.5, 8.45, 0, 0.3, PALE, { bottom: true });
    const disc = (r, q, color, slot) => pane(out, slot, F, range(12).map((i) => [u + r * Math.cos((-i / 12) * TAU), 7.95 + r * Math.sin((-i / 12) * TAU)]).reverse(), q, color);
    disc(0.27, 0.11, PALE, 'trim');
    disc(0.18, 0.125, DARK, 'paint');
    // Pierced vent near the ground.
    for (const [p, q] of [[0.22, 0.05], [0.05, 0.22]]) flat(out, 'paint', F, u - p, u + p, 1.78 - q, 1.78 + q, 0.012, DARK);
    for (const [y, Y] of [LOW, HIGH]) stud(out, 'paint', F, u - w - 0.06, u + w + 0.06, y - 0.12, y, -0.3, 0.14, BRONZE, { bottom: true });
  }
  if (d < 1) return;
  for (const [p, q] of piers) {
    if (d === 1) { flat(out, 'stone', F, p, q, 1.5, CAP, 0.05, PALE); continue; }
    stud(out, 'stone', F, p, q, 1.5, 12.2, 0, 0.17, STONE);
    stud(out, 'trim', F, p - 0.04, q + 0.04, 12.2, 12.3, 0, 0.21, PALE, { bottom: true, top: false });
    stud(out, 'trim', F, p - 0.1, q + 0.1, 12.3, CAP, 0, 0.32, PALE, { bottom: true, top: false });
  }
}
/** A narrow slit or plain small window. */
const slit = (out, F, u, half, y, Y, d) => {
  if (d < 1) return;
  if (d === 1) return flat(out, 'glass', F, u - half, u + half, y, Y, 0.05, DARK);
  flat(out, 'glass', F, u - half, u + half, y, Y, 0.015, DARK);
  if (d === 3) { stud(out, 'trim', F, u - half - 0.08, u + half + 0.08, y - 0.12, y, 0, 0.1, PALE, { bottom: true }); for (const s of SIDES) stud(out, 'trim', F, u + s * (half + 0.04) - 0.04, u + s * (half + 0.04) + 0.04, y, Y, 0, 0.05, SHADE); stud(out, 'trim', F, u - half - 0.08, u + half + 0.08, Y, Y + 0.08, 0, 0.05, SHADE, { bottom: true }); }
};

function walls(out, d) {
  const W = WALLS(d);
  // Rough bluestone at the ground, two courses of dressed plinth above it.
  if (d < 2) mould(out, 'base', W, [[0.12, FOOT], [0.12, 1.5]], PLINTH);
  else mould(out, 'base', W, [[0.3, FOOT], [0.3, 0.55, ROCK], [0.22, 0.56, PLINTH], [0.22, 1.05, PLINTH], [0.1, 1.06, PLINTH], [0.1, 1.5, PLINTH], [0, 1.52, PLINTH]], PLINTH);
  // Front wings.
  const F = looking.front(FZ),
    at = [20.7, 25.36, 30.02, 34.68, 39.34],
    pier = [[22.2, 23.87], [26.85, 28.53], [31.5, 33.2], [36.17, 37.85]];
  for (const s of SIDES) {
    const flip = ([p, q]) => (s > 0 ? [p, q] : [-q, -p]);
    bays(out, F, ...flip([YX, PX]), at.map((u) => u * s), d, [...pier, [40.85, PX]].map(flip));
    // Pylons beside the portico.
    const P = looking.front(YZ),
      [a, b] = flip([TX - 0.1, YX]);
    flat(out, 'stone', P, a, b, 1.5, CAP, 0, STONE);
    for (const [y, Y] of [[1.9, 4.8], [7.8, 10.55]]) slit(out, P, s * 16.8, 0.17, y, Y, d);
    const R = s > 0 ? looking.right : (x) => looking.left(-x),
      u = (z) => (s > 0 ? -z : z),
      seg = (z0, z1) => (s > 0 ? [-z1, -z0] : [z0, z1]);
    flat(out, 'stone', R(YX), ...seg(FZ, YZ), 1.5, CAP, 0, STONE);
    // Inner side of the porch.
    const I = s > 0 ? looking.left(TX - 0.1) : looking.right(-(TX - 0.1));
    flat(out, 'stone', I, ...(s > 0 ? [BZ, YZ] : [-YZ, -BZ]), 1.5, CAP + 0.35, 0, SHADE);
    if (d > 1) {
      stud(out, 'trim', P, a, b, 12.3, CAP, 0, 0.14, PALE, { bottom: true, top: false });
      stud(out, 'trim', R(YX), ...seg(FZ, YZ), 12.3, CAP, 0, 0.14, PALE, { bottom: true, top: false });
    }
    // End of the front pavilion: two square piers in a deep recess, windows behind the middle.
    const E = R(PX);
    if (d < 2) {
      flat(out, 'stone', E, ...seg(RZ, FZ), 1.5, CAP, 0, STONE);
      if (d) for (const [z0, z1] of [[49.7, 51], [52.9, 55.1], [57, 58.3]]) flat(out, 'stone', E, ...seg(z0, z1), 1.6, 12.2, 0.05, GREY);
    } else {
      flat(out, 'stone', E, ...seg(RZ, 49.7), 1.5, CAP, 0, STONE);
      flat(out, 'stone', E, ...seg(58.3, FZ), 1.5, CAP, 0, STONE);
      flat(out, 'stone', E, ...seg(49.7, 58.3), 12.2, CAP, 0, STONE);
      const Q = R(PX - 1.3),
        w = 0.92;
      const holes = [LOW, HIGH].map(([y, Y]) => ({ u: u(54), half: w, low: y, spring: Y, rise: 0, kind: 'flat' }));
      wall(out, 'stone', Q, ...seg(49.7, 58.3), 1.5, 12.2, holes, STONE);
      for (const [y, Y] of [LOW, HIGH]) sash(out, Q, u(54), w, y, Y, d);
      for (const [z, k] of [[49.7, 1], [58.3, -1]]) face(out, 'stone', [[PX, 1.5], [PX - 1.3, 1.5], [PX - 1.3, 12.2], [PX, 12.2]].map(([x, y]) => [s * x, y, z]), [0, 0, k], SHADE);
      face(out, 'stone', [[PX, 49.7], [PX - 1.3, 49.7], [PX - 1.3, 58.3], [PX, 58.3]].map(([x, z]) => [s * x, 12.2, z]), DOWN, SHADE);
      face(out, 'base', [[PX, 49.7], [PX - 1.3, 49.7], [PX - 1.3, 58.3], [PX, 58.3]].map(([x, z]) => [s * x, 1.5, z]), UP, PLINTH);
      for (const z of [51.95, 56.05]) block(out, 'stone', s * (PX - 0.62) - 0.6, z - 0.95, s * (PX - 0.62) + 0.6, z + 0.95, 1.5, 12.21, PALE, { top: false });
      stud(out, 'trim', E, ...seg(RZ, FZ), 12.3, CAP, 0, 0.14, PALE, { bottom: true, top: false });
    }
    // Return of the pavilion and the long side with eight bays.
    const [ra, rb] = s > 0 ? [-PX, -SX] : [SX, PX];
    bays(out, looking.back(RZ), ra, rb, [s > 0 ? -41 : 41], d, []);
    bays(out, R(SX), ...seg(3.5, RZ), range(8).map((i) => u(41.05 - i * 4.66)), d, [...range(7).map((i) => seg(41.05 - 2.33 - i * 4.66 - 0.78, 41.05 - 2.33 - i * 4.66 + 0.78)), seg(3.5, 6.1), seg(43.2, RZ)]);
    // The recess with the side door.
    const N = R(SX - 1.1);
    flat(out, 'stone', N, ...seg(-1.6, 3.5), 1.5, CAP, 0, SHADE);
    for (const [z, k] of [[3.5, -1], [-1.6, 1]]) face(out, 'stone', [[SX, 1.5], [SX - 1.1, 1.5], [SX - 1.1, CAP], [SX, CAP]].map(([x, y]) => [s * x, y, z]), [0, 0, k], SHADE);
    if (d > 0) {
      flat(out, 'paint', N, ...seg(-0.6, 1.4), 1.5, 5.9, d > 1 ? 0.03 : 0.06, rgb('5d4f45'));
      if (d > 1) { for (const z of [-0.75, 1.55]) stud(out, 'trim', N, ...seg(z - 0.15, z + 0.15), 1.5, 6.2, 0, 0.12, PALE); stud(out, 'trim', N, ...seg(-0.9, 1.7), 5.9, 6.2, 0, 0.16, PALE, { bottom: true }); stairs(out, 'base', N, ...seg(-0.9, 1.7), 0, 1.5, 0.7, 3.6, 9, STEP, FOOT); block(out, 'base', ...(s > 0 ? [SX - 1.2, -0.9, SX - 0.35, 1.7] : [-SX + 0.35, -0.9, -SX + 1.2, 1.7]), FOOT, 1.5, STEP); }
    }
    // The plain wall of the later range: low narrow windows and one tall slit.
    const G = R(SX);
    flat(out, 'stone', G, ...seg(-38, -1.6), 1.5, CAP, 0, STONE);
    for (const i of range(5)) slit(out, G, u(-5.4 - i * 4.66), 0.5, 3, 6.4, d);
    slit(out, G, u(-31.6), 0.45, 6.6, 12, d);
    // Back of the corner pavilions.
    const K = looking.back(-38),
      join = HALFROUND[0][0];
    flat(out, 'stone', K, ...(s > 0 ? [-SX, -join] : [join, SX]), 1.5, CAP, 0, STONE);
    for (const [x, ys] of [[35.4, [[5, 6.6], [9.9, 11.5]]], [31.2, [[7.2, 8.8], [10.9, 12.4]]]]) for (const [y, Y] of ys) slit(out, K, -s * x, 0.35, y, Y, d);
  }
  halfround(out, d);
}
/** The half round at the back: nineteen tall bays with a green spandrel, small windows below. */
function halfround(out, d) {
  const P = [HALFROUND[0], ...(d > 1 ? HALFROUND.slice(1, -1) : back(d)), HALFROUND.at(-1)];
  range(P.length - 1).forEach((i) => {
    const F = wallFace(P[i], P[i + 1]),
      m = F.length / 2;
    const tall = { u: m, half: 1.24, low: 7, spring: 13.05, rise: 0, kind: 'flat' },
      low = { u: m, half: 0.76, low: 2.93, spring: 5.36, rise: 0, kind: 'flat' };
    // The tall windows run up into the plain band under the frieze.
    if (d < 2) {
      flat(out, 'stone', F, 0, F.length, 1.5, CAP, 0, STONE);
      if (d) for (const k of [0.27, 0.73]) { const c = F.length * k; flat(out, 'glass', F, c - 1.4, c + 1.4, 7, CAP, 0.05, PANE); flat(out, 'glass', F, c - 0.8, c + 0.8, 2.9, 5.4, 0.05, PANE); }
      else flat(out, 'glass', F, F.length * 0.12, F.length * 0.88, 7, CAP, 0.05, rgb('a3aba9'));
      return;
    }
    tall.spring = CAP - 0.05;
    wall(out, 'stone', F, 0, F.length, 1.5, CAP, [low, tall], STONE);
    sash(out, F, m, low.half, low.low, low.spring, 2, { glass: PANE });
    const deep = 0.45,
      a = m - tall.half,
      b = m + tall.half,
      line = [[a, 7], [a, tall.spring], [b, tall.spring], [b, 7]];
    strip(out, 'stone', F, [...line, line[0]], [...line, line[0]], 0, -deep, SHADE);
    flat(out, 'glass', F, a, b, 7, 9.35, -deep, PANE);
    flat(out, 'paint', F, a, b, 9.35, 10.6, -deep, TEAL);
    flat(out, 'glass', F, a, b, 10.6, tall.spring, -deep, PANE);
    if (d === 3) {
      for (const k of range(4)) stud(out, 'paint', F, a + (k / 3) * (b - a - 0.08), a + (k / 3) * (b - a - 0.08) + 0.08, 7, tall.spring, -deep, -deep + 0.1, BAR, { top: false });
      for (const y of [7, 8.1, 9.27, 10.6, 11.55, 12.42]) stud(out, 'paint', F, a, b, y, y + 0.07, -deep, -deep + 0.08, BAR, { bottom: true });
      stud(out, 'trim', F, a - 0.1, b + 0.1, 6.82, 7, 0, 0.18, PALE, { bottom: true });
      stud(out, 'trim', F, 0, F.length, 6.1, 6.28, 0, 0.1, PALE, { bottom: true });
    }
  });
  // Glass canopy of the south entrance.
  const n = pick(d, 3, 4, 8, 16),
    A = (30.7 * Math.PI) / 180;
  const at = (r, i, y) => { const [x, z] = onArc(r, -A + (2 * A * i) / n); return [x, y, z]; };
  if (d > 0)
    for (const i of range(n)) {
      face(out, 'glass', [at(30.3, i, 4.75), at(30.3, i + 1, 4.75), at(39.8, i + 1, 4.55), at(39.8, i, 4.55)], UP, CANOPY);
      face(out, 'glass', [at(30.3, i, 4.62), at(30.3, i + 1, 4.62), at(39.8, i + 1, 4.42), at(39.8, i, 4.42)], DOWN, CANOPY);
      const p = at(39.8, i, 4.42),
        q = at(39.8, i + 1, 4.42);
      face(out, 'paint', [p, q, [q[0], 4.6, q[2]], [p[0], 4.6, p[2]]], [p[0], 0, p[2] - RC], BAR);
      if (d > 1 && i % (d === 3 ? 2 : 1) === 0) { const [x, , z] = at(39.2, i + 0.02, 0); turn(out, 'paint', [x, z], [[FOOT, 0.13], [4.5, 0.13]], d === 3 ? 8 : 4, BAR, { capTop: false }); }
    }
  if (d > 1) for (const [i, k] of [[0, -1], [n, 1]]) { const p = at(30.3, i, 4.75), q = at(39.8, i, 4.55); face(out, 'paint', [p, q, [q[0], 4.42, q[2]], [p[0], 4.62, p[2]]], [k * Math.cos(A), 0, k * Math.sin(A)], BAR); }
  if (d > 1) flat(out, 'paint', looking.back(RC - RR * 0.9966), -1.5, 1.5, 0.6, 4.2, 0.3, DARK);
}

// ------------------------------------------------------------------------------------------------ portico

/** A fluted Greek Doric column: no base, swelling neck under a square slab. */
function doric(out, [x, z], d) {
  const r = 0.83,
    R = 0.69,
    neck = CAP - 0.85;
  if (d < 2) return turn(out, 'stone', [x, z], d ? [[FL - 0.05, r], [neck, R], [CAP - 0.35, 1], [CAP, 1]] : [[FL - 0.05, r], [CAP, R]], pick(d, 4, 8), PALE, { capTop: false });
  const n = d === 3 ? 20 : 12,
    levels = d === 3 ? [[FL, r], [5.2, r * 0.975], [8.6, r * 0.92], [neck - 0.12, R]] : [[FL, r], [6, r * 0.96], [neck - 0.12, R]];
  const at = ([y, q], i, k) => { const a = ((i + (k ? 0.5 : 0)) / n) * TAU, e = q * (k ? 0.925 : 1); return [x + e * Math.cos(a), y, z + e * Math.sin(a)]; };
  for (const j of range(levels.length - 1))
    for (const i of range(n)) {
      if (d === 2) { quad4(out, 'stone', at(levels[j + 1], i, 0), at(levels[j + 1], i + 1, 0), at(levels[j], i + 1, 0), at(levels[j], i, 0), i % 2 ? PALE : STONE); continue; }
      quad4(out, 'stone', at(levels[j + 1], i, 0), at(levels[j + 1], i, 1), at(levels[j], i, 1), at(levels[j], i, 0), PALE);
      quad4(out, 'stone', at(levels[j + 1], i, 1), at(levels[j + 1], i + 1, 0), at(levels[j], i + 1, 0), at(levels[j], i, 1), STONE);
    }
  turn(out, 'trim', [x, z], [[neck - 0.14, R + 0.01], [neck, R + 0.03], [neck + 0.08, R + 0.08], [neck + 0.35, 0.95], [neck + 0.45, 0.98], [neck + 0.47, 0.9]], d === 3 ? 24 : 12, PALE, { capTop: false });
  block(out, 'trim', x - 1.0, z - 1.0, x + 1.0, z + 1.0, neck + 0.45, CAP, PALE, { bottom: true, top: false });
}

function portico(out, d) {
  const F = looking.front(BZ),
    z = TZ - 1;
  // Back wall: five windows over a moulding, the tall middle door and two small ones.
  const w5 = [-8.32, -4.16, 0, 4.16, 8.32],
    door = { u: 0, half: 1.2, low: FL, spring: 7.6, rise: 0, kind: 'flat' },
    small = [-4.16, 4.16].map((u) => ({ u, half: 0.6, low: FL, spring: 4.3, rise: 0, kind: 'flat' })),
    W = TX - 0.1;
  wall(out, 'stone', F, -W, W, FL, CAP + 0.35, d > 1 ? [...w5.map((u) => ({ u, half: 0.95, low: 10.2, spring: 12.45, rise: 0, kind: 'flat' })), door, ...small] : [], STONE);
  for (const u of w5) sash(out, F, u, 0.95, 10.2, 12.45, d, { glass: d ? DARK : PANE, lights: [0.34, 0.34] });
  for (const h of [door, ...small]) {
    const [a, b] = [h.u - h.half, h.u + h.half];
    if (d < 2) { flat(out, 'paint', F, a, b, FL, h.spring, 0.05, DARK); continue; }
    const line = [[a, FL], [a, h.spring], [b, h.spring], [b, FL]];
    strip(out, 'stone', F, line, line, 0, -0.5, SHADE);
    flat(out, 'glass', F, a, b, FL, h.spring, -0.5, DARK);
    face(out, 'base', [F.P(a, FL, 0), F.P(b, FL, 0), F.P(b, FL, -0.5), F.P(a, FL, -0.5)], UP, FLOOR);
    for (const s of SIDES) stud(out, 'trim', F, h.u + s * (h.half + 0.14) - 0.14, h.u + s * (h.half + 0.14) + 0.14, FL, h.spring + 0.28, 0, 0.1, PALE);
    stud(out, 'trim', F, a - 0.34, b + 0.34, h.spring, h.spring + 0.34, 0, 0.18, PALE, { bottom: true });
    if (d === 3) { for (const u of h.half > 1 ? [-0.6, 0, 0.6] : [0]) stud(out, 'paint', F, h.u + u - 0.04, h.u + u + 0.04, FL, h.spring, -0.5, -0.42, BRONZE, { top: false }); for (const y of h.half > 1 ? [4.4, 6] : []) stud(out, 'paint', F, a, b, y, y + 0.1, -0.5, -0.41, BRONZE, { bottom: true }); }
  }
  if (d > 1) stud(out, 'trim', F, -10.75, 10.75, 9.62, 9.86, 0, 0.16, PALE, { bottom: true });
  // Floor, ceiling and the beam over the columns.
  const slab = (x0, x1, z0, z1, y, dir, color, slot = 'trim') => face(out, slot, [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], dir, color);
  slab(-W, W, BZ, TZ + 0.45, FL, UP, FLOOR, 'base');
  slab(-W - 0.1, W + 0.1, BZ, TZ, CAP + 0.35, DOWN, SHADE);
  slab(-TX, TX, TZ - 1.9, TZ, CAP, DOWN, SHADE);
  flat(out, 'stone', looking.back(TZ - 1.9), -TX, TX, CAP, CAP + 0.36, 0, SHADE);
  for (const s of SIDES) {
    slab(Math.min(s * TX, s * (TX - 1.9)), Math.max(s * TX, s * (TX - 1.9)), YZ, TZ - 1.9, CAP, DOWN, SHADE);
    const I = s > 0 ? looking.left(TX - 1.9) : looking.right(-(TX - 1.9));
    flat(out, 'stone', I, ...(s > 0 ? [BZ, TZ - 1.9] : [-TZ + 1.9, -BZ]), CAP, CAP + 0.36, 0, SHADE);
    slab(Math.min(s * (TX - 0.1), s * (TX - 1.9)), Math.max(s * (TX - 0.1), s * (TX - 1.9)), BZ, YZ, CAP, DOWN, SHADE);
  }
  if (d === 3) for (const x of SPACES) if (Math.abs(x) < 13) block(out, 'trim', x - 0.35, BZ, x + 0.35, TZ - 1.9, CAP + 0.08, CAP + 0.36, STONE, { bottom: true, top: false });
  for (const x of SPACES) doric(out, [x, z], d);
  // Steps between two low blocks.
  const G = looking.front(0),
    foot = TZ + 0.45,
    run = 3.6;
  if (d < 2) {
    flat(out, 'base', G, -W, W, FL, FL, foot, STEP);
    face(out, 'base', [[-W, FL, foot], [W, FL, foot], [W, 0, foot + run], [-W, 0, foot + run]], UP, STEP);
  } else stairs(out, 'base', G, -14.5, 14.5, 0, FL, foot, foot + run, d === 3 ? 11 : 6, STEP, FOOT);
  for (const s of SIDES) {
    const [a, b] = s < 0 ? [-16.6, -14.5] : [14.5, 16.6];
    block(out, 'base', a, YZ - 0.1, b, foot + 2.1, FOOT, FL, PLINTH);
    if (d > 1) block(out, 'base', a, foot + 2.1, b, foot + run + 0.25, FOOT, 0.75, PLINTH);
  }
}

// ------------------------------------------------------------------------------------------------ dome and forecourt

/** The dome: seamed copper in the middle, a band of glass outside it, and an edge with four waves, high on the axes. */
function dome(out, d) {
  const n = pick(d, 12, 24, 48, 96),
    wave = (a) => Math.cos(4 * a),
    R = 23.5,
    M = 17.2;
  const point = (r, a) => {
    const k = r / M,
      t = Math.max(0, (r - M) / (R - M)),
      y = r <= M ? 27 - 2.9 * k * k + 0.75 * wave(a) * k * k : 24.1 - 2.45 * (0.8 * t + 0.2 * t * t) + (0.75 + 0.85 * t) * wave(a);
    return [r * Math.sin(a), y, DC - r * Math.cos(a)];
  };
  const inner = pick(d, [0, M], [0, 10, M], [0, 6, 12, M], [0, 5, 9.5, 13.5, M]),
    outer = pick(d, [M, R], [M, 20.5, R], [M, 19.3, 21.5, R], [M, 18.8, 20.4, 22, R]);
  const quad = (slot, r, q, i, color) => {
    const [a, b] = [(i / n) * TAU, ((i + 1) / n) * TAU];
    if (r === 0) return face(out, slot, [point(0, 0), point(q, a), point(q, b)], UP, color);
    for (const t of [[point(r, a), point(q, a), point(q, b)], [point(r, a), point(q, b), point(r, b)]]) face(out, slot, t, UP, color);
  };
  for (const i of range(n)) {
    inner.slice(1).forEach((q, j) => quad('copper', inner[j], q, i, d > 1 && i % 2 ? COPPER2 : COPPER));
    outer.slice(1).forEach((q, j) => quad('glass', outer[j], q, i, d > 1 && (i + j) % 2 ? SEAGLASS2 : SEAGLASS));
    const [a, b] = [(i / n) * TAU, ((i + 1) / n) * TAU];
    // Edge and soffit back to the glazed drum.
    const drop = ([x, y, z], v) => [x, y - v, z],
      p = point(R, a),
      q = point(R, b),
      D = 22.4,
      e = [D * Math.sin(a), DC - D * Math.cos(a)],
      f = [D * Math.sin(b), DC - D * Math.cos(b)],
      yp = p[1] - 0.05,
      yq = q[1] - 0.05;
    face(out, 'paint', [drop(p, 0.32), drop(q, 0.32), q, p], [p[0], 0, p[2] - DC], RIM);
    face(out, 'paint', [drop(p, 0.32), drop(q, 0.32), [f[0], yq, f[1]]], DOWN, RIM);
    face(out, 'paint', [drop(p, 0.32), [f[0], yq, f[1]], [e[0], yp, e[1]]], DOWN, RIM);
    const low = Math.cos(4 * ((a + b) / 2)) < -0.2;
    face(out, 'glass', [[e[0], 17.6, e[1]], [f[0], 17.6, f[1]], [f[0], yq, f[1]], [e[0], yp, e[1]]], [p[0], 0, p[2] - DC], low && d > 0 ? KAURI : PANE);
    if (d < 2) continue;
    if (d === 3 || i % 2 === 0) {
      // A pale upright of the drum and a rib over the glass.
      const k = 0.07 / D,
        g = (t, r, y) => [r * Math.sin(t), y, DC - r * Math.cos(t)];
      face(out, 'paint', [g(a - k, D + 0.06, 17.6), g(a + k, D + 0.06, 17.6), g(a + k, D + 0.06, yp - 0.05), g(a - k, D + 0.06, yp - 0.05)], [p[0], 0, p[2] - DC], BAR);
      if (d === 3 && i % 2 === 0) for (const j of range(outer.length - 1)) { const [r, s] = [outer[j], outer[j + 1]], h = 0.08, A = (t, v) => { const m = point(v, a); return [m[0] + Math.cos(a) * t, m[1] + 0.07, m[2] + Math.sin(a) * t]; }; face(out, 'paint', [A(-h, r), A(h, r), A(h, s), A(-h, s)], UP, BAR); }
    }
    if (d === 3) { const y = 19.55, g = (t, v) => [(D + 0.05) * Math.sin(t), v, DC - (D + 0.05) * Math.cos(t)]; if (yp > y + 0.4) face(out, 'paint', [g(a, y), g(b, y), g(b, y + 0.1), g(a, y + 0.1)], [p[0], 0, p[2] - DC], BAR); }
  }
  // The platform round it and the lift shafts at its front.
  if (d > 0) {
    block(out, 'roof', -34, -12, 34, 1.5, 17.6, 18, rgb('8f9291'));
    for (const s of SIDES) block(out, 'trim', s * 15.7 - 3.2, -4.4, s * 15.7 + 3.2, 0.6, 17.6, s > 0 ? 23.6 : 21.4, PALE);
    turn(out, 'trim', [0, DC], [[26.9, 0.9], [27.15, 0.8]], pick(d, 4, 6, 10, 16), rgb('b9b4a8'));
  }
  block(out, 'trim', -2.6, -5.2, 2.6, -0.4, 17.6, 25.8, PALE);
}

/** The cenotaph: a stepped pylon after the one in Whitehall, on three broad steps. */
function cenotaph(out, d) {
  const C = 103.7,
    tier = (w, l, y, Y, color = STONE) => block(out, 'stone', -w, C - l, w, C + l, y, Y, color);
  tier(3.3, 4.7, FOOT, 0.18, STEP);
  if (d > 0) { tier(2.6, 4.0, 0.18, 0.36, STEP); tier(2.05, 3.4, 0.36, 0.54, STEP); }
  tier(1.22, 2.15, 0.1, 2.35);
  tier(0.95, 1.8, 2.3, 6.3);
  if (d === 0) return tier(0.7, 1.5, 6.2, 10.9);
  if (d > 1) mould(out, 'trim', rect(-0.95, C - 1.8, 0.95, C + 1.8), [[0.27, 2.35], [0.16, 2.45], [0, 2.75]], PALE);
  tier(0.91, 1.66, 6.3, 8.1);
  tier(0.85, 1.52, 8.1, 8.75);
  tier(0.79, 1.38, 8.75, 9.3);
  tier(0.73, 1.24, 9.3, 9.75);
  tier(0.62, 1.02, 9.75, 10.6);
  mould(out, 'trim', rect(-0.62, C - 1.02, 0.62, C + 1.02), [[0, 10.5], [0.14, 10.62], [0.16, 10.8], [0, 10.82]], PALE, { top: true });
  if (d < 2) return;
  // Wreaths on the narrow ends and on top, three flags' staves on each long side.
  for (const F of [looking.front(C + 1.66), looking.back(C - 1.66)]) {
    const n = d === 3 ? 20 : 10,
      at = (r, i) => [Math.cos((i / n) * TAU) * r, 7.25 + Math.sin((i / n) * TAU) * r];
    for (const i of range(n)) {
      quad4(out, 'trim', F.P(...at(0.72, i), 0.02), F.P(...at(0.72, i + 1), 0.02), F.P(...at(0.6, i + 1), 0.16), F.P(...at(0.6, i), 0.16), PALE);
      quad4(out, 'trim', F.P(...at(0.6, i), 0.16), F.P(...at(0.6, i + 1), 0.16), F.P(...at(0.47, i + 1), 0.02), F.P(...at(0.47, i), 0.02), SHADE);
    }
  }
  turn(out, 'paint', [0, C], [[10.8, 0.5], [10.98, 0.42]], 10, CREST);
  if (d < 3) return;
  for (const F of [looking.right(0.95), looking.left(-0.95)])
    for (const k of [-0.55, 0, 0.55]) {
      const u = (F.along[1] < 0 ? -C : C) + k;
      stud(out, 'paint', F, u - 0.03, u + 0.03, 2.7, 6.6, 0.28, 0.34, CREST);
      for (const y of [4.4, 6.1]) stud(out, 'paint', F, u - 0.03, u + 0.03, y, y + 0.06, 0, 0.3, CREST, { bottom: true });
    }
  write(out, 'trim', looking.front(C + 1.8), 'THE', 0, 4.6, 0.17, 0.012, LETTER, { w: 0.03 });
  write(out, 'trim', looking.front(C + 1.8), 'GLORIOUS', 0, 4.28, 0.17, 0.012, LETTER, { w: 0.03 });
  write(out, 'trim', looking.front(C + 1.8), 'DEAD', 0, 3.96, 0.17, 0.012, LETTER, { w: 0.03 });
}

function draw(out, d) {
  walls(out, d);
  entablature(out, d);
  attics(out, d);
  portico(out, d);
  dome(out, d);
  cenotaph(out, d);
  // Five flagpoles on the attic.
  if (d > 0) for (const [x, z, Y] of [[0, 62.9, 32.4], [10.2, 62.9, 32.4], [-10.2, 62.9, 32.4], [18.2, 59.6, 31.7], [-18.2, 59.6, 31.7]]) turn(out, 'paint', [x, z], [[24.8, 0.09], [Y, 0.05]], pick(d, 3, 3, 5, 8), WHITE);
}

const level = (d, maxTriangles) => layered(outward((out) => draw(out, d), { maxTriangles }), { over: ['roof', 'base', 'stone', 'trim', 'copper', 'glass', 'paint'] });
export const buildSkyline = level(0, 1000);
export const buildDistrict = level(1, 4000);
export const buildStreet = level(2, 16000);
export const buildCloseup = level(3, 64000);
