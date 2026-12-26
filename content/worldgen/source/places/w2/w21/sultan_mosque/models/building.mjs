/**
 * Sultan Mosque (Masjid Sultan), Kampong Glam, Singapore, 1932, by Swan & Maclaren: a crenellated white prayer hall
 * between two domed gate blocks, one closing Bussorah Street and one on North Bridge Road, with four octagonal
 * minarets at the corners, and beside it the annexe of 1993 in the same dress.
 *
 * Frame (footprint.json): origin in the middle of the hall, +Z out of the Bussorah Street front, +X to the annexe.
 * The hall follows the mapped outline. The gate blocks are narrower than the map draws them: their width, and every
 * height, comes from camera positions solved on an aerial photograph and street views against the mapped plan.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { facade, fbox, rgb, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { DOWN, SIDES, arch, bars, block, crest, dash, face, flat, frame, hipped, lid, mould, ngon, faces, outOf, pane, pick, range, rect, rod, shift, stairs, strip, stud, surround, turn, wall } from './parts.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.9 },
  trim: { slot: 'trim', graph: 'concrete_plain', roughness: 0.88 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.8 },
  deck: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95 },
  gold: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.32, metallic: 0.55 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.7 },
};
const WALL = rgb('e4e2da'),
  PALE = rgb('eceae3'),
  SHADE = rgb('cfccc3'),
  PLINTH = rgb('a9a5a1'),
  LINE = rgb('8b7f7c'),
  LEAF = rgb('a9a4a1'),
  FIN = rgb('b08d84'),
  GOLD = rgb('dfb665'),
  BAND = rgb('c39c45'),
  TAN = rgb('cfa676'),
  GLASS = rgb('3c444b'),
  DARK = rgb('2a2b2e'),
  GREEN = rgb('4f8472'),
  DECK = rgb('5d6060'),
  DRUM = rgb('c49a8b'),
  BOTTLE = rgb('2b2c31'),
  AWNING = rgb('d5d2c6'),
  SOFFIT = rgb('b5b2a9'),
  COPPER = rgb('bea69d'),
  SOLAR = rgb('2f4d74');

/** The mosque is described for its Bussorah Street end; `k` turns a plan point for the end on North Bridge Road. */
const way = (k) => (k ? ([x, z]) => [-x, -z] : (p) => p);
const run = (k, a, b) => wallFace(way(k)(a), way(k)(b));
const HB = 8.35, // gold band under the upper windows
  HT = 12.9, // cornice of hall and turrets
  HC = 17.1; // cornice of the gate blocks

// ------------------------------------------------------------------------------------------------ small parts

/** A white shaft on a parapet under a pink bulb. */
function pinnacle(out, [x, z], y, h, r, d) {
  const white = y + h * 0.58;
  if (d < 2) return turn(out, 'wall', [x, z], [[y, r], [white, r * 0.8], [y + h, 0]], 3, d ? rgb('d3c4bd') : PALE, { capTop: false, rotation: Math.PI / 4 });
  const n = d === 3 ? (r > 0.3 ? 8 : 6) : 4;
  turn(out, 'wall', [x, z], [[y - 0.05, r * 1.1], [white, r * 0.8]], n, PALE, { capTop: false, rotation: Math.PI / n });
  turn(out, 'paint', [x, z], d === 3 ? [[white - 0.1, r * 0.85], [white + 0.14, r * 1.28], [white + 0.26, r * 0.85], [white + 0.44, r * 0.97], [white + h * 0.24, r * 0.55], [y + h, 0]] : [[white - 0.02, r * 1.25], [white + 0.5, r * 0.9], [y + h, 0]], n, FIN, { capTop: false, rotation: Math.PI / n });
}
const merlons = (out, F, a, b, y, d, high = 0.95, thick = 0) => crest(out, 'trim', F, a, b, y, { step: d === 3 ? 0.68 : 1.05, high, color: LEAF, thick }, d);

/** A gold dome with its petalled cap and finial. `R` widest radius; foot at y; the crescent only on the great domes. */
function dome(out, at, y, R, d, { foot = 0.82, belly = 0.33, high = 1.47, tip = 1.17, moon = false } = {}) {
  const n = moon ? pick(d, 10, 14, 24, 48) : pick(d, 5, 6, 10, 16),
    rows = moon ? pick(d, 3, 5, 10, 18) : pick(d, 1, 2, 4, 7);
  const yb = y + belly * R,
    top = y + high * R,
    a0 = Math.acos(foot);
  const line = range(rows + 1).map((i) => {
    const a = -a0 + (a0 + Math.PI * 0.44) * (i / rows);
    return [a < 0 ? yb + (Math.sin(a) / Math.sin(a0)) * belly * R : yb + Math.sin(a) * (top - yb), Math.cos(a) * R];
  });
  turn(out, 'gold', at, line, n, GOLD, { capTop: false });
  // The petalled cap rests on the dome where the dome is as wide as the cap.
  const c = top - (moon ? 0.03 : 0.12) * R,
    s = R * (moon ? 0.35 : 0.56),
    h = tip * R;
  if (d < 2) return turn(out, 'gold', at, moon ? [[c - 0.02 * R, s], [c + 0.3 * R, R * 0.09], [top + h, 0]] : [[c - 0.02 * R, s], [top + h, 0]], moon ? 5 : 3, GOLD, { capTop: false });
  const m = moon ? pick(d, 0, 0, 10, 16) : pick(d, 0, 0, 5, 8);
  turn(out, 'gold', at, [[c - 0.05 * R, s * 0.92], [c - 0.03 * R, s * 1.04], [c + 0.03 * R, s * 0.94], [c + 0.1 * R, s * 0.6], [c + 0.17 * R, s * 0.42], [c + 0.19 * R, s * 0.52], [c + 0.23 * R, s * 0.5], [c + 0.27 * R, R * (moon ? 0.08 : 0.15)], [c + 0.4 * R, R * (moon ? 0.055 : 0.1)], [c + 0.44 * R, R * (moon ? 0.1 : 0.17)], [c + 0.5 * R, R * (moon ? 0.05 : 0.09)], [top + h * (moon ? 0.72 : 1), R * 0.03]], m, GOLD);
  if (!moon) return;
  if (d === 3) for (const i of range(16)) {
    // The scalloped skirt under the finial.
    const a = (i / 16) * Math.PI * 2,
      r = s * 1.02;
    turn(out, 'gold', [at[0] + r * Math.cos(a), at[1] + r * Math.sin(a)], [[c - 0.07 * R, 0.02 * R], [c - 0.02 * R, 0.045 * R], [c + 0.04 * R, 0.02 * R]], 4, GOLD);
  }
  // Crescent and star, facing along the hall.
  const yc = top + h * 0.86,
    r = h * 0.13,
    k = d === 3 ? 14 : 8;
  const F = facade([at[0], at[1]], [1, 0]),
    ring = (q, o, i) => { const a = Math.PI * 0.75 + ((i / k) * Math.PI * 3) / 2; return [q * Math.cos(a), yc + o + q * Math.sin(a)]; };
  const O = range(k + 1).map((i) => ring(r, 0, i)),
    I = range(k + 1).map((i) => (i === 0 || i === k ? O[i] : ring(r * 0.78, r * 0.12, i)));
  for (const i of range(k)) for (const s2 of SIDES) face(out, 'gold', [O[i], O[i + 1], I[i + 1], I[i]].filter((p, j) => j < 2 || (p !== O[i] && p !== O[i + 1])).map(([u, v]) => F.P(u, v, s2 * 0.05)), outOf(F, s2), GOLD);
  for (const i of range(5)) for (const s2 of SIDES) {
    const a = Math.PI / 2 + (i * 2 * Math.PI) / 5,
      p = (q, t) => F.P(q * Math.cos(t), yc + r * 0.05 + q * Math.sin(t), s2 * 0.04);
    face(out, 'gold', [p(r * 0.55, a), p(r * 0.22, a + Math.PI / 5), p(0, 0), p(r * 0.22, a - Math.PI / 5)], outOf(F, s2), GOLD);
  }
}

