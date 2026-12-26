/**
 * Copenhagen Opera House (Operaen), Henning Larsen, 2004, on the Dokøen in Copenhagen's inner harbour.
 *
 * Frame (footprint.json): +Z is the main front, towards the harbour, Amalienborg and the Marble Church;
 * +X is the south side. The roof plate, the stage tower and the wings follow the mapped parts. Heights are
 * measured in a square-on photograph against the mapped widths of the roof (88.6 m) and tower (35 m).
 * What you see is five things: two limestone wings with broken ribbon windows, the bulging glass foyer
 * with its steel bands between them, a recessed glass storey, the great flat roof with its swept
 * underside, and the box of the stage tower on top.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.92 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.5 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.75 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.7 },
};

const STONE = rgb('c9bda6'),
  TINTS = [rgb('c9bda6'), rgb('c2b59c'), rgb('d0c5b0'), rgb('bdb198')],
  REVEAL = rgb('9f957f'),
  GRANITE = rgb('b9b1a3'),
  GRANITE2 = rgb('aea698'),
  SOFFIT = rgb('d0d6de'), // pale grey sheet; ground light turns it brown when it is drawn neutral
  SOFFIT2 = rgb('a7acb3'),
  JOINT = rgb('8b9198'),
  FASCIA = rgb('ccd0d2'),
  ROOF = rgb('72767d'),
  ROOF2 = rgb('666a71'),
  STRIP = rgb('a3abb1'),
  TOWER = rgb('b9bdbf'),
  TOWER2 = rgb('a6abae'),
  STEEL = rgb('c8c4bc'),
  DARK = rgb('4d4a47'),
  COLUMN = rgb('6b6762'),
  GLASS = rgb('5b686f'),
  GLASS2 = rgb('6d7b82'),
  WARM = rgb('5f5753'),
  MILK = rgb('a4b3b9'),
  GREEN = rgb('4f7a78'),
  PALE = rgb('d9d6cf');

const pick = (detail, ...values) => values[detail];
const hash = (a, b = 0) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
/** A quad whose corners may coincide, as where the underside runs out into a corner of the roof. */
const sheet = (out, slot, points, color) => {
  const list = points.filter((p, i) => {
    const q = points[(i + 1) % points.length];
    return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) > 1e-4;
  });
  if (list.length === 4) quad4(out, slot, ...list, color);
  else if (list.length === 3) tri(out, slot, ...list, color);
};
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

const EDGE = 44.3,
  FRONT = 68.2,
  BACK = -84.9,
  SIDE = 44.2,
  WALL = 8, // front of the stone wings
  WING = 17.1, // top of the stone
  OVER = 3.7, // underside of the upper storeys over the set-back ground floor
  TOP = 24.15,
  RIM = 23.65,
  CREST = 40;
const SOUTH_END = -79.2,
  NORTH_END = -50;

/* ------------------------------------------------------------------ the foyer */

/** The plan of the foyer: a flat-fronted oval between the wings, moved in or out by `offset`. */
function oval(offset, count) {
  const a = 32.3 + offset,
    b = 34 + offset,
    fine = [];
  for (let i = 0; i <= 240; i++) {
    const t = -Math.PI / 2 + (Math.PI * i) / 240;
    const s = Math.sin(t),
      c = Math.max(0, Math.cos(t));
    fine.push([a * Math.sign(s) * Math.pow(Math.abs(s), 0.8), WALL + b * Math.pow(c, 0.8)]);
  }
  const lengths = [0];
  for (let i = 1; i < fine.length; i++)
    lengths.push(
      lengths[i - 1] + Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1]),
    );
  const total = lengths.at(-1),
    points = [];
  for (let k = 0, i = 1; k <= count; k++) {
    const want = (total * k) / count;
    while (i < fine.length - 1 && lengths[i] < want) i++;
    const f = (want - lengths[i - 1]) / (lengths[i] - lengths[i - 1]);
    points.push([
      fine[i - 1][0] + (fine[i][0] - fine[i - 1][0]) * f,
      fine[i - 1][1] + (fine[i][1] - fine[i - 1][1]) * f,
    ]);
  }
  return points;
}

/** How far the glass wall stands in from its widest line at each height: it swells towards the top. */
const BULGE = [
  [3.2, -1.95],
  [4.5, -1.8],
  [8, -1],
  [12, -0.4],
  [15.2, 0],
  [17.3, -0.5],
  [18.4, -1],
  [19.6, -1.6],
];
function bulge(y) {
  for (let i = 1; i < BULGE.length; i++)
    if (y <= BULGE[i][0]) {
      const [y0, a] = BULGE[i - 1],
        [y1, b] = BULGE[i];
      return a + ((b - a) * (y - y0)) / (y1 - y0);
    }
  return BULGE.at(-1)[1];
}

