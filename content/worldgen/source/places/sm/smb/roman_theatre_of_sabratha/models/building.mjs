/**
 * The Roman theatre of Sabratha as it stands since its rebuilding in 1927-1937: the stage wall with its three
 * orders of marble columns before three curved recesses, whole in the west, broken away in the middle and
 * stepping up again round the eastern door; the plain masonry back toward the sea with its door slots and
 * spurs; the stage behind a low front of round and square niches; the orchestra, its parapet and the half circle
 * of seats; and round them the ring corridor, the radiating walls and what is left of the outer arcade.
 *
 * Frame (footprint.json): the origin is the centre of the seating's half circle at the level of the ground, +X runs
 * east along the stage and +Z south, so the audience sits at +Z and looks north to the sea. The plan, with every column, is
 * the measured one on Wikimedia Commons; the heights of the orders are the published ones, all others are read
 * from photographs against them. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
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
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.96 },
  marble: { slot: 'trim', graph: 'stone_marble', roughness: 0.72 },
  seat: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.95 },
  dark: { slot: 'door', graph: 'wood_plain', roughness: 0.95 },
};

/** A tint that shows as `hex` once the surface's texture, `mean` on average, has multiplied it. */
const shows = (hex, mean) => rgb(hex).map((v, i) => Math.min(1, v / mean[i]));
const inStone = (hex) => shows(hex, [0.69, 0.6, 0.47]);
const inMarble = (hex) => shows(hex, [0.92, 0.92, 0.92]);
const inSeat = (hex) => shows(hex, [0.89, 0.89, 0.89]);
const inDark = (hex) => shows(hex, [0.82, 0.82, 0.82]);

const WALLS = ['cd9d6b', 'c79664', 'd1a470', 'c08d5c'].map(inStone);
const [STONE, WARM, PALE, DEEP] = WALLS;
const TOP = inStone('b3946c');
const ENTAB = inMarble('d8bd95'),
  CORNICE = inMarble('e0caa4'),
  SOFFIT = inMarble('b99a72');
const SHAFTS = ['dfd0b6', 'dcbd97', 'd6c8b0', 'd6ae86', 'e4d8c2', 'ccbca2'].map(inMarble),
  GRANITE = ['ada59a', 'b8ab9c', 'cbb9a6'].map(inMarble),
  CAPITAL = inMarble('ddc59c');
const PAVE = inMarble('d8cbb8'),
  FRONT = inMarble('ddd3c4'),
  RELIEF = inMarble('cbbda9');
const SEAT = inSeat('c0a57e'),
  SEAT2 = inSeat('ad916c'),
  RISER = inSeat('94795a'),
  EARTH = inSeat('bf9d76');
const PAVE2 = inSeat('cdbda5');
const DARK = inDark('2f2620'),
  WOOD = inDark('d3c8b8');

const pick = (detail, ...values) => values[detail];
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
/** A repeatable scatter in 0..1. */
const chance = (n) => {
  const v = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};
const tone = (n) => WALLS[Math.floor(chance(n) * WALLS.length)];

// ---------------------------------------------------------------------------------- levels, metres

const STAGE = 1.38,
  TERRACE = 9.9;
/** Column foot and head, top of the entablature, of the three orders. */
const ORDERS = [
  [3.38, 8.92, 10.75],
  [11.3, 16.2, 17.75],
  [18.25, 21.9, 23.35],
];
const BACK = -18.8;

/** The line the columns stand on, from the western corner to the middle; the east mirrors it. */
const LINE = [
  [-20.9, -9.26],
  [-17.02, -9.26],
  [-16.92, -10.05],
  [-16.5, -10.74],
  [-15.85, -11.28],
  [-15.08, -11.46],
  [-15.08, -9.9],
  [-12.49, -9.9],
  [-12.49, -11.46],
  [-11.55, -11.24],
  [-10.81, -10.74],
  [-10.35, -10.05],
  [-10.23, -9.26],
  [-4.66, -9.26],
  [-4.5, -9.95],
  [-4.01, -10.61],
  [-3.17, -11.84],
  [-2.55, -12.45],
  [-1.88, -12.75],
  [-1.88, -9.77],
];
/** The same with only its corners, for the farther levels. */
const ROUGH = LINE.filter((_, i) => ![2, 4, 9, 11, 14, 17].includes(i));
/** The columns: [x, z, group], west half. `p` and `q` are the porches before the side and the middle door. */
const COLUMNS = [
  [-18.96, -9.26, 'a'],
  [-17.02, -9.26, 'a'],
  [-16.5, -10.74, 'a'],
  [-15.08, -11.46, 'p'],
  [-15.08, -9.9, 'p'],
  [-12.49, -9.9, 'p'],
  [-12.49, -11.46, 'p'],
  [-10.81, -10.74, 'c'],
  [-10.23, -9.26, 'c'],
  [-8.41, -9.26, 'c'],
  [-6.54, -9.26, 'c'],
  [-4.66, -9.26, 'c'],
  [-4.01, -10.61, 'c'],
  [-3.17, -11.84, 'c'],
  [-1.88, -12.75, 'q'],
  [-1.88, -9.77, 'q'],
];
const mirror = (points) =>
  points
    .slice()
    .reverse()
    .map(([x, ...rest]) => [-x, ...rest]);

/** The curved wall behind them: x along the stage gives its face. */
function faceAt(x) {
  const a = Math.abs(x);
  if (a < 5.7) return Math.min(-10.6, -9.45 - Math.sqrt(5.83 * 5.83 - a * a));
  const s = 4.4 * 4.4 - (a - 13.66) * (a - 13.66);
  return s > 0 ? Math.min(-10.6, -10.1 - Math.sqrt(s)) : -10.6;
}
/** Points of that face from x0 to x1, closer together where it turns. */
function face(x0, x1, step) {
  const xs = new Set([x0, x1]);
  const keep = (x) => x > x0 + 0.05 && x < x1 - 0.05 && xs.add(x);
  for (const [c, r] of [
    [-13.66, 4.4],
    [0, 5.83],
    [13.66, 4.4],
  ])
    for (let i = 1; i < 2 * step; i++) keep(c - r * 0.985 * Math.cos((Math.PI * i) / (2 * step)));
  for (const x of [-20.9, -18.05, -9.27, -7.5, -5.72, 5.72, 7.5, 9.27, 18.05, 20.9]) keep(x);
  return [...xs].sort((a, b) => a - b).map((x) => [x, faceAt(x)]);
}

/** Where the wall behind the third order still stands, by x: whole in the west, a stair up and down in the east. */
function wallTop(x) {
  const steps = [
    [-4.4, 23.3],
    [-3.7, 21.4],
    [-3, 20.3],
    [-2.2, 19.2],
    [-1.3, 18.3],
    [1, 17.7],
    [2.6, 18.7],
    [4.6, 17.9],
    [5.7, 18.9],
    [6.8, 19.7],
    [8.2, 20.6],
    [9.6, 21.5],
    [11.8, 22.4],
    [15.5, 23.3],
    [16.5, 21.6],
    [17.6, 21],
    [18.6, 20.1],
    [19.6, 19.2],
  ];
  for (const [until, h] of steps) if (x < until) return h;
  return 18.4;
}

/** A path moved sideways by d, to its left as it runs (toward the audience for LINE), corners mitred. */
function beside(path, d) {
  return path.map((p, i) => {
    const a = path[i - 1] ?? p,
      b = path[i + 1] ?? p;
    const n = (u, v) => {
      const l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1;
      return [-(v[1] - u[1]) / l, (v[0] - u[0]) / l];
    };
    const m = a === p ? n(p, b) : n(a, p),
      k = b === p ? n(a, p) : n(p, b);
    const s = [m[0] + k[0], m[1] + k[1]],
      l2 = s[0] * s[0] + s[1] * s[1];
    const f = l2 < 0.2 ? 0.5 : 2 / l2;
    return [p[0] + s[0] * f * d, p[1] + s[1] * f * d];
  });
}

const STEPS = [2, 3, 5, 9];

