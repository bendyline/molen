/**
 * Långe Jan's skyline, district and street levels, from its master's dimensions (buildLangeJan in
 * lighthouse-swedish-models.mjs). Simplification washed out the black band that marks the tower by
 * day; here it is a ring of its own at every level. Up close the master itself is light enough.
 */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { shell } from '../../../../../../../../packages/worldgen/scripts/lighthouse-expansion-models.mjs';
import { transformed } from '../../../../../../../../packages/worldgen/scripts/lighthouse-models.mjs';
import {
  archHead,
  oculus,
  windowCross,
} from '../../../../../../../../packages/worldgen/scripts/lighthouse-swedish-models.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  band,
  box,
  ellipse,
  glassDrum,
  openBox,
  plate,
  railing,
  rod,
  shaft,
  strut,
} from '../../../../../../../../packages/worldgen/scripts/stadium-level-kit.mjs';

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94, metallic: 0 },
  limestone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.9, metallic: 0 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.86, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24, metallic: 0.14 },
};

const white = [0.86, 0.86, 0.8],
  black = [0.055, 0.065, 0.06],
  red = [0.55, 0.08, 0.055],
  dark = [0.11, 0.135, 0.14],
  door = [0.32, 0.42, 0.38],
  step = [0.62, 0.61, 0.54],
  tablet = [0.74, 0.75, 0.68],
  deck = [0.25, 0.29, 0.28],
  pane = [0.24, 0.32, 0.32],
  bars = [0.39, 0.43, 0.39],
  galleryRail = [0.6, 0.65, 0.6],
  lanternRail = [0.36, 0.41, 0.39];
const mix = (a, b, t) => a.map((value, axis) => value + (b[axis] - value) * t);
// Foot, waist, black band, top.
const SHAFT = [
  [0, 6],
  [8.4, 4.5],
  [20.65, 4.416],
  [27.15, 4.371],
  [34.6, 4.32],
];
const radius = (y) => (y <= 8.4 ? 6 - (y * 1.5) / 8.4 : 4.5 - ((y - 8.4) * 0.18) / 26.2);
const paint = (y) => (y >= 20.65 && y < 27.15 ? black : white);
const quarters = [0, 1, 2, 3].map((side) => (side * Math.PI) / 2);
const WINDOWS = quarters.flatMap((angle) => [12.2, 18.1, 28.5, 32.7].map((y) => ({ angle, y })));

const details = [
  {
    round: 20,
    gallery: { posts: 10, width: 0.14, flat: true },
    lantern: { posts: 8, width: 0.12, flat: true },
  },
  {
    round: 56,
    gallery: { posts: 32, width: 0.07, flat: true },
    lantern: { posts: 16, width: 0.07, flat: true },
  },
  { round: 112, gallery: { posts: 64, width: 0.055 }, lantern: { posts: 32, width: 0.055 } },
];

function tower(out, { round }, level) {
  if (level < 2) {
    for (let i = 1; i < SHAFT.length; i++)
      shaft(out, 'plaster', [0, 0], round, SHAFT.slice(i - 1, i + 1), paint(SHAFT[i - 1][0]));
    // A white cross divides each small pane.
    for (const { angle, y } of WINDOWS)
      plate(out, 'glass', angle, radius, [y + 0.08, y + 0.75], 0.48, 0.06, mix(dark, white, 0.25));
    if (level)
      for (const angle of quarters.slice(1))
        plate(out, 'glass', angle, radius, [6.08, 6.72], 0.56, 0.06, mix(dark, white, 0.2));
    return;
  }
  const trim = { trimSlot: 'plaster', trimColor: white };
  const holes = WINDOWS.map((at) => ({ ...trim, ...at, w: 0.62, h: 0.83, depth: 0.28 }));
  holes.push({ ...trim, angle: 0, y: 0.12, w: 2.05, h: 3.08, depth: 1.1 });
  shell(out, { profile: SHAFT, holes, slot: 'plaster', color: paint, segments: round });
  for (const { angle, y } of WINDOWS) windowCross(out, angle, y, 0.62, 0.83, radius(y + 0.415));
  for (const angle of quarters.slice(1)) oculus(out, angle, 6.4, 0.32, radius(6.4));
}