/** A band of quads between two plans of equal count, facing out of the foyer. */
function skirt(out, slot, low, y, high, Y, color) {
  for (let i = 0; i + 1 < low.length; i++)
    quad4(
      out,
      slot,
      [low[i][0], y, low[i][1]],
      [low[i + 1][0], y, low[i + 1][1]],
      [high[i + 1][0], Y, high[i + 1][1]],
      [high[i][0], Y, high[i][1]],
      typeof color === 'function' ? color(i) : color,
    );
}

function foyer(out, detail) {
  const n = pick(detail, 10, 14, 22, 44);
  const at = (offset) => oval(offset, n);
  // Ground floor: glass set back under the overhang.
  skirt(out, 'glass', at(-5), 0, at(-5), 3.25, GLASS);
  skirt(out, 'steel', at(-5), 3.21, at(-1.95), 3.2, SOFFIT2); // the ceiling over the entrance
  // The rim at the foot of the glass wall.
  skirt(out, 'steel', at(-1.95), 3.2, at(-1.8), 4.5, STEEL);
  // Glass, swelling outward, then in again to the terrace.
  const rows = pick(
    detail,
    [4.5, 10, 15.2, 18.4],
    [4.5, 8, 12, 15.2, 18.4],
    [4.5, 6.8, 9.1, 11.5, 13.8, 15.2, 17.3, 18.4],
    Array.from({ length: 13 }, (_, i) => (i === 12 ? 18.4 : 4.5 + i * 1.16)),
  );
  for (let r = 0; r + 1 < rows.length; r++)
    skirt(out, 'glass', at(bulge(rows[r]) - 0.35), rows[r], at(bulge(rows[r + 1]) - 0.35), rows[r + 1], (i) => {
      if (detail < 2) return r === 2 ? GLASS2 : GLASS;
      const v = hash(Math.floor(i / 2) + 1, r + 3);
      return v < 0.22 ? WARM : v > 0.7 ? GLASS2 : GLASS;
    });
  // Twelve steel bands.
  for (let k = 0; k <= 11; k++) {
    if (detail === 0 && k % 3 !== 1) continue;
    if (detail === 1 && k % 2) continue;
    const y = 5.45 + k * 1.16,
      h = pick(detail, 0.6, 0.5, 0.38, 0.36);
    const o = bulge(y + h / 2) + 0.12;
    const edge = at(o);
    skirt(out, 'steel', edge, y, edge, y + h, STEEL);
    if (detail === 3) {
      const inner = at(o - 0.5);
      skirt(out, 'steel', edge, y + h, inner, y + h, STEEL);
      skirt(out, 'steel', inner, y, edge, y, DARK);
    }
  }
  if (detail >= 2) {
    // Mullions, one to every second panel at close range.
    const step = detail === 3 ? 2 : 2;
    const plans = rows.map((y) => at(bulge(y) - 0.2));
    for (let i = step; i < n; i += step)
      for (let r = 0; r + 1 < rows.length; r++) {
        const [x0, z0] = plans[r][i],
          [x1, z1] = plans[r + 1][i];
        const before = plans[r][i - 1],
          after = plans[r][i + 1];
        const len = Math.hypot(after[0] - before[0], after[1] - before[1]) || 1,
          tx = ((after[0] - before[0]) / len) * 0.09,
          tz = ((after[1] - before[1]) / len) * 0.09;
        quad4(out, 'steel', [x0 - tx, rows[r], z0 - tz], [x0 + tx, rows[r], z0 + tz], [x1 + tx, rows[r + 1], z1 + tz], [x1 - tx, rows[r + 1], z1 - tz], DARK);
      }
  }
  // The terrace on top, its parapet, and the set-back restaurant storey under the roof.
  const lip = at(-1.36),
    inner = at(-7);
  skirt(out, 'roof', lip, 18.4, inner, 18.4, ROOF2);
  skirt(out, 'glass', inner, 18.4, inner, 23.3, detail < 2 ? GLASS : (i) => (hash(i, 9) > 0.6 ? GLASS2 : GLASS));
  if (detail > 0) {
    const rail = at(-1.5);
    skirt(out, 'glass', at(-1.05), 18.4, rail, 19.5, GLASS2);
    skirt(out, 'glass', at(-1.65), 19.5, at(-1.2), 18.4, GLASS2);
    skirt(out, 'steel', at(-1.42), 19.4, at(-1.42), 19.58, STEEL);
    skirt(out, 'steel', at(-1.42), 19.58, at(-1.75), 19.58, STEEL);
  }
  // Fat steel columns, through the entrance and again on the terrace.
  if (detail > 0) {
    const line = oval(-3.4, 240),
      upper = oval(-6.2, 240);
    for (const x of [-22.6, -13.5, -4.5, 4.5, 13.5, 22.6]) {
      const near = (points) => points.reduce((p, q) => (Math.abs(q[0] - x) < Math.abs(p[0] - x) ? q : p));
      const [a, z] = near(line),
        [b, w] = near(upper);
      abox(out, 'steel', [a - 0.45, 0, z - 0.8], [a + 0.45, 3.3, z + 0.8], COLUMN, { bottom: false });
      abox(out, 'steel', [b - 0.45, 18.4, w - 0.6], [b + 0.45, 23.2, w + 0.6], COLUMN, { bottom: false });
    }
  }
  if (detail >= 2) {
    // Doors: three revolving drums and hinged pairs between the columns.
    const line = oval(-4.8, 240);
    for (const [x, w, revolving] of [
      [0, 3.4, true],
      [-9, 3.4, true],
      [9, 3.4, true],
      [-18, 2.2, false],
      [18, 2.2, false],
    ]) {
      const [a, z] = line.reduce((p, q) => (Math.abs(q[0] - x) < Math.abs(p[0] - x) ? q : p));
      const F = facade([a, z], [1, 0]);
      const d = revolving ? 1.1 : 0.25;
      fbox(out, 'glass', F, -w / 2, w / 2, 0.02, 2.35, -0.6, d, GLASS2);
      fbox(out, 'steel', F, -w / 2 - 0.12, w / 2 + 0.12, 2.35, 2.75, -0.6, d + 0.12, PALE, { bottom: true });
      if (detail === 3)
        for (const u of [-w / 2, 0, w / 2]) fbox(out, 'steel', F, u - 0.07, u + 0.07, 0.02, 2.35, d - 0.1, d + 0.07, PALE);
    }
  }
}

