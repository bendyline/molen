/**
 * 'attraction_fountain': a tiered public fountain as a reusable type. A round dressed-stone
 * basin about 10 m across with a low coped wall on a granite kerb, a central pedestal carrying
 * two diminishing bowls, sheets of water spilling from each rim, a jet above the finial and still
 * water in the basin and both bowls. Original type study; not a replica of a named fountain.
 */
import './install-deterministic-math.mjs';
import { lathe, linear, veils } from './attraction-structure-kit.mjs';

const BASIN = 32,
  // Sixteen sides keep the master under the 3,000 triangles whose skyline level keeps them all,
  // so the distant fountain holds its water and stone colors instead of a reduced blend.
  BOWLS = 16;
const WATER_Y = 0.48;
const palette = {
  kerb: '#b8b2a6',
  ashlar: '#d7cdb9',
  carved: '#e0d8c8',
  // Shallow water over pale stone: lighter than open water, still darker than the paving.
  water: '#3b707c',
  spray: '#e2f0f2',
  falling: '#8fbcc6',
  foam: '#b4d3d9',
};
const color = Object.fromEntries(Object.entries(palette).map(([key, hex]) => [key, linear(hex)]));

function basin(out) {
  // Granite footing, buried to Y=-0.7 and standing 7 cm proud of the ground as a kerb.
  lathe(
    out,
    'kerb',
    [
      [5.32, -0.7],
      [5.32, 0.07],
      [4.98, 0.07],
    ],
    BASIN,
    color.kerb,
  );
  // Dressed basin wall: its outer face, and the strip of inner face between water and coping.
  lathe(
    out,
    'ashlar',
    [
      [5.0, 0.06],
      [5.0, 0.56],
    ],
    BASIN,
    color.ashlar,
  );
  lathe(
    out,
    'ashlar',
    [
      [4.56, 0.56],
      [4.56, WATER_Y - 0.04],
    ],
    BASIN,
    color.ashlar,
  );
  // A plain coping slab overhanging both faces.
  lathe(
    out,
    'carved',
    [
      [4.5, 0.55],
      [5.08, 0.55],
      [5.08, 0.68],
      [4.5, 0.68],
      [4.5, 0.55],
    ],
    BASIN,
    color.carved,
  );
  // Still water, with a ring of white water where the lower streams land.
  lathe(
    out,
    'water',
    [
      [4.56, WATER_Y],
      [2.62, WATER_Y, 'water', color.water],
      [2.02, WATER_Y, 'water', color.foam],
      [0, WATER_Y, 'water', color.water],
    ],
    BASIN,
    color.water,
  );
}

function column(out) {
  // One continuous profile from the basin floor to the jet: pedestal, lower bowl and its water,
  // upper shaft, upper bowl and its water, finial, jet.
  const water = (r, y) => [r, y, 'water', color.water];
  const carved = (r, y) => [r, y, 'carved', color.carved];
  lathe(
    out,
    'carved',
    [
      [0.95, WATER_Y - 0.06],
      [0.95, 0.66],
      [0.82, 0.74],
      [0.58, 0.8],
      [0.5, 0.92],
      [0.44, 1.06],
      [0.36, 1.3],
      [0.34, 1.4],
      [0.52, 1.5],
      [0.9, 1.62],
      [1.34, 1.73],
      [1.74, 1.84],
      [1.8, 1.89],
      [1.8, 1.95],
      [1.62, 1.95],
      [1.62, 1.905],
      water(1.18, 1.92),
      water(0.26, 1.94),
      carved(0.26, 2.04),
      carved(0.21, 2.12),
      carved(0.18, 2.34),
      carved(0.24, 2.4),
      carved(0.24, 2.46),
      carved(0.18, 2.52),
      carved(0.16, 2.66),
      carved(0.34, 2.72),
      carved(0.62, 2.8),
      carved(0.88, 2.9),
      carved(0.99, 2.98),
      carved(0.99, 3.04),
      carved(0.86, 3.04),
      carved(0.86, 3.0),
      water(0.16, 3.025),
      carved(0.16, 3.1),
      carved(0.21, 3.18),
      carved(0.21, 3.28),
      carved(0.14, 3.38),
      carved(0.09, 3.46),
      carved(0.12, 3.52),
      carved(0.065, 3.58),
      [0.045, 3.62, 'water', color.spray],
      [0.038, 3.88, 'water', color.spray],
      [0.08, 3.98, 'water', color.spray],
      [0.06, 4.07, 'water', color.spray],
      [0, 4.11, 'water', color.spray],
    ],
    BOWLS,
    color.carved,
  );
}