/** The upper windows: tan shutters with small panes under a foiled light, in a dark ogee frame. */
const ogee = (u, low, h = 2.75, half = 0.44) => ({ u, half, low, spring: low + h * 0.68, rise: h * 0.32, kind: 'pointed' });
function shutter(out, F, w, d, { deep = 0.2, line = LINE } = {}) {
  if (!d) return;
  if (d < 3) {
    if (d === 2) pane(out, 'trim', F, arch({ ...w, half: w.half + 0.14, low: w.low, rise: w.rise + 0.3 }, 2), 0.05, line);
    pane(out, 'glass', F, arch(w, 1), 0.08, GLASS);
    return flat(out, 'paint', F, w.u - w.half, w.u + w.half, w.low, w.spring, 0.11, TAN);
  }
  const l = arch(w, 2);
  strip(out, 'wall', F, l, l, 0, -deep, SHADE);
  pane(out, 'glass', F, arch({ ...w, low: w.spring }, 2), -deep, DARK);
  flat(out, 'paint', F, w.u - w.half, w.u + w.half, w.low, w.spring, -deep, TAN);
  // Panes in the shutters and the stone cusps over them.
  const S = shift(F, -deep);
  for (const s of SIDES) for (const j of [0, 1]) for (const c of [w.u + s * w.half * 0.48]) {
    const y = w.spring - 0.32 - j * 0.36;
    flat(out, 'glass', S, c - 0.14, c + 0.14, y - 0.15, y + 0.15, 0.02, GLASS);
  }
  flat(out, 'paint', S, w.u - 0.02, w.u + 0.02, w.low, w.spring, 0.03, rgb('8f6f4c'));
  stud(out, 'paint', S, w.u - w.half, w.u + w.half, w.spring - 0.05, w.spring + 0.06, 0, 0.08, PALE, { bottom: true });
  flat(out, 'paint', S, w.u - 0.04, w.u + 0.04, w.spring, w.spring + w.rise * 0.62, 0.05, PALE);
  for (const s of SIDES) dash(out, 'paint', S, [w.u, w.spring + w.rise * 0.42], [w.u + s * w.half * 0.62, w.spring + w.rise * 0.5], 0.035, 0.06, PALE);
  surround(out, 'trim', F, { ...w, rise: w.rise }, 0.13, 0.08, line, 2);
  const y = w.spring + w.rise + 0.1;
  tri(out, 'trim', F.P(w.u - 0.16, y - 0.06, 0.08), F.P(w.u + 0.16, y - 0.06, 0.08), F.P(w.u, y + 0.34, 0.08), line);
}

/** The great pointed windows below: a grid of tan bars, a pierced panel under the sill, dark lines round them. */
function great(out, F, w, d, { deep = 0.35, lattice = 0.75, us, blinds = false } = {}) {
  if (!d) return pane(out, 'glass', F, arch(w, 1), 0.08, GLASS);
  if (d < 3) {
    if (d === 2) pane(out, 'trim', F, arch({ ...w, half: w.half + 0.22, rise: w.rise + 0.25 }, 3), 0.05, LINE);
    pane(out, 'glass', F, arch(w, d), 0.09, d === 2 ? rgb('6d6456') : rgb('7b705e'));
    if (d === 2) {
      for (const o of [-0.5, 0, 0.5]) flat(out, 'paint', F, w.u + o * w.half - 0.06, w.u + o * w.half + 0.06, w.low, w.spring + w.rise * (o ? 0.6 : 0.95), 0.12, TAN);
      flat(out, 'paint', F, w.u - w.half, w.u + w.half, w.spring - 0.3, w.spring - 0.15, 0.14, TAN);
      if (lattice) flat(out, 'trim', F, w.u - w.half, w.u + w.half, w.low - lattice - 0.1, w.low - 0.1, 0.06, LINE);
    }
    return;
  }
  const l = arch(w, 4);
  strip(out, 'wall', F, l, l, 0, -deep, SHADE);
  pane(out, 'glass', F, l, -deep, GLASS);
  const S = shift(F, -deep),
    n = us ?? 6;
  bars(out, 'paint', S, l, range(n - 1).map((i) => w.u - w.half + (2 * w.half * (i + 1)) / n), [w.low + 0.06, w.low + (w.spring - w.low) * 0.5, w.spring - 0.12], 0.09, 0, 0.09, TAN);
  if (blinds) flat(out, 'paint', S, w.u - w.half + 0.04, w.u + w.half - 0.04, w.low + 0.1, w.low + (w.spring - w.low) * 0.5, 0.03, TAN);
  surround(out, 'trim', F, w, 0.2, 0.09, LINE, 4);
  stud(out, 'trim', F, w.u - w.half - 0.25, w.u + w.half + 0.25, w.low - 0.14, w.low, 0, 0.16, LINE, { bottom: true });
  if (!lattice) return;
  const [a, b, y, Y] = [w.u - w.half, w.u + w.half, w.low - 0.14 - lattice, w.low - 0.14];
  flat(out, 'trim', F, a, b, y, Y, 0.03, rgb('5f5654'));
  const m = Math.round((b - a) / lattice);
  for (const i of range(m)) {
    const c = a + ((i + 0.5) * (b - a)) / m,
      r = lattice / 2,
      p = (u, v) => [c + u * r, (y + Y) / 2 + v * r];
    for (const [e, f, g, h] of [[-1, -1, 1, 1], [-1, 1, 1, -1]]) dash(out, 'trim', F, p(e, f), p(g, h), 0.045, 0.07, LEAF);
    for (const q of range(6)) { const s = (q / 6) * 2 * Math.PI, t = ((q + 1) / 6) * 2 * Math.PI; face(out, 'trim', [[s, 0.62], [t, 0.62], [t, 0.42], [s, 0.42]].map(([o, k]) => F.P(c + k * r * Math.cos(o), (y + Y) / 2 + k * r * Math.sin(o), 0.1)), outOf(F), LEAF); }
  }
}

/** A sloping metal canopy over the upper windows, on brackets. */
function awning(out, F, a, b, y, d, { deep = 1.35, drop = 0.65, ends = [0, 0], brackets = [], thick = 0.14 } = {}) {
  const A = a - ends[0] * deep,
    B = b + ends[1] * deep;
  face(out, 'deck', [F.P(a, y, 0), F.P(b, y, 0), F.P(B, y - drop, deep), F.P(A, y - drop, deep)], [F.normal[0] * 0.2, 1, F.normal[1] * 0.2], AWNING);
  if (d < 2) return;
  face(out, 'deck', [F.P(a, y - thick, 0), F.P(b, y - thick, 0), F.P(B, y - drop - thick, deep), F.P(A, y - drop - thick, deep)], DOWN, SOFFIT);
  flat(out, 'deck', F, A, B, y - drop - thick, y - drop, deep, SHADE);
  for (const [p, q, k] of [[a, A, -1], [b, B, 1]]) face(out, 'deck', [F.P(p, y - thick, 0), F.P(q, y - drop - thick, deep), F.P(q, y - drop, deep), F.P(p, y, 0)], [F.along[0] * k, 0, F.along[1] * k], SHADE);
  if (d === 3) for (const u of brackets) {
    stud(out, 'wall', F, u - 0.1, u + 0.1, y - 1.7, y - 0.3, 0, 0.22, PALE, { bottom: true });
    rod(out, 'wall', F.P(u, y - 1.25, 0.15), F.P(u, y - drop * 0.6 - thick, deep * 0.6), 0.1, 0.1, PALE);
  }
}

