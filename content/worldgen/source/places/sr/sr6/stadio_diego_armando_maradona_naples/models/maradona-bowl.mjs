/**
 * Stadio Diego Armando Maradona in Naples: the 1959 concrete bowl inside the 1990 steel roof.
 *
 * Plan after OpenStreetMap: edge of the roof, front of both tiers, track and pitch. The angles of the
 * 28 roof towers, the depth of all parts and the heights come from camera fits of open photographs.
 * Those photographs show the mapped pitch or the towers; heights are good to about a metre.
 * x runs along the short axis (east), z along the long axis (Curva A, south). All heights in this
 * file count from the pitch. `stadium` lowers the whole, so that model zero is the paved ring outside.
 */
import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  band,
  beam,
  face,
  openBox,
  pitch,
  ribbon,
  rod,
  strut,
} from '../../../../../../../../packages/worldgen/scripts/stadium-level-kit.mjs';

const plain = (name, slot, roughness) => ({
  localRef: 'palette:#ffffff',
  name,
  slot,
  roughness,
  metallic: 0,
});

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'wall', roughness: 0.9, metallic: 0 },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.66, metallic: 0.05 },
  sheet: plain('corrugated roof sheets', 'roof', 0.7),
  seat: plain('stadium seats', 'trim', 0.8),
  track: plain('running track', 'foundation', 0.93),
  turf: plain('football turf', 'foundation', 0.94),
  lamp: plain('floodlights and screens', 'window', 0.4),
};

const CONCRETE = rgb('a5a197');
const PATCH = [rgb('a5a197'), rgb('b3aea2'), rgb('98958d'), rgb('a8a498')];
const SOFFIT = [rgb('51483e'), rgb('6b6053')];
const BRACKET = rgb('8b7f6b');
const UNDER = rgb('48433e');
const PARAPET = rgb('d3d5d3');
const PAVING = rgb('8d8b86');
const APRON = rgb('9da0a1');
const STEEL = rgb('5d5a55');
const STEEL_LIGHT = rgb('74716a');
const STEEL_DARK = rgb('45423f');
const PLATE = rgb('7b7a73');
const RUST = rgb('7d5138');
const PLANK = rgb('7a6a5a');
const SHEET = [rgb('a9adaa'), rgb('989c9a')];
const LINING = [rgb('8d9699'), rgb('7c8588')];
const BARREL = rgb('b9bcb8');
const FASCIA = [rgb('b8b9b3'), rgb('a3a49e'), rgb('c0c1bb')];
const BLUE = [rgb('204fa6'), rgb('2b5fba'), rgb('244a98'), rgb('3469c0')];
const PALE = [rgb('b9c8dd'), rgb('a3bade'), rgb('cfd1bd')];
const BLEND = [rgb('4f7ac6'), rgb('5a83cb'), rgb('4c74bd'), rgb('6289cc')];
const AISLE = rgb('4d5560');
const STAIR = rgb('8f918f');
const TRACK = [rgb('2d5c97'), rgb('31619d')];
const LANE = rgb('dfe8f0');
const GRASS = [rgb('578a2c'), rgb('5e9233')];
const LAMP = rgb('fbf9ee');
const SCREEN = rgb('2b4f9e');
const FLAGS = ['a9554d', 'd8d5cc', '5d8068', 'cfccc2', '5a6f9c', 'c9b069', 'd6d3ca', 'b9b6ae'].map(
  rgb,
);

/** Model zero is the paved ring, the pitch lies this far below it. */
const SUNK = 4;
const PAVED = SUNK;

/** Angles of the roof towers from +z towards +x: one quadrant, mirrored on both axes. */
const QUARTER = [5.2, 16.1, 26.8, 38.2, 50, 63.2, 81];
const NODES = [
  ...QUARTER,
  ...QUARTER.toReversed().map((a) => 180 - a),
  ...QUARTER.map((a) => 180 + a),
  ...QUARTER.toReversed().map((a) => 360 - a),
];
const COUNT = NODES.length;
const mix = (a, b, t) => a + (b - a) * t;
const TAU = Math.PI * 2;

/** The inner edge of the roof is a superellipse. Everything else is measured outward from it. */
const [A, B, N] = [70.1, 101.2, 2.43];
/** Foot on the inner edge and outward normal; whole numbers of `place` are towers. */
function foot(place) {
  const i = Math.floor(place);
  const from = NODES[((i % COUNT) + COUNT) % COUNT] + 360 * Math.floor(i / COUNT);
  const to = NODES[(((i + 1) % COUNT) + COUNT) % COUNT] + 360 * Math.floor((i + 1) / COUNT);
  const theta = (mix(from, to, place - i) * Math.PI) / 180;
  const [sx, sz] = [Math.sin(theta), Math.cos(theta)];
  const r = (Math.abs(sx / A) ** N + Math.abs(sz / B) ** N) ** (-1 / N);
  const [x, z] = [r * sx, r * sz];
  const gx = (Math.sign(x) * Math.abs(x / A) ** (N - 1)) / A;
  const gz = (Math.sign(z) * Math.abs(z / B) ** (N - 1)) / B;
  const g = Math.hypot(gx, gz);
  return { x, z, nx: gx / g, nz: gz / g };
}
/** A point `d` metres outward of the roof's inner edge. */
const at = (place, d, y) => {
  const { x, z, nx, nz } = foot(place);
  return [x + nx * d, y, z + nz * d];
};
/** A point beside tower `i`: `side` runs along the ring towards the next tower. */
const by = (i, d, side, y) => {
  const { x, z, nx, nz } = foot(i);
  return [x + nx * d + nz * side, y, z + nz * d - nx * side];
};
const curve = (d, y) => (s) => at(s * COUNT, d, y);
const away = (place, up = 0) => {
  const { nx, nz } = foot(place);
  return [nx, up, nz];
};
const toward = (place, up = 0) => {
  const { nx, nz } = foot(place);
  return [-nx, up, -nz];
};
/** A point of the bay after tower `i`, clear of both towers by `gap`. */
const inBay = (i, v, d, y, gap) => {
  const [a, b] = [at(i, d, 0), at(i + 1, d, 0)];
  const clear = gap / Math.hypot(b[0] - a[0], b[2] - a[2]);
  return at(i + mix(clear, 1 - clear, v), d, y);
};
/** Cuts of the whole ring, the same shares in every bay. */
const cutsOf = (shares) =>
  Array.from({ length: COUNT }, (_, i) => shares.slice(1).map((v) => (i + v) / COUNT)).reduce(
    (all, part) => all.concat(part),
    [0],
  );