// ------------------------------------------------------------------------------------- vocabulary

/** Points of a round arch from its left impost to its right one. */
const archOf = (u, half, spring, steps) => roundArch(half, steps).map(([a, y]) => [u + a, spring + y]);

/** Wall over an arch, from the springing to `top`, between uA and uB. */
function overArch(out, slot, F, arch, uA, uB, top, d, color, back = false) {
  const q = (...p) => {
    const points = p.map(([u, y]) => F.P(u, y, d));
    quad4(out, slot, ...(back ? points.reverse() : points), color);
  };
  const [l, y] = arch[0],
    [r] = arch.at(-1);
  if (l - uA > 0.01) q([uA, y], [l, y], [l, top], [uA, top]);
  if (uB - r > 0.01) q([r, y], [uB, y], [uB, top], [r, top]);
  for (let i = 0; i + 1 < arch.length; i++) q(arch[i], arch[i + 1], [arch[i + 1][0], top], [arch[i][0], top]);
}

function reveal(out, slot, F, outline, dA, dB, color) {
  for (let i = 0; i + 1 < outline.length; i++) {
    const [a, b] = [outline[i], outline[i + 1]];
    quad4(out, slot, F.P(...a, dA), F.P(...a, dB), F.P(...b, dB), F.P(...b, dA), color);
  }
}

const pane = (out, slot, F, outline, d, color) =>
  fan(
    out,
    slot,
    outline
      .slice()
      .reverse()
      .map(([u, y]) => F.P(u, y, d)),
    color,
  );

/** A wall `thick` deep with one arched way through it: u0..u1, y0..top. */
function gateway(out, F, u0, u1, y0, top, u, half, sill, spring, thick, detail, color = STONE, { band = 0.35 } = {}) {
  const steps = pick(detail, 3, 3, 5, 10),
    arch = archOf(u, half, spring, steps);
  if (detail < 2) {
    fbox(out, 'stone', F, u0, u1, y0, top, -thick, 0, color);
    pane(out, 'dark', F, [[u - half, sill], ...arch, [u + half, sill]], 0.14, DARK);
    return;
  }
  for (const [d, back] of [
    [0, false],
    [-thick, true],
  ])
    overArch(out, 'stone', F, arch, u0, u1, top, d, color, back);
  reveal(out, 'stone', F, arch, 0, -thick, DEEP);
  fbox(out, 'stone', F, u0, u - half, y0, spring, -thick, 0, color);
  fbox(out, 'stone', F, u + half, u1, y0, spring, -thick, 0, color);
  if (sill > y0 + 0.01) fbox(out, 'stone', F, u - half, u + half, y0, sill, -thick, 0, color);
  flat(out, 'stone', facade(ground(F, u1, 0), turn(F)), 0, thick, spring, top, 0, color);
  flat(out, 'stone', facade(ground(F, u0, -thick), turn(F).map((v) => -v)), 0, thick, spring, top, 0, color);
  quad4(out, 'stone', F.P(u0, top, 0), F.P(u1, top, 0), F.P(u1, top, -thick), F.P(u0, top, -thick), TOP);
  if (detail === 3 && band) {
    const wide = archOf(u, half + band, spring, steps);
    for (let i = 0; i + 1 < arch.length; i++)
      quad4(out, 'stone', F.P(...wide[i], 0.12), F.P(...arch[i], 0.12), F.P(...arch[i + 1], 0.12), F.P(...wide[i + 1], 0.12), PALE);
    for (let i = 0; i + 1 < arch.length; i++)
      quad4(out, 'stone', F.P(...wide[i], 0), F.P(...wide[i], 0.12), F.P(...wide[i + 1], 0.12), F.P(...wide[i + 1], 0), PALE);
  }
}
/** Ground point and the direction pointing back into the wall. */
const ground = (F, u, d) => {
  const [x, , z] = F.P(u, 0, d);
  return [x, z];
};
const turn = (F) => F.normal.map((v) => -v);

let count = 0;
/** A Corinthian column: attic base, shaft (plain, or fluted in a spiral), bell and abacus. */
function column(out, x, z, y0, y1, r, detail, { granite = false, twist } = {}) {
  count++;
  const list = granite ? GRANITE : SHAFTS;
  const color = list[Math.floor(chance(count * 3.7) * list.length)];
  const cap = r * 2.1;
  if (detail === 1) {
    lathe(out, 'marble', [x, z], [[y0, r * 1.1, r * 1.1], [y1, r * 1.1, r * 1.1]], 3, color, { rotation: Math.PI / 6, capTop: false });
    return;
  }
  if (detail === 2) {
    lathe(out, 'marble', [x, z], [[y0, r * 1.15, r * 1.15], [y1 - cap, r * 0.92, r * 0.92], [y1, r * 1.6, r * 1.6]], 5, color, { capTop: false });
    return;
  }
  abox(out, 'marble', [x - r * 1.45, y0, z - r * 1.45], [x + r * 1.45, y0 + r * 0.5, z + r * 1.45], CAPITAL, { bottom: false });
  const m = 10;
  lathe(out, 'marble', [x, z], [[y0 + r * 0.5, r * 1.35, r * 1.35], [y0 + r * 0.95, r * 1.05, r * 1.05]], m, color, { capTop: false });
  const lo = y0 + r * 0.95,
    hi = y1 - cap;
  if (twist) {
    // Spiral fluting: ridges and hollows wound round the shaft.
    const n = 12,
      rows = 6;
    const at = (i, j) => {
      const t = j / rows,
        a = ((i + twist * j * 1.5) / n) * 2 * Math.PI,
        R = r * (1.05 - 0.15 * t) * (i % 2 ? 0.86 : 1.02);
      return [x + R * Math.cos(a), lo + (hi - lo) * t, z + R * Math.sin(a)];
    };
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < n; i++) {
        tri(out, 'marble', at(i, j), at(i, j + 1), at(i + 1, j + 1), color);
        tri(out, 'marble', at(i, j), at(i + 1, j + 1), at(i + 1, j), color);
      }
  } else {
    // Most shafts are patched from drums of two marbles.
    const cut = lo + (hi - lo) * (0.3 + 0.45 * chance(count * 9.1)),
      other = chance(count * 5.3) > 0.45 ? list[Math.floor(chance(count * 7.9) * list.length)] : color;
    const width = (y) => r * (1.02 - (0.13 * (y - lo)) / (hi - lo));
    lathe(out, 'marble', [x, z], [[lo, width(lo), width(lo)], [cut, width(cut), width(cut)]], m, color, { capTop: false });
    lathe(out, 'marble', [x, z], [[cut, width(cut), width(cut)], [hi, width(hi), width(hi)]], m, other, { capTop: false });
  }
  lathe(
    out,
    'marble',
    [x, z],
    [
      [hi, r * 1.08, r * 1.08],
      [hi + cap * 0.35, r * 1.18, r * 1.18],
      [hi + cap * 0.42, r * 1.02, r * 1.02],
      [y1 - cap * 0.14, r * 1.5, r * 1.5],
    ],
    m,
    CAPITAL,
    { capTop: false },
  );
  abox(out, 'marble', [x - r * 1.45, y1 - cap * 0.14, z - r * 1.45], [x + r * 1.45, y1, z + r * 1.45], CAPITAL);
}

/** Floor slab or moulding following the column line, back into the wall. */
function ledge(out, path, d, y0, y1, color, { bottom = true, back = 0.45, detail = 3, slot = 'marble' } = {}) {
  const front = beside(path, d);
  const x0 = path[0][0],
    x1 = path.at(-1)[0];
  const rear = face(Math.min(x0, x1), Math.max(x0, x1), STEPS[detail]).map(([x, z]) => [x, z - back]);
  extrude(out, slot, [...front, ...rear.reverse()], y0, y1, color, { bottom, topColor: color });
}

// ------------------------------------------------------------------------------------ stage building

const DOORS = [
  [-13.66, 0.69],
  [0, 0.97],
  [13.66, 0.69],
];