/** The deep doorway with its flat arch, hood and tablet. */
function entrance(out, level) {
  const z = Math.sqrt(radius(1.65) ** 2 - 1.025 ** 2);
  if (level < 2) {
    plate(out, 'wood', 0, radius, [0.14, 2.6], 1.8, 0.08, mix(door, dark, 0.35));
  } else {
    const head = { y: 0.12, w: 2.05, h: 3.08, z: z + 0.005, depth: 1.1, rise: 0.35 };
    archHead(out, { ...head, slot: 'plaster', color: white });
    plate(out, 'wood', 0, () => z - 1.06, [0.14, 2.6], 1.78, 0, door);
    for (const x of [-0.62, -0.21, 0.21, 0.62])
      box(out, 'wood', [x - 0.13, 0.42, z - 1.04], [x + 0.13, 2.29, z - 1.015], [0.29, 0.39, 0.35]);
  }
  box(out, 'limestone', [-1.17, 0, z - 1.15], [1.17, 0.12, 6.24], step);
  if (!level) return;
  box(out, 'plaster', [-1.36, 3.28, z - 0.25], [1.36, 3.45, z + 0.17], white);
  openBox(out, 'limestone', [-0.79, 3.72, 5.2], [0.79, 4.32, 5.38], tablet, '-z');
}

/** Molded gallery, white watchroom, lantern behind a railing of its own, red cap. */
function head(out, { round, gallery, lantern }, level) {
  const ring = (slot, profile, color) => shaft(out, slot, [0, 0], round, profile, color);
  const disc = (slot, y, inner, reach, color, facing = 'up') =>
    band(out, slot, round, ellipse(inner, inner, y), ellipse(reach, reach, y), color, facing);
  const flare = [
    [34.58, 4.32],
    [34.71, 4.54],
    [34.89, 4.67],
    [35.06, 4.82],
    [35.32, 4.82],
    [35.43, 4.67],
  ];
  ring('plaster', level ? flare : [flare[0], flare[3], flare[5]], white);
  disc('plaster', 35.43, 2, 4.67, white);
  railing(out, 'metal', 35.43, 4.55, 1.01, gallery, galleryRail);
  const room = [
    [35.4, 2.12],
    [37.54, 2.12],
  ];
  if (level === 2) {
    const hole = { angle: 0, y: 35.46, w: 0.64, h: 1.69, depth: 0.17 };
    const holes = [{ ...hole, trimSlot: 'metal', trimColor: white }];
    shell(out, { profile: room, holes, slot: 'plaster', color: white, segments: 80 });
    for (let k = 0; k < 12; k++) {
      const at = ellipse(2.14, 2.14, 35.7)(k / 12);
      strut(out, 'metal', at, [at[0], 37.34, at[2]], 0.03, 0.036, [0.65, 0.67, 0.6]);
    }
  } else {
    ring('plaster', room, white);
    plate(out, 'glass', 0, () => 2.12, [35.5, 37.1], 0.5, 0.06, dark);
  }
  ring(
    'metal',
    [
      [37.47, 2.36],
      [37.6, 2.36],
    ],
    deck,
  );
  disc('metal', 37.47, 2.1, 2.36, deck, 'down');
  disc('metal', 37.6, 1.6, 2.36, deck);
  railing(out, 'metal', 37.6, 2.22, 0.82, lantern, lanternRail);
  if (level) glassDrum(out, [37.6, 39.43], 1.67, { panes: 16, bar: 0.055 }, pane, bars);
  else
    shaft(
      out,
      'glass',
      [0, 0],
      16,
      [
        [37.6, 1.67],
        [39.43, 1.67],
      ],
      mix(pane, bars, 0.2),
    );
  const cap = [
    [39.4, 1.93],
    [39.59, 1.93],
    [40.28, 0.46],
    [40.44, 0.25],
    [40.46, 0.15],
    [40.73, 0.15],
  ];
  disc('metal', 39.4, 1.6, 1.93, red, 'down');
  ring('metal', level ? cap : [cap[0], cap[1], [40.8, 0.1]], red);
  if (level === 2)
    for (let k = 0; k < 16; k++)
      rod(
        out,
        'metal',
        ellipse(1.94, 1.94, 39.58)(k / 16),
        ellipse(0.472, 0.472, 40.28)(k / 16),
        0.036,
        red,
      );
  const fine = [6, 12, 20][level];
  sphere(out, 'metal', [0, 40.8, 0], [0.22, 0.25, 0.22], red, fine, fine > 6 ? fine / 2 : 4);
  rod(out, 'metal', [0, 40.97, 0], [0, 41.6, 0], level === 2 ? 0.044 : 0.08, black);
  // Housing of the sector light on the back of the tower.
  const sector = transformed(out, Math.PI * 0.73);
  openBox(sector, 'metal', [-0.46, 28.8, 4.14], [0.46, 29.78, 4.7], white, '-z');
  plate(
    sector,
    'glass',
    0,
    () => 4.7,
    [28.88, 29.7],
    0.74,
    level === 2 ? 0.03 : 0.06,
    [0.18, 0.27, 0.28],
  );
}

function build(out, level) {
  const detail = details[level];
  tower(out, detail, level);
  entrance(out, level);
  head(out, detail, level);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { maxTriangles: 16000 });
