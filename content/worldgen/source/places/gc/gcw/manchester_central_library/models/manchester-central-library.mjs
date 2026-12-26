/**
 * Manchester Central Library (E. Vincent Harris, 1930 to 1934): a Portland-stone drum on two
 * rusticated storeys, a screen of free-standing Tuscan columns in front of the set-back upper floors,
 * an attic, and a ring of leaded roof that reads as a dome from the street. A Corinthian portico with
 * square corner piers and four round columns faces St Peter's Square.
 *
 * Frame: the drum's middle is the origin, +Z runs out through the portico, Y = 0 is the pavement.
 * Plan sizes are the mapped OpenStreetMap parts; heights come from an open photograph solved against
 * that plan (see reference-rights/open-review.md).
 */
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  roundArch,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.88 },
  wall: { slot: 'wall', graph: 'stone_limestone', roughness: 0.86 },
  trim: { slot: 'trim', graph: 'concrete_panel', roughness: 0.82 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.79 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.26 },
};

const STONE = rgb('d6cbb6'),
  PALE = rgb('e0d6c2'),
  SHADE = rgb('c3b8a3'),
  DEEP = rgb('99917f'),
  WEATHERED = rgb('8f897b'),
  PAVING = rgb('b1aa9b'),
  LEAD = rgb('868d92'),
  SASH = rgb('ebe7dc'),
  GLASS = rgb('3f4a52'),
  DARK = rgb('2c3032');

const DEG = Math.PI / 180;
/** The street axis stands 2 degrees off the mapped +Z, through the middle of the portico. */
const AXIS = 2;
const PORTICO = 0.98;

/** A flat facade touching the circle of radius r at `turn` degrees from the street axis; u = 0 there. */
const tangent = (turn, r) => {
  const a = (AXIS + turn) * DEG;
  return facade([Math.sin(a) * r, Math.cos(a) * r], [Math.cos(a), -Math.sin(a)]);
};
const at = (r, y, i, n) => {
  const a = (i / n) * Math.PI * 2;
  return [Math.sin(a) * r, y, Math.cos(a) * r];
};

/** Rings [radius, y] joined into one turned profile, bottom to top, outside faces out. */
function turned(out, slot, full, n, color) {
  // From a block away the small steps of a moulding are one slope: keep every second ring of a long one.
  const profile = n === 30 && full.length > 4 ? full.filter((_, i) => i % 2 === 0 || i === full.length - 1) : full;
  for (let j = 0; j + 1 < profile.length; j++) {
    const [r, y] = profile[j],
      [R, Y] = profile[j + 1];
    for (let i = 0; i < n; i++) quad4(out, slot, at(r, y, i, n), at(r, y, i + 1, n), at(R, Y, i + 1, n), at(R, Y, i, n), color);
  }
}