const even = (n) => Array.from({ length: n + 1 }, (_, i) => i / n);
/** A fixed pseudo-random share for a cell. */
const chance = (a, b) => {
  let h = Math.imul(a + 17, 374761393) ^ Math.imul(b + 101, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

// Heights over the pitch.
const ROOF_IN = 39.4;
const ROOF_OUT = 40.2;
const CHORD = 38.6;
const RING_FOOT = 23.2;
const RING_TOP = 26.5;
const STAND_TOP = 25;
const PLATE_FOOT = 32.8;
const PLATE_TOP = 34.3;
// Distances outward from the inner edge of the roof.
const FRONT = -9.4;
const LOWER_BACK = 5;
const PASSAGE = 23.4;
const STAND_BACK = 34.4;
const RING = 36;
const TOWER = 41.7;
const EAVE = 42.5;
const EDGE = 45.8;
const HALF = 3.05;

/** Towers whose tips carry floodlights: not over the middle of the curves, nor beside the screens. */
const LIT = NODES.map((_, i) => ![0, 1, 4].includes(Math.min(i % 14, 13 - (i % 14))));
/** Concrete stairs divide the west stand from the curves; on the east side they are narrower. */
const WIDE_STAIRS = [16, 24];
const DARK_STAIRS = [2, 10];
/** Openings in the lower tier, as places on the ring. */
const GATES = [
  [8.76, 9.24],
  [16.24, 16.76],
  [24.24, 24.76],
];
/** Both screens stand in gaps of the top rows, opposite each other. */
const SCREENS = [2.82, 16.82];
const isScreen = (place) => SCREENS.some((a) => place > a - 0.32 && place < a + 0.34);
const isGate = (place) => GATES.some(([a, b]) => place > a && place < b);

/** A builder that moves everything it is given. */
function shifted(out, dx, dy, dz) {
  const move = (points) => points.map(([x, y, z]) => [x + dx, y + dy, z + dz]);
  const pass =
    (name) =>
    (slot, ref, points, ...rest) =>
      out[name](slot, ref, move(points), ...rest);
  return {
    addQuad: pass('addQuad'),
    addTriangle: pass('addTriangle'),
    addConvexPolygon: pass('addConvexPolygon'),
  };
}

const LEVELS = [
  { ring: [0, 1], upper: [0, 1], lower: [0, 1], rows: [1, 0, 1], teeth: 0, purlins: 0 },
  {
    ring: [0, 1],
    upper: [0, 0.5, 1],
    lower: [0, 0.24, 0.76, 1],
    rows: [2, 1, 1],
    teeth: 0,
    purlins: 0,
  },
  {
    ring: even(2),
    upper: [0, 0.22, 0.28, 0.5, 0.72, 0.78, 1],
    lower: [0, 0.24, 0.47, 0.53, 0.76, 1],
    rows: [5, 2, 2],
    teeth: 4,
    purlins: 2,
  },
  {
    ring: even(4),
    upper: [
      0, 0.075, 0.15, 0.225, 0.275, 0.35, 0.425, 0.5, 0.575, 0.65, 0.725, 0.775, 0.85, 0.925, 1,
    ],
    lower: [0, 0.08, 0.16, 0.24, 0.32, 0.4, 0.475, 0.525, 0.6, 0.68, 0.76, 0.84, 0.92, 1],
    rows: [12, 4, 6],
    teeth: 9,
    purlins: 6,
  },
];

function field(out, level) {
  // The mapped pitch and track lie 4.7 m east of the middle of the stands.
  const [dx, dz] = [4.7, 0.4];
  const moved = shifted(out, dx, 0, dz);
  const STRAIGHT = 36.8;
  // With few corners the track overlaps its neighbors, so that no gap opens between them.
  const lap = level < 2 ? 0.9 : 0;
  const INNER = 39.45;
  const OUTER = 49.4;
  const shares = [20, 56, 84, 96][level];
  const cuts = even(shares);
  const line = (radius, y) => (s) => {
    const [x, z] = [Math.sin(s * TAU), Math.cos(s * TAU)];
    const straight = Math.abs(x) > 1e-6 ? radius / Math.abs(x) : Number.POSITIVE_INFINITY;
    const c = Math.abs(z);
    const r =
      straight * c <= STRAIGHT
        ? straight
        : STRAIGHT * c + Math.sqrt(radius ** 2 - (STRAIGHT * x) ** 2);
    return [r * x, y, r * z];
  };
  const Y = 0.1;
  // The paved strip in front of the stands follows the front wall, seen from the track's middle.
  const front = (s) => {
    const [x, , z] = at(s * COUNT, FRONT, 0);
    return [x - dx, Y, z - dz];
  };
  const turned = (s) => {
    const [x, , z] = front(s);
    return line(OUTER, Y)(((Math.atan2(x, z) / TAU) % 1) + (Math.atan2(x, z) < 0 ? 1 : 0));
  };
  band(moved, 'concrete', cutsOf(even([1, 2, 3, 5][level])), turned, front, APRON, 'up');
  const lanes = level > 2 ? 8 : 1;
  for (let i = 0; i < lanes; i++) {
    const radius = (t) => mix(INNER - lap, OUTER + lap, t / lanes);
    const high = lap ? Y + 0.05 : Y;
    band(
      moved,
      'track',
      cuts,
      line(radius(i), high),
      line(radius(i + 1), high),
      TRACK[i % 2],
      'up',
    );
    if (level > 2 && i)
      band(
        moved,
        'track',
        cuts,
        line(radius(i) - 0.05, Y + 0.03),
        line(radius(i) + 0.05, Y + 0.03),
        LANE,
        'up',
      );
  }
  // Grass fills the straight part; both half circles behind the goals are paved.
  const apron = [35.1, 54.6];
  const width = (z) => Math.sqrt(Math.max(0, INNER ** 2 - Math.max(0, z - STRAIGHT) ** 2));
  const n = [2, 3, 6, 10][level];
  const flat = (slot, points, color) => face(moved, slot, points, color, [0, 1, 0]);
  for (const side of [-1, 1]) {
    const z = (k) => mix(apron[1], STRAIGHT + INNER - 0.02, 1 - (1 - k / n) ** 1.6);
    for (let k = 0; k < n; k++)
      flat(
        'concrete',
        [
          [-width(z(k)), Y, side * z(k)],
          [width(z(k)), Y, side * z(k)],
          [width(z(k + 1)), Y, side * z(k + 1)],
          [-width(z(k + 1)), Y, side * z(k + 1)],
        ],
        APRON,
      );
    const x = side * (apron[0] - 0.2);
    flat(
      'turf',
      [
        [x, Y, -STRAIGHT],
        [side * INNER, Y, -STRAIGHT],
        [side * INNER, Y, STRAIGHT],
        [x, Y, STRAIGHT],
      ],
      GRASS[0],
    );
    const m = [1, 1, 2, 4][level];
    for (const way of [-1, 1])
      for (let k = 0; k < m; k++) {
        const [a, b] = [mix(STRAIGHT, apron[1], k / m), mix(STRAIGHT, apron[1], (k + 1) / m)];
        flat(
          'turf',
          [
            [x, Y, way * a],
            [side * width(a), Y, way * a],
            [side * Math.max(width(b), apron[0] - 0.1), Y, way * b],
            [x, Y, way * b],
          ],
          GRASS[0],
        );
      }
  }
  pitch(moved, level, {
    y: 0.2,
    half: [34, 52.5],
    apron,
    grass: GRASS,
    surround: GRASS[0],
    chalk: rgb('eeeeea'),
    marks: 'track',
    frames: 'steel',
  });
  // Both dugouts stand on the west side, between pitch and track.
  if (level > 1)
    for (const z of [-13.4, 11.7]) {
      openBox(out, 'steel', [-34.2, 0.1, z - 4.6], [-32.6, 2, z + 4.6], rgb('b5423a'), '-y +x');
      openBox(
        out,
        'steel',
        [-34.1, 0.2, z - 4.5],
        [-32.7, 0.8, z + 4.5],
        rgb('2c3f74'),
        '-y -x -z +z',
      );
    }
}

const UPPER_FRONT = [0.7, 7];
const UPPER_BACK = [PASSAGE, 19.7];
const TOP_FRONT = [PASSAGE + 1.3, 20.7];
const TOP_BACK = [STAND_BACK, STAND_TOP];

function stands(out, level) {
  const { upper, lower, rows } = LEVELS[level];
  const seatCuts = cutsOf(upper);
  const lowerCuts = cutsOf(lower);
  const blue = (cell, row, share) => {
    if (level < 2) return BLEND[row % 2];
    const pick = chance(cell, row);
    if (level === 2)
      return pick < share * 0.6 ? BLEND[(cell + row) % 4] : BLUE[(cell * 5 + row) % 4];
    return pick < share ? PALE[Math.floor((pick / share) * 3)] : BLUE[(cell * 5 + row * 3) % 4];
  };
  const isAisle = (v, list) => level > 1 && list.some(([a, b]) => v > a && v < b);
  const tier = (cuts, [d0, y0], [d1, y1], n, color, skip) => {
    for (let row = 0; row < n; row++) {
      const point = (t) => curve(mix(d0, d1, t), mix(y0, y1, t ** 1.03));
      const [front, back] = [point(row / n), point((row + 1) / n)];
      for (let c = 1; c < cuts.length; c++) {
        const place = ((cuts[c - 1] + cuts[c]) / 2) * COUNT;
        if (skip?.(place)) continue;
        const cells = [front(cuts[c - 1]), front(cuts[c]), back(cuts[c]), back(cuts[c - 1])];
        const tint = color(c, row, place);
        face(out, tint === STAIR ? 'concrete' : 'seat', cells, tint, [0, 1, 0]);
      }
    }
  };
  const stair = (place) => {
    const [bay, v] = [Math.floor(place), place % 1];
    if (level < 2) return undefined;
    if (WIDE_STAIRS.includes(bay) && Math.abs(v - 0.5) < 0.23) return STAIR;
    if (level > 2 && DARK_STAIRS.includes(bay) && Math.abs(v - 0.5) < 0.08) return AISLE;
    return isAisle(v, [
      [0.22, 0.28],
      [0.72, 0.78],
    ])
      ? AISLE
      : undefined;
  };
  // Lower tier with its front wall.
  const ground = -0.4;
  const wall = (cuts, d, y0, y1, color, facing) =>
    band(out, 'concrete', cuts, curve(d, y0), curve(d, y1), color, facing);
  const gates = level > 0 ? isGate : undefined;
  tier(
    lowerCuts,
    [FRONT, level ? 1.2 : 0.1],
    level ? [LOWER_BACK, 6.5] : [0, 7.2],
    rows[2],
    (c, row, place) => (isAisle(place % 1, [[0.47, 0.53]]) ? AISLE : blue(c + 900, row, 0.42)),
    gates,
  );
  if (level > 0)
    for (let c = 1; c < lowerCuts.length; c++)
      if (!isGate(((lowerCuts[c - 1] + lowerCuts[c]) / 2) * COUNT))
        wall([lowerCuts[c - 1], lowerCuts[c]], FRONT, ground, 1.2, CONCRETE, 'in');
  if (level > 0) {
    // Gates: a level way between two walls, under the upper tier.
    for (const [a, b] of GATES) {
      const span = [a / COUNT, (a + b) / 2 / COUNT, b / COUNT];
      band(out, 'concrete', span, curve(FRONT, 0.1), curve(LOWER_BACK, 0.1), PAVING, 'up');
      wall(span, LOWER_BACK, 0.1, 6.5, UNDER, 'in');
      for (const [end, inward] of [
        [a, b],
        [b, a],
      ])
        face(
          out,
          'concrete',
          [
            at(end, FRONT, 0.1),
            at(end, LOWER_BACK, 0.1),
            at(end, LOWER_BACK, 6.5),
            at(end, FRONT, 1.2),
          ],
          CONCRETE,
          at(inward, 0, 0).map((value, k) => value - at(end, 0, 0)[k]),
        );
    }
    wall(cutsOf(LEVELS[level].ring), LOWER_BACK, 6.5, 8.6, UNDER, 'in');
    band(
      out,
      'concrete',
      cutsOf(LEVELS[level].ring),
      curve(0, 6.3),
      curve(LOWER_BACK, 8.6),
      UNDER,
      'down',
    );
  }
  // Parapet in front of the upper tier.
  const ring = cutsOf(LEVELS[level].ring);
  if (level > 0) wall(ring, 0, 6.3, 7.8, PARAPET, 'in');
  if (level > 1) {
    band(out, 'concrete', ring, curve(0, 7.8), curve(0.35, 7.8), PARAPET, 'up');
    wall(ring, 0.35, UPPER_FRONT[1], 7.8, PARAPET, 'out');
    band(
      out,
      'concrete',
      ring,
      curve(0.35, UPPER_FRONT[1]),
      curve(UPPER_FRONT[0], UPPER_FRONT[1]),
      CONCRETE,
      'up',
    );
  }
  const seat = (add) => (c, row, place) =>
    stair(place) ?? blue(c, row + add, add ? 0.55 : mix(0.04, 0.34, row / rows[0]));
  if (level === 0) {
    tier(seatCuts, [0, 7.2], TOP_BACK, 1, seat(0));
  } else {
    tier(seatCuts, UPPER_FRONT, UPPER_BACK, rows[0], seat(0));
    if (level > 1) {
      band(
        out,
        'concrete',
        ring,
        curve(...UPPER_BACK),
        curve(TOP_FRONT[0], UPPER_BACK[1]),
        STAIR,
        'up',
      );
      wall(ring, TOP_FRONT[0], UPPER_BACK[1], TOP_FRONT[1], CONCRETE, 'in');
      tier(seatCuts, TOP_FRONT, TOP_BACK, rows[1], seat(40), isScreen);
    } else tier(seatCuts, UPPER_BACK, TOP_BACK, 1, seat(40));
  }
  // Ways out into the upper tier, one in front of every tower.
  if (level > 1)
    for (let i = 0; i < COUNT; i++) {
      const [d0, d1] = [3.6, 6.9];
      const [y0, y1] = [8.3, 10.6];
      for (const side of [-1, 1])
        face(
          out,
          'concrete',
          [
            by(i, d0, side * 1.9, y0),
            by(i, d1, side * 1.9, y1 - 0.4),
            by(i, d1, side * 1.9, y1),
            by(i, d0, side * 1.9, y1),
          ],
          PARAPET,
          by(i, 0, side, 0).map((value, k) => value - at(i, 0, 0)[k]),
        );
      const front = (a, b, d, low, high, color, slot) =>
        face(
          out,
          slot,
          [by(i, d, a, low), by(i, d, b, low), by(i, d, b, high), by(i, d, a, high)],
          color,
          toward(i),
        );
      front(-1.9, 1.9, d0, y0, y1, BLUE[0], 'seat');
      front(-1.45, 1.45, d0 - 0.04, y0 + 0.1, y1 - 0.5, rgb('1d2126'), 'seat');
      face(
        out,
        'concrete',
        [by(i, d0, -1.9, y1), by(i, d0, 1.9, y1), by(i, d1, 1.9, y1), by(i, d1, -1.9, y1)],
        PARAPET,
        [0, 1, 0],
      );
    }
  if (level === 0) return;
  for (const place of SCREENS) {
    const p = at(place, 31.3, 25.3);
    const { nx, nz } = foot(place);
    const wide = (side, d, h = 0) => [
      p[0] + nz * side + nx * d,
      p[1] + h,
      p[2] - nx * side + nz * d,
    ];
    beam(out, 'steel', wide(-7.8, 0), wide(7.8, 0), 0.9, 9.2, STEEL_DARK);
    face(
      out,
      'lamp',
      [wide(-7.4, -0.5, -4.3), wide(7.4, -0.5, -4.3), wide(7.4, -0.5, 4.3), wide(-7.4, -0.5, 4.3)],
      SCREEN,
      toward(place),
    );
    if (level < 2) continue;
    for (const side of [-5, 5])
      strut(out, 'steel', wide(side, 0.2, -5.6), wide(side, 0.2, -4), 0.5, 0.5, STEEL_DARK);
    const cells = seatCuts.filter((s) => {
      const share = s * COUNT - place;
      return share > -0.321 && share < 0.401;
    });
    // The floor of the gap, the wall behind the screen and the rest of the slope.
    const floor = TOP_FRONT[1];
    const back = 31.9;
    const slope = mix(floor, STAND_TOP, (back - TOP_FRONT[0]) / (STAND_BACK - TOP_FRONT[0]));
    band(out, 'concrete', cells, curve(...TOP_FRONT), curve(back, floor), STAIR, 'up');
    wall(cells, back, floor, slope, CONCRETE, 'in');
    band(out, 'concrete', cells, curve(back, slope), curve(...TOP_BACK), STAIR, 'up');
    for (const [end, inward] of [
      [cells[0], cells[1]],
      [cells.at(-1), cells.at(-2)],
    ])
      triangle(
        out,
        'concrete',
        [curve(...TOP_FRONT)(end), curve(back, floor)(end), curve(back, slope)(end)],
        CONCRETE,
        curve(30, 0)(inward).map((value, k) => value - curve(30, 0)(end)[k]),
      );
  }
}

/** The outside under the stands: paved ring, stepped underside, brackets, stairs and the ring beam. */
function outside(out, level) {
  const { ring: shares } = LEVELS[level];
  const cuts = cutsOf(shares);
  const wall = (d, y0, y1, color, facing) =>
    band(out, 'concrete', cuts, curve(d, y0), curve(d, y1), color, facing);
  const patch = (i) => PATCH[level > 1 ? Math.floor(chance(i, 7) * 4) : 0];
  const inner = 11;
  const under = (d) => mix(8.6, RING_FOOT, (d - LOWER_BACK) / (RING - 1 - LOWER_BACK));
  if (level === 0) {
    band(out, 'concrete', cuts, curve(20, PAVED), curve(EDGE, PAVED), PAVING, 'up');
    band(out, 'concrete', cuts, curve(20, PAVED), curve(RING, RING_FOOT), SOFFIT[0], 'out');
    wall(RING, RING_FOOT, RING_TOP, CONCRETE, 'out');
    return;
  }
  band(out, 'concrete', cuts, curve(inner, PAVED), curve(EDGE, PAVED), PAVING, 'up');
  wall(EDGE, -0.5, PAVED, PAVING, 'out');
  wall(inner, PAVED, under(inner), UNDER, 'out');
  // Far levels slope where the closest one has steps; bands of two tones stand for them.
  const steps = [0, 1, 4, 8][level];
  const fromTo = (t) => mix(inner, RING - 1, t);
  for (let k = 0; k < steps; k++) {
    const [a, b] = [fromTo(k / steps), fromTo((k + 1) / steps)];
    if (level < 3)
      band(out, 'concrete', cuts, curve(a, under(a)), curve(b, under(b)), SOFFIT[k % 2], 'down');
    else {
      band(out, 'concrete', cuts, curve(a, under(a)), curve(b, under(a)), SOFFIT[0], 'down');
      wall(b, under(a), under(b), SOFFIT[1], 'out');
    }
  }
  band(out, 'concrete', cuts, curve(RING - 1, RING_FOOT), curve(RING, RING_FOOT), CONCRETE, 'down');
  wall(RING, RING_FOOT, RING_TOP, patch, 'out');
  band(out, 'concrete', cuts, curve(STAND_BACK, RING_TOP), curve(RING, RING_TOP), CONCRETE, 'up');
  // Flags hung along the back of the stand.
  const strip = level > 2 ? cutsOf(even(8)) : cuts;
  band(
    out,
    'seat',
    strip,
    curve(STAND_BACK, STAND_TOP),
    curve(STAND_BACK, RING_TOP),
    (i) => (level > 2 ? FLAGS[Math.floor(chance(i, 3) * 8)] : rgb('c9c2b8')),
    'in',
  );
  if (level < 2) return;
  // Two curved brackets carry the stand in every bay.
  const profile =
    level > 2
      ? [
          [34.8, 23.1, 30.4, 20.9],
          [32.6, 20.4, 27.9, 18.6],
          [30.4, 15.6, 26.2, 14.2],
          [28.8, 10, 25, 9.4],
          [27.8, PAVED - 0.3, 24.2, PAVED - 0.3],
        ]
      : [
          [34.6, 23, 30, 20.6],
          [30.4, 15.4, 26.2, 14.2],
          [27.8, PAVED - 0.3, 24.2, PAVED - 0.3],
        ];
  for (let i = 0; i < COUNT; i++)
    for (const v of [0.28, 0.72]) {
      const { x, z, nx, nz } = foot(i + v);
      const p = (d, y, side) => [x + nx * d + nz * side, y, z + nz * d - nx * side];
      for (let k = 1; k < profile.length; k++) {
        const [a, b] = [profile[k - 1], profile[k]];
        const h = 0.55;
        for (const side of [-h, h])
          face(
            out,
            'concrete',
            [p(a[0], a[1], side), p(b[0], b[1], side), p(b[2], b[3], side), p(a[2], a[3], side)],
            BRACKET,
            [nz * side, 0, -nx * side],
          );
        face(
          out,
          'concrete',
          [p(a[0], a[1], -h), p(a[0], a[1], h), p(b[0], b[1], h), p(b[0], b[1], -h)],
          BRACKET,
          [nx, -0.2, nz],
        );
        if (level > 2)
          face(
            out,
            'concrete',
            [p(a[2], a[3], -h), p(a[2], a[3], h), p(b[2], b[3], h), p(b[2], b[3], -h)],
            BRACKET,
            [-nx, 0.2, -nz],
          );
      }
    }
  for (let i = 0; i < COUNT; i += 2) doubleStair(out, i, level);
}

/**
 * Every second bay holds a double stair: flights fall from both brackets to the middle, a pier
 * leads down to the next pair, and those turn back to the middle in the shade underneath.
 */
function doubleStair(out, i, level) {
  const { x, z, nx, nz } = foot(i + 0.5);
  const p = (side, d, y) => [x + nx * d + nz * side, y, z + nz * d - nx * side];
  const [a, b] = [at(i + 0.28, 28.6, 0), at(i + 0.72, 28.6, 0)];
  const L = Math.hypot(b[0] - a[0], b[2] - a[2]) / 2 - 0.4;
  /** A folded slab across the bay; its points are shares of the half width and heights. */
  const slab = (points, [d0, d1], thick, sides, color = CONCRETE) => {
    const h = thick / 2;
    for (let k = 1; k < points.length; k++) {
      const [[s0, y0], [s1, y1]] = [points[k - 1], points[k]].map(([s, y]) => [s * L, y]);
      const quad = (q, facing) => face(out, 'concrete', q, color, facing);
      const upright = (d) => [
        p(s0, d, y0 - h),
        p(s1, d, y1 - h),
        p(s1, d, y1 + h),
        p(s0, d, y0 + h),
      ];
      const flat = (up) => [
        p(s0, d0, y0 + up),
        p(s1, d0, y1 + up),
        p(s1, d1, y1 + up),
        p(s0, d1, y0 + up),
      ];
      if (sides.includes('front')) quad(upright(d1), [nx, 0, nz]);
      if (sides.includes('back')) quad(upright(d0), [-nx, 0, -nz]);
      if (sides.includes('top')) quad(flat(h), [0, 1, 0]);
      if (sides.includes('under')) quad(flat(-h), [0, -1, 0]);
    }
  };
  const pier = (s, [d0, d1], y0, y1, color) => {
    const quad = (q, facing) => face(out, 'concrete', q, color, facing);
    const wall = (s0, da, s1, db) => [p(s0, da, y0), p(s1, db, y0), p(s1, db, y1), p(s0, da, y1)];
    quad(wall(-s * L, d1, s * L, d1), [nx, 0, nz]);
    if (level > 2) quad(wall(-s * L, d0, s * L, d0), [-nx, 0, -nz]);
    for (const e of [-s, s]) quad(wall(e * L, d0, e * L, d1), [nz * e, 0, -nx * e]);
  };
  const all = level > 2 ? ['front', 'top', 'under', 'back'] : ['front', 'top', 'under'];
  const mirror = (half) => [...half.map(([s, y]) => [-s, y]), ...half.toReversed()];
  const upper = mirror([
    [1.04, 18.2],
    [0.57, 18.2],
    [0.22, 16.65],
  ]);
  const lower = mirror([
    [1.04, 12.15],
    [0.57, 12.15],
    [0.21, 13.4],
  ]);
  slab(upper, [27.5, 29.7], 1.4, all);
  pier(0.21, [27.7, 29.5], 14.05, 16, CONCRETE);
  slab(lower, [27.5, 29.7], 1.3, all);
  const last = mirror([
    [0.66, 11.6],
    [0.17, 8.4],
  ]);
  slab(last, [25.2, 27.2], 1.2, level > 2 ? all : ['front', 'under']);
  pier(0.17, [25.3, 27.1], PAVED - 0.2, 7.9, CONCRETE);
  if (level < 3) return;
  // Daylight falls through two openings over the upper landings.
  for (const side of [-1, 1])
    face(
      out,
      'lamp',
      [
        [0.56, 20.45],
        [0.98, 20.45],
        [0.98, 21.65],
        [0.32, 21.65],
      ].map(([s, y]) => p(side * s * L, 32.2, y)),
      rgb('dfe4e4'),
      [nx, 0, nz],
    );
}

/** The closed third tier: steel frames that lean out from the ring beam to the plate girder. */
function thirdTier(out, level) {
  const cuts = cutsOf(LEVELS[level].ring);
  const [d0, y0] = level ? [RING - 0.6, RING_TOP] : [STAND_BACK, STAND_TOP];
  const [d1, y1] = [40.2, PLATE_FOOT];
  if (level < 2) {
    const [a, b] = [curve(d0, y0), curve(d1, y1)];
    band(out, 'steel', cuts, a, b, STEEL, 'down');
    band(out, 'steel', cuts, curve(d0 - 0.3, y0), curve(d1 - 0.3, y1), PLANK, 'up');
  } else {
    const frames = [0, 0, 2, 9][level];
    for (let i = 0; i < COUNT; i++)
      for (let k = 0; k < frames; k++) {
        const v = (k + 0.5) / frames;
        const low = inBay(i, v, d0, y0 - 0.1, HALF);
        const high = inBay(i, v, d1, y1 + 0.1, HALF);
        strut(out, 'steel', low, high, 0.28, 0.75, STEEL_LIGHT);
      }
    const planks = level > 2 ? 4 : 2;
    const coarse = cutsOf(even(level > 2 ? 2 : 1));
    for (let k = 0; k < planks; k++) {
      const t = (k + 0.35) / planks;
      const [d, y] = [mix(d0, d1, t) - 0.55, mix(y0, y1, t) + 0.35];
      const deep = level > 2 ? 0.62 : 1.5;
      band(out, 'steel', coarse, curve(d, y), curve(d + deep, y), PLANK, 'up');
      band(out, 'steel', coarse, curve(d, y - 0.06), curve(d + deep, y - 0.06), STEEL, 'down');
      if (level > 2) {
        band(out, 'steel', coarse, curve(d, y), curve(d, y + 0.7), RUST, 'in');
        band(out, 'steel', coarse, curve(d + 0.05, y), curve(d + 0.05, y + 0.7), STEEL, 'out');
      }
    }
    band(out, 'steel', cuts, curve(35, RING_TOP), curve(35, RING_TOP + 1.3), RUST, 'in');
    band(out, 'steel', cuts, curve(35.06, RING_TOP), curve(35.06, RING_TOP + 1.3), STEEL, 'out');
  }
  // The plate girder that carries the frames at the back.
  const d = 40.5;
  const side = (depth, low, high, color, facing) =>
    band(out, 'steel', cuts, curve(depth, low), curve(depth, high), color, facing);
  side(d, PLATE_FOOT, PLATE_TOP, PLATE, 'out');
  if (level === 0) return;
  side(d - 0.12, PLATE_FOOT, PLATE_TOP, STEEL, 'in');
  if (level === 1) return;
  for (const y of level > 2 ? [PLATE_FOOT, PLATE_TOP - 0.1] : [PLATE_TOP - 0.1]) {
    band(out, 'steel', cuts, curve(d - 0.3, y + 0.1), curve(d + 0.3, y + 0.1), STEEL_DARK, 'up');
    band(out, 'steel', cuts, curve(d - 0.3, y), curve(d + 0.3, y), STEEL_DARK, 'down');
    if (level > 2) side(d + 0.3, y, y + 0.1, STEEL_DARK, 'out');
  }
  if (level < 3) return;
  for (let i = 0; i < COUNT; i++) {
    for (let k = 0; k <= 9; k++) {
      const place = (y) => inBay(i, k / 9, d + 0.04, y, HALF + 0.2);
      ribbon(
        out,
        'steel',
        place(PLATE_FOOT + 0.1),
        place(PLATE_TOP - 0.1),
        0.22,
        STEEL_DARK,
        away(i + k / 9),
      );
    }
    // Posts and rails of the glazed wind screen under the roof.
    for (let k = 1; k < 5; k++)
      rod(
        out,
        'steel',
        inBay(i, k / 5, d - 0.2, PLATE_TOP, HALF),
        inBay(i, k / 5, d - 0.2, ROOF_OUT - 1, HALF),
        0.14,
        STEEL_LIGHT,
      );
    for (const y of [37])
      rod(
        out,
        'steel',
        inBay(i, 0, d - 0.2, y, HALF),
        inBay(i, 1, d - 0.2, y, HALF),
        0.12,
        STEEL_LIGHT,
      );
  }
}

/** Bottom chord of the roof girders, from the raked tip to the tower. */
const bottom = (d) =>
  d < 33 ? mix(32.7, 29.4, (d - 6.5) / 26.5) : mix(29.4, 32.8, (d - 33) / 8.7);

function towers(out, level) {
  const bar = (a, b, width, color = STEEL) => rod(out, 'steel', a, b, width, color);
  const leg = (i, d, side, y0, y1, width) =>
    strut(out, 'steel', by(i, d, side, y0), by(i, d, side, y1), width, width, STEEL_LIGHT);
  const footY = PAVED - 0.3;
  for (let i = 0; i < COUNT; i++) {
    if (level === 0) {
      bar(by(i, TOWER, 0, footY), by(i, TOWER, 0, CHORD), 2);
      continue;
    }
    for (const side of [-HALF, HALF]) {
      if (level > 2) {
        leg(i, TOWER - 0.32, side, footY, CHORD, 0.42);
        leg(i, TOWER + 0.32, side, footY, CHORD, 0.42);
        leg(i, 33, side, footY, bottom(33), 0.5);
      } else {
        bar(by(i, TOWER, side, footY), by(i, TOWER, side, CHORD), level > 1 ? 0.8 : 0.9);
        if (level > 1) bar(by(i, 33, side, footY), by(i, 33, side, bottom(33)), 0.6);
      }
    }
    const panels = [
      [PAVED + 0.4, 20.6],
      [21.4, 32.4],
      [33, CHORD - 0.2],
    ];
    for (const [low, high] of level > 1 ? panels : [panels[0], [21.4, CHORD]]) {
      if (level > 2 || high < 33 || level === 1)
        for (const side of [-1, 1])
          bar(
            by(i, TOWER, side * (HALF - 0.2), low),
            by(i, TOWER, -side * (HALF - 0.2), high),
            level > 2 ? 0.34 : 0.45,
            STEEL_LIGHT,
          );
    }
    if (level === 1) continue;
    for (const y of level > 2 ? [21, 32.7] : [21])
      strut(out, 'steel', by(i, TOWER, -HALF, y), by(i, TOWER, HALF, y), 0.4, 0.5, STEEL);
    for (const side of [-HALF, HALF]) {
      bar(by(i, TOWER, side, 21), by(i, 33, side, 21), 0.4);
      bar(by(i, TOWER, side, 20.6), by(i, 33, side, PAVED + 0.3), 0.36, STEEL_LIGHT);
      if (level < 3) continue;
      bar(by(i, 33, side, 20.6), by(i, TOWER, side, PAVED + 0.3), 0.36, STEEL_LIGHT);
      bar(by(i, TOWER, side, 21.4), by(i, 36.4, side, 27), 0.36, STEEL_LIGHT);
      openBox(
        out,
        'concrete',
        by(i, TOWER, side, 0).map((v, k) => (k === 1 ? PAVED - 0.2 : v - 0.9)),
        by(i, TOWER, side, 0).map((v, k) => (k === 1 ? PAVED + 0.35 : v + 0.9)),
        CONCRETE,
        '-y',
      );
    }
    if (level > 2) bar(by(i, 33, -HALF, 21), by(i, 33, HALF, 21), 0.4);
  }
}

function roof(out, level) {
  const { teeth, purlins, ring } = LEVELS[level];
  const radius = 2.25;
  const [d0, d1] = [0.2, EAVE - 0.05];
  if (level < 2) {
    const cuts = cutsOf(ring);
    const curves = (drop) => [curve(d0, ROOF_IN - drop), curve(d1, ROOF_OUT - drop)];
    band(out, 'sheet', cuts, ...curves(0), SHEET[1], 'up');
    band(out, 'sheet', cuts, ...curves(level ? 0.8 : 0.3), LINING[0], 'down');
    band(
      out,
      'sheet',
      cuts,
      curve(EAVE, ROOF_OUT - 0.9),
      curve(EAVE, ROOF_OUT + 0.4),
      FASCIA[0],
      'out',
    );
    if (level)
      band(out, 'sheet', cuts, curve(d0, ROOF_IN - 0.8), curve(d0, ROOF_IN), LINING[0], 'in');
  }
  for (let i = 0; i < COUNT; i++) {
    // Saw-toothed sheets with their ridges at right angles to the edge.
    for (let k = 0; k < teeth * 2; k++) {
      const point = (j, d, y) => inBay(i, j / (teeth * 2), d, y + (j % 2 ? 0.42 : -0.36), radius);
      const cell = (drop) => [
        point(k, d0, ROOF_IN - drop),
        point(k + 1, d0, ROOF_IN - drop),
        point(k + 1, d1, ROOF_OUT - drop),
        point(k, d1, ROOF_OUT - drop),
      ];
      face(out, 'sheet', cell(0), SHEET[k % 2], [0, 1, 0]);
      // Starting one corner later, the lining folds along the same diagonal as the sheet.
      const [first, ...others] = cell(0.05);
      face(out, 'sheet', [...others, first], LINING[k % 2], [0, -1, 0]);
    }
    // A barrel of bent sheets covers every girder.
    if (level === 0) continue;
    const sides = [0, 2, 4, 8][level];
    const arc = (k, d) => {
      const turn = mix(-Math.PI / 2, Math.PI / 2, k / sides);
      return by(
        i,
        d,
        radius * Math.sin(turn),
        mix(ROOF_IN, ROOF_OUT, d / EAVE) - 0.6 + 1.9 * Math.cos(turn),
      );
    };
    const [tip, end] = [-0.2, EAVE + 0.1];
    const middle = by(i, 20, 0, 30);
    for (let k = 0; k < sides; k++) {
      const cell = [arc(k, tip), arc(k + 1, tip), arc(k + 1, end), arc(k, end)];
      const center = [0, 1, 2].map((q) => (cell[0][q] + cell[1][q] + cell[2][q] + cell[3][q]) / 4);
      face(out, 'sheet', cell, BARREL, [
        center[0] - middle[0],
        center[1] - middle[1],
        center[2] - middle[2],
      ]);
    }
    for (const [d, facing] of [
      [tip, toward(i)],
      [end, away(i)],
    ])
      for (let k = 0; k < sides / 2; k++) {
        const quad = [arc(k, d), arc(k + 1, d), arc(sides - k - 1, d), arc(sides - k, d)];
        if (k === sides / 2 - 1)
          triangle(out, 'sheet', [quad[0], quad[1], quad[3]], BARREL, facing);
        else face(out, 'sheet', quad, BARREL, facing);
      }
    if (level < 2) continue;
    face(
      out,
      'sheet',
      [arc(0, tip), arc(sides, tip), arc(sides, end), arc(0, end)],
      LINING[1],
      [0, -1, 0],
    );
    // The light band along the eaves, between the towers.
    const parts = level > 2 ? 3 : 1;
    const shares = level > 2 ? 4 : 2;
    for (let k = 0; k < shares; k++) {
      const low = ROOF_OUT - 0.85;
      const high = ROOF_OUT + 0.5;
      const p = (j, y, more = 0) => inBay(i, j / shares, EAVE + more, y, radius);
      for (let r = 0; r < parts; r++) {
        const [y0, y1] = [mix(low, high, r / parts), mix(low, high, (r + 1) / parts)];
        face(
          out,
          'sheet',
          [p(k, y0), p(k + 1, y0), p(k + 1, y1), p(k, y1)],
          FASCIA[r],
          away(i + 0.5),
        );
      }
      face(
        out,
        'sheet',
        [p(k, low, -0.05), p(k + 1, low, -0.05), p(k + 1, high, -0.05), p(k, high, -0.05)],
        LINING[0],
        toward(i + 0.5),
      );
    }
    // Purlins along the ring and rafters across it.
    for (let k = 0; k < purlins; k++) {
      const d = mix(1, 39.5, k / (purlins - 1));
      const y = mix(ROOF_IN, ROOF_OUT, d / EAVE) - 0.7;
      const p = (v, drop) => inBay(i, v, d, y - drop, radius);
      bar3(out, p(0, 0), p(1, 0), level > 2 ? 0.2 : 0.3);
      if (level < 3) continue;
      bar3(out, p(0, 1.5), p(1, 1.5), 0.2);
      for (let w = 0; w < 4; w++)
        bar3(out, p(w / 4, w % 2 ? 1.5 : 0), p((w + 1) / 4, w % 2 ? 0 : 1.5), 0.13);
    }
    const rafters = level > 2 ? 4 : 1;
    for (let k = 1; k <= rafters; k++) {
      const v = k / (rafters + 1);
      bar3(
        out,
        inBay(i, v, 0.8, ROOF_IN - 0.62, radius),
        inBay(i, v, 41.5, ROOF_OUT - 0.62, radius),
        level > 2 ? 0.2 : 0.3,
      );
    }
  }
}
const bar3 = (out, a, b, width) => rod(out, 'steel', a, b, width, STEEL);

function triangle(out, slot, points, color, facing) {
  const [a, b, c] = points;
  const u = b.map((v, k) => v - a[k]);
  const w = c.map((v, k) => v - a[k]);
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  const flip = n.reduce((sum, v, k) => sum + v * facing[k], 0) < 0;
  const size = Math.hypot(...n) * (flip ? -1 : 1);
  out.addTriangle(
    slot,
    'palette:#ffffff',
    flip ? [a, c, b] : points,
    n.map((v) => v / size),
    [
      [0, 0],
      [1, 0],
      [0, 1],
    ],
    color,
  );
}

function girders(out, level) {
  if (level === 0) return;
  const w = 2.4;
  if (level === 1) {
    for (let i = 0; i < COUNT; i++)
      for (const side of [-1, 1])
        for (const half of [w, w - 0.3])
          face(
            out,
            'steel',
            [
              by(i, 1, side * half, CHORD),
              by(i, 6.5, side * half, bottom(6.5)),
              by(i, 33, side * half, bottom(33)),
              by(i, TOWER, side * half, CHORD),
            ],
            STEEL,
            by(i, 0, half === w ? side : -side, 0).map((value, k) => value - at(i, 0, 0)[k]),
          );
    return;
  }
  const main = level > 2 ? 0.42 : 0.55;
  const web = level > 2 ? 0.24 : 0.36;
  const panels = level > 2 ? 6 : 2;
  const D = (k) => mix(6.5, 33, k / panels);
  const bar = (a, b, width, color = STEEL) => rod(out, 'steel', a, b, width, color);
  for (let i = 0; i < COUNT; i++) {
    for (const side of [-w, w]) {
      const top = (d) => by(i, d, side, CHORD);
      const low = (d) => by(i, d, side, bottom(d));
      bar(top(0.7), top(TOWER), main);
      bar(top(0.9), low(6.5), main);
      bar(low(6.5), low(33), main);
      if (level > 2) bar(low(33), low(TOWER), main);
      for (let k = 0; k <= panels; k++) {
        if (level > 2 || k === 0) bar(low(D(k)), top(D(k)), web, STEEL_LIGHT);
        if (k < panels) bar(top(D(k)), low(D(k + 1)), web, STEEL_LIGHT);
      }
      if (level > 2) bar(low(33), top(TOWER - 0.4), web, STEEL_LIGHT);
    }
    if (level < 3) continue;
    // Lacing between both halves, along the bottom and up the raked tip.
    for (let k = 0; k < panels; k++) {
      const side = k % 2 ? w : -w;
      bar(by(i, D(k), side, bottom(D(k))), by(i, D(k + 1), -side, bottom(D(k + 1))), web);
    }
    bar(by(i, 6.5, -w, bottom(6.5)), by(i, 6.5, w, bottom(6.5)), web);
    bar(by(i, 3.7, -w, 35.65), by(i, 3.7, w, 35.65), web);
    bar(by(i, 0.9, -w, CHORD), by(i, 3.7, w, 35.65), web);
    bar(by(i, 3.7, -w, 35.65), by(i, 6.5, w, bottom(6.5)), web);
  }
}

/** Floodlights on the raked tips of the girders. */
function floodlights(out, level) {
  if (level === 0) return;
  for (let i = 0; i < COUNT; i++) {
    if (!LIT[i]) continue;
    const down = toward(i, -0.95);
    // t runs down the raked tip, `off` stands off its face towards the pitch.
    const p = (side, t, off) => {
      const q = by(i, mix(0.4, 5.3, t), side, mix(39, 33.4, t));
      return [q[0] + down[0] * off, q[1] + down[1] * off, q[2] + down[2] * off];
    };
    if (level < 3) {
      face(
        out,
        'lamp',
        [p(-2, 0, 0.35), p(2, 0, 0.35), p(2, 0.8, 0.35), p(-2, 0.8, 0.35)],
        LAMP,
        down,
      );
      continue;
    }
    face(
      out,
      'steel',
      [p(-2.4, 0, 0.5), p(2.4, 0, 0.5), p(2.4, 0.87, 0.5), p(-2.4, 0.87, 0.5)],
      STEEL_DARK,
      down,
    );
    for (let r = 0; r < 5; r++) {
      const t = 0.03 + r * 0.18;
      bar3(out, p(-2.3, t + 0.05, 0.32), p(2.3, t + 0.05, 0.32), 0.16);
      for (let c = 0; c < 4; c++) {
        const side = -1.8 + c * 1.2;
        const quad = [
          p(side - 0.4, t, 0.55),
          p(side + 0.4, t, 0.55),
          p(side + 0.4, t + 0.1, 0.55),
          p(side - 0.4, t + 0.1, 0.55),
        ];
        face(out, 'lamp', quad, LAMP, down);
      }
    }
  }
}

function stadium(target, level) {
  const out = shifted(target, 0, -SUNK, 0);
  field(out, level);
  stands(out, level);
  outside(out, level);
  thirdTier(out, level);
  towers(out, level);
  roof(out, level);
  girders(out, level);
  floodlights(out, level);
}

export const buildSkyline = (out) => stadium(out, 0);
export const buildDistrict = (out) => stadium(out, 1);
export const buildStreet = (out) => stadium(out, 2);
export const buildMaster = (out) => stadium(out, 3);