/** The heights of a storeyed wall: hall and annexe share one design at two scales. */
const HALL = { plinth: 1.3, sill: 2.75, spring: 3.9, apex: 6.3, low: 7.35, band: HB, win: HB + 0.25, winH: 2.7, eave: 11.75, top: HT, gold: true };
const ANNEXE = { plinth: 2.05, sill: 3.05, spring: 3.95, apex: 6, low: 6.55, band: 7.4, win: 7.55, winH: 2.6, eave: 11.05, top: 12, gold: false };

/**
 * A wall of bays between u0 and u1 on facade F: great windows below, groups of shuttered windows above, pilasters
 * between them, string courses, cornice and merlons. `bays` are [middle, half great window, [upper windows], options].
 */
function storeys(out, F, u0, u1, bays, piers, H, d, { hood = true, ends = [0, 0], crestEnds = [0, 0], pins = piers, foot = -1.2, pin = 3.9 } = {}) {
  const lower = bays.filter((b) => b[1]).map(([u, half]) => ({ u, half, low: H.sill, spring: H.spring, rise: H.apex - H.spring, kind: H.gold ? 'pointed' : 'keel' })),
    upper = bays.flatMap((b) => b[2].map((o) => ogee(b[0] + o, H.win, H.winH)));
  if (d === 3) {
    wall(out, 'wall', F, u0, u1, foot, H.low, lower, WALL);
    wall(out, 'wall', F, u0, u1, H.low, H.top, upper, WALL, { steps: 2 });
  } else flat(out, 'wall', F, u0, u1, foot, H.top, 0, WALL);
  for (const w of lower) great(out, F, w, d, { lattice: H.gold ? 0 : 0.75, blinds: H.gold });
  if (d === 1) for (const b of bays) if (b[2].length) flat(out, 'paint', F, b[0] + Math.min(...b[2]) - 0.44, b[0] + Math.max(...b[2]) + 0.44, H.win, H.win + H.winH * 0.75, 0.08, rgb('b99a77'));
  if (d > 1) for (const w of upper) shutter(out, F, w, d);
  if (d > 1) {
    if (d === 3) stud(out, 'deck', F, u0, u1, foot, H.plinth * 0.45, 0, 0.14, PLINTH);
    stud(out, H.gold ? 'gold' : 'trim', F, u0, u1, H.band - 0.2, H.band, 0, 0.2, H.gold ? BAND : LINE, { bottom: d === 3 });
    stud(out, 'trim', F, u0, u1, H.low - 0.16, H.low, 0, 0.14, LINE, { bottom: d === 3 });
    if (d === 3) for (const w of lower) frame(out, 'trim', F, w.u - w.half - 0.42, w.u + w.half + 0.42, H.sill, H.low - 0.35, 0.12, 0.03, LINE, { foot: false });
    if (!H.gold && d === 3) for (const w of lower) flat(out, 'glass', F, w.u - w.half, w.u + w.half, 1.05, 1.5, 0.04, DARK);
  } else if (d === 1) stud(out, H.gold ? 'gold' : 'trim', F, u0, u1, H.band - 0.35, H.band, 0, 0.12, H.gold ? BAND : LINE, { top: false });
  if (hood) awning(out, F, u0, u1, H.eave, d, { ends, brackets: piers, thick: H.gold ? 0.14 : 0.26 });
  if (d > 1) stud(out, 'trim', F, u0, u1, H.top - 0.18, H.top, -0.1, 0.16, LINE, { bottom: true });
  merlons(out, shift(F, -0.05), u0 + crestEnds[0], u1 - crestEnds[1], H.top, d, 0.9);
  for (const u of piers) {
    if (d < 2) break;
    stud(out, 'wall', F, u - 0.38, u + 0.38, foot, H.eave - 0.9, 0, 0.24, PALE, { top: false });
    if (d === 3) {
      stud(out, 'deck', F, u - 0.5, u + 0.5, foot, H.plinth, 0, 0.42, PLINTH);
      stud(out, 'trim', F, u - 0.46, u + 0.46, H.sill - 0.1, H.sill + 0.08, 0, 0.34, LINE, { bottom: true });
      stud(out, H.gold ? 'gold' : 'trim', F, u - 0.42, u + 0.42, H.band - 0.2, H.band, 0, 0.34, H.gold ? BAND : LINE, { bottom: true });
      stud(out, 'trim', F, u - 0.42, u + 0.42, H.low - 0.16, H.low, 0, 0.3, LINE, { bottom: true });
    }
  }
  if (d) for (const u of pins) { const p = F.P(u, 0, -0.05); pinnacle(out, [p[0], p[2]], H.top, pin, 0.27, d); }
}

// ------------------------------------------------------------------------------------------------ gates and minarets

const A = 3.9, // half the gate block
  B = 7.6; // outer wall of its turrets
const GATES = [
  { front: 29.7, rear: 21.4, turret: [29.45, 24.55], street: true },
  { front: 29.1, rear: 20.35, turret: [24.8, 20.35], street: false },
];

/** Interlaced border strips round the middle panel of a gate. */
function interlace(out, F, a, b, y, Y, w, d) {
  const line = (p, q, r, s) => flat(out, 'trim', F, p, q, r, s, 0.05, LINE);
  if (d < 3) return frame(out, 'trim', F, a, b, y, Y, d === 2 ? w * 0.55 : w * 0.7, 0.05, d === 2 ? LINE : SHADE, { foot: false });
  for (const [p, q] of [[a, a + w], [b - w, b]]) { line(p, p + 0.09, y, Y); line(q - 0.09, q, y, Y - w); }
  line(a, b, Y - 0.09, Y);
  line(a + w, b - w, Y - w, Y - w + 0.09);
  const link = (u, v, U, V) => dash(out, 'trim', F, [u, v], [U, V], 0.05, 0.08, LINE);
  const n = Math.round((Y - w - y) / 0.75);
  for (const c of [a + w / 2, b - w / 2]) for (const i of range(n)) {
    const [v, V] = [y + ((Y - w - y) * i) / n, y + ((Y - w - y) * (i + 1)) / n],
      s = i % 2 ? 1 : -1;
    link(c - s * w * 0.3, v, c + s * w * 0.3, V);
    link(c + s * w * 0.3, v, c - s * w * 0.3, V);
  }
  const m = Math.round((b - a - 2 * w) / 0.75);
  for (const i of range(m)) {
    const [u, U] = [a + w + ((b - a - 2 * w) * i) / m, a + w + ((b - a - 2 * w) * (i + 1)) / m];
    link(u, Y - w * 0.8, U, Y - w * 0.2);
    link(u, Y - w * 0.2, U, Y - w * 0.8);
  }
}

