import {
  facade,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  quartzite: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.97 },
  repair: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.94 },
  fracture: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.99 },
};

const original = rgb('c4a57f');
const northBlocks = rgb('ceb38b');
const plinth = rgb('baa07a');
const exposed = rgb('ae9473');
const seam = rgb('9f8568');
const tau = Math.PI * 2;
const blend = (a, b, t) => a.map((value, axis) => value + (b[axis] - value) * t);

// Sections are [height, across, forward, half-width, half-depth].
const seat = [
  [1.5, 0, -1.15, 3.05, 2.27],
  [2.45, 0.06, -1.34, 3.15, 2.06],
  [5.25, 0, -1.42, 2.99, 2.11],
  [7.12, -0.13, -1.47, 3.03, 2.08],
  [8.06, -0.11, -1.49, 2.63, 1.95],
  [8.36, -0.15, -1.52, 2.51, 1.91],
];
const body = [
  [7.48, 0.04, -0.95, 1.96, 1.92],
  [8.24, 0, -0.86, 2.22, 1.98],
  [9.04, -0.13, -1.11, 1.92, 1.64],
  [10.32, -0.07, -1.18, 1.71, 1.28],
  [11.55, 0.01, -1.02, 1.98, 1.42],
  [12.48, 0.09, -1.05, 2.28, 1.62],
  [13.32, -0.09, -1.32, 2.02, 1.35],
  [14.19, -0.15, -1.52, 1.24, 0.98],
  [14.72, -0.13, -1.52, 0.91, 0.94],
];
const southernHeaddress = [
  [12.78, -0.14, -1.67, 1.52, 1.39],
  [14.32, -0.13, -1.56, 1.45, 1.3],
  [14.97, -0.26, -1.28, 1.79, 1.42],
  [15.64, -0.39, -1.2, 1.55, 1.32],
  [16.52, -0.31, -1.34, 1.43, 1.25],
  [17.46, -0.36, -1.45, 1.22, 1.02],
  [17.77, -0.39, -1.49, 0.84, 0.88],
];
const northernHeaddress = [
  [13.68, 0.12, -1.2, 1.3, 1.15],
  [14.27, 0.21, -1.08, 1.36, 1.24],
  [15.11, 0.14, -1.12, 1.22, 1.28],
  [15.78, 0.1, -1.24, 1.5, 1.33],
  [16.56, 0.22, -1.34, 1.41, 1.21],
  [17.26, 0.27, -1.37, 1.08, 1.08],
  [17.77, 0.24, -1.48, 0.77, 0.85],
];
const repairJoints = [8.74, 10.42, 11.86, 13.11, 15.59];

function detailsFor(level, first, last) {
  return repairJoints
    .filter((height) => height > first && height < last)
    .flatMap((height) =>
      level === 1
        ? [[height, 0.09]]
        : [
            [height - 0.09, 0],
            [height - 0.035, 0.12],
            [height + 0.035, 0.12],
            [height + 0.09, 0],
          ],
    );
}