function stageWall(out, detail) {
  const step = STEPS[detail];
  // Below, solid masonry between the curved front and the plain back, cut through at the three doors.
  const cuts = [-25.2, -14.35, -12.97, -0.97, 0.97, 12.97, 14.35, 25.2];
  for (let i = 0; i < 8; i += 2) {
    const [a, b] = [cuts[i], cuts[i + 1]];
    const front = face(Math.max(a, -20.9), Math.min(b, 20.9), step);
    const ring = [...(a < -21 ? [[a, -10.6]] : []), ...front, ...(b > 21 ? [[b, -10.6]] : []), [b, BACK], [a, BACK]];
    extrude(out, 'stone', ring, -1.4, TERRACE, i < 4 ? STONE : WARM, { topColor: TOP });
  }
  for (const [x, half] of DOORS) {
    // Sill and steps, the lintel hanging in the slot, a bridge at terrace height behind the wall.
    abox(out, 'seat', [x - half - 0.05, -1.2, BACK - 0.1], [x + half + 0.05, STAGE + 0.75, faceAt(x) + 0.2], EARTH, { bottom: false });
    if (detail >= 2) {
      abox(out, 'marble', [x - half - 0.02, 6.1, -17.4], [x + half + 0.02, 6.7, -16.7], CORNICE);
      abox(out, 'stone', [x - half - 0.02, TERRACE - 0.7, faceAt(x) - 1.2], [x + half + 0.02, TERRACE, faceAt(x) + 0.1], WARM);
      for (let k = 0; k < 3; k++)
        abox(out, 'marble', [x - half - 0.55, STAGE - 0.1, faceAt(x) + 0.1], [x + half + 0.55, STAGE + 0.6 - k * 0.2, faceAt(x) + 1.2 + k * 0.42], PAVE, { bottom: false });
    }
  }

  // Above, a shell of the same curve, one wall thick, broken off course by course.
  const open = (x, y) => DOORS.some(([c, half]) => Math.abs(x - c) < half && (y < 1 ? true : c !== 0));
  const courses = (h) => (detail < 2 ? h : Math.round(h / 0.45) * 0.45);
  const pts = [];
  const all = face(-20.9, 20.9, step);
  for (const [i, p] of all.entries()) {
    pts.push(p);
    const q = all[i + 1];
    if (!q) continue;
    const extra = DOORS.flatMap(([c, h]) => [c - h, c + h]).filter((x) => x > p[0] + 0.02 && x < q[0] - 0.02);
    const long = Math.floor((q[0] - p[0]) / (detail < 2 ? 4 : 0.95));
    if (extra.length) for (const x of extra) pts.push([x, faceAt(x)]);
    else for (let k = 1; k <= long; k++) pts.push([p[0] + ((q[0] - p[0]) * k) / (long + 1), p[1] + ((q[1] - p[1]) * k) / (long + 1)]);
  }
  const clean = pts.filter((p, i) => i === 0 || p[0] - pts[i - 1][0] > 0.03);
  const thick = 1.15;
  // Behind the sharp turns the offset line would double back on itself: it is held to run on eastward.
  const rear = beside(clean, -thick);
  for (let i = 1; i < rear.length; i++) rear[i][0] = Math.max(rear[i][0], rear[i - 1][0] + 0.02);
  // A flat between front and back, each half turned the right way up: at the sharp turns they may cross over.
  const level = ([a, b, c, d], y, up, color) => {
    for (const [p, q, r] of [
      [a, b, c],
      [a, c, d],
    ]) {
      const cross = (q[1] - p[1]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[1] - p[1]);
      if (Math.abs(cross) < 1e-4) continue;
      const [m, n] = cross > 0 === up ? [q, r] : [r, q];
      tri(out, 'stone', [p[0], y, p[1]], [m[0], y, m[1]], [n[0], y, n[1]], color);
    }
  };
  const between = (i, y0, y1, color) => {
    const [a, b] = [clean[i], clean[i + 1]],
      [c, d] = [rear[i + 1], rear[i]];
    const at = (p, y) => [p[0], y, p[1]];
    quad4(out, 'stone', at(a, y0), at(b, y0), at(b, y1), at(a, y1), color);
    quad4(out, 'stone', at(c, y0), at(d, y0), at(d, y1), at(c, y1), color);
    level([a, b, c, d], y1, true, TOP);
    quad4(out, 'stone', at(d, y0), at(a, y0), at(a, y1), at(d, y1), color);
    quad4(out, 'stone', at(b, y0), at(c, y0), at(c, y1), at(b, y1), color);
    if (y0 > TERRACE + 0.1) level([a, b, c, d], y0, false, DEEP);
  };
  for (let i = 0; i + 1 < clean.length; i++) {
    const x = (clean[i][0] + clean[i + 1][0]) / 2,
      h = courses(wallTop(x)) + (detail === 3 && x > -4.4 ? 0 : 0.04 * chance(i));
    const color = x < -4 ? STONE : x < 4 ? WARM : PALE;
    if (!open(x, 0)) between(i, TERRACE - 0.1, h, color);
    else {
      // The doors open again in the second order and, over the side doors, in the third.
      between(i, 16.25, Math.min(h, 18.2), color);
      if (open(x, 2) && h > 22) between(i, 21.6, h, color);
      between(i, TERRACE - 0.1, 11.25, color);
    }
  }

  // Spurs behind it, a pair at every door and thin ones between.
  const spur = (x0, x1, z1, h, color) => {
    const z0 = Math.max(faceAt(x0), faceAt(x1)) - 0.4,
      low = h - 0.6;
    const p = (x, y, z) => [x, y, z];
    if (detail === 0) return;
    quad4(out, 'stone', p(x1, TERRACE - 0.1, z1), p(x0, TERRACE - 0.1, z1), p(x0, low, z1 + 0.35), p(x1, low, z1 + 0.35), color);
    quad4(out, 'stone', p(x0, TERRACE - 0.1, z1), p(x0, TERRACE - 0.1, z0), p(x0, h, z0), p(x0, low, z1 + 0.35), color);
    quad4(out, 'stone', p(x1, TERRACE - 0.1, z0), p(x1, TERRACE - 0.1, z1), p(x1, low, z1 + 0.35), p(x1, h, z0), color);
    quad4(out, 'stone', p(x0, h, z0), p(x1, h, z0), p(x1, low, z1 + 0.35), p(x0, low, z1 + 0.35), TOP);
  };
  for (const [c, half] of DOORS)
    for (const s of [-1, 1]) {
      const [a, b] = [c + s * half, c + s * (half + 1.15)].sort((p, q) => p - q);
      spur(a, b, BACK + 0.05, c === 0 ? (s < 0 ? 18.6 : 18.2) : wallTop(c) - 0.1, s < 0 ? PALE : STONE);
    }
  for (const x of [-18.6, -9.3, -4.9, 4.9, 9.3, 18.6]) spur(x - 0.42, x + 0.42, -16.2, wallTop(x) - 1.1, WARM);
  if (detail < 2) return;
  // The back: small doors at its foot, vents above, a string of broken blocks along the terrace.
  const N = facade([0, BACK], [-1, 0]);
  for (const x of [-22.4, -18.3, -7.1, 7.1, 18.3, 22.4]) {
    flat(out, 'dark', N, -x - 0.6, -x + 0.6, 0, 2.15, 0.07, WOOD);
    if (detail === 3) {
      flat(out, 'dark', N, -x - 0.3, -x + 0.3, 1.35, 1.95, 0.12, DARK);
      flat(out, 'dark', N, -x - 0.22, -x + 0.22, 7.1, 7.6, 0.07, DARK);
    }
  }
  if (detail === 3)
    for (let i = 0; i < 26; i++) {
      const x = -24.6 + 1.95 * i + chance(i) * 0.6;
      if (DOORS.some(([c, half]) => Math.abs(x - c) < half + 0.9)) continue;
      const w = 0.5 + chance(i + 40) * 0.5;
      abox(out, 'stone', [x - w, TERRACE - 0.05, BACK + 0.08], [x + w, TERRACE + 0.2 + 0.25 * chance(i + 9), BACK + 0.75], tone(i), { bottom: false });
    }
}