function gate(out, k, d) {
  const { front, rear, turret, street } = GATES[k],
    [tf, tb] = turret,
    P = way(k);
  const F = run(k, [-A, front], [A, front]),
    c = A;
  // The street face of the block with its great panel.
  const trio = street ? [-1.45, 0, 1.45].map((o) => ({ u: c + o, half: 0.58, low: HB + 0.45, spring: HB + 2.95, rise: 0.95 + (o ? 0 : 0.2), kind: 'foil' })) : [],
    big = street ? [] : [{ u: c, half: 1.35, low: 6.1, spring: 9.1, rise: 1.9 }],
    door = street ? { u: c, half: 1.1, low: 0, spring: 2.6, rise: 1.2 } : { u: c, half: 0.75, low: 0.2, spring: 2.2, rise: 1 };
  const holes = [...trio, ...big];
  if (d === 3) {
    wall(out, 'wall', F, 0, 2 * A, -1.2, 5, [door], WALL, { steps: 4 });
    wall(out, 'wall', F, 0, 2 * A, 5, HC, holes, WALL);
  } else flat(out, 'wall', F, 0, 2 * A, -1.2, HC, 0, WALL);
  if (d) {
    interlace(out, F, c - 2.75, c + 2.75, street ? 3.4 : 0.4, 13.1, 0.62, d);
    if (d > 1) flat(out, 'wall', F, c - 1.95, c + 1.95, HB + (street ? 3.9 : 2.9), 12.3, 0.03, SHADE);
  }
  for (const w of trio) {
    if (!d) { flat(out, 'paint', F, w.u - 0.58, w.u + 0.58, w.low, w.spring + 0.5, 0.06, rgb('9a8064')); continue; }
    if (d < 3) {
      pane(out, 'glass', F, arch({ ...w, kind: 'pointed' }, 2), 0.09, GLASS);
      flat(out, 'paint', F, w.u - 0.5, w.u + 0.5, w.low, w.spring - 0.1, 0.12, TAN);
      continue;
    }
    const l = arch(w, 4);
    strip(out, 'wall', F, l, l, 0, -0.5, SHADE);
    pane(out, 'glass', F, l, -0.5, DARK, 'foil');
    flat(out, 'paint', F, w.u - 0.55, w.u + 0.55, w.low, w.spring - 0.25, -0.46, TAN);
    for (const s of SIDES) for (const i of [0, 1]) for (const j of [0, 1]) flat(out, 'glass', F, w.u + s * (0.16 + 0.22 * i) - 0.08, w.u + s * (0.16 + 0.22 * i) + 0.08, w.spring - 0.85 - 0.36 * j, w.spring - 0.55 - 0.36 * j, -0.44, GLASS);
    surround(out, 'trim', F, w, 0.14, 0.1, LINE, 4);
  }
  if (street && d > 1) for (const o of [-2.15, -0.72, 0.72, 2.15]) {
    const [x, , z] = F.P(c + o, 0, 0.12);
    turn(out, 'trim', [x, z], d === 3 ? [[HB + 0.4, 0.2], [HB + 0.65, 0.13], [HB + 2.6, 0.11], [HB + 2.8, 0.2], [HB + 3, 0.2]] : [[HB + 0.4, 0.13], [HB + 3, 0.13]], d === 3 ? 8 : 4, LINE);
  }
  for (const w of big) great(out, F, w, d, { lattice: 0.8, us: 5 });
  if (!street && d) {
    const y = 4.55;
    stud(out, 'wall', F, c - 1.9, c + 1.9, y - 0.35, y, 0, 0.75, PALE, { bottom: true });
    if (d === 3) for (const o of [-1.7, 1.7]) stud(out, 'wall', F, c + o - 0.14, c + o + 0.14, y - 0.9, y - 0.35, 0, 0.5, PALE, { bottom: true });
  }
  if (d === 3) {
    const l = arch(door, 4);
    strip(out, 'wall', F, l, l, 0, -0.6, SHADE);
    pane(out, street ? 'glass' : 'paint', F, l, -0.6, street ? DARK : rgb('b98a52'));
    surround(out, 'trim', F, door, 0.18, 0.1, LINE, 4);
  } else if (d) pane(out, 'glass', F, arch(door, 1), 0.07, street ? DARK : rgb('a57f51'));

  // Sides and back of the block, seen over the turrets.
  const ring = [[-A, front], [A, front], [A, rear], [-A, rear]].map(P);
  const S = [run(k, [A, front], [A, rear]), run(k, [A, rear], [-A, rear]), run(k, [-A, rear], [-A, front])];
  S.forEach((G, i) => flat(out, 'wall', G, 0, G.length, i === 1 ? HT - 1 : -1.2, HC, 0, WALL));
  if (!street && d > 1) for (const i of [0, 2]) {
    const G = S[i],
      u = i ? G.length - 2 : 2;
    for (const [a, b] of [[1.1, 6.9], [HB + 0.6, HT - 0.7]]) frame(out, 'trim', G, u - 1.1, u + 1.1, a, b, 0.12, d === 3 ? 0.05 : 0.02, LINE, { foot: false });
  }
  const line = (y, h, q, slot = 'trim', tint = LINE) => mould(out, slot, ring, d === 3 ? [[0, y - h], [q, y - h * 0.6], [q, y - 0.04], [0, y]] : [[0, y - h], [q, y]], tint);
  if (d > 1) {
    line(HB, 0.22, 0.2, 'gold', BAND);
    line(7.35, 0.18, 0.14);
    line(12.85, 0.2, 0.12);
    line(14.35, 0.14, 0.08);
    line(15.45, 0.32, 0.22);
    line(HC, 0.36, 0.28);
  } else if (d === 1) { line(15.45, 0.4, 0.15); line(HC, 0.4, 0.2); line(HB, 0.35, 0.12, 'gold', BAND); }
  lid(out, 'deck', ring, HC - (d > 1 ? 0.05 : 0), DECK);
  for (const G of [F, ...S]) merlons(out, shift(G, -0.1), 0.5, G.length - 0.5, HC, d, 1, 0.16);
  for (const [x, z] of [[-A, front], [A, front], [A, rear], [-A, rear]]) {
    const [p, q] = P([x * 0.93, z - Math.sign(z - (front + rear) / 2) * 0.28]);
    if (d > 1) block(out, 'wall', p - 0.42, q - 0.42, p + 0.42, q + 0.42, z === front ? -1.2 : HT, HC + 0.02, PALE);
    if (d === 3 && z === front) {
      block(out, 'deck', p - 0.52, q - 0.52, p + 0.52, q + 0.52, -1.2, 1, PLINTH);
      for (const [y, h] of [[7.35, 0.18], [12.85, 0.2], [15.45, 0.32], [HC, 0.36]]) block(out, 'trim', p - 0.52, q - 0.52, p + 0.52, q + 0.52, y - h, y + 0.03, LINE, { bottom: true });
      block(out, 'gold', p - 0.5, q - 0.5, p + 0.5, q + 0.5, HB - 0.22, HB + 0.02, BAND, { bottom: true });
    }
    if (d || z === front) pinnacle(out, [p, q], HC, 4.3, 0.33, d);
  }

  // The great dome on its drum with the ring of dark bottle ends.
  const at = P([0, (front + rear) / 2 + 0.1]),
    n = pick(d, 10, 14, 28, 48);
  turn(out, 'wall', at, [[HC - 0.1, 3.72], [19.45, 3.72]], n, DRUM, { capTop: false });
  turn(out, 'glass', at, d > 2 ? [[19.43, 3.6], [19.43, 3.84], [20.85, 3.84]] : [[19.45, 3.84], [20.85, 3.84]], n, BOTTLE, { capTop: false });
  dome(out, at, 20.8, 4.68, d, { foot: 0.815, belly: 0.62, high: 1.6, tip: 1.05, moon: true });

  // Turrets: two storeys, a parapet and an open kiosk under a small gold dome.
  for (const s of SIDES) {
    const [x0, x1] = [s * (A - 0.05), s * B],
      G = s > 0 ? run(k, [A, tf], [B, tf]) : run(k, [-B, tf], [-A, tf]),
      W = s > 0 ? run(k, [B, tf], [B, tb]) : run(k, [-B, tb], [-B, tf]),
      R = s > 0 ? run(k, [B, tb], [A, tb]) : run(k, [-A, tb], [-B, tb]);
    const wins = [ogee(G.length / 2 - 0.62, HB + 0.25), ogee(G.length / 2 + 0.62, HB + 0.25)],
      side = [ogee(W.length / 2, HB + 0.25)];
    if (d === 3) {
      wall(out, 'wall', G, 0, G.length, 7.35, HT, wins, WALL, { steps: 2 });
      flat(out, 'wall', G, 0, G.length, -1.2, 7.35, 0, WALL);
      wall(out, 'wall', W, 0, W.length, 7.35, HT, street ? side : [], WALL, { steps: 2 });
      flat(out, 'wall', W, 0, W.length, -1.2, 7.35, 0, WALL);
    } else for (const Q of [G, W]) flat(out, 'wall', Q, 0, Q.length, -1.2, HT, 0, WALL);
    flat(out, 'wall', R, 0, R.length, street ? HT - 2 : -1.2, HT, 0, WALL);
    if (d === 1) flat(out, 'paint', G, G.length / 2 - 1.05, G.length / 2 + 1.05, HB + 0.25, HB + 2.4, 0.08, rgb('b99a77'));
    if (d > 1) {
      for (const w of wins) shutter(out, G, w, d);
      if (street) for (const w of side) shutter(out, W, w, d);
      else frame(out, 'trim', W, 0.6, W.length - 0.6, HB + 0.3, HT - 0.7, 0.12, 0.05, LINE, { foot: false });
      for (const Q of [G, W]) {
        frame(out, 'trim', Q, 0.55, Q.length - 0.55, 1, 6.7, 0.1, d === 3 ? 0.05 : 0.02, LINE, { foot: false });
        stud(out, 'gold', Q, 0, Q.length, HB - 0.2, HB, 0, 0.18, BAND, { bottom: true });
        stud(out, 'trim', Q, 0, Q.length, 7.17, 7.35, 0, 0.12, LINE, { bottom: true });
        stud(out, 'trim', Q, 0, Q.length, HT - 0.22, HT, 0, 0.16, LINE, { bottom: true });
      }
      if (d === 3 && !street) great(out, G, { u: G.length / 2, half: 0.62, low: 2.2, spring: 4.2, rise: 1.1 }, 2, { lattice: 0.5 });
      if (d === 3 && street) { surround(out, 'wall', G, { u: G.length / 2, half: 0.75, low: 4.7, spring: 5.7, rise: 0.4, kind: 'segment' }, 0.1, 0.06, SHADE, 3); }
    } else if (d === 1) for (const Q of [G, W]) stud(out, 'gold', Q, 0, Q.length, HB - 0.35, HB, 0, 0.12, BAND, { top: false });
    const corners = [[x0, tf], [x1, tf], [x1, tb], [x0, tb]].map(P);
    lid(out, 'deck', corners, HT - 0.05, DECK);
    for (const Q of [G, W, ...(street ? [] : [R])]) merlons(out, shift(Q, -0.08), 0.35, Q.length - 0.35, HT, d, 0.95, 0.16);
    const post = P([x1 - s * 0.25, tf - 0.25]);
    if (d > 1) {
      block(out, 'wall', post[0] - 0.38, post[1] - 0.38, post[0] + 0.38, post[1] + 0.38, -1.2, HT + 0.02, PALE);
      if (d === 3) {
        block(out, 'deck', post[0] - 0.48, post[1] - 0.48, post[0] + 0.48, post[1] + 0.48, -1.2, 1, PLINTH);
        for (const [y, h, t, col] of [[HB, 0.2, 'gold', BAND], [7.35, 0.18, 'trim', LINE], [HT, 0.22, 'trim', LINE]]) block(out, t, post[0] - 0.46, post[1] - 0.46, post[0] + 0.46, post[1] + 0.46, y - h, y + 0.03, col, { bottom: true });
      }
    }
    pinnacle(out, post, HT, 4.3, 0.31, d);
    if (d) pinnacle(out, P([x1 - s * 0.25, tb + 0.2]), HT, 3.9, 0.28, d);
    kiosk(out, P([s * 5.65, (tf + tb) / 2]), HT - 0.1, 2.75, 1.28, d);
  }
}