/* ------------------------------------------------------------------ the wings */

/** Broken ribbons of windows along a wall `length` long: [start, end] pairs that never line up between storeys. */
function ribbons(length, seed) {
  const list = [];
  for (let u = 1.8 + hash(seed) * 2, i = 0; u < length - 4; i++) {
    const want = 3 + hash(seed + 5, i) * 9.5,
      end = Math.min(length - 1.8, u + want);
    if (end - u > 2) list.push([u, end]);
    u = end + 1.1 + hash(seed + 9, i) * 1.1;
  }
  return list;
}

/** One horizontal course of wall y..Y with openings cut in it, set back 0.3 m. */
function course(out, F, u0, u1, y, Y, holes, detail, color, glass = GLASS) {
  let u = u0;
  for (const [a, b] of holes) {
    flat(out, 'stone', F, u, a, y, Y, 0, color);
    const q = -0.3;
    flat(out, 'glass', F, a, b, y, Y, q, glass);
    quad4(out, 'stone', F.P(a, y, 0), F.P(b, y, 0), F.P(b, y, q), F.P(a, y, q), REVEAL);
    quad4(out, 'stone', F.P(a, Y, q), F.P(b, Y, q), F.P(b, Y, 0), F.P(a, Y, 0), REVEAL);
    quad4(out, 'stone', F.P(a, y, q), F.P(a, Y, q), F.P(a, Y, 0), F.P(a, y, 0), REVEAL);
    quad4(out, 'stone', F.P(b, y, 0), F.P(b, Y, 0), F.P(b, Y, q), F.P(b, y, q), REVEAL);
    if (detail === 3 && b - a > 2.2 && Y - y > 1) {
      const n = Math.round((b - a) / 1.7);
      for (let i = 1; i < n; i++) {
        const m = a + ((b - a) * i) / n;
        flat(out, 'steel', F, m - 0.05, m + 0.05, y, Y, q + 0.06, STEEL);
      }
    }
    u = b;
  }
  flat(out, 'stone', F, u, u1, y, Y, 0, color);
}

