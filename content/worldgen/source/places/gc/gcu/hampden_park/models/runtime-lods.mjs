/** Hampden Park's four browser levels, modeled from the plan and sections of its master. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  roofPoint,
  round,
  southA,
  southB,
} from '../../../../../../../../packages/worldgen/scripts/hampden-model.mjs';
import { transformed } from '../../../../../../../../packages/worldgen/scripts/lighthouse-models.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  letterAt,
  lettering,
} from '../../../../../../../../packages/worldgen/scripts/stadium-lettering.mjs';
import {
  band,
  between,
  box,
  face,
  openBox,
  pitch,
  ribbon,
  rod,
  steps,
  strut,
} from '../../../../../../../../packages/worldgen/scripts/stadium-level-kit.mjs';

export const surfaces = {
  seam: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.5, metallic: 0.5 },
  plastic: {
    slot: 'trim',
    name: 'molded-seat-and-paint',
    localRef: 'palette:#ffffff',
    roughness: 0.68,
    metallic: 0,
  },
  turf: {
    slot: 'foundation',
    name: 'pitch-grass',
    localRef: 'palette:#fefefe',
    roughness: 1,
    metallic: 0,
  },
  brick: { graph: 'brick', slot: 'wall', roughness: 0.92, metallic: 0 },
  ground: { graph: 'gravel', slot: 'foundation', roughness: 1, metallic: 0 },
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.92, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.62, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24, metallic: 0.14 },
};

const TAU = Math.PI * 2,
  DEGREE = Math.PI / 180;
const fieldY = -4.2,
  /** The terrain falls away round the stadium; its brick foot goes on down to it. */
  footY = -8.5;
const white = [0.82, 0.83, 0.79],
  concrete = [0.56, 0.57, 0.54],
  blue = [0.025, 0.16, 0.34],
  steel = [0.08, 0.15, 0.19],
  rust = [0.29, 0.13, 0.07],
  bronze = [0.32, 0.17, 0.11],
  brick = [0.53, 0.19, 0.085],
  glass = [0.22, 0.36, 0.43],
  red = [0.68, 0.035, 0.045],
  seatBlue = [0.07, 0.24, 0.43],
  dark = [0.035, 0.05, 0.06],
  gravel = [0.36, 0.35, 0.31];

/**
 * Per level: the step round the bowl in degrees (twice as much along its flat sides), bands of
 * seats below row 26, above it and in the South Stand's upper deck, bays of a roof frame and sides
 * of a turret.
 */
const details = [
  { step: 15, seats: [1, 1, 1], bays: 2, sides: 6 },
  { step: 10, seats: [2, 5, 2], bays: 4, sides: 10 },
  { step: 6.5, seats: [5, 8, 6], bays: 4, sides: 14 },
  { step: 4, seats: [13, 13, 15], bays: 10, sides: 24 },
];

const radial = (a, r, y) => [r * Math.sin(a), y, r * Math.cos(a)];
const upright = (x0, x1, y0, y1, z) => [
  [x0, y0, z],
  [x1, y0, z],
  [x1, y1, z],
  [x0, y1, z],
];

/** Angles where the mapped South Stand steps in or out, the fourth and fifth at its entrance. */
const jogs = [4.1701, 4.2874, 4.4508, 4.6897, 4.83, 5.6772];
/**
 * Cuts round the stadium: the low stands from the South Stand's one end round to its other, then
 * the South Stand itself, whose roof is 9 m higher.
 */
const cuts = details.map(({ step }, level) => {
  const span = (from, to) => {
    const list = [from];
    while (to - list.at(-1) > 1e-9) {
      const a = list.at(-1);
      const next = a + step * DEGREE * (Math.abs(Math.sin(a)) > 0.78 ? 2 : 1);
      list.push(to - next < step * DEGREE * 0.6 ? to : next);
    }
    return list;
  };
  const join = (parts) => parts.flatMap((part, i) => (i ? part.slice(1) : part));
  const near = 4e-4;
  const ends = [southA + 1e-6, southB - 1e-6];
  // From afar the entrance stands in line with the wall beside it.
  const stops = level < 2 ? [4.685, 4.8345] : jogs;
  const marks = [
    ends[0],
    ...stops.flatMap((a) => (level < 2 ? [a] : [a - near, a + near])),
    ends[1],
  ];
  const south = join(
    marks.slice(1).map((to, i) => {
      const from = marks[i];
      const isEntrance = level < 2 && from === stops[0];
      return isEntrance || to - from < 1e-3 ? [from, to] : span(from, to);
    }),
  );
  // The gap where the North Stand's extension stands in front.
  const north = join([span(southB - TAU, 1.0838), span(1.0838, 2.042), span(2.042, southA)]);
  return { north, south, all: [...north, ...south.slice(1)] };
});

/** A curve drawn straight from cut to cut, so that everything laid on it meets it. */
function straight(list, curve) {
  const points = list.map(curve);
  return (a) => {
    let k = 1;
    while (k < list.length - 1 && list[k] < a) k++;
    return between(points[k - 1], points[k], (a - list[k - 1]) / (list[k] - list[k - 1]));
  };
}

