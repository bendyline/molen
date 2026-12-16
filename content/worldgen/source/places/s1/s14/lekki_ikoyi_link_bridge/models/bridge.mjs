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
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  ...bridgeSurfaces,
  deck: { slot: 'trim', graph: 'concrete_plain', roughness: 0.98, metallic: 0 },
};

const concrete = rgb('d0ccc0');
const foundation = rgb('a89f90');
const walkway = rgb('b6b3a7');
const metal = rgb('8d9495');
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

function deck(out, detail) {
  const keep = new Set([
    -323.4, -283, -35, 0, 35, 294, 335, 385, 711, 752, 791, 825, 828, 890, 897.11,
  ]);
  const xs = detail ? stationXs : stationXs.filter((x, i) => keep.has(x) || i % 3 === 0);
  strip(out, 'concrete', xs, (_x, width) => [-width, width], -2.14, -0.06, concrete);
  if (!detail) return;
  strip(out, 'deck', xs, (_x, width) => [-width + 1.9, width - 1.9], -0.063, 0.035, asphalt);
  strip(out, 'tower', xs, (_x, width) => [-width, -width + 1.92], -0.07, 0.125, walkway);
  strip(out, 'tower', xs, (_x, width) => [width - 1.92, width], -0.07, 0.125, walkway);
  strip(out, 'concrete', xs, () => [-0.24, 0.24], 0.035, 0.65, concrete);
  strip(out, 'trim', xs, (_x, width) => [-width + 0.11, -width + 0.29], 0.113, 0.91, metal);
  strip(out, 'trim', xs, (_x, width) => [width - 0.29, width - 0.11], 0.113, 0.91, metal);
  if (detail < 2) return;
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
}

function piers(out, detail) {
  const small = detail ? approachSupports : approachSupports.filter((_x, index) => index % 3 === 0);
  for (const x of [...westSupports, ...small]) {
    const y = elevation(x) - 2.01;
    const wide = x < 325;
    const shaft = detail && wide ? 3.9 : 3.26;
    const z = deckPoint(x, 0)[2];
    B(out, 'tower', x, -3.5, z, shaft, y + 3.65, wide ? 7.35 : 4.9, foundation);
    if (detail) {
      beam(
        out,
        'concrete',
        deckPoint(x, -6.15, -2.49),
        deckPoint(x, 6.15, -2.49),
        wide ? 3.9 : 3.38,
        1.04,
        concrete,
      );
    }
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

function tower(out, detail) {
  const legProfile = [
    [0.9, 12.6],
    [20.2, 11.9],
    [34.4, 9.25],
    [49.8, 5.62],
    [61.9, 2.7],
    [75.3, 2.16],
    [88.9, 2.15],
  ];
  for (const side of [-1, 1]) {
    B(out, 'tower', pylonX, -6.3, side * 12.6, 13.2, 8.0, 9.9, foundation);
    loft(
      out,
      'concrete',
      legProfile.map(([y, z], i) => {
        const center = side * z;
        const xWidth = i < 2 ? 2.79 : i < 4 ? 2.37 : 1.86;
        const zWidth = i < 2 ? 2.52 : i < 4 ? 1.86 : 1.44;
        return [
          [pylonX - xWidth, y, center - zWidth],
          [pylonX - xWidth, y, center + zWidth],
          [pylonX + xWidth, y, center + zWidth],
          [pylonX + xWidth, y, center - zWidth],
        ];
      }),
      concrete,
    );
  }
  B(out, 'concrete', pylonX, 60.85, 0, 4.1, 2.23, 7.08, concrete);
  B(out, 'concrete', pylonX, 88.95, 0, 4.04, 1.05, 7.3, concrete);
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
        beam(
          out,
          'stays',
          [pylonX + direction * 1.8, 64.25 + t * 22.15, side * 2.17],
          deckPoint(x, side * 8.27, 0.79),
          w,
          w,
          metal,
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

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