/** The long side of a wing: solid at its head, set back at the ground behind it, three storeys of ribbons. */
function flank(out, F, length, detail, seed, solid) {
  const back = -1.8; // the ground floor behind the head
  if (detail < 2) {
    flat(out, 'stone', F, 0, length, OVER, WING, 0, STONE);
    flat(out, 'stone', F, solid[0], solid[1], -1.2, OVER, 0, STONE);
    if (detail === 1)
      for (let s = 0; s < 3; s++)
        for (const [a, b] of ribbons(length, seed + s)) flat(out, 'glass', F, a, b, 5 + s * 3.5, 6.45 + s * 3.5, 0.12, GLASS);
  } else {
    flat(out, 'stone', F, solid[0], solid[1], -1.2, OVER, 0, TINTS[1]);
    const holes = [0, 1, 2].map((s) => ribbons(length, seed + s));
    let y = OVER;
    for (let s = 0; s < 3; s++) {
      const base = 5 + s * 3.5;
      course(out, F, 0, length, y, base, [], detail, TINTS[s % 4]);
      course(out, F, 0, length, base, base + 1.35, holes[s], detail, STONE);
      if (detail === 3) {
        course(out, F, 0, length, base + 1.35, base + 1.85, [], detail, TINTS[2]);
        course(out, F, 0, length, base + 1.85, base + 2.2, holes[s].map(([a, b]) => [a, b - (b - a) * 0.12]), detail, STONE);
        y = base + 2.2;
      } else y = base + 1.35;
    }
    course(out, F, 0, length, y, WING, [], detail, TINTS[3]);
  }
  // The set-back ground floor and the ceiling over it.
  const [a, b] = solid[0] <= 0 ? [solid[1], length] : [0, solid[0]];
  flat(out, 'stone', F, a, b, -1.2, OVER, back, TINTS[3]);
  quad4(out, 'stone', F.P(a, OVER, back), F.P(b, OVER, back), F.P(b, OVER, 0), F.P(a, OVER, 0), REVEAL);
  for (const u of [a, b])
    quad4(out, 'stone', F.P(u, -1.2, back), F.P(u, -1.2, 0), F.P(u, OVER, 0), F.P(u, OVER, back), STONE);
  if (detail > 0)
    for (const [p, q] of ribbons(b - a, seed + 7)) {
      const e = Math.min(q, p + 5.5);
      flat(out, 'glass', F, a + p, a + e, 0.95, 2.25, back + pick(detail, 0, 0.12, 0.08, 0.06), GLASS);
      if (detail === 3) flat(out, 'glass', F, a + p, a + e, 2.65, 2.95, back + 0.06, GLASS);
    }
}

/** A blank wall of limestone slabs in courses of two heights. */
function slabs(out, F, u0, u1, y0, y1, detail, seed) {
  if (detail < 3) {
    flat(out, 'stone', F, u0, u1, y0, y1, 0, STONE);
    return;
  }
  for (let y = y0, r = 0; y < y1 - 0.01; r++) {
    const Y = Math.min(y1, y + (r % 4 === 3 ? 0.55 : 1.25));
    const n = Math.max(1, Math.round((u1 - u0) / 3.4));
    for (let i = 0; i < n; i++)
      flat(out, 'stone', F, u0 + ((u1 - u0) * i) / n, u0 + ((u1 - u0) * (i + 1)) / n, y, Y, 0, TINTS[Math.floor(hash(i + seed, r) * 4)]);
    y = Y;
  }
}