/** An upright or leaning wall along cuts, drawn from outside, or from inside with `inward`. */
function wall(out, slot, list, low, high, color, inward = false) {
  for (let i = 1; i < list.length; i++) {
    const [a, b] = [list[i - 1], list[i]];
    const [p, q] = [low(a), low(b)];
    const side = inward ? -1 : 1;
    const tint = typeof color === 'function' ? color((a + b) / 2) : color;
    face(out, slot, [p, q, high(b), high(a)], tint, [
      (p[2] - q[2]) * side,
      0,
      (q[0] - p[0]) * side,
    ]);
  }
}

const decks = {
  low: { hx: 39, hz: 90, r: 39, y: fieldY + 0.4, run: 0.93, rise: 0.315 },
  high: { hx: 67, hz: 109, r: 51, y: 7.2, run: 0.9, rise: 0.48 },
};
/** Front of the glazed hospitality rooms between the South Stand's decks. */
const rooms = (y) => (a) => round(a, 65, 108, 50, y);
const isSouth = (a) => a > southA && a < southB;
/** How far a deck may reach: to the rooms, or to the outer wall, which cuts off the widest rows. */
const reach = { low: new Map(), high: new Map() };
function limit(isLow, a) {
  const known = isLow ? reach.low : reach.high;
  if (!known.has(a)) {
    const end = isSouth(a) && isLow ? rooms(0)(a) : roofPoint(a, isSouth(a) ? 1 : 0.97);
    known.set(a, Math.hypot(end[0], end[2]) - (isSouth(a) && isLow ? 0.15 : 0.6));
  }
  return known.get(a);
}
/** The line of one row of seats round the bowl. */
const line = (deck, row) => (a) => {
  const { hx, hz, r, y, run, rise } = deck;
  const [x, , z] = round(a, hx + row * run, hz + row * run, r + row * run * 0.55);
  const scale = Math.min(1, limit(deck === decks.low, a) / Math.hypot(x, z));
  return [x * scale, y + row * rise, z * scale];
};

/** Blue and red blocks, HAMPDEN across the North Stand, a saltire at both ends, and the stairs. */
function seatColor(level, deck, row, a) {
  const turn = (a / TAU) * 44;
  if (level > 1 && Math.abs(turn - Math.round(turn)) < 0.045) return concrete;
  const [x, , z] = line(deck, row)(a);
  const isLow = deck === decks.low;
  if (isLow && x > 0 && Math.abs(z) < 43 && row > 12 && row < 45) {
    const [u, v] = [(z + 43) / 12.28, (row - 13) / 31];
    if (level === 3 && letterAt('HAMPDEN', u, v, 0.115)) return white;
    if (level && u >= 3 && u < 4) return red;
  }
  if (level === 3 && isLow && Math.abs(z) > 93 && Math.abs(x) < 31) {
    const [u, v] = [x / 31, (row - 3) / 47];
    if (Math.min(Math.abs(v - (u + 1) / 2), Math.abs(v - (1 - u) / 2)) < 0.075) return white;
  }
  const isRed =
    (x > 0 && Math.abs(z) > 40 && Math.abs(z) < 70) ||
    (Math.abs(z) > 100 && Math.abs(x) > 22 && Math.abs(x) < 45) ||
    (!isLow && Math.abs(z) < 25);
  return isRed ? red : seatBlue;
}

/** A band of seats, cut where its colors change; the cuts lie on one line for all bands. */
function seats(out, level, deck, from, to, list) {
  const row = (from + to) / 2;
  const cells = [];
  for (let i = 1; i < list.length; i++) {
    const count = Math.ceil((list[i] - list[i - 1]) / ([3, 1, 0.25, 0.25][level] * DEGREE));
    const fine = [...steps(count, list[i - 1], list[i]).slice(0, -1), list[i]];
    for (let k = 1; k <= count; k++) {
      const color = seatColor(level, deck, row, (fine[k - 1] + fine[k]) / 2);
      if (k > 1 && cells.at(-1).color === color) cells.at(-1).end = fine[k];
      else cells.push({ color, end: fine[k] });
    }
  }
  const places = [list[0], ...cells.map((cell) => cell.end)];
  const colors = cells.map((cell) => cell.color);
  const at = (r, dy = 0) => {
    const curve = straight(list, line(deck, r));
    return (a) => curve(a).map((value, axis) => value + (axis === 1 ? dy : 0));
  };
  if (level < 3) {
    // Shadows and steps between the rows, as stripes and as a lighter tone.
    const bare = [0.08, 0.08, Math.round(from) % 2 ? 0.14 : 0.04][level];
    const tint = (cell) => between(colors[cell], concrete, bare);
    band(out, 'plastic', places, at(from), at(to), tint, 'up');
    return;
  }
  const rise = (to - from) * deck.rise;
  const behind = from + (to - from) * 0.58;
  const top = (a) => at(behind)(a).map((v, axis) => (axis === 1 ? at(from)(a)[1] + rise + 0.4 : v));
  const shade = 0.9 + (Math.round(from / 2) % 2) * 0.1;
  band(
    out,
    'plastic',
    places,
    at(from, 0.34),
    top,
    (cell) => colors[cell].map((v) => v * shade),
    'up',
  );
  const floor = (cell) => between(concrete, colors[cell], 0.4);
  band(out, 'concrete', places, top, at(to, 0.34), floor, 'up');
}