/** Chipped sections support sharp masonry repairs and fractured stone in the same loft. */
function sculpt(
  out,
  frame,
  sections,
  { level, key, sides, rough, square = 1, repaired = false, worn = false, tint = original },
) {
  const count = sides ?? [6, 10, 17, 26][level];
  const steps = [1, 1, 2, 3][level];
  const [first] = sections[0];
  const [last] = sections.at(-1);
  const outline =
    level === 0 ? sections.filter((_, i) => i % 2 === 0 || i === sections.length - 1) : sections;
  const layers = outline.flatMap((section, i) => {
    const following = outline[i + 1];
    if (!following) return [[section, 0]];
    const repairs = repaired && level > 0 ? detailsFor(level, section[0], following[0]) : [];
    return [
      ...Array.from({ length: steps }, (_, j) => [blend(section, following, j / steps), 0]),
      ...repairs.map(([height, inset]) => [
        blend(section, following, (height - section[0]) / (following[0] - section[0])),
        inset,
      ]),
    ]
      .sort(([a], [b]) => a[0] - b[0])
      .filter(([row], j, all) => !j || row[0] - all[j - 1][0][0] > 0.008);
  });
  const amplitude = rough * [0.54, 0.76, 1, 1.06][level];
  const rings = layers.map(([[height, u, v, width, depth], inset], i) =>
    Array.from({ length: count }, (_, j) => {
      const angle = (-j * tau) / count + Math.PI * 0.15;
      const a = Math.cos(angle),
        b = Math.sin(angle);
      const erosion =
        amplitude *
        (0.53 * Math.sin(angle * 3 + key + height * 0.71) +
          0.29 * Math.cos(angle * 7 - key * 1.91 - height * 1.01) +
          0.18 * Math.sin(angle * 11 - key + height * 2.41));
      const x = Math.sign(a) * Math.pow(Math.abs(a), square) * (width - inset + erosion);
      const z = Math.sign(b) * Math.pow(Math.abs(b), square) * (depth - inset + erosion * 0.85);
      const edge = i === 0 || height === last;
      const scallop =
        (edge ? amplitude * 0.2 : Math.min(0.024, amplitude * 0.14)) *
        Math.sin(angle * 7 + height * 0.79 + key);
      return frame(u + x, height + scallop, v + z);
    }),
  );
  const slot = repaired ? 'repair' : 'quartzite';
  for (let i = 1; i < rings.length; i++) {
    const [previous, current] = [rings[i - 1], rings[i]];
    const band = layers[i][1] + layers[i - 1][1];
    for (let j = 0; j < count; j++) {
      const next = (j + 1) % count;
      const chipped =
        worn && level > 1 && Math.sin(((j * tau) / count) * 6 + i * 0.49 + key) > 0.88;
      const shade = chipped ? exposed : band ? seam : tint;
      const tone = level > 1 ? 0.065 * Math.sin(key * 0.94 + j * 8.9 + i * 0.57) : 0;
      const color = shade.map((value) => value * (1 + tone));
      const surface = chipped ? 'fracture' : slot;
      tri(out, surface, previous[j], previous[next], current[next], color);
      tri(out, surface, current[next], current[j], previous[j], color);
    }
  }
  for (const [i, height] of [
    [0, first],
    [rings.length - 1, last],
  ]) {
    const [, u, v] = layers[i][0];
    const center = frame(u, height, v);
    for (let j = 0; j < count; j++) {
      const a = rings[i][j],
        b = rings[i][(j + 1) % count];
      if (i === 0) tri(out, slot, center, b, a, tint);
      else tri(out, slot, center, a, b, tint);
    }
  }
}

function legsAndArms(out, frame, level, north, key) {
  for (const sign of [-1, 1]) {
    const hips = sign * 1.36;
    const lowerLeg = [
      [1.72, hips, 1.96, 1.03, 1.27],
      [2.72, hips - sign * 0.09, 2.12, 1.18, 1.45],
      [3.71, hips + sign * 0.04, 1.92, 0.92, 1.19],
      [5.34, hips + sign * 0.02, 1.59, 1.01, 1.07],
      [7.3, hips - sign * 0.06, 1.63, 1.18, 1.25],
      [8.23, hips, 1.31, 1.27, 1.83],
      [8.7, hips, 0.93, 0.98, 1.67],
    ];
    const foot = [
      [1.87, hips, 3.04, 1.1, 1.38],
      [2.41, hips - sign * 0.05, 3.02, 1.06, 1.28],
      [2.99, hips, 2.87, 0.82, 1.12],
    ];
    sculpt(out, frame, lowerLeg, { level, key: key + sign, rough: 0.26, square: 0.77 });
    if (level > 0)
      sculpt(out, frame, foot, { level, key: key + sign * 1.3, rough: 0.16, square: 0.42 });
    const arm = [
      [7.95, sign * 2.1, 0.51, 0.59, 1.44],
      [8.48, sign * 2.19, 0.88, 0.74, 1.61],
      [9.1, sign * 2.24, -0.25, 0.78, 1.24],
      [10.43, sign * 2.18, -0.87, 0.79, 0.92],
      [11.77, sign * 2.23, -1.04, 0.89, 0.94],
      [12.68, sign * 2.06, -0.99, 1.05, 1.03],
      [13.3, sign * 1.95, -1.24, 0.63, 0.72],
    ];
    const hand = [
      [8.15, hips + sign * 0.33, 2.14, 0.83, 1.15],
      [8.61, hips + sign * 0.3, 2.27, 0.77, 1.36],
      [8.93, hips + sign * 0.33, 2.04, 0.53, 1.15],
    ];
    sculpt(out, frame, arm, {
      level,
      key: key + sign * 2,
      rough: 0.2,
      square: 0.85,
      repaired: north,
      tint: north ? northBlocks : original,
    });
    sculpt(out, frame, hand, { level, key: key + sign * 0.75, rough: 0.14, square: 0.67 });
  }
}

