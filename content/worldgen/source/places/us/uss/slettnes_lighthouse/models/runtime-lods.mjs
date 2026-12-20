/**
 * Slettnes Lighthouse's four browser levels, from its master's dimensions (buildSlettnes in
 * lighthouse-northsea-models.mjs). Simplification ran the red and white bands into each other, so
 * each level draws every band as a ring of its own, in fewer segments with distance.
 */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beam,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { shell } from '../../../../../../../../packages/worldgen/scripts/lighthouse-expansion-models.mjs';
import {
  panel,
  railRing,
  transformed,
} from '../../../../../../../../packages/worldgen/scripts/lighthouse-models.mjs';
import {
  lanternGlass,
  steps,
} from '../../../../../../../../packages/worldgen/scripts/lighthouse-northsea-models.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  band,
  box,
  ellipse,
  face,
  glassDrum,
  plate,
  railing,
  shaft,
  strut,
} from '../../../../../../../../packages/worldgen/scripts/stadium-level-kit.mjs';

export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0 },
  granite: { slot: 'trim', graph: 'stone_granite', roughness: 0.88, metallic: 0 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.86, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24, metallic: 0.14 },
};

const white = [0.87, 0.86, 0.8],
  iron = [0.68, 0.13, 0.085],
  bronze = [0.32, 0.18, 0.08],
  pane = [0.23, 0.32, 0.34],
  dark = [0.085, 0.105, 0.11];
// Heights where the paint changes, each with the shaft's radius.
const PAINT = [
  [0.75, 4.76],
  [17.2, 3.36],
  [21.1, 3.03],
  [25.2, 2.68],
  [29.1, 2.35],
  [35.1, 1.84],
];
const WINDOWS = [3.7, 7.5, 11.3, 15.1, 18.9, 22.7, 26.5, 30.3, 33.1];
const radius = (y) => 4.76 - ((y - 0.75) * 2.92) / 34.35;
const paint = (y) => ((y >= 17.2 && y < 21.1) || (y >= 25.2 && y < 29.1) ? white : iron);

const details = [
  { round: 20, rail: { posts: 12, width: 0.16, flat: true } },
  { round: 56, rail: { posts: 24, width: 0.07, flat: true } },
  { round: 72, rail: { posts: 40, width: 0.055 } },
  { round: 160 },
];

/** Far levels: one ring for each band of paint, the windows and the door as flat plates. */
function paintedShaft(out, { round }) {
  for (let i = 1; i < PAINT.length; i++) {
    const [low, high] = [PAINT[i - 1], PAINT[i]];
    shaft(out, 'metal', [0, 0], round, [low, high], paint(low[0]));
  }
  // Between the frames shows a little less than the opening.
  for (const y of WINDOWS) plate(out, 'glass', 0, radius, [y + 0.07, y + 1.06], 0.36, 0.07, dark);
  plate(out, 'wood', Math.PI, radius, [1.38, 3.69], 1.02, 0.07, bronze);
}

/** Near levels: real openings with their frames, the casting joints and, close by, their bolts. */
function castShaft(out, { round }, level) {
  const holes = WINDOWS.map((y) => ({
    angle: 0,
    y,
    w: 0.48,
    h: 1.13,
    depth: 0.16,
    trimSlot: 'metal',
    trimColor: paint(y),
  }));
  const door = { angle: Math.PI, y: 1.38, w: 1.02, h: 2.31, depth: 0.17, pediment: true };
  holes.push({ ...door, trimSlot: 'metal', trimColor: iron });
  shell(out, { profile: PAINT, holes, slot: 'metal', color: paint, segments: round });
  for (const y of WINDOWS)
    for (const bar of [y + 0.38, y + 0.76])
      beam(
        out,
        'metal',
        [-0.24, bar, radius(bar) - 0.12],
        [0.24, bar, radius(bar) - 0.12],
        0.028,
        0.033,
        paint(bar),
      );
  for (let y = 2.2, course = 1; y < 35; y += 1.43, course++) {
    const at = (reach, rise) => ellipse(radius(y) + reach, radius(y) + reach, y + rise);
    const cuts = level === 3 ? 128 : round;
    band(out, 'metal', cuts, at(0.02, 0), at(0.02, 0.024), paint(y), 'out');
    if (level < 3) continue;
    band(out, 'metal', cuts, at(-0.017, 0.024), at(0.02, 0.024), paint(y), 'up');
    band(out, 'metal', cuts, at(-0.017, 0), at(0.02, 0), paint(y), 'down');
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8 + ((course % 2) * Math.PI) / 16;
      // The windows interrupt one row.
      if (Math.abs(Math.sin(a)) < 0.12 && Math.cos(a) > 0) continue;
      const bolt = [Math.sin(a), Math.cos(a)].map((value) => value * (radius(y) + 0.025));
      sphere(out, 'metal', [bolt[0], y + 0.065, bolt[1]], [0.026, 0.026, 0.026], paint(y), 6, 4);
    }
  }
  const entry = transformed(out, Math.PI);
  panel(entry, 'wood', -0.48, 0.48, 1.39, 3.68, 4.57, bronze);
  for (let x = -0.45; x < 0.47; x += level === 3 ? 0.12 : 0.24)
    beam(entry, 'wood', [x, 1.42, 4.59], [x, 3.65, 4.59], 0.012, 0.022, [0.41, 0.25, 0.13]);
}