/** The white seats as strips over the stands, where their rows are too coarse to show them. */
function emblems(out, level, list) {
  const lift = level === 1 ? 0.35 : 0.2;
  const { low } = decks;
  const tint = between(white, concrete, 0.15);
  // HAMPDEN: the strokes of an upright sign, laid on the straight rows 13 to 44.
  const wide = 12.28 * 0.75;
  const onRows = ([x, y]) => {
    const row = 13 + (31 * y) / wide;
    return [low.hx + row * low.run, low.y + row * low.rise + lift, x];
  };
  const sign = {
    addQuad: (_slot, _ref, points, normal) => {
      if (normal[2] > 0.9) face(out, 'plastic', points.map(onRows), tint, [0, 1, 0]);
    },
    addTriangle: () => {},
    addConvexPolygon: () => {},
  };
  lettering(sign, 'HAMPDEN', { width: 12.28 * 7, height: wide, stroke: 0.23 * wide });
  // A saltire at each end, from row 3 to row 50 and 31 m to either side.
  for (const middle of [0, Math.PI])
    for (const way of [-1, 1]) {
      const at = (v, side) => {
        const row = Math.min(52.5, Math.max(0, 3 + 47 * (v + side * 0.075)));
        const curve = straight(list, line(low, row));
        // The direction in which this row passes the wanted distance from the axis.
        let [from, to] = [-0.45, 0.45];
        const x = 31 * (2 * v - 1);
        for (let i = 0; i < 24; i++) {
          const a = (from + to) / 2;
          if (curve(middle + way * a)[0] * way * (middle ? -1 : 1) < x) from = a;
          else to = a;
        }
        return curve(middle + way * from).map((value, axis) => value + (axis === 1 ? lift : 0));
      };
      const vs = steps(level === 1 ? 4 : 8);
      for (let k = 1; k < vs.length; k++) {
        const strip = [at(vs[k - 1], -1), at(vs[k], -1), at(vs[k], 1), at(vs[k - 1], 1)];
        face(out, 'plastic', strip, tint, [0, 1, 0]);
      }
    }
}

function bowl(out, level) {
  const { north, south, all } = cuts[level];
  const { low, high } = decks;
  const [below, above, upper] = details[level].seats;
  const rows = (deck, from, to, count, list) => {
    const edges = steps(count, from, to);
    for (let i = 1; i < edges.length; i++) seats(out, level, deck, edges[i - 1], edges[i], list);
  };
  rows(low, 0, 26, below, all);
  // From afar the low stands run on up to the roof, which leaves no slit behind them to fill.
  const top = level ? 53 : 62;
  rows(low, 26, top, above, north);
  rows(high, 0, 30, upper, south);
  // A gravel margin and the wall under the first row.
  const lift = [0.3, 0.16, 0.06, 0.05][level];
  const foot = (a) => round(a, 39, 90, 39, fieldY - lift);
  band(out, 'ground', all, (a) => round(a, 30, 50, 2, fieldY - lift), foot, gravel, 'up');
  wall(out, 'concrete', all, foot, line(low, 0), concrete, true);
  pitch(out, level, { y: fieldY + 0.05, apron: [38.5, 61], depth: lift + 0.05 });
  band(out, 'concrete', south, line(low, 26), rooms(4.4), concrete, 'up');
  wall(out, 'glass', south, rooms(4.1), rooms(7), glass, true);
  band(out, 'concrete', south, rooms(7), line(high, 0), concrete, 'up');
  // Where the South Stand ends, its deck stands higher than the terraces.
  for (const [a, way] of [
    [southA + 0.002, -1],
    [southB - 0.002, 1],
  ]) {
    const outside = a + way * 0.004;
    const cheek = [
      line(low, 26)(outside),
      line(low, 53)(outside),
      line(high, 30)(a),
      line(high, 0)(a),
    ];
    face(out, 'concrete', cheek, concrete, [way * Math.cos(a), 0, -way * Math.sin(a)]);
  }
  // Their backs, which show through the slit under the roof and over the North Stand's extension.
  const back = (deck, row) => (a) => {
    const [x, , z] = line(deck, row)(a);
    return [x, level ? footY : 0, z];
  };
  const open = north.filter((a) => a > 1.083 && a < 2.043);
  wall(out, 'concrete', level ? north : open, back(low, top), line(low, top), concrete);
  if (!level) return;
  if (level < 3) emblems(out, level, north);
  wall(out, 'concrete', south, back(high, 30), line(high, 30), concrete);
  if (level > 1) {
    const posts = straight(south, (a) => a && rooms(0)(a));
    for (const a of steps(level === 3 ? 74 : 37, southA + 0.005, southB - 0.005)) {
      const [x, , z] = posts(a).map((value) => value * 0.998);
      ribbon(out, 'metal', [x, 4.1, z], [x, 7, z], level === 3 ? 0.1 : 0.16, white, [-x, 0, -z]);
    }
  }
  // Forty-four dark stair mouths.
  for (let i = 0; i < 44; i++) {
    const a = ((i + 0.5) * TAU) / 44;
    const o = transformed(out, a, line(low, isSouth(a) ? 14 : 25)(a));
    const z = level === 1 ? -0.4 : -0.2;
    face(o, 'glass', upright(-1.25, 1.25, 0.2, 2.4, z), dark, [0, 0, -1]);
    if (level === 1) continue;
    face(o, 'glass', upright(-1.25, 1.25, 0.2, 2.4, 0.12), dark, [0, 0, 1]);
    openBox(
      o,
      'concrete',
      [-1.4, 2.3, -0.25],
      [1.4, 2.5, 0.25],
      concrete,
      level === 2 ? '-y -x +x' : '',
    );
  }
  screens(out, level);
}