/** The row of little blocks that carries a cornice. */
function brackets(out, path, y0, y1) {
  const line = beside(path, 0.26);
  for (let i = 0; i + 1 < line.length; i++) {
    const F = wallFace(line[i], line[i + 1]),
      n = Math.floor(F.length / 0.52);
    for (let k = 0; k < n; k++) {
      const u = (F.length * (k + 0.5)) / n;
      fbox(out, 'marble', F, u - 0.12, u + 0.12, y0, y1, -0.1, 0.26, CORNICE, { bottom: true });
    }
  }
}

function orders(out, detail) {
  if (detail === 0) return;
  count = 0;
  const whole = detail === 1 ? [...ROUGH, ...mirror(ROUGH)] : [...LINE, ...mirror(LINE)];
  // Podia under the first order, open at the doors.
  const podium = (path) => {
    ledge(out, path, 0.42, STAGE - 0.4, detail === 3 ? 3.02 : ORDERS[0][0], STONE, { bottom: false, detail, slot: 'stone' });
    if (detail === 3) ledge(out, path, 0.5, 3.02, ORDERS[0][0], PALE, { detail, slot: 'stone' });
  };
  const a = LINE.slice(0, 5),
    c = LINE.slice(9, 18);
  if (detail > 1) for (const path of [a, c, mirror(c), mirror(a)]) podium(path);
  else for (const [x0, x1] of [[-20.9, -16.4], [-10.9, -3.6], [3.6, 10.9], [16.4, 20.9]]) abox(out, 'stone', [x0, 0, -12.6], [x1, ORDERS[0][0], -8.85], STONE, { bottom: false });

  // The two lower orders run right across; of the third the western part and the eastern porch stand.
  const third = [
    [...LINE.slice(0, 16)],
    [
      [12.2, -11.46],
      [12.49, -11.46],
      [12.49, -9.9],
      [15.08, -9.9],
      [15.08, -11.46],
      [15.4, -11.46],
    ],
  ];
  ORDERS.forEach(([foot, head, top], k) => {
    for (const path of k < 2 ? [whole] : third) {
      if (detail === 1) {
        ledge(out, path, 0.45, head, k === 2 ? top : ORDERS[k + 1][0], ENTAB, { detail });
        continue;
      }
      if (detail === 2) {
        ledge(out, path, 0.27, head, head + (top - head) * 0.62, ENTAB, { detail });
        ledge(out, path, 0.6, head + (top - head) * 0.62, top, CORNICE, { detail });
      } else {
        const h = top - head;
        ledge(out, path, 0.27, head, head + h * 0.62, ENTAB, { detail });
        ledge(out, path, 0.62, head + h * 0.62, head + h * 0.86, CORNICE, { detail });
        ledge(out, path, 0.5, head + h * 0.86, top, k === 2 ? TOP : CORNICE, { detail, bottom: false });
        ledge(out, path, 0.33, head + h * 0.27, head + h * 0.33, CORNICE, { detail });
        brackets(out, path, head + h * 0.5, head + h * 0.63);
      }
      const next = ORDERS[k + 1];
      if (next) ledge(out, path, 0.3, top, next[0], ENTAB, { detail, bottom: false });
      else if (detail === 3)
        // Broken blocks lie along the top.
        for (const [i, [x, z]] of path.entries()) {
          if (chance(i * 3 + x) < 0.35) continue;
          const w = 0.35 + 0.4 * chance(i + 5);
          abox(out, 'marble', [x - w, top - 0.05, z - 0.4], [x + w, top + 0.18 + 0.3 * chance(i + 2), z + 0.3], CORNICE, { bottom: false });
        }
    }
    const list = [...COLUMNS, ...mirror(COLUMNS)];
    list.forEach(([x, z, group], i) => {
      if (k === 2 && !(x < -4 ? x < -3.9 : group === 'p')) return;
      if (detail === 1 && z < -11) return;
      if (k === 2 && x < 0 && x > -4.05 && group === 'c' && z < -11) return;
      const y0 = k === 0 && (group === 'p' || group === 'q') ? 2.35 : foot;
      if (k === 0 && y0 < foot) abox(out, 'stone', [x - 0.52, STAGE - 0.3, z - 0.52], [x + 0.52, y0, z + 0.52], PALE, { bottom: false });
      const r = [0.34, 0.29, 0.235][k] * (group === 'q' ? 1.12 : 1);
      column(out, x, z, y0, head, r, detail, {
        granite: k === 2,
        twist: (k === 1 && (i % 5 === 1 || i === 9)) || (k === 0 && i % 11 === 4) ? (x < 0 ? 1 : -1) : undefined,
      });
    });
  });

  // Two columns on either side of the stage doors, on the wings, in two orders on the west.
  for (const s of [-1, 1])
    for (const z of [-7.55, -2.35]) {
      const x = s * 20.2;
      ORDERS.slice(0, s < 0 ? 2 : 1).forEach(([foot, head, top], k) => {
        const [x0, x1] = [Math.min(x - 0.45, s * 21), Math.max(x + 0.45, s * 21)];
        abox(out, 'stone', [x0, k === 0 ? STAGE - 0.3 : foot - 0.55, z - 0.5], [x1, foot, z + 0.5], PALE, { bottom: k > 0 });
        column(out, x, z, foot, head, k === 0 ? 0.33 : 0.28, detail);
        abox(out, 'marble', [x0, head, z - 0.45], [x1, head + (top - head) * 0.62, z + 0.45], ENTAB);
        abox(out, 'marble', [x0 - (s < 0 ? 0 : 0.3), head + (top - head) * 0.62, z - 0.75], [x1 + (s < 0 ? 0.3 : 0), top, z + 0.75], CORNICE);
      });
      if (s < 0 && z < -5) column(out, x, z, 18.2, 21.4, 0.22, detail, { granite: true });
    }
}