function wings(out, detail) {
  // Fronts either side of the foyer.
  slabs(out, facade([0, WALL], [1, 0]), 26, SIDE, -1.2, WING, detail, 3);
  slabs(out, facade([0, WALL], [1, 0]), -SIDE, -26, -1.2, WING, detail, 17);
  // South wing, one long wall.
  const south = facade([SIDE, WALL], [0, -1]);
  flank(out, south, WALL - SOUTH_END, detail, 2, [0, 7]);
  // North wing, then a slot, then the scenery block with its band of milk glass and its loading doors.
  const north = facade([-SIDE, NORTH_END], [0, 1]);
  flank(out, north, WALL - NORTH_END, detail, 41, [51, 58]);
  const G = facade([-SIDE, BACK], [0, 1]),
    L = NORTH_END - 1.2 - BACK;
  const R = facade([-3.1, BACK], [-1, 0]),
    W = SIDE - 3.1;
  const band = (F, length) => {
    flat(out, 'stone', F, 0, length, OVER, 5.2, 0, TINTS[1]);
    slabs(out, F, 0, length, 8.6, WING, detail, 29);
    flat(out, 'glass', F, 0, length, 5.2, 8.6, detail === 3 ? -0.12 : 0, MILK);
    if (detail >= 2)
      for (let i = 0, n = Math.round(length / 2.1); i <= n; i++) {
        const u = Math.min(length - 0.06, Math.max(0.06, (length * i) / n));
        flat(out, 'steel', F, u - 0.06, u + 0.06, 5.2, 8.6, pick(detail, 0, 0, 0.06, 0.0), PALE);
      }
    flat(out, 'stone', F, 0, length, -1.2, OVER, -2, TINTS[3]);
    quad4(out, 'stone', F.P(0, OVER, -2), F.P(length, OVER, -2), F.P(length, OVER, 0), F.P(0, OVER, 0), REVEAL);
    if (detail > 0)
      for (let u = 3; u + 7.5 < length; u += 9) {
        fbox(out, 'door', F, u, u + 7.5, 0.02, 3.6, -2, -1.85, PALE);
        if (detail === 3) flat(out, 'door', F, u + 3.68, u + 3.82, 0.02, 3.6, -1.79, COLUMN);
      }
  };
  band(G, L);
  band(R, W);
  // The slot between wing and block, and the step in the back wall.
  const z0 = BACK + L;
  flat(out, 'stone', facade([-SIDE + 1.6, z0], [0, 1]), 0, 1.2, -1.2, WING, 0, REVEAL);
  flat(out, 'stone', facade([-SIDE, z0], [1, 0]), 0, 1.6, OVER, WING, 0, STONE);
  flat(out, 'stone', facade([-SIDE + 1.6, NORTH_END], [-1, 0]), 0, 1.6, OVER, WING, 0, STONE);
  flat(out, 'stone', facade([-3.1, SOUTH_END], [0, -1]), 0, SOUTH_END - BACK, -1.2, WING, 0, STONE);
  // The back wall of the southern half, two rows of ribbons over service doors.
  const S = facade([SIDE, SOUTH_END], [-1, 0]),
    width = SIDE + 3.1;
  if (detail < 2) flat(out, 'stone', S, 0, width, -1.2, WING, 0, STONE);
  else {
    flat(out, 'stone', S, 0, width, -1.2, 5, 0, TINTS[1]);
    for (let s = 0; s < 3; s++) {
      const base = 5 + s * 3.5;
      course(out, S, 0, width, base, base + 1.35, ribbons(width, 60 + s), detail, STONE);
      flat(out, 'stone', S, 0, width, base + 1.35, s === 2 ? WING : base + 3.5, 0, TINTS[s]);
    }
    for (let u = 5; u + 4 < width; u += 9.5) fbox(out, 'door', S, u, u + 3.6, 0.02, 3, 0, 0.1, COLUMN);
  }
  // Terraces on the stone, with a low coping.
  const deck = (x0, x1, z, Z) => quad4(out, 'roof', [x0, WING, Z], [x1, WING, Z], [x1, WING, z], [x0, WING, z], ROOF2);
  deck(39, SIDE, SOUTH_END, WALL);
  deck(-SIDE, -39, BACK, WALL);
  deck(25, 39, WALL - 0.4, WALL);
  deck(-39, -25, WALL - 0.4, WALL);
  deck(-39, 39, BACK, -78);
  if (detail >= 2) {
    fbox(out, 'stone', south, 0, WALL - SOUTH_END, WING, WING + 0.35, -0.35, 0, STONE);
    fbox(out, 'stone', north, 0, WALL - NORTH_END, WING, WING + 0.35, -0.35, 0, STONE);
    fbox(out, 'stone', G, 0, L, WING, WING + 0.35, -0.35, 0, STONE);
  }
  // The recessed glass storey under the roof.
  const box = [
    [facade([39.4, 7.6], [0, -1]), 85.6],
    [facade([-39.4, -78], [0, 1]), 85.6],
    [facade([39.4, -78], [-1, 0]), 78.8],
  ];
  for (const [F, length] of box) {
    flat(out, 'glass', F, 0, length, WING, 23, 0, GLASS);
    if (detail >= 2)
      for (let i = 0, n = Math.round(length / pick(detail, 0, 0, 5.4, 2.7)); i <= n; i++) {
        const u = Math.min(length - 0.08, Math.max(0.08, (length * i) / n));
        flat(out, 'steel', F, u - 0.08, u + 0.08, WING, 22.8, 0.06, COLUMN);
      }
  }
  for (const s of [-1, 1]) {
    const F = facade([s > 0 ? 24 : -39.4, 7.6], [1, 0]);
    flat(out, 'glass', F, 0, 15.4, WING, 23, 0, GLASS2);
    if (detail >= 2) {
      for (let i = 0; i <= 6; i++) flat(out, 'steel', F, Math.max(0.08, i * 2.55) - 0.08, Math.max(0.08, i * 2.55) + 0.08, WING, 22.8, 0.06, COLUMN);
      flat(out, 'steel', F, 0, 15.4, 19.2, 19.35, 0.07, COLUMN);
    }
  }
}

/* ------------------------------------------------------------------ the roof */

/** Low line of the roof's underside at a station: [z, hip x, height at the hip, at 26 m from the axis, on the axis]. */
const SWEEP = [
  [FRONT, EDGE, RIM, RIM, RIM],
  [58, 43.75, 22.5, 23.05, 23.35],
  [47, 43.2, 21.4, 22.35, 22.95],
  [36, 42.6, 20.35, 21.5, 22.45],
  [22, 41.9, 19.3, 20.3, 21.4],
  [WALL - 0.6, 41.3, 18.5, 19.1, 20],
];
const REAR = [
  [WALL - 0.6, 41.3, 18.5],
  [-50, 41.3, 18.5],
  [-62, 41.9, 19.3],
  [-74, 43.1, 21.2],
  [BACK, EDGE, RIM],
];

/** Stations cut into sheets about 5.6 m long with a dark joint after each; `joint` marks the narrow strips. */
function sheets(list, detail) {
  if (detail < 2) return list.map((at) => ({ at, joint: false }));
  const result = [];
  for (let i = 0; i + 1 < list.length; i++) {
    const span = Math.abs(list[i][0] - list[i + 1][0]),
      n = Math.max(1, Math.round(span / pick(detail, 0, 0, 11.2, 5.6))),
      gap = pick(detail, 0, 0, 0.3, 0.16) / span;
    const along = (f) => list[i].map((v, k) => v + (list[i + 1][k] - v) * f);
    for (let k = 0; k < n; k++)
      result.push({ at: along(k / n), joint: true }, { at: along(k / n + gap), joint: false });
  }
  result.push({ at: list.at(-1), joint: false });
  return result;
}