/** A pane with an arched or flat head, its raised surround and white glazing bars. */
function sash(out, F, u, low, width, high, detail, { round = false, bars = [2, 3], frame = 0.24, glass = GLASS, sashes = SASH, surround = PALE, sill = true } = {}) {
  const half = width / 2;
  const spring = round ? high - half : high;
  const head = round ? roundArch(half, detail === 2 ? 6 : detail === 1 ? 4 : 2) : [[-half, 0], [half, 0]];
  const path = [[u - half, low], ...(round ? head : []).map(([a, y]) => [u + a, spring + y]), ...(round ? [] : [[u - half, high], [u + half, high]]), [u + half, low]];
  const ring = [path[0], path.at(-1), ...path.slice(1, -1).reverse()].filter((p, i, all) => i === 0 || Math.hypot(p[0] - all[i - 1][0], p[1] - all[i - 1][1]) > 1e-4);
  fan(out, 'glass', ring.map(([a, y]) => F.P(a, y, 0.06)), glass);
  if (detail < 2) return;
  for (let i = 1; i <= bars[0]; i++) {
    const x = u - half + (width * i) / (bars[0] + 1);
    const top = round ? spring + Math.sqrt(half ** 2 - (x - u) ** 2) - 0.03 : high;
    quad4(out, 'trim', F.P(x - 0.05, low, 0.1), F.P(x + 0.05, low, 0.1), F.P(x + 0.05, top, 0.1), F.P(x - 0.05, top, 0.1), sashes);
  }
  for (let i = 1; i <= bars[1]; i++) {
    const y = low + ((spring - low) * i) / (bars[1] + (round ? 0 : 1));
    quad4(out, 'trim', F.P(u - half, y - 0.05, 0.1), F.P(u + half, y - 0.05, 0.1), F.P(u + half, y + 0.05, 0.1), F.P(u - half, y + 0.05, 0.1), sashes);
  }
  if (frame > 0)
    for (let i = 0; i + 1 < path.length; i++) {
      const [a, y] = path[i],
        [b, Y] = path[i + 1];
      const L = Math.hypot(b - a, Y - y);
      if (L < 1e-4) continue;
      const out2 = ([x, h]) => (round && h > spring + 1e-6 ? [u + (x - u) * (1 + frame / half), spring + (h - spring) * (1 + frame / half)] : [x + Math.sign(x - u) * frame, h >= high - 1e-6 && !round ? h + frame : h]);
      const [A, B] = [out2([a, y]), out2([b, Y])];
      quad4(out, 'trim', F.P(a, y, 0.17), F.P(b, Y, 0.17), F.P(...B, 0.17), F.P(...A, 0.17), surround);
      quad4(out, 'trim', F.P(a, y, 0), F.P(b, Y, 0), F.P(b, Y, 0.17), F.P(a, y, 0.17), surround);
      quad4(out, 'trim', F.P(...A, 0.17), F.P(...B, 0.17), F.P(...B, 0), F.P(...A, 0), surround);
    }
  if (sill) fbox(out, 'trim', F, u - half - 0.3, u + half + 0.3, low - 0.22, low, -0.1, 0.26, surround, { bottom: true });
}

/** A flat wall u0..u1, y0..y1 at depth d with one round-headed hole of half width h and crown at `high`. */
function archWall(out, slot, F, [u0, u1], [y0, y1], u, h, low, high, d, back, color, steps) {
  const spring = high - h;
  const arc = roundArch(h, steps).map(([a, y]) => [u + a, spring + y]);
  const flat = (a, b, y, Y) => quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
  flat(u0, u - h, y0, y1);
  flat(u + h, u1, y0, y1);
  if (low > y0 + 0.01) flat(u - h, u + h, y0, low);
  const jambs = [[u - h, low], ...arc, [u + h, low]];
  for (let i = 0; i + 1 < arc.length; i++) {
    const [a, y] = arc[i],
      [b, Y] = arc[i + 1];
    quad4(out, slot, F.P(a, y, d), F.P(b, Y, d), F.P(b, y1, d), F.P(a, y1, d), color);
  }
  for (let i = 0; i + 1 < jambs.length; i++) {
    const [a, y] = jambs[i],
      [b, Y] = jambs[i + 1];
    quad4(out, slot, F.P(a, y, back), F.P(b, Y, back), F.P(b, Y, d), F.P(a, y, d), color);
  }
  return jambs;
}

// The drum, storey by storey.
const FLOOR = 16,
  SOFFIT = 22;
const COLUMN_RING = 30.75;
const BACK = 29;
/** Eleven columns stand towards the square between two niches; nineteen run round each flank. */
const STEP = 5.6;
const NICHE = 32.9;
const columnsAt = [
  ...Array.from({ length: 11 }, (_, i) => (i - 5) * STEP),
  ...[-1, 1].flatMap((s) => Array.from({ length: 19 }, (_, i) => s * (NICHE + 5.5 + (i * (180 - 2 * (NICHE + 5.5))) / 18))),
  ...Array.from({ length: 11 }, (_, i) => 180 + (i - 5) * STEP),
];
const nichesAt = [NICHE, -NICHE, 180 - NICHE, 180 + NICHE];
/** The bays between neighbouring columns, where the windows of the upper floors stand. */
const baysAt = [
  ...Array.from({ length: 10 }, (_, i) => (i - 4.5) * STEP),
  ...[-1, 1].flatMap((s) => Array.from({ length: 18 }, (_, i) => s * (NICHE + 5.5 + ((i + 0.5) * (180 - 2 * (NICHE + 5.5))) / 18))),
  ...Array.from({ length: 10 }, (_, i) => 180 + (i - 4.5) * STEP),
];
/** The two lower storeys: 33 windows from beside the portico round to the back. */
const lowerAt = Array.from({ length: 33 }, (_, i) => 31.3 + (i * (360 - 62.6)) / 32);