/** An eight-sided open lantern: foiled arches on piers, a broad eave and a gold dome. */
function kiosk(out, at, y, h, r, d, { eave = 1.55, ball = 1.05, sides = 8 } = {}) {
  const n = d > 1 ? sides : 6,
    turnBy = Math.PI / n;
  if (!d) {
    turn(out, 'wall', at, [[y, r * 0.96], [y + h, r * 0.96], [y + h, r * eave], [y + h + 0.35, r]], 4, WALL, { capTop: false, rotation: Math.PI / 4 });
    return dome(out, at, y + h + 0.3, r * ball, d, { foot: 0.96, belly: 0.1, high: 1.02, tip: 1.75 });
  }
  if (d < 2) turn(out, 'wall', at, [[y, r * 0.96], [y + h, r * 0.96]], n, SHADE, { capTop: false, rotation: turnBy });
  else {
    turn(out, 'glass', at, [[y, r * 0.55], [y + h, r * 0.55]], 6, rgb('7f7d78'), { capTop: false });
    for (const F of faces(ngon(at, r, n, turnBy))) {
      const w = { u: F.length / 2, half: F.length * 0.32, low: y + 0.5, spring: y + h * 0.62, rise: h * 0.24, kind: d === 3 ? 'foil' : 'pointed' };
      if (d === 2) {
        flat(out, 'wall', F, 0, F.length, y, y + h, 0, PALE);
        pane(out, 'glass', F, arch(w, 1), 0.05, rgb('6b6965'));
        continue;
      }
      wall(out, 'wall', F, 0, F.length, y, y + h, [w], PALE, { steps: 2 });
      if (d === 3) { const l = arch(w, 2); strip(out, 'wall', F, l, l, 0, -0.2, SHADE); stud(out, 'wall', F, F.length * 0.02, F.length * 0.17, y + h * 0.56, y + h * 0.62, 0, 0.06, PALE, { bottom: true }); stud(out, 'wall', F, F.length * 0.83, F.length * 0.98, y + h * 0.56, y + h * 0.62, 0, 0.06, PALE, { bottom: true }); }
    }
  }
  const e = r * eave;
  turn(out, 'trim', at, d > 1 ? [[y + h - 0.25, r * 0.98], [y + h - 0.16, e], [y + h - 0.02, e], [y + h + 0.3, r * 1.12], [y + h + 0.42, r * 1.1]] : [[y + h - 0.2, e], [y + h + 0.35, r * 1.05]], n, d > 1 ? SHADE : PALE, { rotation: turnBy });
  dome(out, at, y + h + (d > 1 ? 0.4 : 0.3), r * ball, d, { foot: 0.96, belly: 0.1, high: 1.02, tip: 1.75 });
}