function underside(out, detail) {
  const stations = sheets(detail === 0 ? [SWEEP[0], SWEEP[2], SWEEP[5]] : SWEEP, detail);
  const lanes = detail === 0 ? [0, 1] : [0, 0.5, 1];
  const across = ([z, hip, low, mid, high], s) => {
    // Points from the axis to the hip.
    const list = lanes.map((k) => [s * 26 * k, k < 1 ? high + (mid - high) * k * k : mid, z]);
    list.push([s * (26 + hip) * 0.5, (mid + low) / 2 + (z < 60 ? 0.12 : 0), z], [s * hip, low, z]);
    return list;
  };
  for (const s of [-1, 1]) {
    for (let i = 0; i + 1 < stations.length; i++) {
      const a = across(stations[i].at, s),
        b = across(stations[i + 1].at, s),
        color = stations[i].joint ? JOINT : SOFFIT;
      for (let k = 0; k + 1 < a.length; k++) {
        const q = [a[k], a[k + 1], b[k + 1], b[k]];
        sheet(out, 'steel', s > 0 ? q : q.reverse(), color);
      }
      const [z, hip, low] = stations[i].at,
        [Z, hip2, low2] = stations[i + 1].at;
      const q = [[s * hip, low, z], [s * EDGE, RIM, z], [s * EDGE, RIM, Z], [s * hip2, low2, Z]];
      sheet(out, 'steel', s > 0 ? q : q.reverse(), color);
    }
    const rear = sheets(detail === 0 ? [REAR[0], REAR[1], REAR[4]] : REAR, detail);
    for (let i = 0; i + 1 < rear.length; i++) {
      const [z, hip, low] = rear[i].at,
        [Z, hip2, low2] = rear[i + 1].at,
        color = rear[i].joint ? JOINT : SOFFIT;
      const face = [[s * hip, low, z], [s * EDGE, RIM, z], [s * EDGE, RIM, Z], [s * hip2, low2, Z]];
      const strip = [[s * 39, low, z], [s * hip, low, z], [s * hip2, low2, Z], [s * 39, low2, Z]];
      sheet(out, 'steel', s > 0 ? face : face.reverse(), color);
      sheet(out, 'steel', s > 0 ? strip : strip.reverse(), color);
    }
  }
  quad4(out, 'steel', [-39, 21.8, -77.9], [39, 21.8, -77.9], [39, RIM, BACK], [-39, RIM, BACK], SOFFIT2);
}