function drum(out, detail) {
  const n = [20, 30, 48][detail];
  if (detail === 0) {
    turned(out, 'wall', [[31.7, -2.8], [31.7, FLOOR]], n, STONE);
    turned(out, 'trim', [[31.7, FLOOR], [BACK, FLOOR]], n, SHADE);
  } else {
    turned(out, 'base', [[32, -2.8], [32, 1.1], [31.6, 1.35]], n, SHADE);
    turned(out, 'wall', [[31.6, 1.35], [31.6, 13.5]], n, STONE);
    turned(out, 'trim', [[31.6, 13.5], [31.8, 13.55], [31.8, 14.75], [32.15, 14.95], [32.15, 15.25], [31.7, 15.35], [31.7, FLOOR], [BACK, FLOOR]], n, PALE);
  }
  // The upper floors stand 2 m behind the columns, in their shadow.
  turned(out, 'wall', [[BACK, FLOOR], [BACK, SOFFIT]], n, detail === 0 ? DEEP : SHADE);
  turned(out, 'trim', detail === 0 ? [[BACK, SOFFIT], [31.4, SOFFIT], [32.8, 23.2]] : [[BACK, SOFFIT], [31.35, SOFFIT], [31.35, 22.85], [32.1, 23], [32.9, 23.25], [32.9, 23.5]], n, PALE);
  // A weathered parapet, a second wall set back on it, then the leaded roof: a ring with a sunken middle.
  turned(out, 'wall', detail === 0 ? [[32.8, 23.2], [31.5, 25.4], [28.6, 25.4]] : [[32.9, 23.5], [31.55, 23.75], [31.55, 25.25], [31.7, 25.3], [31.7, 25.5], [31, 25.5], [28.6, 25.35]], n, WEATHERED);
  turned(out, 'trim', detail === 0 ? [[28.6, 25.4], [28.6, 28.2]] : [[28.6, 25.35], [28.6, 27.7], [29, 27.85], [29, 28.2], [28.5, 28.3]], n, STONE);
  turned(out, 'roof', detail === 0 ? [[28.6, 28.2], [24.3, 32.1], [21.2, 28.9]] : [[28.5, 28.3], [26.4, 30.7], [24.3, 32.1], [23.9, 32.1], [21.2, 28.9], [19.8, 28.9]], n, LEAD);
  // Over the reading room a shallow lead dome rises to a glazed eye that the ring hides from the street.
  turned(out, 'roof', detail === 0 ? [[21.2, 28.9], [6.85, 30.7]] : [[19.8, 28.9], [13.5, 30.1], [6.85, 30.75]], n, LEAD);
  const eye = [8, 12, 24][detail];
  turned(out, 'trim', [[6.85, 30.6], [6.85, 31.5], [6.3, 31.55]], eye, PALE);
  fan(out, 'glass', Array.from({ length: eye }, (_, i) => at(6.35, 31.56, i, eye)), rgb('6d7c84'));
}

function column(out, turn, detail) {
  const a = (AXIS + turn) * DEG;
  const c = [Math.sin(a) * COLUMN_RING, Math.cos(a) * COLUMN_RING];
  const y = FLOOR;
  if (detail < 2) {
    lathe(out, 'wall', c, [[y, 0.5, 0.5], [SOFFIT, 0.45, 0.45]].map(([h, a, b]) => (detail === 0 ? [h, a * 1.7, b * 1.7] : [h, a, b])), detail === 0 ? 3 : 5, PALE, { capTop: false, rotation: -a });
    return;
  }
  lathe(out, 'wall', c, [[y, 0.64, 0.64], [y + 0.36, 0.5, 0.5], [y + 5.35, 0.42, 0.42], [y + 5.6, 0.56, 0.56]], 8, PALE, { capTop: false });
  const F = tangent(turn, COLUMN_RING);
  fbox(out, 'trim', F, -0.6, 0.6, y + 5.6, SOFFIT, -0.6, 0.6, PALE, { bottom: true });
}