const TOWERS = [[17.9, 22.9], [-17.9, 22.9], [17.9, -21.1], [-17.9, -21.1]];
function minaret(out, at, d) {
  const n = 8,
    t = Math.PI / 8,
    k = 1 / Math.cos(t);
  const ring = (r) => ngon(at, r * k, n, t);
  const put = (rows, color, slot = 'wall', opt) => mould(out, slot, ring(1), rows.map(([r, y, c, s]) => [r - 1, y, c, s]), color, opt);
  if (!d) {
    turn(out, 'wall', at, [[-1, 1.5], [HT - 0.4, 1.5], [HT, 2.3], [HT + 0.8, 2.3]], 4, WALL);
    turn(out, 'wall', at, [[HT + 0.5, 1.3], [20.6, 1.05], [21.3, 2], [22.3, 2]], 5, WALL);
  } else {
    put([[1.55, -1.2], [1.55, 7.2], [1.46, 7.35], [1.46, HT - 1.2], [2.3, HT - 0.25], [2.4, HT - 0.2], [2.4, HT]], WALL, 'wall', { top: true, topColor: DECK, topSlot: 'deck' });
    if (d > 1) {
      put([[1.55, 7.15], [1.7, 7.2], [1.7, 7.33], [1.5, 7.38]], LINE, 'trim');
      put([[1.5, HB - 0.2], [1.66, HB - 0.18], [1.66, HB], [1.46, HB + 0.03]], BAND, 'gold');
      put([[1.55, -1.2], [1.75, -1.2], [1.75, 0.9], [1.55, 1.1]], PLINTH, 'deck');
      put([[2.4, HT - 0.24], [2.52, HT - 0.2], [2.52, HT - 0.02], [2.3, HT]], LINE, 'trim');
    }
    if (d > 1) for (const F of faces(ring(2.36))) merlons(out, F, 0.05, F.length - 0.05, HT, d, 0.95);
    put([[1.3, HT - 0.1], [1.06, 20.3]], PALE);
    if (d > 1) put([[1.06, 20.2], [1.2, 20.25], [1.2, 20.4], [1.06, 20.45]], LINE, 'trim');
    put([[1.06, 20.4], [1.15, 20.55], [1.95, 21.05], [2.05, 21.15], [2.05, 21.3]], WALL, 'wall', { top: true, topColor: SHADE });
    // The gallery: solid posts and pierced panels.
    for (const F of faces(ring(2.02))) {
      const L = F.length;
      if (d < 2) { flat(out, 'wall', F, 0, L, 21.2, 22.25, 0, WALL); continue; }
      stud(out, 'wall', F, 0, 0.24, 21.2, 22.3, -0.14, 0.05, PALE);
      stud(out, 'wall', F, L - 0.24, L, 21.2, 22.3, -0.14, 0.05, PALE);
      stud(out, 'wall', F, 0.24, L - 0.24, 22.08, 22.26, -0.12, 0.03, PALE, { bottom: true });
      flat(out, 'trim', F, 0.24, L - 0.24, 21.2, 22.08, -0.05, LINE);
      if (d === 3) { const c = L / 2; for (const [a, b, p, q] of [[-0.4, 21.3, 0.4, 22], [-0.4, 22, 0.4, 21.3]]) dash(out, 'trim', F, [c + a, b], [c + p, q], 0.05, 0, LEAF); }
    }
    if (d === 3) for (const F of faces(ring(1.4))) stud(out, 'wall', F, F.length / 2 - 0.12, F.length / 2 + 0.12, 20.5, 21.1, 0, 0.45, PALE, { bottom: true });
  }
  kiosk(out, at, d ? 21.3 : 21, d ? 2.95 : 3.2, 1.2, d, { eave: 1.6, ball: 0.88 });
}

// ------------------------------------------------------------------------------------------------ the hall

const X = 16.8,
  ZF = 24.6,
  ZB = -20.4,
  XP = 21.7, // side bays
  ZP = [-3.1, 10.2];
function hall(out, d) {
  const plan = [[-X, ZF], [X, ZF], [X, ZP[1]], [XP, ZP[1]], [XP, ZP[0]], [X, ZP[0]], [X, ZB], [-X, ZB], [-X, ZP[0]], [-XP, ZP[0]], [-XP, ZP[1]], [-X, ZP[1]]];
  if (!d) {
    mould(out, 'wall', plan, [[0, -1], [0, HT + 0.5]], WALL, { top: true, topColor: DECK, topSlot: 'deck' });
    for (const s of SIDES) {
      const F = s > 0 ? facade([X, 0], [0, -1]) : facade([-X, 0], [0, 1]);
      for (const [a, b] of [[-19, -4], [11, 21]]) { const [p, q] = [-s * a, -s * b].sort((m, n) => m - n); flat(out, 'glass', F, p, q, 3.2, 5.6, 0.08, rgb('8d8a84')); flat(out, 'paint', F, p, q, 8.8, 10.8, 0.08, rgb('b9a78f')); }
    }
  } else {
    lid(out, 'deck', plan, HT - 1, DECK);
    // Long sides, seen from outside: three bays towards North Bridge Road, a side bay, two bays towards Bussorah Street.
    for (const k of [0, 1]) {
      const s = k ? -1 : 1,
        W = (x, a, b) => { const p = [s * x, a], q = [s * x, b]; return s > 0 ? wallFace(p, q) : wallFace(q, p); };
      const back = W(X, ZP[0], ZB),
        backAt = (z) => (s > 0 ? ZP[0] - z : z - (ZB));
      storeys(out, back, 0, back.length, [-5.7, -10.8, -15.9].map((z) => [backAt(z), 1.6, [-1.45, 0, 1.45]]), [-8.25, -13.35].map(backAt), HALL, d, { ends: [0, 0], pins: [-8.25, -13.35, -18.2].map(backAt) });
      const fore = W(X, ZF, ZP[1]),
        foreAt = (z) => (s > 0 ? ZF - z : z - ZP[1]);
      storeys(out, fore, 0, fore.length, [18.3, 13.2].map((z) => [foreAt(z), 1.6, [-1.45, 0, 1.45]]), [15.75].map(foreAt), HALL, d, { pins: [15.75].map(foreAt) });
      const side = W(XP, ZP[1], ZP[0]),
        L = side.length;
      storeys(out, side, 0, L, [[L / 2 - 4.5, 0, [-0.7, 0.7]], [L / 2, 1.7, []], [L / 2 + 4.5, 0, [-0.7, 0.7]]], [0.4, L / 2 - 2.6, L / 2 + 2.6, L - 0.4], { ...HALL, sill: 6.6, spring: 8.6, apex: 10.6, low: 5.8, band: 6.3 }, d, { ends: [0, 0], hood: false });
      for (const z of ZP) {
        const R = z > 0 ? (s > 0 ? wallFace([X, z], [XP, z]) : wallFace([-XP, z], [-X, z])) : s > 0 ? wallFace([XP, z], [X, z]) : wallFace([-X, z], [-XP, z]);
        storeys(out, R, 0, R.length, [[R.length / 2, 1.1, [-0.8, 0.8]]], [], HALL, d, { hood: false });
      }
      // The low porch before the side bay with its steps.
      const [a, b] = s > 0 ? [XP - 0.1, 27.5] : [-27.5, -XP + 0.1];
      block(out, 'wall', a, ZP[0] + 0.05, b, ZP[1] - 0.05, -1.2, 5, WALL, { topSlot: 'deck', topColor: DECK });
      const Q = s > 0 ? wallFace([27.5, ZP[1]], [27.5, ZP[0]]) : wallFace([-27.5, ZP[0]], [-27.5, ZP[1]]);
      for (const c of [2.4, 6.65, 10.9]) {
        const w = { u: c, half: 1.45, low: 0.4, spring: 2.6, rise: 1.3 };
        pane(out, 'glass', Q, arch(w, d === 3 ? 4 : 1), 0.06, DARK);
        if (d === 3) surround(out, 'trim', Q, w, 0.2, 0.12, LINE, 4);
      }
      if (d > 1) {
        mould(out, 'trim', rect(...(s > 0 ? [XP, ZP[0], 27.5, ZP[1]] : [-27.5, ZP[0], -XP, ZP[1]])), [[0, 4.75], [0.18, 4.8], [0.18, 5], [0, 5.05]], LINE);
        merlons(out, shift(Q, -0.05), 0.2, Q.length - 0.2, 5, d, 0.8);
      }
    }
    // The end walls either side of the gates.
    for (const s of SIDES) {
      const F = s > 0 ? wallFace([B, ZF], [X, ZF]) : wallFace([-X, ZF], [-B, ZF]),
        L = F.length,
        m = (u) => (s > 0 ? u : L - u);
      storeys(out, F, 0, L, [[m(2.1), 1.45, [-0.75, 0.75]], [m(6.1), 1.45, [-0.75, 0.75]]], [m(4.1)], HALL, d);
      const G = s > 0 ? wallFace([X, ZB], [B - 0.4, ZB]) : wallFace([-B + 0.4, ZB], [-X, ZB]),
        q = (u) => (s > 0 ? G.length - u : u);
      storeys(out, G, 0, G.length, [[q(2.3), 1.45, [0]], [q(6.4), 1.45, [-0.75, 0.75]]], [q(4.35)], HALL, d, { hood: false });
    }
  }
  if (!d) hipped(out, 'tile', -8, -20.6, 8, 20.9, 13.3, 16.4, GREEN, { over: 0.3, thick: 0, run: 3 });
  else {
    hipped(out, 'tile', -8, -20.6, 8, 20.9, 13.3, 16.4, GREEN, { over: 0.5, thick: d > 1 ? 0.2 : 0, run: 3, soffit: rgb('6e8f84'), tint: rgb('5b9684') });
    block(out, 'wall', -7.7, -20.6, 7.7, 20.9, HT - 1, 13.35, SHADE, { top: false });
    if (d === 3) for (const s of SIDES) for (const i of range(26)) { const z = -19.6 + i * 1.6; rod(out, 'tile', [s * 8.4, 13.24, z], [s * 0.1, 16.42, Math.max(-17.4, Math.min(17.7, z))], 0.035, 0.035, rgb('447664')); }
  }
}