function wings(out, detail) {
  // West of the stage a wall as high as the stage front, torn off toward the seats; in the east it is broken lower.
  const passage = (s, top, thick, x0) => {
    const F = s < 0 ? facade([x0, -10.9], [0, 1]) : facade([x0, 0.2], [0, -1]);
    // u runs along z; both frames look at the stage.
    const face = s < 0 ? facade([x0, 0], [0, -1]) : facade([x0, 0], [0, 1]);
    void F;
    gateway(out, face, s < 0 ? 0.3 : -7.4, s < 0 ? 7.4 : -0.3, -1.4, top, s < 0 ? 5 : -5, 1.4, STAGE, 4.4, thick, detail, s < 0 ? STONE : WARM);
  };
  passage(-1, 9.4, 4.3, -20.9);
  passage(1, 9.4, 4.3, 20.9);
  const box = (x0, z0, x1, z1, y0, y1, color) => abox(out, 'stone', [x0, y0, z0], [x1, y1, z1], color, { bottom: false });
  // The solid part next to the stage wall.
  box(-25.2, -10.8, -20.9, -7.35, -1.4, 10.4, STONE);
  box(20.9, -10.8, 25.2, -7.35, -1.4, 14, WARM);
  // The tall western wall with its window over the door.
  const tall = (z0, z1, y0, y1, color = STONE) => box(-22.5, z0, -20.9, z1, y0, y1, color);
  tall(-10.8, -6.3, 9.3, 23.1);
  tall(-6.4, -4.1, 9.3, 12.2);
  tall(-6.4, -4.1, 15.4, 22.9);
  if (detail >= 2) quad4(out, 'stone', [-22.5, 15.4, -4.1], [-22.5, 15.4, -6.4], [-20.9, 15.4, -6.4], [-20.9, 15.4, -4.1], DEEP);
  tall(-4.2, -2.6, 9.3, 21.6);
  for (let i = 0; i < pick(detail, 2, 2, 5, 9); i++) {
    const n = pick(detail, 2, 2, 5, 9);
    tall(-2.7 + (2.9 * i) / n, -2.6 + (2.9 * (i + 1)) / n, 9.3, 20.6 - (9.8 * (i + 0.5)) / n, tone(i + 3));
  }
  // The eastern wing: a square block over the passage, and a stepped remnant by the stage wall.
  box(20.9, -7.4, 25.2, -0.3, 9.3, 14.6, PALE);
  box(20.9, -10.8, 22.4, -9.2, 13.9, 17.2, WARM);
  box(20.9, -9.3, 22.4, -8, 13.9, 15.8, STONE);
  box(20.9, BACK, 25.2, -12.5, TERRACE - 0.1, 12.4, WARM);
  box(20.9, -13.4, 22.8, -10.8, TERRACE - 0.1, 13.6, STONE);

  // The side halls: roofless rooms with thick walls, broken at various heights.
  for (const s of [-1, 1]) {
    const x = (v) => s * v;
    const wall = (xa, za, xb, zb, h, color) => box(Math.min(xa, xb), Math.min(za, zb), Math.max(xa, xb), Math.max(za, zb), -1.4, h, color);
    wall(x(25.1), -18.9, x(45.4), -17.8, s < 0 ? 4.2 : 3.4, STONE);
    if (detail >= 2) wall(x(33), -18.8, x(37), -17.7, s < 0 ? 5.6 : 2.6, WARM);
    wall(x(44.2), -18, x(45.4), -9.2, s < 0 ? 3.6 : 2.6, PALE);
    wall(x(44.2), -6.4, x(45.4), -2.2, s < 0 ? 4.4 : 3, STONE);
    wall(x(25.1), -2.2, x(30.4), -0.4, s < 0 ? 8.6 : 5.6, STONE);
    wall(x(30.3), -2.2, x(36.4), -0.4, s < 0 ? 6.7 : 4.8, WARM);
    wall(x(38.3), -2.2, x(45.4), -0.4, s < 0 ? 5.4 : 4.1, PALE);
    abox(out, 'seat', [Math.min(x(25), x(45)), -1, -18.4], [Math.max(x(25), x(45)), 0.45, -1.4], EARTH, { bottom: false });
    if (detail === 3)
      for (let i = 0; i < 5; i++) wall(x(27.3 + 3.7 * i), -17.9, x(28.7 + 3.7 * i), -16.6, 1.6 + 2.2 * chance(i + s), tone(i));
  }
}

function stage(out, detail) {
  // The platform, its front broken into three round and four square niches of white marble.
  const Z = -0.6,
    deep = 1.02;
  const list = [
    [-9.6, 1, 0],
    [-6.4, 1.03, 1],
    [-3.24, 1, 0],
    [0, 1.03, 1],
    [3.24, 1, 0],
    [6.4, 1.03, 1],
    [9.6, 1, 0],
  ];
  const n = pick(detail, 0, 0, 4, 8);
  const front = [[-18, Z]];
  if (detail >= 2)
    for (const [x, half, round] of list) {
      front.push([x - half, Z]);
      if (round) for (let i = 1; i < n; i++) front.push([x - half * Math.cos((Math.PI * i) / n), Z - deep * Math.sin((Math.PI * i) / n)]);
      else front.push([x - half, Z - deep], [x + half, Z - deep]);
      front.push([x + half, Z]);
    }
  front.push([18, Z]);
  const ring = (d) => [...beside(front, d), [20.9, Z + d], [20.9, -13], [-20.9, -13], [-20.9, Z + d]];
  extrude(out, 'marble', ring(0), -0.6, STAGE - 0.16, FRONT, { top: false });
  extrude(out, 'marble', ring(detail >= 2 ? 0.1 : 0), STAGE - 0.16, STAGE, PAVE, { bottom: detail >= 2 });
  if (detail === 3) {
    // Figures in relief: groups in the niches, single ones on the piers between.
    const figure = (x, z, h) =>
      lathe(out, 'marble', [x, z], [[0.36, 0.17, 0.12], [0.36 + h * 0.5, 0.13, 0.1], [0.36 + h * 0.76, 0.19, 0.12], [0.36 + h * 0.82, 0.07, 0.07], [0.36 + h * 0.92, 0.1, 0.1], [0.36 + h, 0.03, 0.03]], 5, RELIEF);
    for (const [x, half, round] of list) {
      const m = round ? 5 : 4;
      for (let i = 0; i < m; i++) {
        const t = (i + 0.5) / m;
        const a = Math.PI * (0.18 + 0.64 * t);
        if (round) figure(x - half * 0.9 * Math.cos(a), Z - deep * 0.9 * Math.sin(a), 0.74);
        else figure(x - half + 2 * half * t, Z - deep + 0.05, 0.74);
      }
      for (const s of [-1, 1]) lathe(out, 'marble', [x + s * (half + 0.02), Z + 0.02], [[0.3, 0.11, 0.11], [1.2, 0.09, 0.09]], 6, FRONT);
    }
    fbox(out, 'marble', facade([0, Z], [1, 0]), -18, 18, 0.2, 0.36, -1.3, 0.16, FRONT);
    // Courses of the paving, and the traps in it.
    for (const x of [-9.4, 0.1, 9.6]) flat(out, 'dark', facade([x, -3.4], [1, 0]), 0, 1.2, 0, 0, 0, DARK);
    for (const [x, z] of [[-10.5, -4.2], [9.4, -3.6]]) abox(out, 'dark', [x, STAGE - 0.1, z], [x + 1.1, STAGE + 0.04, z + 0.6], DARK, { bottom: false });
  }
  // Steps at both ends, down toward the seats.
  for (const s of [-1, 1])
    for (let i = 0; i < (detail >= 2 ? 5 : 1); i++) {
      const [a, b] = [s * (18 + (detail >= 2 ? 0.46 * i : 0)), s * 20.9].sort((p, q) => p - q);
      abox(out, 'marble', [a, -0.6, Z - 0.1], [b, detail >= 2 ? 0.45 + 0.23 * i : 1, 1.5], PAVE, { bottom: false });
    }
}

// ------------------------------------------------------------------------------- seats and outer ring

const A0 = 0.05;
const polar = (r, a) => [r * Math.cos(a), r * Math.sin(a)];

/** A ring segment r0..r1 as a stepped solid: tread at y1, riser on the inner side down to y0. */
function tier(out, r0, r1, y0, y1, a0, a1, n, tread, riser, { outer, ends = false, slot = 'seat' } = {}) {
  const at = (r, i, y) => {
    const [x, z] = polar(r, a0 + ((a1 - a0) * i) / n);
    return [x, y, z];
  };
  for (let i = 0; i < n; i++) {
    quad4(out, slot, at(r0, i, y1), at(r1, i, y1), at(r1, i + 1, y1), at(r0, i + 1, y1), tread);
    quad4(out, slot, at(r0, i, y0), at(r0, i, y1), at(r0, i + 1, y1), at(r0, i + 1, y0), riser);
    if (outer !== undefined) quad4(out, 'stone', at(r1, i + 1, outer), at(r1, i + 1, y1), at(r1, i, y1), at(r1, i, outer), riser);
  }
  if (!ends) return;
  const low = outer ?? y0;
  quad4(out, slot, at(r0, 0, low), at(r0, 0, y1), at(r1, 0, y1), at(r1, 0, low), riser);
  quad4(out, slot, at(r1, n, low), at(r1, n, y1), at(r0, n, y1), at(r0, n, low), riser);
}

/**
 * A stepped surface over a half ring: `heights[k][j]` is its level between angles[k..k+1] and radii[j..j+1]. Only
 * treads, risers and the steps between neighbours are drawn, so nothing is hollow.
 */