/** Only the front of each stroke of a sign. */
const fronts = (out) => ({
  addQuad: (slot, ref, points, normal, uv, color) => {
    if (normal[2] > 0.9) out.addQuad(slot, ref, points, normal, uv, color);
  },
  addTriangle: () => {},
  addConvexPolygon: () => {},
});

/** Screens under the roof at both ends. */
function screens(out, level) {
  for (const side of [-1, 1]) {
    const o = transformed(out, side < 0 ? 0 : Math.PI, [0, 0, side * 126]);
    openBox(o, 'metal', [-12, 7, -0.4], [12, 13.2, 0.2], steel, '');
    face(o, 'glass', upright(-11.7, 11.7, 7.25, 12.95, level === 1 ? 0.35 : 0.25), blue, [0, 0, 1]);
    if (level === 1) continue;
    const sign = { width: 20, height: 1.8, y: 9, z: 0.28, color: white, stroke: 0.16 };
    lettering(fronts(o), 'HAMPDEN PARK', sign);
    for (const x of [-10, 10]) strut(o, 'metal', [x, 13.2, 0], [x, 17, 0], 0.25, 0.3, steel);
  }
}

/** Pale sheets under eighty-four exposed lattice frames, 9 m higher over the South Stand. */
function roof(out, level) {
  const { north, south } = cuts[level];
  const at =
    (t, dy = 0) =>
    (a) =>
      roofPoint(a, t, dy);
  const drop = level ? 0.3 : 0;
  // The finer members, which are not drawn from afar, darken the sheets a little.
  const sheets = between(white, bronze, [0.2, 0.09, 0, 0][level]);
  for (const list of [north, south]) {
    band(out, 'seam', list, at(0), at(1), sheets, 'up');
    // The lining is split along the same diagonals as the sheets, so that the two never cross.
    for (let i = 1; i < list.length; i++) {
      const [a, b] = [list[i - 1], list[i]];
      const under = [at(0, -drop)(a), at(1, -drop)(a), at(1, -drop)(b), at(0, -drop)(b)];
      face(out, 'seam', under, white, [0, -1, 0]);
    }
    if (!level) continue;
    wall(out, 'metal', list, at(1, -0.85), at(1, 0.02), white);
    wall(out, 'metal', list, at(0, -0.85), at(0, 0.02), white, true);
  }
  // The South Stand's roof ends in a gable on both sides.
  for (const [low, high] of [
    [southA, southA + 1e-6],
    [southB, southB - 1e-6],
  ]) {
    const gable = [at(0)(low), at(1)(low), at(1)(high), at(0)(high)];
    const side = [Math.cos(low), 0, -Math.sin(low)];
    face(out, 'metal', gable, white, side);
    const back = side.map((value) => -value);
    face(out, 'metal', gable, white, back);
  }
  const frames = level ? 84 : 42;
  const edges = [north, south].map((list) => [0, 1].map((t) => straight(list, at(t, 0.05))));
  for (let i = 0; i < frames; i++) {
    const a = ((i + 0.5) * TAU) / frames;
    if (level > 1) frame(out, level, a, i);
    else if (isSouth(a)) ridge(out, level, a, edges[1]);
    // The low stands' cuts run on from the South Stand's far end, a full turn back.
    else ridge(out, level, a > southB ? a - TAU : a, edges[0]);
  }
  if (level < 2) return;
  for (const t of level === 3 ? [0.22, 0.51, 0.82] : [])
    for (const list of [north, south])
      for (let i = 1; i < list.length; i++)
        ribbon(out, 'metal', at(t, 0.2)(list[i - 1]), at(t, 0.2)(list[i]), 0.16, rust, [0, 1, 0]);
  // Plant on the back of the South Stand's roof.
  for (let i = 0; i < 14; i++) {
    const a = southA + 0.1 + ((southB - southA - 0.2) * i) / 13;
    const o = transformed(out, a, at(0.88, 0.1)(a));
    openBox(o, 'metal', [-1.1, 0, -1.4], [1.1, 1.4, 1.4], [0.63, 0.66, 0.64], '-y');
    for (let j = 0; level === 3 && j < 6; j++) {
      const y = 0.25 + j * 0.17;
      face(o, 'metal', upright(-0.95, 0.95, y, y + 0.07, 1.44), steel, [0, 0, 1]);
    }
  }
}

/** How high a frame's upper chords stand over the roof, at `t` from its inner to its outer edge. */
const bow = (a, t) => 0.45 + (isSouth(a) ? 5 : 3.8) * Math.sin(Math.PI * t);
const rusty = (a) => (isSouth(a) ? rust : bronze);

