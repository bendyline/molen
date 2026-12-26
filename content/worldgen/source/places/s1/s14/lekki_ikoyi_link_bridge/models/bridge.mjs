import {
  beam,
  beamPath,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { bridgeSurfaces } from '../../../../../../../../packages/worldgen/scripts/city-cable-bridge-mesh.mjs';
import {
  B,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  ...bridgeSurfaces,
  deck: { slot: 'trim', graph: 'concrete_plain', roughness: 0.98, metallic: 0 },
};

const concrete = rgb('c5c1b5');
const pylonConcrete = rgb('b9b4a6');
const foundation = rgb('a89f90');
const walkway = rgb('b6b3a7');
const metal = rgb('8d9495');
const stay = rgb('d3d6d4');
const black = rgb('2c2e2f');
const white = rgb('dcdcd6');
const asphalt = rgb('4e5354');
const stripe = rgb('d2cfc1');
const tollRoof = rgb('aaaeb0');

// Midpoints of the two mapped carriageways, in metres from the frame origin on their midline.
// The pylon stands at the midpoint of the straight mapped main-bridge run (x -323.4 to 318.45).
const pylonX = -2.5;
// Stations store native x, native z and deck half-width normal to the centerline.
const stations = [
  [-323.4, 0, 10.52],
  [-305, 0, 10.51],
  [-285, 0, 10.5],
  [-249, 0, 10.48],
  [-203, 0, 10.46],
  [-155, 0, 10.43],
  [-112, 0, 10.41],
  [-70, 0, 10.39],
  [-35, 0, 10.38],
  [0, 0, 10.36],
  [35, 0, 10.34],
  [70, 0, 10.33],
  [112, 0, 10.31],
  [155, 0, 10.29],
  [203, 0, 10.26],
  [251, 0, 10.24],
  [290, 0, 10.22],
  [325, 0.2, 10.22],
  [366, 2.33, 10.16],
  [408, 8.03, 10.07],
  [450, 19.02, 10.3],
  [492, 35.45, 10.27],
  [534, 57.34, 10.53],
  [576, 86.52, 10.41],
  [620, 123.52, 10.23],
  [666, 163.29, 10.05],
  [711, 202.18, 14.21],
  [752, 237.62, 18.38],
  [791, 271.35, 16.76],
  [825, 300.95, 10.18],
  [857, 334.34, 10.57],
  [890, 384.08, 10.67],
  [897.11, 397.18, 11.08],
];

const rise = [
  [-323.4, 7.11],
  [-283, 8.5],
  [-35, 17.1],
  [0, 17.74],
  [35, 17.11],
  [294, 8.05],
  [335, 6.8],
  [385, 6.05],
  [828, 6.05],
  [897.11, 4.38],
];
const tollExtent = [
  [738.33, 247.73],
  [750.36, 257.98],
  [772.6, 232.09],
  [760.66, 221.73],
];
const westSupports = [-286, ...[-224, -112, 112, 224].map((x) => x + pylonX), 316];
const approachSupports = [
  343, 368, 392, 417, 441, 465, 489, 513, 537, 560, 582, 604, 624, 644, 664, 683, 702, 720, 738,
  756, 773, 791, 809, 827, 844, 860, 875, 888,
];
const westFeeders = [
  [
    [-352.11, 7.38, 12.59],
    [-345.67, 7.33, 9.45],
    [-338.08, 7.26, 6.54],
    [-331.07, 7.18, 5.01],
    [-322.84, 7.145, 5.04],
  ],
  [
    [-352.2, 7.38, -12.4],
    [-346.77, 7.33, -9.68],
    [-341.11, 7.29, -7.53],
    [-333.84, 7.21, -5.74],
    [-322.84, 7.145, -5.04],
  ],
];
const westWalkways = [
  [
    [-351.72, 7.32, 21],
    [-344.89, 7.26, 15.76],
    [-340.64, 7.21, 13.49],
    [-335.68, 7.18, 11.56],
    [-329.6, 7.15, 10.5],
    [-323.03, 7.2, 10.18],
  ],
  [
    [-351.72, 7.32, -20.46],
    [-345.85, 7.26, -14.39],
    [-340.11, 7.21, -11.91],
    [-333.64, 7.18, -10.4],
    [-328.79, 7.15, -9.56],
    [-323.03, 7.2, -9.47],
  ],
];
export const westApproachFootprint = [
  [-352.29, -21.35],
  [-352.29, 21.75],
  [-344.77, 17.45],
  [-337.4, 13.97],
  [-329.21, 12.31],
  [-322.8, 12.31],
  [-322.8, -11.28],
  [-333.1, -12.26],
  [-343.1, -14.72],
];

function between(rows, x) {
  let high = rows.findIndex((point) => point[0] >= x);
  if (high < 0) high = rows.length - 1;
  high = Math.max(1, high);
  const a = rows[high - 1],
    b = rows[high];
  const ratio = (x - a[0]) / (b[0] - a[0]);
  return a.slice(1).map((value, index) => value + ratio * (b[index + 1] - value));
}

const elevation = (x) => between(rise, x)[0];
const stationXs = [...new Set([...stations, ...rise].map(([x]) => x))].sort((a, b) => a - b);
export const deckProfile = stationXs.map((x) => [x, elevation(x), between(stations, x)[0]]);

function deckPoint(x, offset, lift = 0) {
  const [z] = between(stations, x);
  const slope = (between(stations, x + 0.3)[0] - between(stations, x - 0.3)[0]) / 0.6;
  const along = Math.hypot(1, slope);
  return [x - (offset * slope) / along, elevation(x) + lift, z + offset / along];
}

export function footprint(allowance = 0) {
  const edge = (side) =>
    stations.map(([x, , width]) => {
      const [px, , pz] = deckPoint(x, side * (width + allowance));
      return [px, pz];
    });
  return [...edge(-1), ...edge(1).reverse()];
}

export const tollFootprint = tollExtent;

function strip(out, slot, xs, limits, bottom, top, tint) {
  loft(
    out,
    slot,
    xs.map((x) => {
      const [left, right] = limits(x, between(stations, x)[1]);
      return [
        deckPoint(x, right, bottom),
        deckPoint(x, left, bottom),
        deckPoint(x, left, top),
        deckPoint(x, right, top),
      ];
    }),
    tint,
  );
}

/** One flat sheet lying on the deck, facing up. */
function sheetAlong(out, slot, xs, limits, lift, tint) {
  for (let i = 1; i < xs.length; i++) {
    const corner = (x, k) => deckPoint(x, limits(x, between(stations, x)[1])[k], lift);
    const points = [corner(xs[i - 1], 1), corner(xs[i], 1), corner(xs[i], 0), corner(xs[i - 1], 0)];
    quad(out, slot, points, normalFor(...points.slice(0, 3)), tint);
  }
}

function deck(out, detail) {
  const keep = new Set([
    -323.4, -283, -35, 0, 35, 294, 335, 385, 711, 752, 791, 825, 828, 890, 897.11,
  ]);
  const xs = detail ? stationXs : stationXs.filter((x, i) => keep.has(x) || i % 3 === 0);
  if (!detail) {
    strip(out, 'concrete', xs, (_x, width) => [-width, width], -2.4, -0.06, concrete);
    sheetAlong(out, 'deck', xs, (_x, width) => [-width + 1.9, width - 1.9], 0.1, asphalt);
    return;
  }
  // The road slab cantilevers over a narrower girder.
  strip(out, 'concrete', xs, (_x, width) => [-width, width], -0.95, -0.06, concrete);
  strip(out, 'concrete', xs, (_x, width) => [-width + 2.9, width - 2.9], -2.7, -0.9, concrete);
  strip(out, 'concrete', xs, () => [-0.26, 0.26], 0.0, 0.8, white);
  const beside = (side, a, b) => (_x, width) =>
    side < 0 ? [-width + a, -width + b] : [width - b, width - a];
  if (detail < 2) {
    sheetAlong(out, 'deck', xs, (_x, width) => [-width + 1.9, width - 1.9], 0.04, asphalt);
    for (const side of [-1, 1]) {
      sheetAlong(out, 'tower', xs, beside(side, 0.3, 1.9), 0.06, walkway);
      strip(out, 'concrete', xs, beside(side, 0.03, 0.31), -0.05, 1, concrete);
    }
    return;
  }
  strip(out, 'deck', xs, (_x, width) => [-width + 1.9, width - 1.9], -0.063, 0.035, asphalt);
  // Walkways, and the parapet: a low concrete wall with a thick rail above it.
  for (const side of [-1, 1]) {
    strip(out, 'tower', xs, beside(side, 0.04, 1.92), -0.07, 0.165, walkway);
    strip(out, 'concrete', xs, beside(side, 0.08, 0.34), 0.13, 0.62, concrete);
    strip(out, 'concrete', xs, beside(side, 0.03, 0.31), 0.82, 1.06, concrete);
  }
  // Every second length of the median barrier is painted black.
  for (let x = -321; x < 730; x += 4.4) {
    const at = (u, offset, lift) => deckPoint(x + u, offset, lift);
    for (const [a, b, low, high] of [
      [-0.31, -0.31, 0.08, 0.84],
      [0.31, 0.31, 0.84, 0.08],
      [-0.31, 0.31, 0.84, 0.84],
    ]) {
      const points = [at(0, a, low), at(2.2, a, low), at(2.2, b, high), at(0, b, high)].reverse();
      quad(out, 'concrete', points, normalFor(...points.slice(0, 3)), black);
    }
  }
  for (let x = -307; x < 884; x += 16) {
    for (const side of [-1, 1]) {
      const width = between(stations, x)[1];
      beam(
        out,
        'tower',
        deckPoint(x, side * (width - 1.9) * 0.5, 0.065),
        deckPoint(x + 5.6, side * (width - 1.9) * 0.5, 0.065),
        0.12,
        0.018,
        stripe,
      );
    }
  }
  // Lamps with a curved arm over the road, in pairs.
  for (let x = -306; x < 890; x += 38) {
    if (Math.abs(x - pylonX) < 8 || Math.abs(x - 750) < 24) continue;
    for (const side of [-1, 1]) {
      const edge = between(stations, x)[1] - 0.5;
      const at = (inset, lift) => deckPoint(x, side * (edge - inset), lift);
      beam(out, 'trim', at(0, 0.1), at(0, 8.6), 0.17, 0.17, metal);
      beam(out, 'trim', at(0, 8.6), at(0.8, 9.9), 0.13, 0.13, metal);
      beam(out, 'trim', at(0.8, 9.9), at(2.5, 10.3), 0.13, 0.13, metal);
      beam(out, 'trim', at(2.5, 10.3), at(3.3, 10.25), 0.3, 0.16, metal);
    }
  }
}

/** An eight-sided pile cap, long in Z, with its corners cut. */
function pileCap(out, x, z, width, length, bottom, top, tint) {
  const [a, b] = [width / 2, length / 2];
  const cut = Math.min(a, b) * 0.55;
  const ring = (y) =>
    [
      [-a, -b + cut],
      [-a, b - cut],
      [-a + cut, b],
      [a - cut, b],
      [a, b - cut],
      [a, -b + cut],
      [a - cut, -b],
      [-a + cut, -b],
    ].map(([u, v]) => [x + u, y, z + v]);
  loft(out, 'tower', [ring(bottom), ring(top)], tint);
}

function piers(out, detail) {
  const small = detail ? approachSupports : approachSupports.filter((_x, index) => index % 3 === 0);
  for (const x of westSupports) {
    const y = elevation(x) - 2.4;
    if (!detail) {
      B(out, 'tower', x, -3.5, 0, 3.4, y + 3.5, 15, foundation);
      continue;
    }
    // Two columns on one long cap that stands just clear of the creek.
    pileCap(out, x, 0, 6.4, 21, -3.5, 3, foundation);
    for (const side of [-1, 1]) B(out, 'tower', x, 2.9, side * 5, 2.4, y - 2.9, 5, foundation);
  }
  for (const x of small) {
    const y = elevation(x) - 2.01;
    const z = deckPoint(x, 0)[2];
    B(out, 'tower', x, -3.5, z, 3.26, y + 3.65, 4.9, foundation);
    if (detail)
      beam(
        out,
        'concrete',
        deckPoint(x, -6.15, -2.79),
        deckPoint(x, 6.15, -2.79),
        3.38,
        1.04,
        concrete,
      );
  }
  for (const x of [-321.65, 894.75]) {
    const bearing = elevation(x);
    beam(
      out,
      'concrete',
      deckPoint(x, -9.7, -5.45),
      deckPoint(x, 9.7, -5.45),
      3.9,
      8.0,
      foundation,
    );
    B(out, 'concrete', x, bearing - 2.38, deckPoint(x, 0)[2], 3.6, 0.4, 19.4, concrete);
  }
}

// One leg of the pylon, read from photographs taken along and beside the bridge and scaled to the
// published 90 m: height, inner face, outer face, half depth along the bridge. The legs lean in
// from outside the deck, run nearly parallel past the cross ties and part again as two horns.
const legProfile = [
  [2.5, 14, 17.9, 2.9],
  [17.7, 11, 14.8, 2.7],
  [54, 3.6, 6.4, 2.2],
  [60, 2.35, 4.95, 2.1],
  [66, 1.7, 4.1, 2],
  [72, 1.5, 3.85, 1.95],
  [78.6, 1.55, 4.05, 1.9],
  [83, 1.8, 4.65, 1.85],
  [86.6, 2.05, 5.2, 1.85],
];
const crossTies = [
  [57.9, 60.7],
  [64, 66.8],
  [70, 72.8],
  [75.8, 78.6],
];

function tower(out, detail) {
  const rows = detail ? legProfile : legProfile.filter((_row, i) => [0, 3, 5, 8].includes(i));
  for (const side of [-1, 1]) {
    pileCap(out, pylonX, side * 16.2, 17, 15, -6.3, 2.6, foundation);
    const ring = ([y, inner, outer, half], tip = y) =>
      [
        [-half, tip, outer],
        [half, tip, outer],
        [half, y, inner],
        [-half, y, inner],
      ].map(([x, h, z]) => [pylonX + x, h, side * z]);
    const rings = rows.map((row) => ring(row));
    // The outer edge of each horn runs on to a point.
    rings.push(ring([86.7, 2.06, 5.65, 1.85], 90));
    loft(
      out,
      'concrete',
      side > 0 ? rings : rings.map((points) => points.reverse()),
      pylonConcrete,
    );
  }
  B(out, 'tower', pylonX, -6.3, 0, 6, 8.1, 20, foundation);
  for (const [low, high] of crossTies) {
    const inner = between(
      legProfile.map(([y, z]) => [y, z]),
      (low + high) / 2,
    )[0];
    B(out, 'concrete', pylonX, low, 0, 3, high - low, inner * 2 + 0.9, pylonConcrete);
  }
  const cableStations =
    detail === 2
      ? [24.5, 36, 47.5, 59, 70.5, 82, 93.5]
      : detail === 1
        ? [24.5, 41.75, 59, 76.25, 93.5]
        : [24.5, 59, 93.5];
  const w = detail === 2 ? 0.225 : detail === 1 ? 0.33 : 0.62;
  for (const direction of [-1, 1]) {
    for (const side of [-1, 1]) {
      for (const distance of cableStations) {
        const t = (distance - 24.5) / 69;
        const x = pylonX + direction * distance;
        const edge = between(stations, x)[1] + 0.35;
        const high = 62.4 + t * 17.9;
        const [inner, outer] = between(legProfile, high);
        beam(
          out,
          'stays',
          [pylonX + direction * 1.6, high, (side * (inner + outer)) / 2],
          deckPoint(x, side * edge, 0.1),
          w,
          w,
          stay,
        );
        // The stays end in brackets outside the parapet.
        if (detail === 2)
          beam(
            out,
            'concrete',
            deckPoint(x + direction * 0.5, side * (edge - 0.1), 0.5),
            deckPoint(x + direction * 0.5, side * (edge - 0.1), -1.5),
            0.9,
            1.1,
            foundation,
          );
      }
    }
  }
}

function toll(out, detail) {
  loft(
    out,
    'trim',
    [tollExtent.map(([x, z]) => [x, 10.45, z]), tollExtent.map(([x, z]) => [x, 11.45, z])],
    tollRoof,
  );
  if (!detail) return;
  for (const side of [-12, -6, 0, 6, 12]) {
    for (const x of [750, 760]) {
      beam(
        out,
        'concrete',
        deckPoint(x, side, 0.04),
        deckPoint(x, side, 4.45),
        0.45,
        0.45,
        concrete,
      );
    }
  }
  const patch = [
    deckPoint(750, -13, 0.055),
    deckPoint(760, -13, 0.055),
    deckPoint(760, 13, 0.055),
    deckPoint(750, 13, 0.055),
  ].reverse();
  quad(out, 'deck', patch, normalFor(...patch.slice(0, 3)), asphalt);
}

function westApproach(out, detail) {
  // The slab behind the deck end, below both road feeders, closes the wedge between them.
  if (detail)
    loft(
      out,
      'concrete',
      [
        [-337.5, 8.4],
        [-329.5, 10.1],
        [-323.35, 10.5],
      ].map(([x, z]) => [
        [x, 5.9, z],
        [x, 5.9, -z],
        [x, 7.04, -z],
        [x, 7.04, z],
      ]),
      concrete,
    );
  for (const road of westFeeders) {
    beamPath(out, 'deck', road, 8.55, 0.09, asphalt);
  }
  if (detail) {
    for (const walk of westWalkways) beamPath(out, 'tower', walk, 1.77, 0.1, walkway);
  }
}

function build(out, detail) {
  deck(out, detail);
  westApproach(out, detail);
  piers(out, detail);
  tower(out, detail);
  toll(out, detail);
}

export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildMaster = outward((out) => build(out, 2));