function terraces(out, radii, angles, heights, segments, colorOf, base = -1.2) {
  const span = angles.at(-1) - angles[0],
    last = radii.length - 1;
  const at = (r, a, y) => {
    const [x, z] = polar(r, a);
    return [x, y, z];
  };
  for (let k = 0; k + 1 < angles.length; k++) {
    const level = heights[k],
      n = Math.max(1, Math.round((segments * (angles[k + 1] - angles[k])) / span));
    for (let i = 0; i < n; i++) {
      const [a, b] = [i, i + 1].map((v) => angles[k] + ((angles[k + 1] - angles[k]) * v) / n);
      for (let j = 0; j < last; j++) {
        const y = level[j],
          under = j === 0 ? base : level[j - 1],
          r = radii[j];
        quad4(out, 'seat', at(r, a, y), at(radii[j + 1], a, y), at(radii[j + 1], b, y), at(r, b, y), colorOf(k, j));
        if (y > under + 0.001) quad4(out, 'seat', at(r, a, under), at(r, a, y), at(r, b, y), at(r, b, under), RISER);
        else if (y < under - 0.001) quad4(out, 'seat', at(r, b, y), at(r, b, under), at(r, a, under), at(r, a, y), RISER);
      }
      quad4(out, 'stone', at(radii[last], b, base), at(radii[last], b, level[last - 1]), at(radii[last], a, level[last - 1]), at(radii[last], a, base), WARM);
    }
  }
  // Steps between neighbouring wedges, and the two ends.
  for (let k = 0; k < angles.length; k++)
    for (let j = 0; j < last; j++) {
      const before = k === 0 ? base : heights[k - 1][j],
        after = k === angles.length - 1 ? base : heights[k][j];
      if (Math.abs(before - after) < 0.01) continue;
      const [lo, hi] = [Math.min(before, after), Math.max(before, after)],
        a = angles[k];
      const q = [at(radii[j], a, lo), at(radii[j + 1], a, lo), at(radii[j + 1], a, hi), at(radii[j], a, hi)];
      quad4(out, 'stone', ...(after > before ? q.reverse() : q), PALE);
    }
}

const AISLES = [33, 62, 90, 118, 147].map((d) => (d * Math.PI) / 180);

function seats(out, detail) {
  const [a0, a1] = [A0, Math.PI - A0];
  const N = pick(detail, 8, 14, 30, 72);
  // Orchestra: a pale marble floor and three broad steps for the seats of honour.
  const floor = Array.from({ length: N + 1 }, (_, i) => polar(7.6, (Math.PI * i) / N));
  extrude(out, 'marble', [...floor, [-7.6, -0.7], [7.6, -0.7]], -0.8, 0.32, PAVE);
  for (const s of [-1, 1]) abox(out, 'marble', [Math.min(s * 7.5, s * 18.4), -0.8, -0.7], [Math.max(s * 7.5, s * 18.4), 0.3, 1.4], PAVE, { bottom: false });
  const steps = pick(detail, 1, 1, 2, 4);
  for (let i = 0; i < steps; i++) {
    const w = 3.75 / steps;
    tier(out, 7.55 + w * i, 7.55 + w * (i + 1) + 0.02, 0, 0.32 + (detail < 2 ? 0.5 : (0.84 * (i + 1)) / steps), a0, a1, N, PAVE, FRONT, { ends: true, slot: 'marble' });
  }
  if (detail >= 2) {
    // The parapet, open in the middle and at its ends; two dolphins close it toward the stage.
    for (const [a, b] of [[0.1, Math.PI / 2 - 0.055], [Math.PI / 2 + 0.055, Math.PI - 0.1]])
      tier(out, 11.32, 11.68, 0.5, 2.2, a, b, Math.ceil(N / 2), FRONT, inMarble('d6bd9f'), { outer: 0.5, ends: true, slot: 'marble' });
  }
  if (detail === 3)
    for (const s of [-1, 1]) {
      const F = facade([s * 9.9, 0.55], [1, 0]);
      const body = [[-1.15, 0.5], [1.15, 0.5], [1.2, 1.55], [0.85, 1.35], [0.3, 1.12], [-0.4, 1.2], [-1, 0.95]].map(([u, y]) => [u * s, y]);
      const ring = s > 0 ? body : body.slice().reverse();
      fan(out, 'marble', ring.map(([u, y]) => F.P(u, y, 0.17)), CAPITAL);
      fan(out, 'marble', ring.map(([u, y]) => F.P(u, y, -0.17)).reverse(), CAPITAL);
      ring.forEach((p, i) => {
        const q = ring[(i + 1) % ring.length];
        quad4(out, 'marble', F.P(...p, 0.17), F.P(...p, -0.17), F.P(...q, -0.17), F.P(...q, 0.17), CAPITAL);
      });
    }

  // The seats as one stepped surface: a gangway behind the parapet, twelve rows, a second gangway, the seven rows
  // above it, worn away in places to a rough slope, and the bare top of the packing.
  const rows = pick(detail, 1, 3, 8, 12),
    rise = 4.8 / rows,
    run = 7.72 / rows;
  const upper = pick(detail, 1, 2, 4, 7),
    w = 4.6 / upper,
    h = 2.8 / upper;
  const radii = [
    11.68,
    ...Array.from({ length: rows }, (_, i) => 12.9 + run * i),
    20.62,
    ...Array.from({ length: upper }, (_, i) => 21.53 + w * i),
    26.13,
    28.1,
  ];
  const first = 1 + rows + 1; // the lowest of the upper rows
  const profile = (left, slot, worn) => [
    1.05,
    ...Array.from({ length: rows }, (_, i) => 1.05 + rise * (i + 1)),
    5.88,
    ...Array.from({ length: upper }, (_, i) => (slot && i < upper * 0.57 ? 5.9 : 6.55 + h * (i + 1) - (i >= left ? 0.28 : 0))),
    worn ? 8.65 : 9.2,
  ];
  // Wedges, and the slots through which the passages under the seats come out.
  const angles = [a0],
    heights = [],
    kept = [];
  const LEFT = [7, 5, 7, 4, 6, 3, 5, 6, 7, 4, 7, 6],
    slots = [AISLES[0], AISLES[1], AISLES[3], AISLES[4]];
  const wedges = detail < 2 ? 1 : LEFT.length;
  for (let k = 0; k < wedges; k++) {
    const b0 = a0 + ((a1 - a0) * k) / wedges,
      b1 = a0 + ((a1 - a0) * (k + 1)) / wedges;
    const left = detail < 2 ? upper : (LEFT[k] * upper) / 7,
      worn = detail >= 2 && LEFT[k] < 5;
    const slot = detail < 2 ? undefined : slots.find((a) => a > b0 && a < b1);
    if (slot !== undefined) {
      angles.push(slot - 0.032, slot + 0.032);
      heights.push(profile(left, false, worn), profile(left, true, worn));
      kept.push(left, left);
    }
    angles.push(b1);
    heights.push(profile(left, false, worn));
    kept.push(left);
  }
  terraces(out, radii, angles, heights, N, (k, j) => {
    if (j === 0 || j === first - 1) return PAVE2;
    if (j === radii.length - 2) return EARTH;
    if (j >= first) return j - first >= kept[k] ? EARTH : j % 2 ? SEAT : SEAT2;
    return j % 3 === 1 ? SEAT2 : SEAT;
  });
  if (detail < 2) return;
  for (const a of slots) {
    const r = 21.53 + w * Math.ceil(upper * 0.57);
    const F = facade(polar(r - 0.02, a), [Math.sin(a), -Math.cos(a)]);
    flat(out, 'dark', F, -0.52, 0.52, 5.95, 7.8, 0.06, DARK);
  }
  if (detail === 3)
    for (let k = 0; k < 60; k++) {
      // Loose blocks along the outer edge.
      if (chance(k * 11) < 0.25) continue;
      const a = a0 + 0.04 + ((a1 - a0 - 0.08) * (k + 0.2 + 0.6 * chance(k * 7))) / 60,
        F = facade(polar(27.95, a), [-Math.sin(a), Math.cos(a)]);
      const half = 0.35 + 0.4 * chance(k * 3);
      fbox(out, 'stone', F, -half, half, 8.4, 9.35 + 0.35 * chance(k + 4), -0.7 - 0.5 * chance(k * 2), 0, tone(k));
    }
  if (detail < 3) return;
  // Stairs between the wedges: half-high steps on the rows. Each frame looks at the orchestra; d counts back up.
  for (const a of [A0 + 0.035, ...AISLES, Math.PI - A0 - 0.035])
    for (let i = 0; i < 12; i++) {
      const y = 1.05 + rise * i,
        F = facade(polar(12.9 + run * (i - 0.5), a), [Math.sin(a), -Math.cos(a)]);
      fbox(out, 'seat', F, -0.42, 0.42, y - 0.05, y + rise * 0.5, -run * 0.52, 0, SEAT2);
    }
}