/** From afar one frame, or two neighbours together, is a bowed ridge in place of its lattice. */
function ridge(out, level, a, ends) {
  const along = [Math.cos(a), 0, -Math.sin(a)];
  const wide = [2, 1.1][level];
  const tone = rusty(a);
  const at = (t, side) =>
    between(ends[0](a), ends[1](a), t).map(
      (v, axis) => v + along[axis] * wide * side + (axis === 1 ? bow(a, t) - 0.8 * side * side : 0),
    );
  const ts = steps(details[level].bays);
  for (let k = 1; k < ts.length; k++)
    for (const side of [-1, 1]) {
      const [s, t] = [ts[k - 1], ts[k]];
      const strip = [at(s, 0), at(t, 0), at(t, side), at(s, side)];
      face(out, 'metal', strip, tone, [along[0] * side, 1, along[2] * side]);
    }
}

/** One roof frame: two bowed lattices side by side, with a steel post under its outer end. */
function frame(out, level, a, index) {
  const width = isSouth(a) ? 1.6 : 1.15,
    color = rusty(a);
  const along = [Math.cos(a), 0, -Math.sin(a)],
    against = along.map((value) => -value);
  const at = (t, side, isUpper) =>
    roofPoint(a, t, 0.18 + (isUpper ? bow(a, t) : 0)).map(
      (value, axis) => value + along[axis] * width * side,
    );
  const ts = steps(details[level].bays);
  const [thick, thin] = level === 3 ? [0.26, 0.14] : [0.34, 0.22];
  for (const side of [-1, 1]) {
    if (level === 3) rod(out, 'metal', at(0, side), at(1, side), thick, color);
    else ribbon(out, 'metal', at(0, side), at(1, side), thick, color, [0, 1, 0]);
    for (let k = 1; k < ts.length; k++) {
      const [s, t] = [ts[k - 1], ts[k]];
      rod(out, 'metal', at(s, side, 1), at(t, side, 1), thick, color);
      const ties = [
        [at(s, side), at(t, side, 1)],
        [at(s, side, 1), at(t, side)],
      ];
      // Crossed ties up close; on the street level single ones, by turns on one side and the other.
      for (const [i, [p, q]] of ties.entries())
        if (level === 3 || (k + i + (side > 0 ? 1 : 0)) % 4 === 0)
          for (const way of [along, against]) ribbon(out, 'metal', p, q, thin, color, way);
    }
  }
  const head = roofPoint(a, 0.9, -0.2);
  rod(out, 'metal', [head[0], isSouth(a) ? 18 : 11, head[2]], head, 0.44, steel);
  if (index % 3 === 0) {
    // Floodlights over the edge of the roof.
    const o = transformed(out, a, roofPoint(a, 0.03, 1.3));
    openBox(o, 'metal', [-1.5, -0.3, -0.3], [1.5, 0.7, 0.4], steel, '');
    const lamps =
      level === 3
        ? steps(3, -1.35, 0.75).flatMap((x) => [
            [x, -0.2],
            [x, 0.23],
          ])
        : [];
    for (const [x, y] of lamps)
      face(o, 'plastic', upright(x, x + 0.53, y, y + 0.33, -0.34), white, [0, 0, -1]);
  }
  if (level < 3) return;
  for (const t of ts)
    for (const way of [1, -1])
      ribbon(out, 'metal', at(t, -1, 1), at(t, 1, 1), 0.14, color, [0, way, 0]);
}

/** Brick below, blue or silver cladding above; the brick takes up the slope of the terrain. */
function walls(out, level) {
  const { north, south } = cuts[level];
  const plan = (t, scale, y) => (a) => {
    const p = roofPoint(a, t);
    return [p[0] * scale, y, p[2] * scale];
  };
  const edge = (y) => plan(1, 1.022, y);
  const closed = north.filter((a) => a < 1.084 || a > 2.0419);
  const low = (y) => plan(0.97, 1, y);
  const high = (y) => plan(1, 1, y);
  // The paving round the foot, a step above the levelled ground at 0 so that the two never share a height; its
  // outer side goes down to the terrain.
  const pavedY = 0.1;
  for (const [list, inside] of [
    [north, low(pavedY)],
    [south, high(pavedY)],
  ]) {
    if (level) band(out, 'brick', list, inside, edge(pavedY), brick, 'up');
    wall(out, 'brick', list, edge(footY), level ? edge(pavedY) : inside, brick);
  }
  const split = closed.findIndex((a) => a > 2);
  for (const list of [closed.slice(0, split), closed.slice(split)]) {
    wall(out, 'brick', list, low(0), low(4.2), brick);
    wall(out, 'metal', list, low(4.2), low(level ? 15.2 : 15.9), blue);
    if (level) wall(out, 'metal', list, low(10), low(15.2), concrete, true);
  }
  wall(out, 'brick', south, high(0), high(5), brick);
  const silver = (a) =>
    level || Math.abs(high(0)(a)[2]) > 92 ? white : between(white, glass, 0.3);
  wall(out, 'metal', south, high(5), high(level ? 22.8 : 22.95), silver);
  wall(out, 'metal', south, high(18), high(22.8), concrete, true);
  // The South Stand stands a few meters further out; its wall returns to the lower one beside it.
  for (const [a, way] of [
    [southA, -1],
    [southB, 1],
  ]) {
    const inner = low(0)(a).map((value, axis) => value * (axis === 1 ? 1 : 0.98));
    const raised = (p) => [p[0], 16, p[2]];
    const side = [inner, high(0)(a), raised(high(0)(a)), raised(inner)];
    face(out, 'metal', side, white, [way * Math.cos(a), 0, -way * Math.sin(a)]);
  }
  southWall(out, level, straight(south, high(0)));
  extension(out, level);
  if (level < 2) return;
  // Doors, and the white rungs of the cladding over them.
  const on = straight(north, low(0));
  for (let i = 0; i < 28; i++) {
    const a = (i * 8 * southA) / 220;
    const p = on(a);
    if (i && Math.sin(a) > 0.75 && p[2] > -48.5 && p[2] < 50) continue;
    const o = transformed(out, a, p);
    openBox(o, 'metal', [-1.3, 0.1, 0], [1.3, 2.6, 0.25], steel, '-z -y');
    for (let y = 2.8; level === 3 && y < 15; y += 1.8)
      face(o, 'metal', upright(-1.6, 1.6, y, y + 0.08, 0.13), white, [0, 0, 1]);
  }
  // Between the South Stand and the east end the doors stand side by side.
  const [from, to] = [southB - TAU + 0.01, -0.02];
  const east = [from, ...north.filter((a) => a > from && a < to), to];
  const lift = (y) => (a) => on(a).map((value, axis) => (axis === 1 ? y : value * 1.0018));
  wall(out, 'metal', east, lift(0.1), lift(2.6), steel);
  for (let y = 2.8; y < 15; y += 1.8)
    wall(out, 'metal', east, lift(y), lift(y + (level === 3 ? 0.08 : 0.14)), white);
}