/** A solid bay between two groups of columns: pilaster edges, an arched niche and a plain tablet. */
function nicheBay(out, turn, detail) {
  const F = tangent(turn, 0);
  const d = 31.25,
    back = BACK - 0.6;
  if (detail === 0) {
    fbox(out, 'wall', F, -2, 2, FLOOR, SOFFIT, back, d, STONE);
    return;
  }
  const w = 2.05;
  for (const s of [-1, 1]) quad4(out, 'wall', F.P(s * w, FLOOR, s < 0 ? back : d), F.P(s * w, FLOOR, s < 0 ? d : back), F.P(s * w, SOFFIT, s < 0 ? d : back), F.P(s * w, SOFFIT, s < 0 ? back : d), STONE);
  const steps = detail === 2 ? 8 : 4;
  const hole = archWall(out, 'wall', F, [-w, w], [FLOOR, SOFFIT], 0, 0.95, FLOOR + 0.35, 19.75, d, d - 0.75, STONE, steps);
  fan(out, 'wall', [hole[0], hole.at(-1), ...hole.slice(1, -1).reverse()].map(([u, y]) => F.P(u, y, d - 0.75)), SHADE);
  if (detail < 2) return;
  for (const s of [-1, 1]) fbox(out, 'trim', F, s * 1.72 - 0.33, s * 1.72 + 0.33, FLOOR, SOFFIT, d, d + 0.14, PALE);
  const arc = roundArch(0.95, 8).map(([u, y]) => [u, 18.8 + y]);
  for (let i = 0; i + 1 < arc.length; i++) {
    const wide = ([u, y]) => [u * 1.28, 18.8 + (y - 18.8) * 1.28];
    quad4(out, 'trim', F.P(...arc[i], d + 0.1), F.P(...arc[i + 1], d + 0.1), F.P(...wide(arc[i + 1]), d + 0.1), F.P(...wide(arc[i]), d + 0.1), PALE);
    quad4(out, 'trim', F.P(...wide(arc[i]), d + 0.1), F.P(...wide(arc[i + 1]), d + 0.1), F.P(...wide(arc[i + 1]), d), F.P(...wide(arc[i]), d), PALE);
  }
  for (const s of [-1, 1]) fbox(out, 'trim', F, s * 1.12 - 0.27, s * 1.12 + 0.27, 18.6, 18.82, d, d + 0.12, PALE, { bottom: true });
  fbox(out, 'trim', F, -0.75, 0.75, 20.5, 21.1, d, d + 0.08, PALE, { bottom: true });
}

function windows(out, detail) {
  for (const turn of lowerAt) {
    // The skyline drum has twenty sides, so its windows stand clear of the corners between them.
    const F = tangent(turn, detail === 0 ? 31.75 : 31.6);
    if (Math.abs(Math.abs(((turn + 540) % 360) - 180) - 90) > 5) sash(out, F, 0, 2.1, 2.3, 6.1, detail, { round: true, bars: [3, 4], frame: 0.42 });
    if (detail > 0) sash(out, F, 0, 8, 1.9, 10.7, detail, { bars: [2, 4], frame: 0.3 });
  }
  // From the skyline the windows behind the columns are only the shade of the wall there.
  for (const turn of detail === 0 ? [] : baysAt) {
    const F = tangent(turn, BACK);
    const wide = Math.abs(((turn + 540) % 360) - 180) < 30 ? 1.9 : 1.5;
    sash(out, F, 0, 19.45, wide, 21.7, detail, { bars: [2, 3], frame: 0, sill: false });
    if (detail > 0) sash(out, F, 0, 16.25, wide, 17.35, detail, { bars: [2, 1], frame: 0, sill: false });
  }
}