/** Pier centres of the outer arcade, degrees from the west end round by the south to the east. */
const PIER = (i) => Math.PI - ((4.2 + 6.87 * i) * Math.PI) / 180;
const R = 46.3;

function outerRing(out, detail) {
  const bayFrame = (i, r = R) => wallFace(polar(r, PIER(i)), polar(r, PIER(i + 1)));
  const bay = (i, top) => {
    const F = bayFrame(i),
      L = F.length;
    gateway(out, F, -0.12, L + 0.12, -1.4, top, L / 2, 1.28, 0, 3.9, 3, detail, tone(i + 1));
    if (detail < 2) return;
    // Engaged pilasters on the piers, imposts, and the cornice where it survives.
    fbox(out, 'stone', F, -0.42, 0.42, -1.2, Math.min(top - 0.1, 7.3), -0.1, 0.3, PALE);
    if (detail === 3) {
      for (const [a, b] of [[0.55, L / 2 - 1.28], [L / 2 + 1.28, L - 0.55]]) fbox(out, 'stone', F, a, b + 0, 3.6, 3.9, -0.1, 0.16, PALE, { bottom: true });
      fbox(out, 'stone', F, -0.6, 0.6, -1.2, 0.75, -0.1, 0.42, STONE);
    }
  };
  const cornice = (i, y, first, last) => {
    if (detail < 2) return;
    const F = bayFrame(i),
      L = F.length;
    fbox(out, 'stone', F, first ? 0 : -0.1, last ? L : L + 0.1, y - 0.55, y - 0.25, -0.2, 0.35, PALE, { bottom: true });
    fbox(out, 'stone', F, first ? 0 : -0.1, last ? L : L + 0.1, y - 0.25, y, -0.2, 0.55, STONE, { bottom: true });
  };
  // West: five low arches, then four under their cornice, the middle ones carrying the second storey.
  const west = [6.2, 6.5, 6.3, 6.6, 7.2, 9, 9, 9, 8.7];
  west.forEach((top, i) => {
    bay(i, top);
    if (top > 8) cornice(i, 7.9, i === 5, i === 8);
  });
  const storey = (F, blocks, u, detail_) => {
    // One arch of the second storey between jambs, the wall beside it stepping down.
    const half = 1.2,
      top = 15.5;
    const [l, r] = [u - half - 1.1, u + half + 1.1];
    gateway(out, F, l, r, 8.6, top, u, half, 9.6, 12.4, 1.7, detail_, STONE);
    if (detail_ === 3) fbox(out, 'stone', F, l, r, 14.7, 15, -0.2, 0.3, PALE, { bottom: true });
    for (const [a, b, h] of blocks) fbox(out, 'stone', F, a, b, 8.6, h, -1.7, 0, tone(a * 3 + h));
  };
  if (detail >= 1) {
    const [F5, F6, F7, F8] = [5, 6, 7, 8].map((i) => bayFrame(i));
    storey(F6, [[-0.1, F6.length / 2 - 2.25, 15.5], [F6.length / 2 + 2.25, F6.length + 0.1, 15.5]], F6.length / 2, detail);
    storey(F7, [[-0.1, F7.length / 2 - 2.25, 15.5], [F7.length / 2 + 2.25, F7.length + 0.05, 14.6]], F7.length / 2, detail);
    const n = pick(detail, 2, 2, 5, 9);
    for (let i = 0; i < n; i++) {
      const w = 3.9 / n;
      fbox(out, 'stone', F5, F5.length - w * (i + 1), F5.length - w * i + 0.05, 8.6, 15 - (5.6 * (i + 0.4)) / n, -1.7, 0, tone(i));
      fbox(out, 'stone', F8, w * i - 0.05, w * (i + 1), 8.6, 14 - (5 * (i + 0.6)) / n, -1.7, 0, tone(i + 20));
    }
  }
  // South-east: three whole arches with their cornice between broken ends.
  [15, 16, 17].forEach((i) => {
    bay(i, 8.6);
    cornice(i, 8, i === 15, i === 17);
  });
  // East end: a tall fragment on the last piers with one arch of the second storey.
  bay(22, 5.4);
  bay(23, 8.9);
  {
    const F = bayFrame(23),
      L = F.length;
    if (detail >= 1) storey(F, [[-0.9, L / 2 - 2.25, 12.6], [-2, -0.85, 10.6], [L / 2 + 2.25, L + 0.9, 14.6]], L / 2, detail);
    const [x, z] = polar(44.7, PIER(24) - 0.02);
    abox(out, 'stone', [x - 1.8, -1.4, z - 2.6], [x + 1.6, 8.9, z + 1.4], WARM, { bottom: false });
  }
  // Elsewhere only stumps of the piers.
  for (const i of [9, 10, 11, 12, 13, 14, 18, 19, 20, 21, 22]) {
    const a = PIER(i),
      F = facade(polar(R, a), [Math.sin(a), -Math.cos(a)].map((v) => -v));
    const h = i === 9 || i === 18 ? 5.2 : i === 14 || i === 22 ? 4.4 : 0.8 + 2.6 * chance(i);
    fbox(out, 'stone', F, -1.5, 1.5, -1.4, h, -3, 0, tone(i));
    if (detail === 3) fbox(out, 'stone', F, -0.9, 1.2, h - 0.1, h + 0.7 * chance(i + 3), -2.6, -0.5, tone(i + 1));
  }

  // The ring wall of the corridor and the walls that fanned out under the upper seats.
  const high = (i) => (i < 9 ? 8.3 : i < 14 ? 5.4 + 1.2 * chance(i) : i < 19 ? 7.6 : i < 22 ? 5.6 : 8);
  const skip = detail < 2 ? 2 : 1;
  for (let i = 0; i < 24; i += skip) {
    const F = wallFace(polar(31.4, PIER(i)), polar(31.4, PIER(i + skip))),
      L = F.length;
    fbox(out, 'stone', F, -0.1, L + 0.1, -1.4, high(i) + 0.5 * chance(i * 2) - 0.2, -1.2, 0, tone(i + 5));
  }
  for (let i = 0; i <= 24; i += skip) {
    const a = PIER(i),
      along = [Math.cos(a), Math.sin(a)];
    const F = facade([polar(31, a)[0] - Math.sin(a) * -0.95, polar(31, a)[1] + Math.cos(a) * -0.95], along);
    // The frame runs outward along the wall; its back is 1.9 m off.
    const h = high(Math.min(i, 23));
    const parts = pick(detail, 1, 1, 2, 4);
    for (let k = 0; k < parts; k++) {
      const [u0, u1] = [(10.3 * k) / parts, (10.3 * (k + 1)) / parts];
      const drop = i < 9 || (i > 14 && i < 19) ? 0.35 * chance(i + k * 4) : (0.35 + 1.5 * chance(i * 3 + k)) * (k / parts + 0.3);
      fbox(out, 'stone', F, u0, u1, -1.4, h - drop, -1.9, 0, tone(i + k));
    }
    if (i < 9 && detail >= 2) {
      // Slabs still cover the outer half of the western vaults.
      const G = bayFrame(i, 41.4);
      if (i % 2 === 0) fbox(out, 'stone', G, 0.6, G.length - 0.6, 7.2, 8, -4.6, 0, TOP, { bottom: true });
    }
  }
  // The floor of corridors and passages: trodden earth and old paving.
  const M = pick(detail, 10, 14, 28, 48);
  const arc = (r) => Array.from({ length: M + 1 }, (_, i) => polar(r, 0.03 + ((Math.PI - 0.06) * i) / M));
  extrude(out, 'seat', [...arc(46.1), ...arc(28).reverse()], -0.6, 0.3, EARTH);
}