function roof(out, detail) {
  underside(out, detail);
  // The thin bright edge and the deck.
  const sides = [
    [facade([-EDGE, FRONT], [1, 0]), EDGE * 2],
    [facade([EDGE, FRONT], [0, -1]), FRONT - BACK],
    [facade([EDGE, BACK], [-1, 0]), EDGE * 2],
    [facade([-EDGE, BACK], [0, 1]), FRONT - BACK],
  ];
  for (const [F, length] of sides) flat(out, 'steel', F, 0, length, RIM, TOP, 0, FASCIA);
  const slab = (x0, x1, z, Z, y, color, slot = 'roof') => quad4(out, slot, [x0, y, Z], [x1, y, Z], [x1, y, z], [x0, y, z], color);
  slab(-EDGE, EDGE, 63.2, FRONT, TOP, STRIP, 'steel');
  slab(-EDGE, -41.6, BACK, 63.2, TOP, STRIP, 'steel');
  slab(41.6, EDGE, BACK, 63.2, TOP, STRIP, 'steel');
  slab(-41.6, 41.6, BACK, -82.4, TOP, STRIP, 'steel');
  slab(-41.6, 41.6, -82.4, 63.2, TOP, ROOF);
  const over = pick(detail, 0, 0.12, 0.08, 0.06);
  if (detail > 0) {
    // Dark joints across the deck and the wells along the back edge.
    for (const z of [12, -8, -52]) slab(-41.4, 41.4, z - 0.25, z + 0.25, TOP + over, DARK);
    slab(-41.4, 41.4, 62.4, 63, TOP + over, DARK);
    for (let i = 0; i < 11; i++) {
      const x = -36 + i * 7.2;
      slab(x - 2.6, x + 2.6, -80.6, -76.2, TOP + over, DARK);
      if (detail >= 2) slab(x - 2.2, x - 0.4, -79.8, -77, TOP + over * 2, GLASS2, 'glass');
    }
  }
  if (detail >= 2) {
    // Standing seams, the ribbed walkways along the sides, sun louvres, hatches.
    const step = detail === 3 ? 3.2 : 6.4;
    for (let x = -38.4; x <= 38.5; x += step) {
      if (Math.abs(x) < 23) {
        slab(x - 0.08, x + 0.08, 36, 62.2, TOP + over, ROOF2);
        if (Math.abs(x) > 18) slab(x - 0.08, x + 0.08, -76, 7, TOP + over, ROOF2);
        else slab(x - 0.08, x + 0.08, -76, -37, TOP + over, ROOF2);
      } else slab(x - 0.08, x + 0.08, -76, 62.2, TOP + over, ROOF2);
    }
    for (let z = -80; z < 62; z += detail === 3 ? 2.4 : 7.2)
      for (const s of [-1, 1]) slab(s > 0 ? 41.8 : -44.1, s > 0 ? 44.1 : -41.8, z, z + 0.3, TOP + over, ROOF);
    for (let x = -40; x < 42; x += detail === 3 ? 4 : 8) slab(x - 0.08, x + 0.08, 63.4, 68, TOP + over, ROOF);
    for (const [x0, x1, z] of [
      [22, 38, -14],
      [22, 38, -17],
      [24, 40, -30],
      [24, 40, -34],
      [24, 40, -38],
      [24, 40, -42],
      [-40, -26, -30],
      [-40, -26, -36],
    ])
      abox(out, 'steel', [x0, TOP, z - 0.35], [x1, TOP + 0.6, z + 0.35], TOWER, { bottom: false });
    for (const [x, z] of [[-30, 14], [-12, 4], [12, 5], [32, 4], [30, -4], [-33, -5], [34, -60], [-20, -60], [6, -64], [0, 50], [-24, 52]])
      abox(out, 'steel', [x - 1, TOP, z - 0.7], [x + 1, TOP + 0.55, z + 0.7], PALE, { bottom: false });
  }
  // The crescent of glass over the foyer.
  if (detail > 0) {
    const n = pick(detail, 0, 14, 22, 40);
    const ring = (rx, rz) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const t = -Math.PI / 2 + (Math.PI * i) / n;
        return [rx * Math.sin(t), 8 + rz * Math.cos(t)];
      });
    const A = ring(21.8, 26.9),
      B = ring(21, 26.1),
      C = ring(16.7, 20.4);
    skirt(out, 'steel', A, TOP, A, TOP + 0.6, FASCIA);
    skirt(out, 'steel', A, TOP + 0.6, B, TOP + 0.7, FASCIA);
    skirt(out, 'glass', B, TOP + 0.7, C, TOP + 1.7, detail === 3 ? (i) => (i % 2 ? GREEN : rgb('5b8582')) : GREEN);
    skirt(out, 'steel', [...C].reverse(), TOP, [...C].reverse(), TOP + 1.7, STRIP);
    for (const s of [-1, 1]) {
      const F = facade([s > 0 ? 16.7 : -21.8, 8], [1, 0]);
      const G = s > 0 ? [0, 5.1] : [0, 5.1];
      const lo = (u) => (s > 0 ? 1.7 - ((u - 0) / 5.1) * 1.1 : 0.6 + (u / 5.1) * 1.1);
      quad4(out, 'steel', F.P(G[1], TOP, 0), F.P(G[0], TOP, 0), F.P(G[0], TOP + lo(G[0]), 0), F.P(G[1], TOP + lo(G[1]), 0), STRIP);
    }
    if (detail === 3)
      for (let i = 0; i <= n; i++) {
        const j = Math.min(n - 1, i);
        const dx = B[j + 1][0] - B[j][0],
          dz = B[j + 1][1] - B[j][1],
          len = Math.hypot(dx, dz);
        const t = [(dx / len) * 0.07, (dz / len) * 0.07];
        quad4(out, 'steel', [B[i][0] - t[0], TOP + 0.78, B[i][1] - t[1]], [B[i][0] + t[0], TOP + 0.78, B[i][1] + t[1]], [C[i][0] + t[0], TOP + 1.78, C[i][1] + t[1]], [C[i][0] - t[0], TOP + 1.78, C[i][1] - t[1]], FASCIA);
      }
  }
}