/** Five bands of windows, blue downpipes and doors on the South Stand's silver wall. */
function southWall(out, level, on) {
  if (!level) return;
  const { south } = cuts[level];
  const lift = [0, 0.3, 0.22, 0.2][level];
  const off = (d, y) => (a) => {
    const p = on(a);
    return [p[0] + Math.sin(a) * d, y, p[2] + Math.cos(a) * d];
  };
  // The windows end 92 m to either side of the middle.
  const beside = steps(1500, southA + 1e-5, southB - 1e-5).filter((a) => Math.abs(on(a)[2]) < 92);
  const [from, to] = [beside[0], beside.at(-1)];
  const list = [from, ...south.filter((a) => a > from && a < to), to];
  const tint = level === 3 ? glass : between(glass, white, 0.1);
  for (const y of [7.2, 10.4, 13.6, 16.8, 20]) {
    // No windows in the short returns where the wall steps in or out.
    for (let i = 1; i < list.length; i++)
      if (list[i] - list[i - 1] > 1e-3)
        wall(out, 'glass', [list[i - 1], list[i]], off(lift, y), off(lift, y + 1.2), tint);
    for (const a of level === 3 ? steps(200, list[0], list.at(-1)) : [])
      ribbon(out, 'metal', off(0.26, y)(a), off(0.26, y + 1.2)(a), 0.08, white, radial(a, 1, 0));
  }
  for (let i = 0; i < 35; i++) {
    const a = southA + ((southB - southA) * i) / 35 + 1e-5;
    const [p, q] = [off(0.13, 0)(a), off(0.13, 22.5)(a)];
    if (level === 3) strut(out, 'metal', p, q, 0.3, 0.3, blue);
    else ribbon(out, 'metal', off(0.4, 0)(a), off(0.4, 22.5)(a), 0.4, blue, radial(a, 1, 0));
    if (level === 1) continue;
    const o = transformed(out, a, on(a));
    openBox(o, 'metal', [-1.4, 0.2, 0], [1.4, 2.5, 0.35], blue, '-z -y');
  }
}