/** The bell-shaped metal porch over the steps on Bussorah Street and the balcony above it. */
function porch(out, d) {
  if (!d) return;
  const z = GATES[0].front,
    F = facade([0, z], [1, 0]);
  const rows = d === 3 ? [[3.7, 0], [3.6, 0.12], [2.9, 0.42], [2.55, 0.95], [2.2, 1.5], [1.5, 2], [0.9, 2.2]] : [[3.7, 0], [2.7, 0.6], [2.2, 1.4], [0.9, 2.2]];
  const y0 = 3.55,
    ring = ([w, h]) => [[-1, 0], [-1, 1], [1, 1], [1, 0]].map(([a, b]) => F.P(a * w, y0 + h, b ? (3.4 * w) / 3.7 : 0));
  for (let i = 0; i + 1 < rows.length; i++) {
    const [p, q] = [ring(rows[i]), ring(rows[i + 1])];
    for (const [j, dir] of [[0, [-1, 0.6, 0]], [1, [0, 0.6, 1]], [2, [1, 0.6, 0]]]) face(out, 'deck', [p[j], p[j + 1], q[j + 1], q[j]], dir, COPPER);
  }
  face(out, 'deck', ring(rows.at(-1)), [0, 1, 0], COPPER);
  if (d > 1) {
    fbox(out, 'wall', F, -3.75, 3.75, y0 - 0.28, y0, 0, 3.45, PALE, { bottom: true });
    stairs(out, 'deck', F, -3.3, 3.3, 0, 0.75, 2.9, 4.1, 5, rgb('b9b3ab'));
    fbox(out, 'deck', F, -3.3, 3.3, -1.2, 0.75, 0, 2.95, rgb('b9b3ab'));
  }
  for (const u of [-3, -1.05, 1.05, 3]) for (const q of [3.05, ...(Math.abs(u) > 2 ? [0.4] : [])]) {
    const [x, , w] = F.P(u, 0, q);
    if (d < 2) { if (q > 1) block(out, 'wall', x - 0.2, w - 0.2, x + 0.2, w + 0.2, -0.5, y0, PALE, { top: false }); continue; }
    block(out, 'wall', x - 0.2, w - 0.2, x + 0.2, w + 0.2, -0.5, y0 - 0.25, PALE, { top: false });
    if (d === 3) { block(out, 'wall', x - 0.3, w - 0.3, x + 0.3, w + 0.3, 0.4, 1.35, PALE); block(out, 'wall', x - 0.32, w - 0.32, x + 0.32, w + 0.32, 2.65, y0 - 0.25, SHADE, { bottom: true, top: false }); }
  }
  // Balcony before the three windows.
  const y = HB + 0.25;
  fbox(out, 'wall', F, -1.7, 1.7, y - 0.4, y, 0, 1.35, PALE, { bottom: true });
  if (d === 3) for (const u of [-1.3, 0, 1.3]) stud(out, 'wall', F, u - 0.14, u + 0.14, y - 1, y - 0.4, 0, 0.8, SHADE, { bottom: true });
  if (d > 1) {
    fbox(out, 'trim', F, -1.65, 1.65, y + 0.98, y + 1.08, 1.22, 1.3, LINE, { bottom: true });
    for (const s of SIDES) fbox(out, 'trim', F, s > 0 ? 1.57 : -1.65, s > 0 ? 1.65 : -1.57, y + 0.98, y + 1.08, 0, 1.25, LINE, { bottom: true });
    for (const u of [-1.6, -0.55, 0.55, 1.6]) fbox(out, 'trim', F, u - 0.08, u + 0.08, y, y + 1.2, 1.18, 1.32, LINE);
    if (d === 3) for (const i of range(17)) fbox(out, 'trim', F, -1.5 + i * 0.1875 - 0.015, -1.5 + i * 0.1875 + 0.015, y, y + 1, 1.24, 1.27, LINE);
  } else stud(out, 'trim', F, -1.65, 1.65, y, y + 1.05, 0, 1.3, LINE, { top: false });
}

// ------------------------------------------------------------------------------------------------ the annexe of 1993

const LEFT = [51.4, 48.1],
  RIGHT = [67.8, 19.9],
  WIDE = Math.hypot(RIGHT[0] - LEFT[0], RIGHT[1] - LEFT[1]),
  AX = [(RIGHT[0] - LEFT[0]) / WIDE, (RIGHT[1] - LEFT[1]) / WIDE];