function stageTower(out, detail) {
  const X = 17.5,
    z0 = -36.5,
    z1 = -1.1;
  const faces = [
    [facade([-X, z1], [1, 0]), 35, 5],
    [facade([X, z1], [0, -1]), 35.4, 5],
    [facade([X, z0], [-1, 0]), 35, 5],
    [facade([-X, z0], [0, 1]), 35.4, 5],
  ];
  for (const [F, length, panels] of faces) {
    flat(out, 'steel', F, 0, length, TOP, CREST, 0, TOWER);
    if (detail === 0) continue;
    const lines = pick(detail, 0, 5, 15, 30);
    for (let i = 0; i < lines; i++) {
      const y = TOP + ((CREST - TOP) * (i + 0.6)) / lines,
        h = pick(detail, 0, 0.8, 0.4, 0.2);
      flat(out, 'steel', F, 0.05, length - 0.05, y, y + h, pick(detail, 0, 0.12, 0.07, 0.05), TOWER2);
    }
    if (detail >= 2)
      for (let i = 0; i <= panels; i++) {
        const u = Math.min(length - 0.1, Math.max(0.1, (length * i) / panels));
        flat(out, 'steel', F, u - 0.1, u + 0.1, TOP, CREST, 0.14, FASCIA);
      }
  }
  if (detail < 2) quad4(out, 'roof', [-X, CREST, z1], [X, CREST, z1], [X, CREST, z0], [-X, CREST, z0], ROOF);
  else {
    // A parapet of the same cladding round a sunken deck.
    for (const [lo, hi] of [
      [[-X, z1 - 0.5], [X, z1]],
      [[-X, z0], [X, z0 + 0.5]],
      [[-X, z0 + 0.5], [-X + 0.5, z1 - 0.5]],
      [[X - 0.5, z0 + 0.5], [X, z1 - 0.5]],
    ])
      quad4(out, 'steel', [lo[0], CREST, hi[1]], [hi[0], CREST, hi[1]], [hi[0], CREST, lo[1]], [lo[0], CREST, lo[1]], FASCIA);
    const x = X - 0.5,
      a = z0 + 0.5,
      b = z1 - 0.5,
      y = CREST - 0.7;
    quad4(out, 'roof', [-x, y, b], [x, y, b], [x, y, a], [-x, y, a], ROOF);
    quad4(out, 'steel', [-x, y, a], [x, y, a], [x, CREST, a], [-x, CREST, a], TOWER2);
    quad4(out, 'steel', [x, y, b], [-x, y, b], [-x, CREST, b], [x, CREST, b], TOWER2);
    quad4(out, 'steel', [x, y, a], [x, y, b], [x, CREST, b], [x, CREST, a], TOWER2);
    quad4(out, 'steel', [-x, y, b], [-x, y, a], [-x, CREST, a], [-x, CREST, b], TOWER2);
    for (const px of [-8.5, 0, 8.5]) quad4(out, 'steel', [px - 0.1, y + 0.08, b - 0.1], [px + 0.1, y + 0.08, b - 0.1], [px + 0.1, y + 0.08, a + 0.1], [px - 0.1, y + 0.08, a + 0.1], STRIP);
    for (const [px, pz] of [[-6, -8], [6, -13], [-5, -26], [11, -30]]) abox(out, 'steel', [px - 2, y, pz - 0.6], [px + 2, y + 0.6, pz + 0.6], PALE, { bottom: false });
  }
}

/* ------------------------------------------------------------------ the square under the roof */

function square(out, detail) {
  const X = 44,
    z1 = 68;
  // Granite paving round the foyer and out to the edge of the roof.
  const y = 0.32;
  const walls = [
    [facade([-X, z1], [1, 0]), X * 2],
    [facade([X, z1], [0, -1]), z1 - WALL],
    [facade([-X, WALL], [0, 1]), z1 - WALL],
  ];
  for (const [F, length] of walls) flat(out, 'stone', F, 0, length, -1.2, y, 0, GRANITE2);
  const rows = pick(detail, 1, 1, 6, 15),
    columns = pick(detail, 1, 1, 4, 11);
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < columns; c++) {
      const a = WALL + ((z1 - WALL) * r) / rows,
        b = WALL + ((z1 - WALL) * (r + 1)) / rows;
      const x0 = -X + (2 * X * c) / columns,
        x1 = -X + (2 * X * (c + 1)) / columns;
      quad4(out, 'stone', [x0, y, b], [x1, y, b], [x1, y, a], [x0, y, a], hash(r + 2, c + 5) > 0.5 ? GRANITE : GRANITE2);
    }
  if (detail === 3) {
    for (const x of [-38, -30, 30, 38]) {
      abox(out, 'steel', [x - 0.09, y, 60.91], [x + 0.09, y + 4.2, 61.09], PALE, { bottom: false });
      abox(out, 'steel', [x - 0.09, y, 46.91], [x + 0.09, y + 4.2, 47.09], PALE, { bottom: false });
    }
    for (const x of [-24, -14, 14, 24]) abox(out, 'stone', [x - 1.6, y, 55.6], [x + 1.6, y + 0.5, 56.2], REVEAL, { bottom: false });
  }
}

function draw(out, detail) {
  square(out, detail);
  wings(out, detail);
  foyer(out, detail);
  roof(out, detail);
  stageTower(out, detail);
}

export const raw = {
  skyline: (out) => draw(out, 0),
  district: (out) => draw(out, 1),
  street: (out) => draw(out, 2),
  closeup: (out) => draw(out, 3),
};

const wrap = (level, maxTriangles) =>
  layered(outward(level, { maxTriangles }), { over: ['stone', 'steel', 'roof', 'glass', 'door'] });

export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