function build(out) {
  basin(out);
  column(out);
  // Each bowl overflows in sheets with gaps between them, as a lipped rim spills: white where
  // the water breaks over the rim, taking the color of the water below as it falls and thins.
  veils(
    out,
    'water',
    [1.83, 1.93],
    0.5,
    1.93 - WATER_Y,
    {
      count: 16,
      spread: [0.28, 0.46],
      phase: Math.PI / 16,
      columns: 2,
      rows: 4,
      fade: color.falling,
    },
    color.spray,
  );
  veils(
    out,
    'water',
    [1.01, 3.0],
    0.36,
    3.0 - 1.915,
    {
      count: 10,
      spread: [0.28, 0.46],
      phase: Math.PI / 10,
      columns: 2,
      rows: 4,
      fade: color.falling,
    },
    color.spray,
  );
}

export const fountain = {
  id: 'attraction_fountain',
  recipe: 'attraction-fountain-model.mjs',
  title: 'Tiered public fountain',
  category: 'fountain',
  brief:
    'Round public fountain about 10.6 m across: a dressed-stone basin wall 0.68 m high with a plain overhanging coping on a granite kerb, still blue-green water, a central carved pedestal carrying a 3.6 m lower bowl and a 2 m upper bowl, each spilling in sheets of white water (sixteen and ten) with the stone showing between them, and a small jet above the finial, about 4.1 m above the ground.',
  origin:
    'Ground attachment plane Y=0 at the center of the basin; the granite footing reaches Y=-0.7 m so the basin stays seated on gentle slopes. Radially symmetric; +Z is nominal.',
  scaleBasis:
    'Authored type values for a town-square tiered fountain: basin 10 m across the wall, water 0.48 m above the ground, bowls 3.6 m and 2 m across at 1.9 m and 3 m, jet tip near 4.1 m.',
  palette,
  surfaces: {
    kerb: { graph: 'stone_granite', slot: 'foundation', roughness: 0.88, metallic: 0 },
    ashlar: {
      graph: 'stone_ashlar',
      slot: 'wall',
      roughness: 0.9,
      metallic: 0,
      projection: 'cylindrical',
    },
    carved: {
      graph: 'stone_limestone_raw',
      slot: 'trim',
      roughness: 0.9,
      metallic: 0,
      projection: 'cylindrical',
    },
    water: { name: 'fountain-water', slot: 'trim', roughness: 0.12, metallic: 0 },
  },
  maxRelief: 0.6,
  hostPlacement: {
    overrideSize: [22, 22],
    surface: 'plaza',
    notes:
      'Its footprint is a 10.6 m circle; a paved override rectangle of 18–30 m gives it a square to stand in. Place it at scale 1 (scales of 0.7–1.3 keep it plausible, as a smaller or grander fountain). The water is an opaque, smooth local material: it does not move, splash or sound, and walkers meet the importer’s convex hull, not the basin.',
  },
  limits:
    'Exterior type study only: the water is static and opaque (no animation, spray particles or transparency) and the basin has no drain, lighting or sculpture.',
  qaCameras: [
    { name: 'eye-30m', position: [16, 1.7, 25], lookAt: [0, 1.6, 0] },
    { name: 'tiers-and-streams', position: [5.5, 2.6, 6.5], lookAt: [0, 2.2, 0] },
    { name: 'aerial-300m', position: [150, 120, 230], lookAt: [0, 1.5, 0], reviewLod: 'skyline' },
  ],
  mediumFiContext: { scale: 0.35, neighborStyle: 'molen.worldgen.generic.house' },
  build,
};