/** A plan point of the annexe: p along its street front, q back from it. */
const at = (p, q) => [LEFT[0] + AX[0] * p + AX[1] * q, LEFT[1] + AX[1] * p - AX[0] * q];
const DEEP = 29.6;
function annexe(out, d) {
  const W = WIDE,
    TOP = ANNEXE.top;
  const L0 = -2.6, // the gate at the Muscat Street end stands out
    R1 = W + 1.6;
  if (!d) {
    mould(out, 'wall', [at(0, 0), at(W, 0), at(W, DEEP), at(0, DEEP)], [[0, -1], [0, TOP + 0.4]], WALL, { top: true, topColor: DECK, topSlot: 'deck' });
    for (const [a, b] of [[L0, 5], [W - 5, R1]]) mould(out, 'wall', [at(a, 12.8), at(b, 12.8), at(b, 22), at(a, 22)], [[0, -1], [0, 14]], WALL, { top: true, topColor: DECK, topSlot: 'deck' });
    const F = wallFace(at(0, 0), at(W, 0));
    flat(out, 'glass', F, 1, W - 1, 3.2, 5.2, 0.08, rgb('8d857a'));
    flat(out, 'paint', F, 0.8, W - 0.8, 7.6, 9.6, 0.08, rgb('b9a78f'));
    for (const [a, b, n, tint] of [[9.2, 14.7, 1, SOLAR], [20.2, 14.7, -1, GREEN]]) face(out, 'tile', [[5.6, a, 12.5], [26.6, a, 12.5], [26.6, b, 15.2], [5.6, b, 15.2]].map(([p, q, y]) => { const [x, z] = at(p, q); return [x, y, z]; }), [-AX[1] * n, 1, AX[0] * n], tint);
  } else {
    lid(out, 'deck', [at(0, 0), at(W, 0), at(W, DEEP), at(0, DEEP)], TOP - 1, DECK);
    const pitch = W / 6,
      bays = range(6).map((i) => [(i + 0.5) * pitch, 1.68, [-1.3, 0, 1.3]]),
      lines = [0.42, ...range(5).map((i) => (i + 1) * pitch), W - 0.42];
    storeys(out, wallFace(at(0, 0), at(W, 0)), 0, W, bays, lines, ANNEXE, d, { ends: [1, 1] });
    storeys(out, wallFace(at(W, DEEP), at(0, DEEP)), 0, W, bays, lines, ANNEXE, Math.min(d, 2), { ends: [0, 0], hood: false });
    // Ends: two bays, the taller gate, and the last bay behind it.
    const E = wallFace(at(W, 0), at(W, 12.8));
    storeys(out, E, 0, E.length, [[2.95, 1.68, [-1.05, 1.05]], [8.1, 1.68, [-1.05, 1.05]]], [0.42, 5.5, 10.7], ANNEXE, d, { ends: [1, 0], pins: [5.5, 10.7] });
    const E2 = wallFace(at(W, 22), at(W, DEEP));
    storeys(out, E2, 0, E2.length, [[E2.length / 2, 1.68, [-1.05, 1.05]]], [E2.length - 0.42], ANNEXE, d, { hood: false, pins: [] });
    const G = wallFace(at(0, 12.8), at(0, 0)),
      g = G.length;
    storeys(out, G, 0, g, [[g - 2.95, 1.68, [-1.05, 1.05]], [g - 8.1, 1.68, [-1.05, 1.05]]], [g - 10.7, g - 5.5, g - 0.42], ANNEXE, d, { ends: [0, 1], pins: [g - 5.5] });
    const G2 = wallFace(at(0, DEEP), at(0, 22));
    storeys(out, G2, 0, G2.length, [[G2.length / 2, 1.68, [-1.05, 1.05]]], [0.42], ANNEXE, d, { hood: false, pins: [] });
    for (const [a, b] of [[L0, 5.2], [W - 5.2, R1]]) {
      const left = a < 0,
        ring = [at(a, 12.8), at(b, 12.8), at(b, 22), at(a, 22)],
        H = 13.6;
      lid(out, 'deck', ring, H - 0.05, DECK);
      faces(ring).forEach((F) => {
        const street = left ? Math.abs(F.normal[0] + AX[0]) < 0.01 : Math.abs(F.normal[0] - AX[0]) < 0.01,
          inner = left ? Math.abs(F.normal[0] - AX[0]) < 0.01 : Math.abs(F.normal[0] + AX[0]) < 0.01;
        const c = F.length / 2,
          big = { u: c, half: 1.7, low: 7.2, spring: 9, rise: 1.9 },
          door = { u: c, half: 1.5, low: 0, spring: 3, rise: 1.7 };
        if (!street) flat(out, 'wall', F, 0, F.length, inner ? TOP - 1 : -1.2, H, 0, WALL);
        else if (d === 3) { wall(out, 'wall', F, 0, F.length, -1.2, 6, [door], WALL); wall(out, 'wall', F, 0, F.length, 6, H, [big], WALL); }
        else flat(out, 'wall', F, 0, F.length, -1.2, H, 0, WALL);
        if (street) {
          interlace(out, F, c - 3, c + 3, 0.4, 12, 0.6, d);
          great(out, F, big, d, { lattice: 0.7 });
          const l = arch(door, 4);
          if (d === 3) { strip(out, 'wall', F, l, l, 0, -1, SHADE); pane(out, 'glass', F, l, -1, DARK); surround(out, 'trim', F, door, 0.18, 0.1, LINE, 4); } else pane(out, 'glass', F, arch(door, 1), 0.07, DARK);
        }
        if (d > 1) {
          for (const [y, h, q] of [[H, 0.3, 0.2], [12.4, 0.2, 0.12], ...(inner ? [] : [[7.4, 0.2, 0.16], [6.55, 0.16, 0.12]])]) stud(out, 'trim', F, 0, F.length, y - h, y, 0, q, LINE, { bottom: true });
        }
        merlons(out, shift(F, -0.08), 0.4, F.length - 0.4, H, d, 0.95);
        const [x, , z] = F.P(0.3, 0, -0.3);
        if (d > 1) block(out, 'wall', x - 0.3, z - 0.3, x + 0.3, z + 0.3, inner ? TOP - 1 : -1.2, H + 0.02, PALE);
        pinnacle(out, [x, z], H, 4.2, 0.32, d);
      });
    }
    // The green canopy on the roof terrace with its solar panels.
    const [p0, p1, q0, q1] = [5.6, 26.6, 9.8, 19.6],
      m = (q0 + q1) / 2,
      [eave, ridge] = [12.75, 15.2];
    const pt = (p, q, y) => { const [x, z] = at(p, q); return [x, y, z]; };
    for (const [e, k] of [[q0 - 0.6, 1], [q1 + 0.6, -1]]) {
      const n = [AX[1] * -k, 1, AX[0] * k];
      face(out, 'tile', [pt(p0, e, eave - 0.25), pt(p1, e, eave - 0.25), pt(p1, m, ridge), pt(p0, m, ridge)], n, GREEN);
      if (d > 1) face(out, 'tile', [pt(p0, e, eave - 0.45), pt(p1, e, eave - 0.45), pt(p1, m, ridge - 0.2), pt(p0, m, ridge - 0.2)], DOWN, rgb('d8d6ce'));
      if (d > 1) face(out, 'tile', [pt(p0, e, eave - 0.45), pt(p1, e, eave - 0.45), pt(p1, e, eave - 0.25), pt(p0, e, eave - 0.25)], [-AX[1] * -k, 0, AX[0] * k], PALE);
    }
    const slope = (t) => ridge - (ridge - eave + 0.25) * t + 0.12;
    const panels = d === 3 ? 12 : 1;
    for (const i of range(panels)) for (const j of range(d === 3 ? 4 : 1)) {
      const rows = d === 3 ? 4 : 1,
        a = p0 + 0.8 + ((p1 - p0 - 2.4) * i) / panels + (d === 3 ? 0.04 : 0),
        b = p0 + 0.8 + ((p1 - p0 - 2.4) * (i + 1)) / panels - (d === 3 ? 0.04 : 0),
        s = 0.1 + (0.72 * j) / rows + 0.006,
        t = 0.1 + (0.72 * (j + 1)) / rows - 0.006,
        q = (v) => m - (m - q0 + 0.6) * v;
      face(out, 'glass', [pt(a, q(t), slope(t)), pt(b, q(t), slope(t)), pt(b, q(s), slope(s)), pt(a, q(s), slope(s))], [0, 1, 0], SOLAR);
    }
    for (const p of [p0, p1]) {
      const F = p === p0 ? wallFace(at(p0 + 0.05, q1), at(p0 + 0.05, q0)) : wallFace(at(p1 - 0.05, q0), at(p1 - 0.05, q1)),
        l = F.length;
      if (d < 2) { face(out, 'wall', [F.P(0, TOP - 1, 0), F.P(l, TOP - 1, 0), F.P(l, eave, 0), F.P(l / 2, ridge - 0.1, 0), F.P(0, eave, 0)], outOf(F), PALE); continue; }
      for (const [a, b] of [[0, 1.5], [l - 1.5, l]]) stud(out, 'wall', F, a, b, TOP - 1, eave, -0.25, 0, PALE);
      for (const s of SIDES) face(out, 'wall', [F.P(l / 2 + (s * l) / 2, eave - 0.7, 0), F.P(l / 2 + (s * l) / 2, eave, 0), F.P(l / 2, ridge - 0.15, 0), F.P(l / 2, ridge - 0.95, 0)], outOf(F), PALE);
    }
    const N = d === 3 ? 18 : 9;
    for (const q of [q0, q1]) for (const i of range(N)) { const [x, z] = at(p0 + 0.5 + ((p1 - p0 - 1) * i) / (N - 1), q); if (d > 1) block(out, 'wall', x - 0.12, z - 0.12, x + 0.12, z + 0.12, TOP - 1, eave - 0.3, PALE, { top: false }); }
    if (d === 1) for (const q of [q0]) flat(out, 'wall', wallFace(at(p0, q), at(p1, q)), 0, p1 - p0, TOP - 1, eave - 0.3, 0, SHADE);
  }
}

function build(out, d) {
  hall(out, d);
  gate(out, 0, d);
  gate(out, 1, d);
  for (const p of TOWERS) minaret(out, p, d);
  porch(out, d);
  annexe(out, d);
}

const wrap = (d, maxTriangles) => layered(outward((out) => build(out, d), { maxTriangles }), { over: ['deck', 'wall', 'trim', 'paint', 'glass', 'gold', 'tile'] });
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildStreet = wrap(2, 16000);
export const buildCloseup = wrap(3, 64000);