function portico(out, detail) {
  // North of the stage the foundations of a colonnaded court, falling with the ground toward the shore.
  const fall = (z) => -0.095 * Math.max(0, -22 - z);
  const wall = (x0, z0, x1, z1, h, color) => {
    const n = detail === 3 ? Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / 5)) : 1;
    for (let i = 0; i < n; i++) {
      const [xa, xb] = [x0 + ((x1 - x0) * i) / n, x0 + ((x1 - x0) * (i + 1)) / n],
        [za, zb] = [z0 + ((z1 - z0) * i) / n, z0 + ((z1 - z0) * (i + 1)) / n];
      const thin = 0.45,
        mid = (za + zb) / 2;
      const lift = h * (0.55 + 0.75 * chance(xa + zb * 3));
      const [w, d] = x0 === x1 ? [thin, 0] : [0, thin];
      abox(out, 'stone', [Math.min(xa, xb) - w, -3.4, Math.min(za, zb) - d], [Math.max(xa, xb) + w, fall(mid) + lift, Math.max(za, zb) + d], color ?? tone(xa + za), { bottom: false });
    }
  };
  wall(-29.6, -47, 30, -47, 0.9);
  wall(-29.6, -46.8, -29.6, -20, 1);
  wall(30, -46.8, 30, -20, 0.9);
  wall(-24.5, -25, 24.5, -25, 0.45);
  wall(-24.5, -44.6, -24.5, -25, 0.4);
  wall(24.5, -44.6, 24.5, -25, 0.4);
  if (detail < 2) return;
  for (let i = 0; i < 16; i++) {
    const x = -24.4 + (48.8 * i) / 15;
    if (chance(i + 60) < 0.45) continue;
    const y = fall(-25);
    lathe(out, 'marble', [x, -25], [[y + 0.1, 0.34, 0.34], [y + 0.7 + 1.7 * chance(i), 0.3, 0.3]], detail === 3 ? 10 : 5, SHAFTS[i % SHAFTS.length]);
  }
  if (detail === 3)
    for (let i = 0; i < 22; i++) {
      const x = -27 + 54 * chance(i * 5),
        z = -23.2 - 1.2 * chance(i),
        s = 0.3 + 0.35 * chance(i + 7);
      abox(out, 'stone', [x - s, -1.5, z - s * 0.7], [x + s, 0.35 + 0.4 * chance(i + 2), z + s * 0.7], tone(i), { bottom: false });
    }
}

function skyline(out) {
  stageWall(out, 0);
  const box = (x0, z0, x1, z1, y0, y1, slot, color) => abox(out, slot, [x0, y0, z0], [x1, y1, z1], color, { bottom: false });
  // The orders as three pale bands with the dark between them.
  for (const [x0, x1, y] of [[-20.9, 20.9, 9], [-20.9, 20.9, 16.3], [-20.9, -4.4, 21.9], [12.2, 15.4, 21.9]]) box(x0, -11, x1, -9, y, y + 1.6, 'marble', ENTAB);
  for (const [x0, x1, y0, y1] of [[-20.6, -16.5, 3, 9], [-10.5, -3.9, 3, 9], [3.9, 10.5, 3, 9], [16.5, 20.6, 3, 9], [-20.6, -16.5, 10.6, 16.3], [-10.5, -3.9, 10.6, 16.3], [3.9, 10.5, 10.6, 16.3], [16.5, 20.6, 10.6, 16.3], [-20.6, -4.6, 17.9, 21.9]])
    flat(out, 'marble', facade([0, -9.4], [1, 0]), x0, x1, y0, y1, 0, SOFFIT);
  box(-20.9, -13, 20.9, -0.6, -1, STAGE, 'marble', PAVE);
  box(-25.2, -10.8, -20.9, -0.3, -1.4, 10, 'stone', STONE);
  box(-22.5, -10.8, -20.9, -3, 9.9, 22.9, 'stone', STONE);
  box(20.9, -10.8, 25.2, -0.3, -1.4, 14.4, 'stone', WARM);
  for (const s of [-1, 1]) box(Math.min(s * 25, s * 45.4), -18.8, Math.max(s * 25, s * 45.4), -0.4, -1.4, 3.6, 'stone', PALE);
  // Seats as a cone, the ring round them at its present heights.
  const N = 9;
  const cone = (r0, r1, y0, y1, slot, color, low) => tier(out, r0, r1, low ?? y0, y1, A0, Math.PI - A0, N, color, color, {});
  void cone;
  const at = (r, i, y) => {
    const [x, z] = polar(r, (Math.PI * i) / N);
    return [x, y, z];
  };
  for (let i = 0; i < N; i++) {
    quad4(out, 'marble', at(0.01, i, 0.4), at(11.5, i, 0.4), at(11.5, i + 1, 0.4), at(0.01, i + 1, 0.4), PAVE);
    quad4(out, 'seat', at(11.5, i, 0.4), at(26, i, 9.1), at(26, i + 1, 9.1), at(11.5, i + 1, 0.4), SEAT);
    quad4(out, 'seat', at(26, i, 9.1), at(28.1, i, 9.1), at(28.1, i + 1, 9.1), at(26, i + 1, 9.1), EARTH);
    quad4(out, 'stone', at(28.1, i + 1, -1.2), at(28.1, i + 1, 9.1), at(28.1, i, 9.1), at(28.1, i, -1.2), STONE);
    quad4(out, 'seat', at(28, i, 0.3), at(46, i, 0.3), at(46, i + 1, 0.3), at(28, i + 1, 0.3), EARTH);
  }
  for (const [from, to, h, r0, r1] of [[0, 5, 6.5, 41, 46.3], [5, 9, 9, 41, 46.3], [15, 18, 8.6, 43.3, 46.3], [23, 24, 14, 43.3, 46.3], [0, 8, 8, 31, 41], [15, 19, 7, 31, 41], [9, 15, 5, 31, 39], [20, 24, 6, 31, 40]]) {
    const n = Math.max(1, Math.round((to - from) / 3));
    for (let i = 0; i < n; i++) {
      const [a, b] = [i, i + 1].map((k) => PIER(from + ((to - from) * k) / n));
      extrude(out, 'stone', [polar(r0, a), polar(r1, a), polar(r1, b), polar(r0, b)], -1.4, h, WALLS[(i + from) % 4], { topColor: TOP });
    }
  }
  extrude(out, 'stone', [polar(44.5, PIER(5.4)), polar(R, PIER(5.4)), polar(R, PIER(8.2)), polar(44.5, PIER(8.2))], 8.9, 15.2, STONE, { topColor: TOP });
}

/** Old wall tops are rough, weathered paving, not courses of ashlar: every level face of the sandstone wears the plain stone. */
const TOPS = ['a8916f', 'b09874', '9d8767'].map(inSeat);
function weathered(out) {
  const change = (method, normalAt, colorAt) =>
    (slot, ...rest) => {
      if (slot !== 'stone' || rest[normalAt][1] < 0.9) return out[method](slot, ...rest);
      const p = rest[1][0];
      rest[colorAt] = TOPS[Math.abs(Math.round(p[0] * 0.37 + p[p.length - 1] * 0.53)) % 3];
      return out[method]('seat', ...rest);
    };
  return {
    addQuad: change('addQuad', 2, 4),
    addTriangle: change('addTriangle', 2, 4),
    addConvexPolygon: change('addConvexPolygon', 2, 4),
    addCap: change('addCap', 4, 6),
  };
}

function build(plain, detail) {
  const out = weathered(plain);
  stageWall(out, detail);
  orders(out, detail);
  wings(out, detail);
  stage(out, detail);
  seats(out, detail);
  outerRing(out, detail);
  portico(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'seat', 'marble', 'dark'] });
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