function landing(out, level) {
  const entry = transformed(out, Math.PI);
  if (level > 1) {
    steps(entry, { count: 7, height: 1.38, run: 2.8, z: 4.71, width: 2.3, rail: iron });
    return;
  }
  const slope = [
    [-1.15, 1.38, 4.7],
    [1.15, 1.38, 4.7],
    [1.15, 0.1, 7.51],
    [-1.15, 0.1, 7.51],
  ];
  face(entry, 'concrete', slope, white, [0, 1, 0]);
  for (const x of [-1.15, 1.15]) {
    const cheek = [
      [x, 0, 4.7],
      [x, 0, 7.51],
      [x, 0.1, 7.51],
      [x, 1.38, 4.7],
    ];
    face(entry, 'concrete', cheek, white, [x, 0, 0]);
    if (level) strut(entry, 'metal', [x, 2.28, 4.71], [x, 0.9, 7.51], 0.06, 0.06, iron);
  }
}

/** Bracketed gallery, lantern and shallow cap. */
function head(out, { round, rail }, level) {
  const top = Math.min(round, 96);
  const flare = [
    [35.06, 1.84],
    [35.2, 2.07],
    [35.52, 2.72],
    [35.72, 2.76],
  ];
  shaft(out, 'metal', [0, 0], top, level ? flare : [flare[0], flare[2], flare[3]], iron);
  band(out, 'metal', top, ellipse(1.7, 1.7, 35.72), ellipse(2.76, 2.76, 35.72), iron, 'up');
  if (level)
    for (let i = 0; i < 16; i++) {
      const bracket = transformed(out, (i * Math.PI) / 8);
      strut(bracket, 'metal', [0, 34.5, 1.9], [0, 35.53, 2.66], 0.12, 0.12, iron);
    }
  if (rail) railing(out, 'metal', 35.75, 2.65, 0.91, rail, iron);
  else railRing(out, 35.75, 2.65, 0.91, iron, 40);
  shaft(
    out,
    'metal',
    [0, 0],
    top,
    [
      [35.7, 1.78],
      [36.2, 1.78],
    ],
    iron,
  );
  band(out, 'metal', top, ellipse(1.6, 1.6, 36.2), ellipse(1.78, 1.78, 36.2), iron, 'up');
  if (level === 3) lanternGlass(out, 36.2, 37.76, 1.66, iron, 16);
  else if (level) glassDrum(out, [36.2, 37.78], 1.66, { panes: 16, bar: 0.06 }, pane, iron);
  else
    shaft(
      out,
      'glass',
      [0, 0],
      round,
      [
        [36.2, 1.66],
        [37.78, 1.66],
      ],
      pane,
    );
  band(out, 'metal', top, ellipse(1.6, 1.6, 37.77), ellipse(1.83, 1.83, 37.77), iron, 'down');
  const cap = [
    [37.77, 1.83],
    [37.9, 1.84],
    [38.47, 0.47],
    [38.57, 0.3],
    [38.79, 0.28],
  ];
  shaft(out, 'metal', [0, 0], top, level ? cap : [cap[0], cap[2], [39, 0.06]], iron);
  if (level)
    sphere(out, 'metal', [0, 38.88, 0], [0.12, 0.12, 0.12], iron, 6 + 6 * level, 4 + 2 * level);
  if (level)
    band(out, 'metal', top, ellipse(0.05, 0.05, 38.79), ellipse(0.28, 0.28, 38.79), iron, 'up');
  for (const a of [-Math.PI / 2, Math.PI / 2]) {
    const side = transformed(out, a);
    box(side, 'metal', [-0.29, 36, 1.72], [0.29, 36.6, 2], iron);
    if (level)
      sphere(
        side,
        'metal',
        [0, 36.45, 2.08],
        [0.28, 0.28, 0.1],
        [0.62, 0.64, 0.61],
        8 * level,
        4 * level,
      );
  }
}

function build(out, level) {
  const detail = details[level];
  const foot = [
    [0, 5],
    [0.52, 5],
    [0.75, 4.76],
  ];
  shaft(out, 'concrete', [0, 0], detail.round, foot, white);
  if (level > 1) castShaft(out, detail, level);
  else paintedShaft(out, detail);
  landing(out, level);
  head(out, detail, level);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { maxTriangles: 64000 });