/** The low stone porches of the side doors, on the mapped plan. */
function sideDoors(out, detail) {
  for (const [s, z] of [[-1, 0.35], [1, -0.72]]) {
    const F = facade([s * 33, z], [0, -s]);
    fbox(out, 'wall', F, -2.62, 2.62, -2.8, 5.75, -2.4, 0, STONE);
    if (detail === 0) continue;
    fbox(out, 'trim', F, -2.85, 2.85, 5.75, 6.15, -2.4, 0.24, PALE, { bottom: true });
    sash(out, F, 0, 0.1, 2.2, 4.4, detail, { round: true, bars: [1, 1], frame: 0.3, glass: DARK, sashes: WEATHERED, sill: false });
  }
}

// The portico.
const [X0, X1] = [-9.2, 11.2],
  FRONT = 42.15,
  WALL = 34.35;
const CAPITAL = 10.5,
  LINTEL = 12,
  FLOOR_IN = 0.85;
const roundColumns = [-4.49, -0.68, 3.16, 6.99];

/** A Corinthian capital: a flaring bell with two rows of leaves under a thin abacus. */
function capital(out, [x, z], r, detail, square) {
  if (square) {
    const box = (h, y, Y, color) => abox(out, 'trim', [x - h, y, z - h], [x + h, Y, z + h], color);
    box(r + 0.04, CAPITAL, CAPITAL + 0.12, PALE);
    box(r + 0.1, CAPITAL + 0.12, CAPITAL + 0.7, SHADE);
    box(r + 0.2, CAPITAL + 0.7, CAPITAL + 1.24, SHADE);
  } else
    lathe(out, 'trim', [x, z], [[CAPITAL, r + 0.06, r + 0.06], [CAPITAL + 0.12, r + 0.06, r + 0.06], [CAPITAL + 0.14, r - 0.02, r - 0.02], [CAPITAL + 0.7, r + 0.08, r + 0.08], [CAPITAL + 1.25, r + 0.3, r + 0.3]], detail === 2 ? 16 : 8, SHADE, { capTop: false });
  const top = square ? r + 0.32 : r + 0.4;
  abox(out, 'trim', [x - top, CAPITAL + 1.24, z - top], [x + top, LINTEL, z + top], PALE);
  if (detail < 2) return;
  for (const [tier, y, reach] of [[0, CAPITAL + 0.14, 0.16], [1, CAPITAL + 0.6, 0.26]])
    for (let i = 0; i < 8; i++) {
      const a = ((i + tier / 2) * Math.PI) / 4;
      const c = Math.cos(a),
        s = Math.sin(a);
      const stretch = square ? 1 / Math.max(Math.abs(c), Math.abs(s)) : 1;
      const F = facade([x + c * r * stretch, z + s * r * stretch], [-s, c].map((v) => -v));
      const lean = (h, d) => [F.P(-0.17, y + h, d), F.P(0.17, y + h, d)];
      const [a0, b0] = lean(0, 0.02),
        [a1, b1] = lean(0.42, reach + 0.05),
        [a2, b2] = lean(0.56, reach + 0.16),
        [a3, b3] = lean(0.44, reach + 0.18);
      quad4(out, 'trim', a0, b0, b1, a1, PALE);
      quad4(out, 'trim', a1, b1, b3, a3, SHADE);
      quad4(out, 'trim', a3, b3, b2, a2, PALE);
      quad4(out, 'trim', b1, a1, a2, b2, PALE);
    }
}