function carvedAttendants(out, frame, level, key) {
  for (const sign of [-1, 1]) {
    const u = sign * 2.64,
      v = sign < 0 ? 1.29 : 1.62;
    const figure = [
      [2.13, u, v, 0.38, 0.41],
      [3.62, u, v + 0.05, 0.34, 0.41],
      [4.75, u, v + 0.01, 0.3, 0.44],
      [5.43, u, v - 0.05, 0.48, 0.44],
      [5.72, u + sign * 0.05, v, 0.31, 0.47],
      [6.1, u + sign * 0.07, v + 0.02, 0.27, 0.44],
      [6.43, u + sign * 0.06, v, 0.36, 0.47],
      [6.72, u + sign * 0.05, v - 0.02, 0.23, 0.34],
    ];
    sculpt(out, frame, figure, {
      level,
      key: key + sign,
      sides: [0, 6, 9, 12][level],
      rough: 0.055,
      tint: northBlocks,
    });
  }
}

function statue(out, definition, level) {
  const north = definition.name === 'north';
  const key = north ? 3.56 : 9.13;
  const axis = facade(definition.center, site.across);
  const heightScale = definition.height / 17.77;
  const frame = (u, y, v) => axis.P(u, definition.grade + y * heightScale, v);
  const baseWidth = definition.width / 2,
    baseDepth = definition.depth / 2;
  const base = [
    [-0.46, 0, 0, baseWidth * 0.985, baseDepth],
    [0.54, 0.05, 0.09, baseWidth, baseDepth * 0.978],
    [1.52, -0.04, -0.02, baseWidth * 0.976, baseDepth * 0.963],
    [2.15, -0.12, -0.05, baseWidth * 0.962, baseDepth * 0.94],
  ];
  sculpt(out, frame, base, { level, key, rough: 0.22, square: 0.19, tint: plinth, worn: true });
  sculpt(out, frame, seat, { level, key, rough: 0.27, square: 0.35 });
  sculpt(out, frame, body, {
    level,
    key,
    rough: 0.33,
    square: 0.76,
    repaired: north,
    tint: north ? northBlocks : original,
  });
  legsAndArms(out, frame, level, north, key);
  sculpt(out, frame, north ? northernHeaddress : southernHeaddress, {
    level,
    key,
    rough: north ? 0.27 : 0.36,
    square: 0.63,
    repaired: north,
    tint: north ? northBlocks : original,
  });
  if (level > 0) carvedAttendants(out, frame, level, key);
  if (level < 2) return;
  // Only remnants of the brow, cheek and ear remain raised on the weathered face.
  sculpt(
    out,
    frame,
    [
      [14.47, 0.14, -0.2, 0.61, 0.32],
      [14.95, 0.12, -0.15, 0.66, 0.41],
      [15.45, 0.19, -0.18, 0.54, 0.49],
      [15.86, 0.03, -0.12, 0.69, 0.42],
      [16.09, 0, -0.38, 0.55, 0.35],
    ],
    { level, key, sides: 9, rough: 0.17, square: 0.57, tint: exposed },
  );
  sculpt(
    out,
    frame,
    [
      [14.7, -1.06, -0.62, 0.22, 0.28],
      [15.18, -1.21, -0.54, 0.22, 0.29],
      [15.7, -1.34, -0.6, 0.19, 0.22],
    ],
    { level, key, sides: 7, rough: 0.08, tint: exposed },
  );
}

const build = (out, level) => {
  for (const definition of site.statues) statue(out, definition, level);
};
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