/** A round stair tower: brick foot, blue glazed shaft, a band of windows and a white cap. */
function turret(out, level, [x, z, r, h]) {
  const isLarge = r > 6.5;
  const sides = isLarge ? details[level].sides : [4, 6, 10, 16][level];
  const ring = steps(sides, 0, TAU);
  const at = (reach, y) => (a) => [x + reach * Math.sin(a), y, z + reach * Math.cos(a)];
  const up = (a) => radial(a, 1, 0);
  const tube = (slot, r0, y0, r1, y1, color) => {
    for (let i = 1; i <= sides; i++) {
      const [a, b] = [ring[i - 1], ring[i]];
      const points = [at(r0, y0)(a), at(r0, y0)(b), at(r1, y1)(b), at(r1, y1)(a)];
      face(out, slot, points, color, up((a + b) / 2));
    }
  };
  const floor = (slot, r0, r1, y, color) => {
    for (let i = 1; i <= sides; i++) {
      const [a, b] = [ring[i - 1], ring[i]];
      face(out, slot, [at(r0, y)(a), at(r0, y)(b), at(r1, y)(b), at(r1, y)(a)], color, [0, 1, 0]);
    }
  };
  const disc = (slot, reach, y, color) => {
    const points = ring.slice(1).map(at(reach, y));
    out.addConvexPolygon(slot, 'metric:uv', points, [0, 1, 0], (p) => [p[0], p[2]], color);
  };
  tube('brick', r, -4, r, 4.8, brick);
  if (level === 0) {
    tube('metal', r, 4.8, r, h, between(blue, glass, 0.2));
    disc('seam', r, h, white);
    return;
  }
  tube('metal', r, 4.8, r, h - 2, level === 1 ? between(blue, white, 0.04) : blue);
  tube('glass', r, h - 2, r, h, between(glass, white, level === 3 ? 0 : 0.12));
  tube('metal', r + 0.4, h, r + 0.4, h + 0.25, white);
  if (isLarge) {
    // The entrance towers carry a shallow glazed lantern.
    floor('seam', r * 0.8, r + 0.4, h + 0.25, white);
    tube('glass', r * 0.82, h + 0.23, r * 0.64, h + 1.45, between(glass, white, 0.1));
    disc('metal', r * 0.64, h + 1.45, white);
  } else disc('seam', r + 0.4, h + 0.25, white);
  if (level === 1) return;
  for (const [y, color] of [
    [4.5, brick],
    [h - 2, white],
  ])
    tube('metal', r + 0.2, y, r + 0.2, y + (level === 3 ? 0.16 : 0.3), color);
  const ribs = level === 3 ? 24 : 12;
  const chord = Math.cos(Math.PI / sides);
  for (let i = 0; i < ribs; i++) {
    const a = (i * TAU) / ribs;
    const turn = Math.abs((((a * sides) / TAU) % 1) - 0.5) < 0.4 ? chord : 1;
    const reach = r * turn + 0.05;
    ribbon(
      out,
      'metal',
      at(reach, 4.8)(a),
      at(reach, h)(a),
      level === 3 ? 0.1 : 0.16,
      white,
      up(a),
    );
  }
  if (level < 3) return;
  for (let j = 1; isLarge && j < 13; j++) {
    const y = 4.8 + ((h - 6.8) * j) / 13;
    tube('metal', r + 0.03, y - 0.03, r + 0.03, y + 0.03, [0.22, 0.31, 0.37]);
  }
  for (let i = 1; i <= sides; i++) {
    const [a, b] = [ring[i - 1], ring[i]];
    rod(out, 'metal', at(r + 0.35, h + 0.95)(a), at(r + 0.35, h + 0.95)(b), 0.07, steel);
    rod(out, 'metal', at(r + 0.35, h + 0.25)(a), at(r + 0.35, h + 0.95)(a), 0.06, steel);
  }
}

/** The main entrance between two round towers: glass behind white floors and blue louvers. */
function entrance(out, level) {
  const towers = [
    [-119.7, 35.6, 7.2, 25.1],
    [-119.2, -23, 7.1, 25.1],
    [-112, 65, 4.9, 19],
    [-111.4, -57.8, 4.9, 19],
    [-115.3, 46.8, 2.2, 22],
    [-114.4, -46.6, 2.2, 22],
  ];
  for (const tower of towers) turret(out, level, tower);
  const o = transformed(out, -TAU / 4, [-115, 0, 6.3]);
  const front = (slot, x0, x1, y0, y1, z, color) =>
    face(o, slot, upright(x0, x1, y0, y1, z), color, [0, 0, 1]);
  front('glass', -22, 22, 2.5, 22.8, 0.25, level ? glass : between(glass, blue, 0.4));
  openBox(o, 'metal', [-23, 22.8, -0.4], [23, 24.1, 0.5], blue, level ? '' : '-y');
  // Fifteen brick steps, and their foot down to the ground.
  const count = [1, 1, 5, 15][level];
  front('brick', -21, 21, -4, level > 1 ? 2.5 / count : 0, 6, brick);
  const flat = (y, z0, z1) =>
    face(
      o,
      'brick',
      [
        [-21, y, z0],
        [21, y, z0],
        [21, y, z1],
        [-21, y, z1],
      ],
      brick,
      [0, 1, 0],
    );
  if (level < 2) {
    const slope = [
      [-21, 0, 6],
      [21, 0, 6],
      [21, 2.5, 0.2],
      [-21, 2.5, 0.2],
    ];
    face(o, 'brick', slope, brick, [0, 1, 1]);
  } else
    for (let j = 0; j < count; j++) {
      const [y, z] = [((j + 1) * 2.5) / count, 6 - (j * 5.8) / count];
      if (j) front('brick', -21, 21, (j * 2.5) / count, y, z, brick);
      flat(y, z - 5.8 / count, z);
    }
  for (const x of level ? [-21, 21] : []) {
    const side = [
      [x, -4, 0],
      [x, -4, 6],
      [x, 0.1, 6],
      [x, 2.5, 0],
    ];
    face(o, 'brick', side, brick, [x, 0, 0]);
  }
  if (!level) return;
  for (const y of [6, 10, 14, 18])
    front('metal', -21, 21, y, y + 0.8, level === 1 ? 0.45 : 0.38, white);
  for (let x = -20; level > 1 && x <= 20; x += 4)
    front('metal', x - 0.08, x + 0.08, 2.5, 22.6, 0.4, white);
  const sign = { width: 27, height: 1.7, y: 22.45, z: level === 1 ? 0.8 : 0.56, color: white };
  lettering(level === 3 ? o : fronts(o), 'HAMPDEN', {
    ...sign,
    stroke: [0, 0.3, 0.2, 0.14][level],
  });
  for (const side of [-1, 1]) {
    const [x0, x1] = side > 0 ? [9, 23] : [-23, -9];
    if (level === 1) front('metal', x0, x1, 6, 18.3, 1, between(blue, glass, 0.35));
    for (let j = 0; level > 1 && j < 16; j++) {
      const y = 6 + j * 0.8;
      if (level === 2) front('metal', x0, x1, y, y + 0.36, 1, blue);
      else openBox(o, 'metal', [x0, y, 0.6], [x1, y + 0.25, 1.4], blue, side > 0 ? '+x' : '-x');
    }
  }
  if (level === 1) return;
  // A canopy of thin slats over the steps.
  for (let x = -22; x <= 22; x += level === 3 ? 4 : 11)
    strut(o, 'metal', [x, 3.2, 0.2], [x, 3.2, 6], 0.12, 0.14, steel);
  for (const z of steps(level === 3 ? 9 : 5, 0.35, 5.8))
    for (const way of [1, -1])
      ribbon(
        o,
        'metal',
        [-22, 3.3 + way * 0.01, z],
        [26, 3.3 + way * 0.01, z],
        level === 3 ? 0.14 : 0.24,
        white,
        [0, way, 0],
      );
  if (level < 3) return;
  for (const x of [-20, -7, 7, 20]) {
    rod(o, 'metal', [x, 1.1, 6], [x, 3.6, 0.2], 0.07, steel);
    for (const t of steps(3, 0, 0.9))
      rod(
        o,
        'metal',
        [x, 2.5 * t + 0.1, 6 - 5.8 * t],
        [x, 2.5 * t + 1.1, 6 - 5.8 * t],
        0.06,
        steel,
      );
  }
}