function portico(out, detail) {
  // The block that joins the drum: plain ashlar under its own cornice, a little higher than the portico's.
  const block = [[-13.3, 27.7], [15.25, 27.7], [15.25, WALL], [-13.3, WALL]];
  const grown = (ring, d) => ring.map(([x, z]) => [x + (x < 0 ? -d : d), z > 30 ? z + d : z]);
  extrude(out, 'wall', block, -2.8, 14.05, STONE, { topSlot: 'roof', topColor: LEAD });
  extrude(out, 'trim', grown(block, detail === 0 ? 0.6 : 0.35), 14, 14.4, PALE, { bottom: true });
  if (detail > 0) {
    extrude(out, 'trim', grown(block, 0.85), 14.4, 14.75, PALE, { bottom: true });
    extrude(out, 'base', grown(block, 0.18), -2.8, 0.75, SHADE);
    extrude(out, 'trim', grown(block, 0.1), 12.15, 12.45, PALE, { bottom: true });
  }
  extrude(out, 'roof', grown(block, detail === 0 ? 0.6 : 0.85), detail === 0 ? 14.4 : 14.75, 15.15, WEATHERED);

  // Entablature and roof on the columns.
  const cap = [[X0, WALL - 0.1], [X1, WALL - 0.1], [X1, FRONT], [X0, FRONT]];
  extrude(out, 'wall', cap, LINTEL, 13.75, STONE, { bottom: true });
  extrude(out, 'trim', grown(cap, detail === 0 ? 0.7 : 0.4), 13.7, 14.05, PALE, { bottom: true });
  if (detail > 0) {
    extrude(out, 'trim', grown(cap, 0.85), 14.05, 14.35, PALE, { bottom: true });
    extrude(out, 'trim', grown(cap, 0.08), 12.72, 12.95, PALE, { bottom: true });
  }
  extrude(out, 'roof', grown(cap, detail === 0 ? 0.7 : 0.85), detail === 0 ? 14.05 : 14.35, 14.62, WEATHERED);

  // Steps rise between and behind the columns to the doors.
  extrude(out, 'base', [[X0 + 0.1, WALL - 0.1], [X1 - 0.1, WALL - 0.1], [X1 - 0.1, FRONT], [X0 + 0.1, FRONT]], -2.8, detail === 0 ? 0.5 : 0.08, PAVING);
  if (detail > 0)
    for (let i = 0; i < 5; i++) extrude(out, 'base', [[X0 + 0.15, WALL - 0.1], [X1 - 0.15, WALL - 0.1], [X1 - 0.15, 40.75 - i * 0.36], [X0 + 0.15, 40.75 - i * 0.36]], 0.05, 0.17 * (i + 1), PAVING);

  // Square piers on the corners, four round columns between them.
  const z = FRONT - 0.7;
  for (const x of [X0 + 0.7, X1 - 0.7]) {
    abox(out, 'wall', [x - 0.68, detail === 0 ? -0.2 : 0.7, z - 0.68], [x + 0.68, detail === 0 ? LINTEL : CAPITAL, z + 0.68], STONE, { bottom: false });
    if (detail === 0) continue;
    abox(out, 'base', [x - 0.92, -2.8, z - 0.92], [x + 0.92, 0.45, z + 0.92], SHADE, { bottom: false });
    abox(out, 'trim', [x - 0.8, 0.45, z - 0.8], [x + 0.8, 0.72, z + 0.8], PALE, { bottom: false });
    capital(out, [x, z], 0.68, detail, true);
  }
  for (const x of roundColumns) {
    if (detail === 0) {
      lathe(out, 'wall', [x, z], [[-0.2, 0.62, 0.62], [LINTEL, 0.6, 0.6]], 6, STONE, { capTop: false });
      continue;
    }
    abox(out, 'base', [x - 0.9, -2.8, z - 0.9], [x + 0.9, 0.42, z + 0.9], SHADE, { bottom: false });
    lathe(out, 'wall', [x, z], detail === 2 ? [[0.4, 0.84, 0.84], [0.62, 0.84, 0.84], [0.68, 0.7, 0.7], [0.84, 0.74, 0.74], [0.9, 0.62, 0.62], [4.2, 0.61, 0.61], [CAPITAL, 0.53, 0.53]] : [[0.4, 0.66, 0.66], [CAPITAL, 0.54, 0.54]], detail === 2 ? 16 : 8, STONE, { capTop: false });
    capital(out, [x, z], 0.53, detail, false);
  }

  // Each end is closed by a wall with a round arch, its spandrels carved between the capitals.
  if (detail > 0)
    for (const s of [-1, 1]) {
      const F = facade([s < 0 ? X0 + 0.02 : X1 - 0.02, 0], [0, -s]);
      const G = facade([s < 0 ? X0 + 1.18 : X1 - 1.18, 0], [0, s]);
      const span = (a, b) => (s < 0 ? [a, b] : [-b, -a]);
      const mid = s < 0 ? 38.75 : -38.75;
      const steps = detail === 2 ? 10 : 4;
      archWall(out, 'wall', F, span(WALL - 0.05, 40.85), [0.05, LINTEL + 0.02], mid, 1.95, 0.05, 10.15, 0, -1.16, STONE, steps);
      archWall(out, 'wall', G, span(WALL - 0.05, 40.85).map((v) => -v).reverse(), [0.05, LINTEL + 0.02], -mid, 1.95, 0.05, 10.15, 0, -0.01, STONE, steps);
      if (detail < 2) continue;
      const arc = roundArch(1.95, 10).map(([u, y]) => [mid + u, 8.2 + y]);
      const wide = ([u, y]) => [mid + (u - mid) * 1.22, 8.2 + (y - 8.2) * 1.22];
      for (let i = 0; i + 1 < arc.length; i++) {
        quad4(out, 'trim', F.P(...arc[i], 0.12), F.P(...arc[i + 1], 0.12), F.P(...wide(arc[i + 1]), 0.12), F.P(...wide(arc[i]), 0.12), PALE);
        quad4(out, 'trim', F.P(...wide(arc[i]), 0.12), F.P(...wide(arc[i + 1]), 0.12), F.P(...wide(arc[i + 1]), 0), F.P(...wide(arc[i]), 0), PALE);
      }
      for (const e of [-1, 1]) {
        fbox(out, 'trim', F, mid + e * 2.2 - 0.3, mid + e * 2.2 + 0.3, 7.75, 8.2, 0, 0.2, PALE, { bottom: true });
        const [a, b] = e < 0 ? [mid - 4.3, mid - 1.5] : [mid + 1.5, mid + (s < 0 ? 2.05 : 4.3)];
        if (e < 0 && s > 0) fbox(out, 'trim', F, mid - 2.05, mid - 1.5, 10.55, LINTEL, 0, 0.1, SHADE, { bottom: true });
        else fbox(out, 'trim', F, a, b, 10.55, LINTEL, 0, 0.1, SHADE, { bottom: true });
      }
      fbox(out, 'trim', F, mid - 0.36, mid + 0.36, 10.05, LINTEL, 0, 0.3, PALE, { bottom: true });
    }

  // Behind the columns: five tall windows, with the doors under the middle three.
  const D = facade([0, WALL], [1, 0]);
  const bays = [-6.5, -2.55, 1.24, 5.08, 8.75];
  for (const [i, x] of bays.entries()) {
    sash(out, D, x, 5.2, 2.3, 10.5, detail, { bars: [3, 6], frame: 0.2, glass: DARK, sashes: rgb('4a4f50'), surround: PALE });
    if (detail > 0 && i > 0 && i < 4) sash(out, D, x, FLOOR_IN, 1.7, 4.1, detail, { bars: [1, 1], frame: 0.25, glass: DARK, sashes: rgb('4a4f50'), sill: false });
  }
  if (detail === 2) fbox(out, 'trim', D, X0 + 0.1, X1 - 0.1, 4.55, 4.8, 0, 0.14, PALE, { bottom: true });
}

function build(sink, detail) {
  const out = withFootprintCaps(sink);
  drum(out, detail);
  for (const [i, turn] of columnsAt.entries()) if (detail > 0 || i % 2 === 0) column(out, turn, detail);
  for (const turn of nichesAt) nicheBay(out, turn, detail);
  windows(out, detail);
  sideDoors(out, detail);
  portico(out, detail);
  // The flagpole on the attic over the portico.
  if (detail > 0) abox(out, 'trim', [PORTICO - 0.08, 25.4, 29.9], [PORTICO + 0.08, 34.6, 30.06], SASH, { bottom: false });
  // Two housings on the inner edge of the roof ring, as mapped.
  for (const s of [-1, 1]) extrude(out, 'wall', outwardRing([[0.2 - 1.8, s * 19.6 - 1.75], [0.2 + 1.8, s * 19.6 - 1.75], [0.2 + 1.8, s * 19.6 + 1.75], [0.2 - 1.8, s * 19.6 + 1.75]]), 28.4, 31.3, STONE, { topSlot: 'roof', topColor: LEAD });
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