/** The North Stand's extension of 2013: a striped blue box over an open floor. */
function extension(out, level) {
  const [a, b] = [
    [100.65881, -48.52811],
    [112.29419, 50.01863],
  ];
  /** A point of the front: t from one end to the other, `up` from the foot of the cladding. */
  const at = (t, up, d = 0) => [
    a[0] + (b[0] - a[0]) * t + d,
    2.4 + 1.6 * t + up,
    a[1] + (b[1] - a[1]) * t,
  ];
  const foot = (t, d = 0) => {
    const [x, , z] = at(t, 0, d);
    return [x, -4, z];
  };
  const panel = (slot, t0, t1, low, high, color) =>
    face(out, slot, [low(t0), low(t1), high(t1), high(t0)], color, [1, 0, 0]);
  const clad = level < 2 ? between(blue, white, 0.06) : blue;
  panel(
    'metal',
    0,
    1,
    (t) => at(t, 0),
    (t) => at(t, 9),
    clad,
  );
  const top = [[96, 11.2, a[1]], at(0, 9), at(1, 9), [96, 11.2, b[1]]];
  face(out, 'seam', top, white, [0, 1, 0]);
  for (const [t, side] of [
    [0, -1],
    [1, 1],
  ]) {
    const z = at(t, 0)[2];
    const gable = [[93, -4, z], foot(t), at(t, 9), [93, 11.2, z]];
    face(out, 'metal', gable, blue, [0, 0, side]);
  }
  // Concrete walls and recessed dark bays by turns under it.
  if (level === 0) {
    panel(
      'concrete',
      0,
      1,
      (t) => foot(t),
      (t) => at(t, 0),
      between(concrete, steel, 0.45),
    );
    return;
  }
  for (let i = 0; i < 6; i++) {
    const [t0, t1, t2] = [i / 6, (i + 6 / 11) / 6, (i + 1) / 6];
    panel(
      'concrete',
      t0,
      t1,
      (t) => foot(t),
      (t) => at(t, 0),
      concrete,
    );
    panel(
      'metal',
      t1,
      t2,
      (t) => foot(t, -0.2),
      (t) => at(t, 0, -0.2),
      steel,
    );
  }
  const way = [1, 0, 0];
  for (let i = 0; i < 22; i++) {
    const t = (i * 3 + 0.5) / 66;
    const d = level === 1 ? 0.25 : 0.06;
    ribbon(out, 'metal', at(t, 0, d), at(t, 9, d), 1.5, [0.12, 0.28, 0.43], way);
    if (level === 1 || i % 2) continue;
    const lamp = (i * 3) / 66;
    ribbon(out, 'plastic', at(lamp, 0.6, 0.13), at(lamp, 8.4, 0.13), 0.14, [0.81, 0.81, 0.65], way);
  }
}

function build(out, level) {
  bowl(out, level);
  roof(out, level);
  walls(out, level);
  entrance(out, level);
}

// Every sheet has a drawn side of its own wherever one can stand.
const ground = ['seam', 'plastic', 'turf', 'brick', 'ground', 'concrete', 'metal'];
const level = (number, maxTriangles) =>
  outward((out) => build(out, number), { maxTriangles, ground });
export const buildSkyline = level(0, 1000);
export const buildDistrict = level(1, 4000);
export const buildStreet = level(2, 16000);
export const buildCloseup = level(3, 64000);
