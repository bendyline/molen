/**
 * Landmarks from a short design: volumes on the mapped outline, their roofs and walls, and the parts
 * that make a place recognizable. A recipe holds `plan` (rings in the model frame, taken from the open
 * map) and `design` (what the open photographs show); `composeLandmark` returns the builder for every
 * detail level.
 *
 *   const build = composeLandmark({ plan, design });
 *   export const surfaces = landmarkSurfaces(design);
 *   export const closeup = (out) => build(out, 3);
 *
 * One design makes all four levels. Each level has a ladder of settings, richest first, and takes the
 * first that fits its triangle budget: close up, windows are cut into the wall with reveals, frames and
 * glazing bars; farther off they become flat panes, then broader ones that keep the wall's average
 * color. Volumes, roofs and towers stay in every level, so the outline never changes.
 *
 * Units are meters, +Y up, angles in degrees. Rings run as outwardRing() orders them, and edge i runs
 * from point i to point i + 1. The vocabulary is described in content/worldgen/source/DESIGN-KIT.md.
 */
import './install-deterministic-math.mjs';
import earcut from 'earcut';
import { rgb } from './landmark-model-helpers.mjs';
import {
  planArea,
  roofPolygons,
  roofReach,
  solveRoof,
  tidyRing,
  triangulate,
} from './landmark-roof-solver.mjs';
import { sculpture } from './landmark-sculpture.mjs';
import { facade, outwardRing, wallFace } from './place-recipe-kit.mjs';

/**
 * The renderer shows a sunlit wall at about four fifths of its palette color, so a design's colors are
 * lifted to match: what you read from a lit wall in a photograph is what you see in the world. Light
 * colors are lifted less. Glass, doors and metal keep theirs.
 */
const lift = (v) => Math.min(v * 1.45, 1 - (1 - v) * 0.35);
const AS_GIVEN = new Set(['glass', 'dark', 'door', 'metal', 'gold']);
const { PI, abs, ceil, cos, floor, hypot, max, min, round, sin, sqrt, tan } = Math;
const TAU = PI * 2,
  RAD = PI / 180;
const BUDGET = [1000, 4000, 16000, 64000];

/**
 * Richest first. win: 0 none, 1 panes, 2 framed panes, 3 cut openings, 4 frames, 5 bars, 6 solid bars,
 * 7 tracery. trim 6: stepped surrounds, curved moldings, raised door panels. orn 6: carved capitals, the
 * single stones of a broken wall top. roof 4: tile ends, gutters and downpipes. small: turned balusters.
 */
const LADDER = [
  [
    { seg: 12, win: 1, trim: 0, orn: 1, roof: 0 },
    { seg: 8, win: 1, trim: 0, orn: 0, roof: 0 },
    { seg: 8, win: 1, trim: 0, orn: 0, roof: 0, merge: 2 },
    { seg: 8, win: 1, trim: 0, orn: 0, roof: 0, merge: 4 },
    { seg: 7, win: 1, trim: 0, orn: 0, roof: 0, merge: 8 },
    { seg: 6, win: 0, trim: 0, orn: 0, roof: 0 },
    { seg: 5, win: 0, trim: 0, orn: 0, roof: 0, bare: true },
  ],
  [
    { seg: 20, win: 3, trim: 2, orn: 2, roof: 1 },
    { seg: 16, win: 2, trim: 2, orn: 2, roof: 1 },
    { seg: 14, win: 2, trim: 1, orn: 1, roof: 1 },
    { seg: 12, win: 1, trim: 1, orn: 1, roof: 0 },
    { seg: 12, win: 1, trim: 0, orn: 1, roof: 0 },
    { seg: 10, win: 1, trim: 0, orn: 1, roof: 0, merge: 2 },
    { seg: 8, win: 1, trim: 0, orn: 0, roof: 0, merge: 2 },
    { seg: 8, win: 1, trim: 0, orn: 0, roof: 0, merge: 4 },
    { seg: 6, win: 0, trim: 0, orn: 0, roof: 0 },
  ],
  [
    { seg: 32, win: 5, trim: 4, orn: 4, roof: 2 },
    { seg: 28, win: 4, trim: 4, orn: 3, roof: 2 },
    { seg: 24, win: 4, trim: 3, orn: 3, roof: 1 },
    { seg: 20, win: 3, trim: 2, orn: 2, roof: 1 },
    { seg: 18, win: 2, trim: 2, orn: 2, roof: 1 },
    { seg: 14, win: 2, trim: 1, orn: 1, roof: 1 },
    { seg: 12, win: 1, trim: 1, orn: 1, roof: 0 },
    { seg: 10, win: 1, trim: 0, orn: 1, roof: 0 },
    { seg: 8, win: 1, trim: 0, orn: 0, roof: 0, merge: 2 },
    { seg: 8, win: 1, trim: 0, orn: 0, roof: 0, merge: 4 },
  ],
  [
    { seg: 64, win: 7, trim: 6, orn: 6, roof: 4, small: 1 },
    { seg: 48, win: 6, trim: 5, orn: 5, roof: 3 },
    { seg: 40, win: 5, trim: 5, orn: 5, roof: 3 },
    { seg: 36, win: 5, trim: 4, orn: 4, roof: 2 },
    { seg: 32, win: 4, trim: 4, orn: 4, roof: 2 },
    { seg: 28, win: 4, trim: 3, orn: 3, roof: 2 },
    { seg: 24, win: 3, trim: 3, orn: 3, roof: 1 },
    { seg: 20, win: 3, trim: 2, orn: 2, roof: 1 },
    { seg: 16, win: 2, trim: 2, orn: 2, roof: 1 },
    { seg: 12, win: 1, trim: 1, orn: 1, roof: 0 },
  ],
];

/** What to spend left-over triangles on, most visible first. */
const SPEND = ['bare', 'merge', 'win', 'orn', 'trim', 'roof', 'seg', 'small'];

/** Wall treatments to start from; a design may override any field. Heights h are shares of a storey. */
export const FACES = {
  blank: { none: true },
  georgian: { bay: 3.2, w: 1.15, h: 0.56, lights: [3, 4], surround: 'lintel' },
  classical: { bay: 3.9, w: 1.4, h: 0.6, lights: [2, 4], surround: 'flat' },
  palazzo: { bay: 4.2, w: 1.5, h: 0.6, lights: [2, 3], surround: 'pediment' },
  victorian: { bay: 3, w: 1.15, h: 0.62, lights: [2, 2], head: 'segment', surround: 'flat' },
  tudor: { bay: 4.2, w: 2.3, h: 0.5, lights: [4, 2], surround: 'hood', stoneBars: true },
  gothic: {
    bay: 5,
    w: 1.7,
    h: 0.72,
    head: 'pointed',
    lights: [2, 3],
    surround: 'arch',
    stoneBars: true,
  },
  lancet: { bay: 4.2, w: 0.9, h: 0.68, head: 'pointed', lights: [1, 4], surround: 'arch' },
  romanesque: { bay: 4, w: 1, h: 0.55, head: 'round', lights: [1, 4], surround: 'arch' },
  arched: { bay: 3.8, w: 1.6, h: 0.66, head: 'round', lights: [2, 4], surround: 'arch' },
  islamic: { bay: 4, w: 1.4, h: 0.6, head: 'ogee', lights: [2, 4], surround: 'arch' },
  mill: { bay: 3.4, w: 1.9, h: 0.6, head: 'segment', lights: [4, 5], surround: 'lintel' },
  cottage: { bay: 3.6, w: 1.1, h: 0.45, lights: [2, 3], surround: 'none' },
  chalet: { bay: 3.2, w: 1.15, h: 0.5, lights: [2, 3], surround: 'flat' },
  slits: { bay: 5, w: 0.3, h: 0.36, lights: [1, 1], surround: 'none', sill: false },
  modern: { bay: 4, w: 2.8, h: 0.55, lights: [3, 1], surround: 'none', sill: false },
  ribbon: { ribbon: true, h: 0.45, mullion: 1.6, surround: 'none' },
  curtain: { ribbon: true, h: 0.8, mullion: 1.5, surround: 'none', edge: 0.25 },
  shop: { bay: 4.4, w: 3.6, h: 0.72, sillAt: 0.12, lights: [3, 1], surround: 'none', sill: false },
  shoji: { bay: 2, w: 1.7, h: 0.66, sillAt: 0.1, lights: [4, 4], surround: 'none', sill: false },
};

const SLOTS = {
  wall: ['wall', 'stucco', 0.86],
  wall2: ['wall', 'brick', 0.86],
  roof: ['roof', 'slate', 0.8],
  roof2: ['roof', 'metal_painted', 0.6],
  /** Level roofs of a building whose sloped roofs carry tiles, slates or shingles. */
  flat: ['roof', 'membrane', 0.85],
  /** Dressings: surrounds, sills, moldings, columns. One stone each, so no joints (see `PLAIN`). */
  trim: ['trim', 'stone_limestone', 0.8],
  /** A whole wall or volume that asks for the trim: it keeps the courses. */
  block: ['trim', 'stone_limestone', 0.8],
  base: ['foundation', 'stone_ashlar', 0.88],
  // The kit draws its own frames and bars, so its panes take the glazing graph without a painted frame.
  glass: ['window', 'storefront', 0.32],
  /** An opening with no glass in it: louvers, a belfry arch, a doorway into the dark. */
  dark: ['trim', 'stucco', 0.8],
  /** Window frames, glazing bars and letters: painted, without the courses of a stone trim. */
  paint: ['trim', 'stucco', 0.8],
  /** Cast figures: dark, green or gilded metal without joints. */
  bronze: ['trim', 'metal_bronze_cast', 0.5],
  door: ['door', 'wood_plain', 0.7],
};
/** Parts that are walls in themselves. */
const WALLS = new Set(['wall', 'rampart', 'screen', 'slab', 'prism']);
const METAL = /metal|bronze|copper/;
/** Graphs that draw courses, laps or seams of their own: wrong on a rod, a turned shaft or a figure. */
const JOINTED =
  /^stone(_(limestone|sandstone|ashlar|drywall|basalt))?$|rubble|brick|tile|adobe|log|lap|shingle|slate|batten|weatherboard|vertical|panel|copper|seam|corrugated/;
/** The same stone or timber without courses, boards or panels. */
const PLAIN = {
  stone: 'stone_limestone_raw',
  stone_limestone: 'stone_limestone_raw',
  stone_ashlar: 'stone_limestone_raw',
  stone_drywall: 'stone_limestone_raw',
  stone_sandstone: 'stone_sandstone_raw',
  stone_basalt: 'stone_basalt_raw',
  concrete_panel: 'concrete_plain',
  siding_lap: 'stucco',
  wood_painted_lap: 'stucco',
  wood_painted_shingle: 'stucco',
  wood_weatherboard: 'wood_plain',
  wood_board_batten: 'wood_plain',
  wood_vertical: 'wood_plain',
  wood_log: 'wood_plain',
};
/** Glazing graphs with a frame of their own at every meter. The kit keeps its panes clear of it. */
const FRAMED = /^(storefront|window_punched)$/;
const ROUND_TILE = /tile_(ceramic|barrel|pantile|glazed)/;
/** Walls whose gutters are painted like their trim. */
const BOARDED = /lap|weatherboard|painted|shingle/;
const PITCHED = /tile|shingle|slate|thatch|corrugated/;
const MASONRY = /brick|stone|tile|terracotta/;

/**
 * Red brick, red sandstone and clay tile weather: over 165 photographs their sunlit color has a
 * saturation near 0.5, where the eye reads 0.6 and more. Stronger reds are pulled toward that. Paint,
 * which is purer red, keeps its color, and so does a hex color given to one part.
 */
function weathered(hex) {
  const [r, g, b] = hex.match(/../g).map((v) => parseInt(v, 16)),
    top = max(r, g, b),
    low = min(r, g, b),
    sat = top ? (top - low) / top : 0;
  if (r !== top || g <= b || sat <= 0.42) return hex;
  const hue = ((g - b) / (r - b)) * 60;
  if (hue < 4 || hue > 26) return hex;
  const s = 0.42 + (sat - 0.42) * 0.45,
    h = hue < 19 ? hue + (19 - hue) * 0.4 : hue;
  const blue = r * (1 - s),
    green = blue + (r - blue) * (h / 60);
  return [r, green, blue].map((v) => round(v).toString(16).padStart(2, '0')).join('');
}

/** The surfaces a design draws with: its `mat` names one shared material graph per surface. */
export function landmarkSurfaces(design) {
  return Object.fromEntries(
    Object.entries(SLOTS).map(([name, [slot, graph, roughness]]) => {
      const own = design.mat?.[name === 'block' ? 'trim' : name];
      const asked = own ?? (name === 'roof' && design.eastern ? 'tile_ceramic' : graph);
      const g = name === 'trim' ? (PLAIN[asked] ?? asked) : asked;
      return [
        name,
        {
          slot,
          graph: g,
          roughness,
          metallic: name === 'glass' ? 0.05 : name === 'bronze' ? 0.45 : METAL.test(g) ? 0.2 : 0,
        },
      ];
    }),
  );
}

const TONES = {
  wall: 'c9bfa8',
  wall2: '9c5a45',
  roof: '5c646b',
  roof2: '6f8f84',
  trim: 'd9d2c0',
  base: '8f897c',
  glass: '34454f',
  dark: '2b2f31',
  door: '5b3f2b',
  metal: '4a5054',
  gold: 'c79a3b',
};

/** Plain capitals for signs: strokes on a cap height of 1, `[width, line, line, …]`. */
const LETTERS = (() => {
  const O = [0.22, 0, 0, 0.24, 0, 0.76, 0.22, 1, 0.54, 1, 0.76, 0.76, 0.76, 0.24, 0.54, 0, 0.22, 0],
    C = [0.7, 0.8, 0.52, 1, 0.2, 1, 0, 0.78, 0, 0.22, 0.2, 0, 0.52, 0, 0.7, 0.2],
    P = [0, 0, 0, 1, 0.5, 1, 0.68, 0.86, 0.68, 0.58, 0.5, 0.44, 0, 0.44],
    dot = (x, y) => [x, y, x + 0.01, y];
  const N = [0.56, 0.9, 0.42, 1, 0.2, 1, 0, 0.76, 0, 0.2, 0.18, 0, 0.44, 0, 0.62, 0.18, 0.62, 0.42];
  const six = [...N, 0.44, 0.58, 0.18, 0.58, 0, 0.4];
  return {
    A: [0.8, [0, 0, 0.4, 1, 0.8, 0], [0.16, 0.34, 0.64, 0.34]],
    B: [
      0.7,
      [0, 0, 0, 1, 0.5, 1, 0.66, 0.88, 0.66, 0.64, 0.5, 0.54, 0, 0.54],
      [0.5, 0.54, 0.7, 0.4, 0.7, 0.14, 0.52, 0, 0, 0],
    ],
    C: [0.7, C],
    D: [0.7, [0, 0, 0, 1, 0.42, 1, 0.7, 0.74, 0.7, 0.26, 0.42, 0, 0, 0]],
    E: [0.6, [0.6, 1, 0, 1, 0, 0, 0.6, 0], [0, 0.52, 0.5, 0.52]],
    F: [0.6, [0.6, 1, 0, 1, 0, 0], [0, 0.52, 0.48, 0.52]],
    G: [0.7, [...C, 0.7, 0.46, 0.42, 0.46]],
    H: [0.68, [0, 0, 0, 1], [0.68, 0, 0.68, 1], [0, 0.52, 0.68, 0.52]],
    I: [0, [0, 0, 0, 1]],
    J: [0.5, [0.5, 1, 0.5, 0.2, 0.34, 0, 0.14, 0, 0, 0.18]],
    K: [0.68, [0, 0, 0, 1], [0.64, 1, 0, 0.42], [0.2, 0.6, 0.68, 0]],
    L: [0.56, [0, 1, 0, 0, 0.56, 0]],
    M: [0.84, [0, 0, 0, 1, 0.42, 0.3, 0.84, 1, 0.84, 0]],
    N: [0.68, [0, 0, 0, 1, 0.68, 0, 0.68, 1]],
    O: [0.76, O],
    P: [0.68, P],
    Q: [0.76, O, [0.46, 0.28, 0.78, -0.06]],
    R: [0.7, P, [0.38, 0.44, 0.7, 0]],
    S: [
      0.64,
      [
        0.62, 0.82, 0.46, 1, 0.18, 1, 0, 0.84, 0, 0.66, 0.16, 0.54, 0.48, 0.46, 0.64, 0.32, 0.64,
        0.16, 0.46, 0, 0.16, 0, 0, 0.18,
      ],
    ],
    T: [0.7, [0, 1, 0.7, 1], [0.35, 1, 0.35, 0]],
    U: [0.68, [0, 1, 0, 0.22, 0.2, 0, 0.48, 0, 0.68, 0.22, 0.68, 1]],
    V: [0.76, [0, 1, 0.38, 0, 0.76, 1]],
    W: [1.08, [0, 1, 0.26, 0, 0.54, 0.8, 0.82, 0, 1.08, 1]],
    X: [0.7, [0, 0, 0.7, 1], [0, 1, 0.7, 0]],
    Y: [0.72, [0, 1, 0.36, 0.48, 0.72, 1], [0.36, 0.48, 0.36, 0]],
    Z: [0.66, [0, 1, 0.66, 1, 0, 0, 0.66, 0]],
    0: [0.64, O.map((v, i) => (i % 2 ? v : v * 0.84))],
    1: [0.2, [0, 0.8, 0.2, 1, 0.2, 0]],
    2: [0.64, [0, 0.8, 0.16, 1, 0.46, 1, 0.62, 0.82, 0.62, 0.64, 0, 0, 0.64, 0]],
    3: [
      0.64,
      [0, 0.86, 0.16, 1, 0.44, 1, 0.6, 0.84, 0.6, 0.66, 0.42, 0.54, 0.2, 0.54],
      [0.42, 0.54, 0.64, 0.38, 0.64, 0.16, 0.46, 0, 0.16, 0, 0, 0.16],
    ],
    4: [0.68, [0.5, 0, 0.5, 1, 0, 0.3, 0.68, 0.3]],
    5: [
      0.62,
      [0.6, 1, 0.08, 1, 0.04, 0.56, 0.4, 0.6, 0.62, 0.42, 0.62, 0.18, 0.42, 0, 0.14, 0, 0, 0.14],
    ],
    6: [0.62, six],
    7: [0.62, [0, 1, 0.62, 1, 0.22, 0]],
    8: [
      0.64,
      [0.18, 0.54, 0.04, 0.68, 0.04, 0.86, 0.18, 1, 0.46, 1, 0.6, 0.86, 0.6, 0.68, 0.46, 0.54],
      [
        0.46, 0.54, 0.18, 0.54, 0, 0.38, 0, 0.16, 0.18, 0, 0.46, 0, 0.64, 0.16, 0.64, 0.38, 0.46,
        0.54,
      ],
    ],
    9: [0.62, six.map((v, i) => (i % 2 ? 1 - v : 0.62 - v))],
    '&': [
      0.78,
      [
        0.78, 0, 0.16, 0.74, 0.16, 0.9, 0.28, 1, 0.42, 0.9, 0.42, 0.74, 0, 0.3, 0, 0.12, 0.16, 0,
        0.42, 0, 0.72, 0.42,
      ],
    ],
    "'": [0, [0, 1, 0, 0.78]],
    '.': [0.02, dot(0, 0.04)],
    ',': [0.06, [0.06, 0.08, 0, -0.14]],
    ':': [0.02, dot(0, 0.12), dot(0, 0.62)],
    '!': [0.02, [0, 1, 0, 0.34], dot(0, 0.04)],
    '-': [0.36, [0, 0.46, 0.36, 0.46]],
    '/': [0.44, [0, 0, 0.44, 1]],
    '+': [0.5, [0, 0.46, 0.5, 0.46], [0.25, 0.2, 0.25, 0.72]],
  };
})();

// Roofs whose slope runs on past the wall as an eave.
const SLOPED = [
  'gable',
  'hip',
  'halfhip',
  'mansard',
  'gambrel',
  'barrel',
  'vault',
  'flared',
  'irimoya',
];
const CORNICES = {
  none: null,
  simple: [
    [0, -0.34],
    [0.1, -0.3],
    [0.24, -0.1],
    [0.24, 0],
  ],
  eaves: [
    [0, -0.2],
    [0.12, -0.16],
    [0.12, 0],
  ],
  classical: [
    [0, -0.95],
    [0.07, -0.92],
    [0.07, -0.5],
    [0.22, -0.4],
    [0.22, -0.32],
    [0.5, -0.2],
    [0.5, -0.05],
    [0.56, 0],
  ],
  corbel: [
    [0, -0.7],
    [0.16, -0.55],
    [0.16, -0.38],
    [0.3, -0.26],
    [0.3, 0],
  ],
  modern: [
    [0, -0.28],
    [0.09, -0.28],
    [0.09, 0],
  ],
  band: [
    [0, -0.5],
    [0.07, -0.5],
    [0.07, 0],
  ],
};
const COURSE = [
  [0, -0.13],
  [0.08, -0.1],
  [0.08, 0.06],
  [0, 0.1],
];

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const shade = (c, k) => c.map((v) => min(1, max(0, v * k)));

/** A ring moved outward by `d` with mitred corners. */
function grow(ring, d) {
  if (!d) return ring;
  const m = ring.length;
  return ring.map((p, i) => {
    const F = wallFace(ring[(i + m - 1) % m], p),
      G = wallFace(p, ring[(i + 1) % m]);
    const k = 1 + F.normal[0] * G.normal[0] + F.normal[1] * G.normal[1];
    const s = d / max(k, 0.35);
    return [p[0] + (F.normal[0] + G.normal[0]) * s, p[1] + (F.normal[1] + G.normal[1]) * s];
  });
}

function inside(p, ring) {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i],
      b = ring[j];
    if (
      a[1] > p[1] !== b[1] > p[1] &&
      p[0] < a[0] + ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1])
    )
      hit = !hit;
  }
  return hit;
}

const centroid = (ring) => {
  let x = 0,
    z = 0,
    a = 0;
  for (let i = 0; i < ring.length; i++) {
    const p = ring[i],
      q = ring[(i + 1) % ring.length],
      c = p[0] * q[1] - q[0] * p[1];
    a += c;
    x += (p[0] + q[0]) * c;
    z += (p[1] + q[1]) * c;
  }
  return [x / (3 * a), z / (3 * a)];
};

const turn = (deg) => (u, v) => [
  u * cos(deg * RAD) - v * sin(deg * RAD),
  u * sin(deg * RAD) + v * cos(deg * RAD),
];

/** The long axis of a ring, degrees clockwise from +X seen from above, by its smallest rectangle. */
export function longAxis(ring) {
  let best;
  for (let i = 0; i < ring.length; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % ring.length]);
    if (F.length < 0.5) continue;
    const us = ring.map((p) => p[0] * F.along[0] + p[1] * F.along[1]),
      vs = ring.map((p) => p[0] * F.normal[0] + p[1] * F.normal[1]);
    const w = max(...us) - min(...us),
      d = max(...vs) - min(...vs);
    if (!best || w * d < best.area - 1e-6)
      best = {
        area: w * d,
        deg: Math.atan2(F.along[1], F.along[0]) / RAD + (w >= d ? 0 : 90),
        w: max(w, d),
        d: min(w, d),
      };
  }
  return best;
}

export function composeLandmark({ plan = {}, design }) {
  const build = (out, level) => {
    const rungs = LADDER[level].map((rung) => ({ ...rung, level }));
    let at = 0,
      kept;
    for (; at < rungs.length; at++) {
      kept = draw(plan, design, rungs[at]);
      if (kept.count <= BUDGET[level]) break;
    }
    if (kept.count > BUDGET[level])
      throw new Error(`design needs ${kept.count} triangles at level ${level}`);
    // The rung above did not fit as a whole. Take from the richer rungs, one axis at a time, what does.
    let q = rungs[at];
    for (const axis of SPEND)
      for (let k = 0; k < at && rungs[k][axis] !== q[axis]; k++) {
        const richer = { ...q, [axis]: rungs[k][axis] };
        const drawn = draw(plan, design, richer);
        if (drawn.count > BUDGET[level]) continue;
        q = richer;
        kept = drawn;
        break;
      }
    const clear = FRAMED.test(design.mat?.glass ?? SLOTS.glass[1]);
    for (const [slot, points, normal, color] of design.raise
      ? raised(design.raise, kept.faces)
      : kept.faces) {
      if (points.length === 3) out.addTriangle(slot, 'palette:#ffffff', points, normal, UV3, color);
      else if (clear && slot === 'glass')
        out.addQuad(slot, 'metric:uv', points, normal, points.map(inCell), color);
      else out.addQuad(slot, 'palette:#ffffff', points, normal, UV4, color);
    }
  };
  return build;
}
/**
 * A bridge fitted to its banks: `raise: { by: [c, x, z], foot, top }` lifts what lies above `top` by c + x * px + z * pz
 * meters, leaves what lies at `foot` and below where it is, and stretches the piers between the two.
 */
function raised({ by: [c, ax, az], foot, top }, faces) {
  const share = (y) => min(1, max(0, (y - foot) / (top - foot))),
    move = ([x, y, z]) => [x, y + (c + ax * x + az * z) * share(y), z];
  return faces.flatMap(([slot, points, normal, color]) => {
    const p = points.map(move),
      flat = (q) => {
        const n = cross(sub(q[1], q[0]), sub(q[2], q[0])),
          l = hypot(...n);
        return l < 1e-9 ? normal : n.map((v) => v / l);
      };
    if (p.length === 3) return [[slot, p, flat(p), color]];
    const n = flat(p),
      off = sub(p[3], p[0]);
    if (abs(n[0] * off[0] + n[1] * off[1] + n[2] * off[2]) < 1e-3) return [[slot, p, n, color]];
    return [
      [p[0], p[1], p[2]],
      [p[0], p[2], p[3]],
    ].map((q) => [slot, q, flat(q), color]);
  });
}
/** Texture coordinates inside one cell of a glazing graph, away from the frame it draws at the edges. */
const inCell = ([x, y, z]) => [x + z * 0.6, y].map((v) => 0.5 + 0.36 * sin(v * 0.011));
const UV3 = [
  [0, 0],
  [1, 0],
  [1, 1],
];
const UV4 = [
  [0, 0],
  [1, 0],
  [1, 1],
  [0, 1],
];

function draw(plan, design, q) {
  const faces = [];
  let count = 0;
  /** The trim, or plain paint where the trim draws joints: for rods, turned work, figures and water. */
  const stone = design.mat?.trim ?? SLOTS.trim[1],
    sleek = JOINTED.test(PLAIN[stone] ?? stone) ? 'paint' : 'trim';
  if (PLAIN[stone]) {
    const whole = (x) => (x.slot === 'trim' ? { ...x, slot: 'block' } : x);
    design = {
      ...design,
      masses: design.masses?.map(whole),
      parts: design.parts?.map((p) => (WALLS.has(p.t) ? whole(p) : p)),
    };
  }
  const smooth = (slot) => (slot === 'trim' ? sleek : slot);
  const tones = { ...TONES, ...design.tone };
  for (const [name, [, graph]] of Object.entries(SLOTS))
    if (name !== 'block' && MASONRY.test(design.mat?.[name] ?? graph))
      tones[name] = weathered(tones[name]);
  tones.block = tones.trim;
  const tone = (c, fallback) => {
    if (c === true) c = undefined;
    if (Array.isArray(c)) return c;
    if (typeof c === 'number') fail(`a color is a hex string or a tone name, not ${c}`);
    const key = c ?? fallback,
      color = rgb(tones[key] ?? key);
    return AS_GIVEN.has(c === undefined || c === null ? fallback : c) ? color : color.map(lift);
  };
  /**
   * Ridge and hip tiles: a little darker than the general roof color. A roof whose own color is clearly another one
   * (more than 45 of 255 away) keeps that color on its ridges as well. `cap` names a color of its own.
   */
  const ridgeTone = (r) => {
    const steps = (c) => [0, 2, 4].map((i) => parseInt(String(tones[c] ?? c).slice(i, i + 2), 16));
    const own = typeof r.color === 'string' && hypot(...sub(steps(r.color), steps('roof'))) > 45;
    return tone(r.cap ?? (own ? r.color : undefined), r.cap ? undefined : 'roof').map((v) =>
      min(1, v * 0.86),
    );
  };
  /** The surface of an opening: glass, unless its own color is the brown or black of an unglazed one. */
  const opening = (hex) => {
    if (typeof hex !== 'string' || !/^[0-9a-f]{6}$/.test(hex) || hex === tones.glass)
      return 'glass';
    const [r, , b] = hex.match(/../g).map((v) => parseInt(v, 16)),
      top = max(...hex.match(/../g).map((v) => parseInt(v, 16)));
    return r - b > 4 || (top <= 0x40 && b - r <= 6) ? 'dark' : 'glass';
  };
  const sunk = design.bury ?? 0.9;
  let bury = sunk;
  // ---- the ground a design stands on ---------------------------------------------------------------
  // With `plan.ground` every volume and free-standing part is drawn as on level ground and then set on
  // the terrain: `seat` is { lift } for what stands level and { shear: true } for walls along a slope.
  const ground = design.ground === false ? undefined : plan.ground;
  const land = (x, z) => {
    if (!ground) return 0;
    const { nx, step, h } = ground,
      nz = h.length / nx;
    const u = min(nx - 1.001, max(0, (x - ground.x) / step)),
      w = min(nz - 1.001, max(0, (z - ground.z) / step));
    const i = floor(u),
      j = floor(w),
      a = u - i,
      b = w - j,
      at = (di, dj) => h[(j + dj) * nx + i + di];
    return (at(0, 0) * (1 - a) + at(1, 0) * a) * (1 - b) + (at(0, 1) * (1 - a) + at(1, 1) * a) * b;
  };
  let seat;
  const along = (ring, every = 4) =>
    ring.flatMap((p, i) => {
      const r = ring[(i + 1) % ring.length],
        n = max(1, ceil(hypot(r[0] - p[0], r[1] - p[1]) / every));
      return Array.from({ length: n }, (_, k) => [
        p[0] + ((r[0] - p[0]) * k) / n,
        p[1] + ((r[1] - p[1]) * k) / n,
      ]);
    });
  /** Seats what is drawn next on the ground round (x, z), or on the volume standing there. */
  function sit(x, z, reach = 1) {
    if (!ground) return;
    const on = volumes
      .filter((v) => v.seat?.lift !== undefined && !v.slab && inside([x, z], v.outer))
      .sort((a, b) => b.y1 - a.y1)[0];
    if (on) {
      seat = on.seat;
      bury = sunk;
      return;
    }
    const spots = [
      land(x, z),
      ...[0, 1, 2, 3].map((k) => land(x + (k % 2 ? reach : -reach), z + (k > 1 ? reach : -reach))),
    ];
    seat = { lift: spots[0] };
    bury = sunk + max(0, spots[0] - min(...spots));
  }
  function sitOn(v) {
    if (!ground) return;
    seat = v.seat;
    bury = sunk + (v.deep ?? 0);
  }
  /** Moves the finished faces from level ground to the terrain. */
  function settle() {
    if (!ground) return;
    const flat = faces.splice(0);
    count = 0;
    for (const [slot, pts, n, color, on] of flat) {
      if (!on?.shear) {
        const lift = on?.lift ?? 0;
        faces.push([slot, lift ? pts.map((p) => [p[0], p[1] + lift, p[2]]) : pts, n, color]);
        count += pts.length - 2;
        continue;
      }
      const moved = pts.map((p) => [p[0], p[1] + land(p[0], p[2]), p[2]]);
      if (abs(n[1]) < 1e-6) {
        faces.push([slot, moved, n, color]);
        count += pts.length - 2;
      } else
        for (let i = 1; i + 1 < moved.length; i++)
          emit(slot, [moved[0], moved[i], moved[i + 1]], n, color);
    }
  }

  /** A flat convex polygon, turned to face `toward`; larger ones are cut into triangles and quads. */
  function poly(named, points, color, toward) {
    // Metal and gilding are colors of the trim.
    const slot = named === 'metal' || named === 'gold' ? sleek : named;
    const p = points.filter((a, i) => {
      const b = points[(i + 1) % points.length];
      return abs(a[0] - b[0]) + abs(a[1] - b[1]) + abs(a[2] - b[2]) > 1e-4;
    });
    if (p.length < 3) return;
    let n = [0, 0, 0];
    for (let i = 1; i + 1 < p.length; i++) {
      const c = cross(sub(p[i], p[0]), sub(p[i + 1], p[0]));
      n = [n[0] + c[0], n[1] + c[1], n[2] + c[2]];
    }
    const l = hypot(...n);
    if (l < 1e-5) return;
    n = n.map((v) => v / l);
    let pts = p;
    if (toward && n[0] * toward[0] + n[1] * toward[1] + n[2] * toward[2] < 0) {
      pts = p.slice().reverse();
      n = n.map((v) => -v);
    }
    if (pts.length <= 4) return emit(slot, pts, n, color);
    for (let i = 1; i + 1 < pts.length; i += 2)
      emit(
        slot,
        i + 2 < pts.length
          ? [pts[0], pts[i], pts[i + 1], pts[i + 2]]
          : [pts[0], pts[i], pts[i + 1]],
        n,
        color,
      );
  }
  /** A triangle, or a quad if both of its halves face along `n`; a warped quad becomes two triangles. */
  function emit(slot, pts, n, color) {
    const half = (a, b, c) => {
      const k = cross(sub(b, a), sub(c, a));
      return [k, hypot(...k), k[0] * n[0] + k[1] * n[1] + k[2] * n[2]];
    };
    if (pts.length === 4) {
      const [a, b, c, d] = pts;
      const first = half(a, b, c),
        second = half(a, c, d);
      if (
        min(first[2], second[2]) > 2e-5 &&
        min(first[2] / first[1], second[2] / second[1]) > 0.999
      ) {
        faces.push([slot, pts, n, color, seat]);
        count += 2;
        return;
      }
      const other = min(half(b, c, d)[2], half(b, d, a)[2]) > min(first[2], second[2]);
      for (const t of other
        ? [
            [b, c, d],
            [b, d, a],
          ]
        : [
            [a, b, c],
            [a, c, d],
          ])
        emit(slot, t, n, color);
      return;
    }
    const [k, size, along] = half(...pts);
    if (size < 2e-5 || along <= 0) return;
    if (
      slot === 'glass' &&
      q.level > 1 &&
      q.win > 2 &&
      size > 0.02 &&
      FRAMED.test(design.mat?.glass ?? SLOTS.glass[1])
    ) {
      // Only four-sided panes carry texture coordinates of their own.
      const mid = (...v) => [0, 1, 2].map((i) => v.reduce((t, p) => t + p[i], 0) / v.length),
        c = mid(...pts),
        m = pts.map((p, i) => mid(p, pts[(i + 1) % 3]));
      for (let i = 0; i < 3; i++)
        faces.push([slot, [pts[i], m[i], c, m[(i + 2) % 3]], k.map((v) => v / size), color, seat]);
      count += 6;
      return;
    }
    faces.push([slot, pts, k.map((v) => v / size), color, seat]);
    count++;
  }
  /** Any simple flat polygon given with its own 2D coordinates. */
  function sheet(slot, points, flat, color, toward) {
    if (points.length <= 3) return poly(slot, points, color, toward);
    for (const t of triangulate(flat))
      poly(
        slot,
        t.map((i) => points[i]),
        color,
        toward,
      );
  }
  const V = (F, u, y, d) => F.P(u, y, d);
  const outOf = (F) => [F.normal[0], 0, F.normal[1]];
  function panel(slot, F, u0, u1, y0, y1, d, color) {
    if (u1 - u0 < 1e-3 || y1 - y0 < 1e-3) return;
    poly(
      slot,
      [V(F, u0, y0, d), V(F, u1, y0, d), V(F, u1, y1, d), V(F, u0, y1, d)],
      color,
      outOf(F),
    );
  }
  /** A box in a wall frame; `skip` leaves out faces nobody sees: b back, u bottom, t top. */
  function block(slot, F, u0, u1, y0, y1, d0, d1, color, skip = 'b') {
    const n = outOf(F),
      a = [F.along[0], 0, F.along[1]];
    const c = (u, y, d) => V(F, u, y, d);
    poly(slot, [c(u0, y0, d1), c(u1, y0, d1), c(u1, y1, d1), c(u0, y1, d1)], color, n);
    if (!skip.includes('b'))
      poly(
        slot,
        [c(u0, y0, d0), c(u1, y0, d0), c(u1, y1, d0), c(u0, y1, d0)],
        color,
        n.map((v) => -v),
      );
    poly(
      slot,
      [c(u0, y0, d0), c(u0, y0, d1), c(u0, y1, d1), c(u0, y1, d0)],
      color,
      a.map((v) => -v),
    );
    poly(slot, [c(u1, y0, d0), c(u1, y0, d1), c(u1, y1, d1), c(u1, y1, d0)], color, a);
    if (!skip.includes('t'))
      poly(slot, [c(u0, y1, d0), c(u1, y1, d0), c(u1, y1, d1), c(u0, y1, d1)], color, [0, 1, 0]);
    if (!skip.includes('u'))
      poly(slot, [c(u0, y0, d0), c(u1, y0, d0), c(u1, y0, d1), c(u0, y0, d1)], color, [0, -1, 0]);
  }
  const frameAt = (x, z, deg = 0) => facade([x, z], [cos(deg * RAD), sin(deg * RAD)]);
  const boxAt = (slot, x, y, z, w, h, d, color, deg = 0, skip = '') =>
    block(slot, frameAt(x, z, deg), -w / 2, w / 2, y, y + h, -d / 2, d / 2, color, skip);
  /** Turned work: layers [y, r] or [y, rx, rz] round a vertical axis. */
  function turned(
    slot,
    x,
    z,
    layers,
    color,
    n = q.seg,
    { deg = 0, capBottom = false, capTop = true } = {},
  ) {
    slot = smooth(slot);
    const at = ([y, rx, rz = rx], i) => {
      const a = deg * RAD + (i / n) * TAU;
      return [x + rx * cos(a), y, z + rz * sin(a)];
    };
    for (let j = 0; j + 1 < layers.length; j++) {
      const A = layers[j],
        B = layers[j + 1];
      if (abs(A[0] - B[0]) < 1e-6 && abs(A[1] - B[1]) < 1e-6) continue;
      for (let i = 0; i < n; i++) {
        const m = deg * RAD + ((i + 0.5) / n) * TAU;
        const rise = B[0] - A[0],
          run = A[1] - B[1];
        const toward = [cos(m) * rise, run, sin(m) * rise];
        poly(slot, [at(A, i), at(A, i + 1), at(B, i + 1), at(B, i)], color, toward);
      }
    }
    const cap = (layer, up) =>
      layer[1] > 1e-3 &&
      poly(
        slot,
        Array.from({ length: n }, (_, i) => at(layer, i)),
        color,
        [0, up ? 1 : -1, 0],
      );
    if (capTop) cap(layers.at(-1), true);
    if (capBottom) cap(layers[0], false);
  }
  function rod(slot, a, b, r, color, n = 4) {
    slot = smooth(slot);
    const d = sub(b, a),
      l = hypot(...d);
    if (l < 1e-4) return;
    const w = d.map((v) => v / l);
    const u0 = abs(w[1]) > 0.9 ? cross(w, [1, 0, 0]) : cross(w, [0, 1, 0]);
    const lu = hypot(...u0),
      u = u0.map((v) => v / lu),
      v = cross(w, u);
    const ring = (p) =>
      Array.from({ length: n }, (_, i) => {
        const t = ((i + 0.5) / n) * TAU;
        return p.map((c, k) => c + r * (cos(t) * u[k] + sin(t) * v[k]));
      });
    const A = ring(a),
      B = ring(b);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n,
        t = ((i + 1) / n) * TAU;
      poly(
        slot,
        [A[i], A[j], B[j], B[i]],
        color,
        u.map((c, k) => c * cos(t) + v[k] * sin(t)),
      );
    }
    poly(
      slot,
      A,
      color,
      w.map((c) => -c),
    );
    poly(slot, B, color, w);
  }
  /** A profile [[outward, height], …] swept round a ring with mitred corners. */
  function moulding(slot, ring, y, profile, color, { top = true, self } = {}) {
    if (q.bare) return;
    const steps =
      q.trim >= 6
        ? curved(profile)
        : q.trim >= 3
          ? profile
          : profile.length > 3
            ? thin(profile)
            : profile;
    const at = steps.map(([d]) => grow(ring, d));
    const m = ring.length;
    for (let i = 0; i < m; i++) {
      const j = (i + 1) % m,
        F = wallFace(ring[i], ring[j]);
      if (F.length < 0.02) continue;
      const mid = y + (steps[0][1] + steps.at(-1)[1]) / 2;
      const runs = self === undefined ? [[0, 1]] : open(F, F.length, mid, self);
      for (const [r0, r1] of runs) {
        const on = (R, t, h) => [
          R[i][0] + (R[j][0] - R[i][0]) * t,
          h,
          R[i][1] + (R[j][1] - R[i][1]) * t,
        ];
        for (let k = 0; k + 1 < steps.length; k++) {
          const [d0, y0] = steps[k],
            [d1, y1] = steps[k + 1];
          const A = at[k],
            B = at[k + 1];
          const rise = y1 - y0,
            run = d1 - d0;
          poly(
            slot,
            [on(A, r0, y + y0), on(A, r1, y + y0), on(B, r1, y + y1), on(B, r0, y + y1)],
            color,
            [F.normal[0] * rise, -run, F.normal[1] * rise],
          );
        }
        if (top && steps.at(-1)[0] > 0.02) {
          const B = at.at(-1),
            yt = y + steps.at(-1)[1];
          poly(
            slot,
            [on(ring, r0, yt), on(ring, r1, yt), on(B, r1, yt), on(B, r0, yt)],
            color,
            [0, 1, 0],
          );
        }
      }
    }
  }
  /** Every slanted step of a profile as an S-curve, which is what a cut molding shows. */
  const curved = (profile) =>
    profile.flatMap(([d, y], i) => {
      const [e, z] = profile[i + 1] ?? [d, y];
      if (abs(e - d) < 0.045 || abs(z - y) < 0.045) return [[d, y]];
      return [0, 1, 2, 3].map((k) => {
        const t = k / 4;
        return [d + (e - d) * (t - 0.13 * sin(TAU * t)), y + (z - y) * t];
      });
    });
  const thin = (profile) => {
    const d = max(...profile.map((p) => p[0])),
      y0 = min(...profile.map((p) => p[1])),
      y1 = max(...profile.map((p) => p[1]));
    return [
      [0, y0],
      [d, y0 + (y1 - y0) * 0.55],
      [d, y1],
    ];
  };

  // ---- outlines -----------------------------------------------------------------------------------
  function outline(of = 'plan', growBy = 0) {
    let outer,
      holes = [];
    if (typeof of === 'string') {
      const [kind, index = 0] = of.split(':');
      const item = kind === 'part' ? plan.parts?.[+index] : plan.outlines?.[+index];
      if (!item) throw new Error(`design names a missing outline: ${of}`);
      outer = item.ring;
      holes = item.holes ?? [];
    } else if (of.rect) {
      const [x, z, w, d, deg = 0] = of.rect,
        t = turn(deg);
      outer = [
        [-w / 2, d / 2],
        [w / 2, d / 2],
        [w / 2, -d / 2],
        [-w / 2, -d / 2],
      ].map(([u, v]) => {
        const p = t(u, v);
        return [x + p[0], z + p[1]];
      });
    } else if (of.circle) {
      const [x, z, r, n = max(8, round(q.seg / 4) * 4), deg = 0] = of.circle;
      outer = Array.from({ length: n }, (_, i) => {
        const a = deg * RAD + (i / n) * TAU;
        return [x + r * cos(a), z + r * sin(a)];
      });
    } else if (of.apse) {
      // A half round (or half polygon) whose flat side is centered on x, z; it bulges toward deg.
      const [x, z, r, deg = 0, n = max(4, round(q.seg / 4) * 2), back = 0.5] = of.apse;
      const t = turn(deg);
      outer = [
        [-back, -r],
        ...Array.from({ length: n + 1 }, (_, i) => {
          const a = -PI / 2 + (i / n) * PI;
          return [r * cos(a), r * sin(a)];
        }),
        [-back, r],
      ].map(([u, v]) => {
        const p = t(u, v);
        return [x + p[0], z + p[1]];
      });
    } else if (of.ring) {
      outer = of.ring;
      holes = of.holes ?? [];
    } else throw new Error('design outline needs plan, part, rect, circle, apse or ring');
    outer = grow(outwardRing(outer), growBy + (of.grow ?? 0));
    return { outer, holes: holes.map((h) => outwardRing(h).slice().reverse()) };
  }

  // ---- what stands where, so that no window opens into another volume ------------------------------
  const solids = [];
  /** How much lower height y of what is being drawn lies in the frame of solid `s`; none if not comparable. */
  const offset = (s) =>
    s.seat === seat
      ? 0
      : s.seat?.shear || seat?.shear
        ? NaN
        : (seat?.lift ?? 0) - (s.seat?.lift ?? 0);
  const covered = (x, z, y, self, apart = 99) =>
    solids.some(
      (s) =>
        s.id !== self &&
        abs(offset(s)) < apart &&
        y + offset(s) > s.y0 + 0.1 &&
        y + offset(s) < s.y1 - 0.1 &&
        inside([x, z], s.ring),
    );
  /**
   * The stretches of a wall line that no other volume covers at height y, as shares of its length. `d` is
   * how far in front of the wall to look; below 0, a volume flush with the wall covers it too.
   */
  function open(F, L, y, self, d = 0.012) {
    const cuts = [0, 1];
    const a = F.P(0, 0, d),
      dx = F.along[0],
      dz = F.along[1];
    for (const s of solids) {
      if (!(abs(offset(s)) < 0.3)) continue;
      const h = y + offset(s);
      if (s.id === self || !(h > s.y0 + 0.1 && h < s.y1 - 0.1)) continue;
      for (let i = 0; i < s.ring.length; i++) {
        const p = s.ring[i],
          r = s.ring[(i + 1) % s.ring.length],
          ex = r[0] - p[0],
          ez = r[1] - p[1];
        const det = dx * ez - dz * ex;
        if (abs(det) < 1e-9) continue;
        const t = ((p[0] - a[0]) * ez - (p[1] - a[2]) * ex) / det,
          k = ((p[0] - a[0]) * dz - (p[1] - a[2]) * dx) / det;
        if (k >= -1e-6 && k <= 1 + 1e-6 && t > 0.01 && t < L - 0.01) cuts.push(t / L);
      }
    }
    cuts.sort((p, r) => p - r);
    const runs = [];
    for (let i = 0; i + 1 < cuts.length; i++) {
      if (cuts[i + 1] - cuts[i] < 1e-5) continue;
      const p = F.P(((cuts[i] + cuts[i + 1]) / 2) * L, 0, d);
      if (covered(p[0], p[2], y, self, 0.3)) continue;
      if (runs.length && abs(runs.at(-1)[1] - cuts[i]) < 1e-6) runs.at(-1)[1] = cuts[i + 1];
      else runs.push([cuts[i], cuts[i + 1]]);
    }
    return runs;
  }

  // ---- walls --------------------------------------------------------------------------------------
  const style = (spec) => {
    if (!spec) return FACES.blank;
    if (typeof spec === 'string') return FACES[spec] ?? fail(`unknown face ${spec}`);
    return {
      ...(spec.style ? (FACES[spec.style] ?? fail(`unknown face ${spec.style}`)) : {}),
      ...spec,
    };
  };
  function fail(text) {
    throw new Error(`design: ${text}`);
  }
  const headRise = (head, w, h) =>
    head === 'round'
      ? min(w / 2, h * 0.6)
      : head === 'segment'
        ? min(w * 0.16, h * 0.2)
        : head === 'pointed'
          ? min(w * 0.85, h * 0.5)
          : head === 'tudor'
            ? min(w * 0.22, h * 0.3)
            : head === 'ogee'
              ? min(w * 0.75, h * 0.5)
              : head === 'triangle'
                ? min(w * 0.6, h * 0.5)
                : 0;
  /** The curve over an opening from its left springing to its right, [du, dy] about the middle. */
  function headCurve(head, w, rise) {
    const r = w / 2,
      n = q.win >= 5 ? 12 : q.win >= 4 ? 8 : q.win >= 2 ? 6 : 4;
    if (!rise)
      return [
        [-r, 0],
        [r, 0],
      ];
    if (head === 'triangle')
      return [
        [-r, 0],
        [0, rise],
        [r, 0],
      ];
    if (head === 'pointed' || head === 'tudor' || head === 'ogee') {
      const half = max(2, n / 2);
      const left = Array.from({ length: half + 1 }, (_, i) => {
        const t = i / half;
        if (head === 'ogee')
          return [
            -r * (1 - t) - 0.1 * r * sin(PI * t),
            rise * (0.62 * sin((t * PI) / 2) + 0.38 * t * t * t),
          ];
        const R = (rise * rise + r * r) / (2 * r),
          a = PI - t * Math.atan2(rise, R - r);
        return [R - r + R * cos(a), R * sin(a)];
      });
      left[half] = [0, rise];
      return [
        ...left,
        ...left
          .slice(0, -1)
          .reverse()
          .map(([u, y]) => [-u, y]),
      ];
    }
    if (head === 'segment') {
      const R = (r * r + rise * rise) / (2 * rise),
        a = Math.asin(min(1, r / R));
      return Array.from({ length: n + 1 }, (_, i) => {
        const t = -a + (2 * a * i) / n;
        return [R * sin(t), R * cos(t) - (R - rise)];
      });
    }
    return Array.from({ length: n + 1 }, (_, i) => [
      -r * cos((PI * i) / n),
      rise * sin((PI * i) / n),
    ]);
  }

  /** The openings of a wall `L` long between y0 and y1, in rows. */
  function openings(F, L, y0, y1, spec, storeys, self, edgeIndex) {
    const rows = [];
    if (spec.none || q.win === 0) return rows;
    const heights = Array.isArray(storeys)
      ? storeys
      : Array.from({ length: max(1, storeys) }, () => (y1 - y0) / max(1, storeys));
    const total = heights.reduce((a, b) => a + b, 0);
    let y = y0;
    heights.forEach((raw, k) => {
      const H = (raw / total) * (y1 - y0),
        row = spec.rows?.[k],
        s = { ...spec, ...(typeof row === 'string' ? style(row) : (row ?? {})) };
      const base = y;
      y += H;
      if (s.none || row === null) return;
      const margin = s.edge ?? (s.ribbon ? 0.5 : 0.55),
        room = L - 2 * margin;
      if (room < 0.7) return;
      const h = s.h > 1 ? min(s.h, H * 0.96) : s.h * H;
      const sill = base + (s.sillAt ?? min(1.05 / H, max(0.04, (1 - h / H) * 0.52))) * H;
      const list = [];
      if (s.ribbon) list.push({ u: L / 2, w: room, y0: sill, y1: sill + h, s, ribbon: true });
      else {
        let n = s.n ?? max(1, round(room / s.bay));
        if (s.w * n > room * 0.94) n = max(1, floor((room * 0.94) / s.w));
        const w = min(s.w, room * 0.9);
        const merge = max(1, min(q.merge ?? 1, n));
        const groups = ceil(n / merge);
        for (let i = 0; i < groups; i++) {
          const from = i * merge,
            to = min(n, from + merge);
          const c = ((from + to) / 2 / n) * room + margin;
          if (s.skip?.some((v) => v >= from && v < to)) continue;
          list.push({
            u: c,
            w: w * (to - from),
            y0: sill,
            y1: sill + h,
            s: merge > 1 ? { ...s, head: undefined } : s,
            i,
          });
        }
      }
      const keep = list.filter((o) => {
        const ym = (o.y0 + o.y1) / 2;
        for (const k2 of o.ribbon ? [0] : [-0.5, 0, 0.5]) {
          const p = F.P(o.u + k2 * o.w, ym, 0.35);
          if (covered(p[0], p[2], o.y0 + 0.15, self) || covered(p[0], p[2], o.y1 - 0.1, self))
            return false;
        }
        return !taken.some(
          (t) =>
            t.self === self &&
            t.edge === edgeIndex &&
            o.u + o.w / 2 > t.u0 &&
            o.u - o.w / 2 < t.u1 &&
            o.y1 > t.y0 &&
            o.y0 < t.y1,
        );
      });
      if (keep.length) rows.push({ y0: sill, y1: sill + h, list: keep, floor: k });
    });
    return rows;
  }
  const taken = [];

  /**
   * Glass as seen without its bars: the frame's color in the share of the opening the frame covers, so a
   * wall keeps its color where a level leaves the bars out.
   */
  function barred(o, glass) {
    if (q.win >= 4) return glass;
    const { s } = o,
      H = o.y1 - o.y0,
      frame = tone(s.frame, s.stoneBars ? 'trim' : 'frame' in tones ? 'frame' : 'trim');
    let clear;
    if (o.ribbon) clear = 1 - (s.mullionW ?? 0.09) / (s.mullion ?? 1.5) - 0.2 / max(H, 1);
    else {
      const [cols, rowsN] = s.lights ?? [2, 2],
        t = min(s.stoneBars ? 0.13 : 0.085, o.w * 0.08),
        main = s.stoneBars ? 0.13 : 0.055;
      clear = (1 - (2 * t + (cols - 1) * main) / o.w) * (1 - (2 * t + (rowsN - 1) * 0.055) / H);
    }
    clear = min(1, max(0.4, clear));
    return glass.map((v, k) => v * clear + frame[k] * (1 - clear));
  }

  function pane(F, o, d, glass, surface = 'glass') {
    const { s } = o,
      rise = headRise(s.head, o.w, o.y1 - o.y0),
      spring = o.y1 - rise;
    if (!rise) return panel(surface, F, o.u - o.w / 2, o.u + o.w / 2, o.y0, o.y1, d, glass);
    const curve = headCurve(s.head, o.w, rise);
    // Upright strips from the sill to the curve: all of them four-sided.
    const whole = q.level > 1 && spring - o.y0 > 0.05,
      foot = whole ? o.y0 : spring;
    if (!whole) panel(surface, F, o.u - o.w / 2, o.u + o.w / 2, o.y0, spring, d, glass);
    for (let i = 0; i + 1 < curve.length; i++)
      poly(
        surface,
        [
          V(F, o.u + curve[i][0], foot, d),
          V(F, o.u + curve[i + 1][0], foot, d),
          V(F, o.u + curve[i + 1][0], spring + curve[i + 1][1], d),
          V(F, o.u + curve[i][0], spring + curve[i][1], d),
        ],
        glass,
        outOf(F),
      );
  }

  /** A wall with its openings cut out: masonry round them, reveals and a pane `depth` behind. */
  function pierced(
    slot,
    F,
    L,
    y0,
    y1,
    rows,
    color,
    { depth = 0.22, open = false, u0 = 0, face = 1 } = {},
  ) {
    const n = outOf(F).map((v) => v * face),
      a = [F.along[0], 0, F.along[1]],
      back = a.map((v) => -v);
    const d0 = face > 0 ? 0 : -depth;
    const wall = (ua, ub, ya, yb) => {
      if (ub - ua < 1e-3 || yb - ya < 1e-3) return;
      poly(
        slot,
        [V(F, ua, ya, d0), V(F, ub, ya, d0), V(F, ub, yb, d0), V(F, ua, yb, d0)],
        color,
        n,
      );
    };
    let y = y0;
    for (const row of [...rows].sort((p, r) => p.y0 - r.y0)) {
      wall(u0, L, y, row.y0);
      let u = u0;
      for (const o of [...row.list].sort((p, r) => p.u - r.u)) {
        const ua = o.u - o.w / 2,
          ub = o.u + o.w / 2;
        wall(u, ua, row.y0, row.y1);
        wall(ua, ub, row.y0, o.y0);
        const rise = headRise(o.s.head, o.w, o.y1 - o.y0),
          spring = o.y1 - rise,
          curve = headCurve(o.s.head, o.w, rise);
        for (let i = 0; i + 1 < curve.length; i++) {
          const [ca, ya] = curve[i],
            [cb, yb] = curve[i + 1];
          if (row.y1 - spring - max(ya, yb) > 1e-3 || rise)
            poly(
              slot,
              [
                V(F, o.u + ca, spring + ya, d0),
                V(F, o.u + cb, spring + yb, d0),
                V(F, o.u + cb, row.y1, d0),
                V(F, o.u + ca, row.y1, d0),
              ],
              color,
              n,
            );
          if (face > 0) {
            const slope = [-(yb - ya), cb - ca];
            poly(
              slot,
              [
                V(F, o.u + ca, spring + ya, 0),
                V(F, o.u + cb, spring + yb, 0),
                V(F, o.u + cb, spring + yb, -depth),
                V(F, o.u + ca, spring + ya, -depth),
              ],
              shade(color, 0.9),
              [-a[0] * slope[0], -slope[1], -a[2] * slope[0]],
            );
          }
        }
        if (face > 0) {
          const side = shade(color, 0.94);
          poly(
            slot,
            [
              V(F, ua, o.y0, 0),
              V(F, ua, spring, 0),
              V(F, ua, spring, -depth),
              V(F, ua, o.y0, -depth),
            ],
            side,
            a,
          );
          poly(
            slot,
            [
              V(F, ub, o.y0, 0),
              V(F, ub, spring, 0),
              V(F, ub, spring, -depth),
              V(F, ub, o.y0, -depth),
            ],
            side,
            back,
          );
          poly(
            slot,
            [V(F, ua, o.y0, 0), V(F, ub, o.y0, 0), V(F, ub, o.y0, -depth), V(F, ua, o.y0, -depth)],
            side,
            [0, 1, 0],
          );
          if (!open) pane(F, o, -depth, barred(o, tone(o.s.glass, 'glass')), opening(o.s.glass));
        }
        u = ub;
      }
      wall(u, L, row.y0, row.y1);
      y = row.y1;
    }
    wall(u0, L, y, y1);
  }

  /** A band `w` wide along a line [[u, y], …] on a wall, standing out from depth d0 to d1. */
  function strip(slot, F, line, w, d0, d1, color, closed = false) {
    const m = line.length,
      way = (i) => {
        const a = line[(i + m) % m],
          b = line[(i + 1) % m],
          l = hypot(b[0] - a[0], b[1] - a[1]) || 1;
        return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      };
    const side = line.map((p, i) => {
      const A = closed || i ? way(i - 1) : way(i),
        B = closed || i + 1 < m ? way(i) : way(i - 1);
      const t = [A[0] + B[0], A[1] + B[1]],
        l = hypot(...t) || 1,
        n = [-t[1] / l, t[0] / l],
        k = w / 2 / max(0.4, -A[1] * n[0] + A[0] * n[1]);
      return [[p[0] - n[0] * k, p[1] - n[1] * k], [p[0] + n[0] * k, p[1] + n[1] * k], n];
    });
    for (let i = 0; i + (closed ? 0 : 1) < m; i++) {
      const p = side[i],
        r = side[(i + 1) % m];
      poly(
        slot,
        [V(F, ...p[0], d1), V(F, ...r[0], d1), V(F, ...r[1], d1), V(F, ...p[1], d1)],
        color,
        outOf(F),
      );
      for (const [k, sg] of [
        [0, -1],
        [1, 1],
      ]) {
        const n = [(p[2][0] + r[2][0]) * sg, (p[2][1] + r[2][1]) * sg];
        poly(
          slot,
          [V(F, ...p[k], d0), V(F, ...r[k], d0), V(F, ...r[k], d1), V(F, ...p[k], d1)],
          color,
          [F.along[0] * n[0], n[1], F.along[1] * n[0]],
        );
      }
    }
  }
  /**
   * Stone tracery in the head of a window of `cols` lights: arches over the lights with a ring above two
   * of them, crossing arcs over more in a pointed window, round heads in a round one.
   */
  function tracery(F, o, cols, w, d, color) {
    const { s } = o,
      rise = headRise(s.head, o.w, o.y1 - o.y0),
      spring = o.y1 - rise,
      half = o.w / 2,
      W = o.w / cols,
      arch = headCurve(s.head, o.w, rise);
    const draw = (pts, closed) =>
      strip(
        'trim',
        F,
        pts.map(([u, y]) => [o.u + u, spring + y]),
        w,
        d,
        d + 0.085,
        color,
        closed,
      );
    const under = (u) => {
      for (let i = 0; i + 1 < arch.length; i++)
        if (arch[i][0] <= u && arch[i + 1][0] >= u) {
          const k = (u - arch[i][0]) / max(1e-6, arch[i + 1][0] - arch[i][0]);
          return arch[i][1] + k * (arch[i + 1][1] - arch[i][1]);
        }
      return 0;
    };
    if (s.head === 'pointed' && cols > 2) {
      const left = arch.filter(([u]) => u <= 1e-9);
      for (let i = 1; i < cols; i++)
        for (const sg of [1, -1]) {
          const x = -half + W * i,
            line = [];
          for (const [u, y] of left) {
            const p = [x + sg * (u + half), y];
            if (y < under(p[0]) - 0.02 || !line.length) line.push(p);
            else {
              let a = line.at(-1),
                b = p;
              for (let k = 0; k < 9; k++) {
                const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
                if (m[1] < under(m[0])) a = m;
                else b = m;
              }
              line.push(a);
              break;
            }
          }
          if (line.length > 1 && hypot(line.at(-1)[0] - x, line.at(-1)[1]) > w) draw(line);
        }
      return;
    }
    const small = s.head === 'pointed' ? min(rise * 0.6, W * 0.95) : W / 2,
      light = headCurve(s.head, W, small),
      heads = Array.from({ length: cols }, (_, i) =>
        light.map(([u, y]) => [-half + W * (i + 0.5) + u, y]),
      );
    for (const h of heads) draw(h);
    if (cols !== 2) return;
    // The ring sits where it is largest between the lights and the arch.
    const away = (p, line) => {
      let best = 1e9;
      for (let i = 0; i + 1 < line.length; i++) {
        const a = line[i],
          e = [line[i + 1][0] - a[0], line[i + 1][1] - a[1]],
          t = min(
            1,
            max(
              0,
              ((p[0] - a[0]) * e[0] + (p[1] - a[1]) * e[1]) / (e[0] * e[0] + e[1] * e[1] || 1),
            ),
          );
        best = min(best, hypot(p[0] - a[0] - e[0] * t, p[1] - a[1] - e[1] * t));
      }
      return best;
    };
    let at = [0, 0];
    for (let k = 1; k < 30; k++) {
      const y = (rise * k) / 30;
      if (y < small * 0.7) continue;
      const r = min(away([0, y], arch), ...heads.map((h) => away([0, y], h)));
      if (r > at[0]) at = [r, y];
    }
    const r = at[0] - w * 0.2;
    if (r < 0.16) return;
    const ring = (n, f) =>
      Array.from({ length: n }, (_, i) => {
        const a = (i / n) * TAU;
        return [f(a) * cos(a), at[1] + f(a) * sin(a)];
      });
    draw(
      ring(16, () => r),
      true,
    );
    if (r > 0.42)
      strip(
        'trim',
        F,
        ring(24, (a) => r * (0.5 + 0.32 * abs(cos(2 * a)))).map(([u, y]) => [o.u + u, spring + y]),
        w * 0.7,
        d,
        d + 0.06,
        color,
        true,
      );
  }

  /** Frames, bars, sills and surrounds of one opening whose pane lies at depth d. */
  function dress(F, o, d) {
    const { s } = o,
      ua = o.u - o.w / 2,
      ub = o.u + o.w / 2;
    const H = o.y1 - o.y0,
      rise = headRise(s.head, o.w, H),
      spring = o.y1 - rise;
    const frame = tone(s.frame, s.stoneBars ? 'trim' : 'frame' in tones ? 'frame' : 'trim');
    const slot = 'trim',
      wood = s.stoneBars ? 'trim' : 'paint';
    const bar = (u, w, y0, y1) => {
      if (q.win >= 6) block(wood, F, u - w / 2, u + w / 2, y0, y1, d, d + 0.09, frame, 'but');
      else panel(wood, F, u - w / 2, u + w / 2, y0, y1, d + 0.05, frame);
    };
    const cross2 = (y, h, w = o.w) => {
      if (q.win >= 6)
        block(wood, F, o.u - w / 2, o.u + w / 2, y - h / 2, y + h / 2, d, d + 0.075, frame, 'b');
      else panel(wood, F, o.u - w / 2, o.u + w / 2, y - h / 2, y + h / 2, d + 0.045, frame);
    };
    const widthAt = (y) => {
      if (y <= spring || !rise) return o.w;
      const curve = headCurve(s.head, o.w, rise);
      for (let i = 0; i + 1 < curve.length; i++)
        if (curve[i][1] <= y - spring && curve[i + 1][1] >= y - spring) {
          const k = (y - spring - curve[i][1]) / max(1e-6, curve[i + 1][1] - curve[i][1]);
          return max(0.05, -2 * (curve[i][0] + k * (curve[i + 1][0] - curve[i][0])));
        }
      return 0.05;
    };
    const topAt = (du) => {
      if (!rise) return o.y1;
      const curve = headCurve(s.head, o.w, rise);
      for (let i = 0; i + 1 < curve.length; i++)
        if (curve[i][0] <= du && curve[i + 1][0] >= du) {
          const k = (du - curve[i][0]) / max(1e-6, curve[i + 1][0] - curve[i][0]);
          return spring + curve[i][1] + k * (curve[i + 1][1] - curve[i][1]);
        }
      return spring;
    };
    if (o.ribbon) {
      const n = max(1, round(o.w / (s.mullion ?? 1.5) / (q.win >= 5 ? 1 : q.win >= 3 ? 2 : 4)));
      if (q.win >= 2)
        for (let i = 1; i < n; i++) bar(ua + (o.w * i) / n, s.mullionW ?? 0.09, o.y0, o.y1);
      if (q.win >= 4) {
        cross2(o.y0 + 0.05, 0.1);
        cross2(o.y1 - 0.05, 0.1);
        if (H > 2.4) cross2(o.y0 + H * 0.68, 0.07);
      }
      return;
    }
    if (q.win >= 4) {
      const t = min(s.stoneBars ? 0.13 : 0.085, o.w * 0.08);
      bar(ua + t / 2, t, o.y0, spring);
      bar(ub - t / 2, t, o.y0, spring);
      cross2(o.y0 + t / 2, t);
      if (!rise) cross2(o.y1 - t / 2, t);
      const [cols, rowsN] = s.lights ?? [2, 2];
      const main = s.stoneBars ? 0.13 : 0.055;
      const c = q.win >= 5 ? cols : cols > 3 ? 2 : min(cols, 2),
        r = q.win >= 5 ? rowsN : min(rowsN, 2);
      const traced =
        q.win >= 7 &&
        s.stoneBars &&
        s.tracery !== false &&
        c >= 2 &&
        c <= 9 &&
        o.w > 1.1 &&
        (s.head === 'pointed' || (s.head === 'round' && rise > o.w * 0.4));
      for (let i = 1; i < c; i++) {
        const du = -o.w / 2 + (o.w * i) / c;
        bar(o.u + du, main, o.y0 + t, traced ? spring : topAt(du) - 0.02);
      }
      if (traced) tracery(F, o, c, main * 0.85, d, frame);
      for (let i = 1; i < r; i++) {
        const y = o.y0 + (H * i) / r;
        if (traced && y > spring - 0.1) continue;
        cross2(y, i * 2 === r ? 0.08 : 0.045, widthAt(y));
      }
    }
    const trimColor = tone(s.trim, 'trim'),
      sur = s.surround ?? 'none';
    const b = s.band ?? max(0.14, min(0.24, o.w * 0.14));
    if (q.trim >= 1 && s.sill !== false && q.win >= 3)
      block(
        slot,
        F,
        ua - b * 0.8,
        ub + b * 0.8,
        o.y0 - 0.16,
        o.y0,
        0,
        q.trim >= 3 ? 0.14 : 0.1,
        trimColor,
      );
    if (sur === 'none') return;
    const archBand = () => {
      const curve = headCurve(s.head, o.w, rise),
        proud = 0.07;
      const outer = headCurve(s.head, o.w + 2 * b, rise + b);
      for (let i = 0; i + 1 < curve.length; i++) {
        const c = q.trim >= 4 && i % 2 ? shade(trimColor, 0.93) : trimColor;
        const p = [curve[i], curve[i + 1], outer[i + 1], outer[i]].map(([du, dy]) =>
          V(F, o.u + du, spring + dy, proud),
        );
        poly(slot, p, c, outOf(F));
        if (q.trim >= 3) {
          const e = [outer[i], outer[i + 1]];
          const nrm = [-(e[1][1] - e[0][1]), e[1][0] - e[0][0]];
          poly(
            slot,
            [
              V(F, o.u + e[0][0], spring + e[0][1], proud),
              V(F, o.u + e[1][0], spring + e[1][1], proud),
              V(F, o.u + e[1][0], spring + e[1][1], 0),
              V(F, o.u + e[0][0], spring + e[0][1], 0),
            ],
            c,
            [F.along[0] * nrm[0], nrm[1], F.along[1] * nrm[0]],
          );
        }
      }
      // A raised outer edge throws the shadow line a cut molding has.
      if (q.trim >= 6)
        strip(
          slot,
          F,
          headCurve(s.head, o.w + 1.7 * b, rise + b * 0.85).map(([du, dy]) => [
            o.u + du,
            spring + dy,
          ]),
          b * 0.3,
          proud,
          proud + 0.045,
          trimColor,
        );
      if (sur === 'arch' && s.keystone && q.trim >= 3)
        block(slot, F, o.u - 0.16, o.u + 0.16, o.y1 - 0.05, o.y1 + b + 0.12, 0, 0.16, trimColor);
    };
    if (rise && ['arch', 'flat', 'pediment', 'lintel', 'hood'].includes(sur)) {
      archBand();
      if (sur === 'flat' || (sur === 'arch' && s.jambs !== false && q.trim >= 2))
        for (const [p, r2] of [
          [ua - b, ua],
          [ub, ub + b],
        ])
          block(slot, F, p, r2, o.y0, spring, 0, 0.07, trimColor, 'but');
      // Imposts where a round arch springs from its jambs.
      if (q.trim >= 6 && s.head === 'round' && sur === 'arch' && s.jambs !== false)
        for (const [p, r2] of [
          [ua - b, ua],
          [ub, ub + b],
        ])
          block(slot, F, p - 0.03, r2 + 0.03, spring - 0.13, spring + 0.03, 0, 0.13, trimColor);
      return;
    }
    if (sur === 'lintel') {
      block(slot, F, ua - b, ub + b, o.y1, o.y1 + b * 1.3, 0, 0.07, trimColor);
      return;
    }
    if (sur === 'hood') {
      block(slot, F, ua - b, ub + b, o.y1 + 0.05, o.y1 + 0.2, 0, 0.13, trimColor);
      for (const p of [ua - b, ub + b - 0.13])
        block(slot, F, p, p + 0.13, o.y1 - 0.4, o.y1 + 0.05, 0, 0.13, trimColor, 'bt');
      return;
    }
    for (const [p, r2] of [
      [ua - b, ua],
      [ub, ub + b],
    ])
      block(slot, F, p, r2, o.y0, o.y1, 0, 0.07, trimColor, 'but');
    block(slot, F, ua - b, ub + b, o.y1, o.y1 + b, 0, 0.07, trimColor);
    if (q.trim >= 6 && b > 0.12) {
      // The raised outer fillet of an architrave.
      const e = b * 0.32;
      block(slot, F, ua - b, ua - b + e, o.y0, o.y1 + b, 0.07, 0.115, trimColor, 'bu');
      block(slot, F, ub + b - e, ub + b, o.y0, o.y1 + b, 0.07, 0.115, trimColor, 'bu');
      block(slot, F, ua - b + e, ub + b - e, o.y1 + b - e, o.y1 + b, 0.07, 0.115, trimColor);
    }
    if (sur === 'pediment') {
      const y = o.y1 + b + 0.16,
        w = o.w / 2 + b * 1.7;
      // Brackets carry the hood.
      if (q.trim >= 6)
        for (const c of [ua - b * 1.25, ub + b * 1.25])
          block(slot, F, c - b * 0.3, c + b * 0.3, o.y1 - 0.06, y, 0, 0.19, trimColor, 'bt');
      block(slot, F, o.u - w, o.u + w, y, y + 0.13, 0, 0.26, trimColor);
      if (q.trim >= 2 && !s.flatHood) {
        const curved = s.alternate && o.i % 2,
          pr = w * 0.42;
        const crown = curved
          ? headCurve('segment', 2 * w, pr)
          : [
              [-w, 0],
              [0, pr],
              [w, 0],
            ];
        for (let i = 0; i + 1 < crown.length; i++) {
          const [c0, c1] = [crown[i], crown[i + 1]];
          poly(
            slot,
            [
              V(F, o.u + c0[0], y + 0.13, 0.2),
              V(F, o.u + c1[0], y + 0.13, 0.2),
              V(F, o.u + c1[0], y + 0.13 + c1[1], 0.2),
              V(F, o.u + c0[0], y + 0.13 + c0[1], 0.2),
            ],
            trimColor,
            outOf(F),
          );
          poly(
            slot,
            [
              V(F, o.u + c0[0], y + 0.13 + c0[1], 0.2),
              V(F, o.u + c1[0], y + 0.13 + c1[1], 0.2),
              V(F, o.u + c1[0], y + 0.13 + c1[1], 0),
              V(F, o.u + c0[0], y + 0.13 + c0[1], 0),
            ],
            trimColor,
            [F.along[0] * (c0[1] - c1[1]), c1[0] - c0[0], F.along[1] * (c0[1] - c1[1])],
          );
        }
      }
    }
  }

  /**
   * The wall's color where a level cannot afford windows: masonry and glass mixed by the share of each, so
   * a tower does not turn pale with distance. Glass mirrors some sky, so it counts a little less. The share
   * follows from the window treatment alone: walls of two volumes on one plane keep one color.
   */
  function averaged(L, y0, y1, spec, storeys, color, low) {
    if (spec.none) return color;
    const heights = Array.isArray(storeys) ? storeys : Array(max(1, storeys)).fill(1),
      total = heights.reduce((a, b) => a + b, 0);
    let share = 0,
      glass = [0, 0, 0];
    heights.forEach((raw, k) => {
      const H = (raw / total) * (y1 - y0),
        row = spec.rows?.[k],
        s = { ...spec, ...(typeof row === 'string' ? style(row) : (row ?? {})) };
      if (s.none || row === null) return;
      const h = s.h > 1 ? min(s.h, H * 0.96) : s.h * H,
        wide = s.ribbon ? 0.96 : min(0.94, s.n ? (s.n * s.w) / L : s.w / s.bay),
        a = (0.9 * wide * h) / (y1 - low),
        c = barred({ s, ribbon: s.ribbon, w: s.w ?? 1, y0: 0, y1: h }, tone(s.glass, 'glass'));
      glass = glass.map((v, i) => v + c[i] * a);
      share += a;
    });
    return color.map((v, i) => v * (1 - share) + glass[i]);
  }

  /** One wall: masonry, openings, dressings. */
  function wall(slot, F, y0, y1, spec, storeys, color, self, edgeIndex, low = y0) {
    const L = F.length;
    if (L < 0.02 || y1 - low < 0.02) return;
    if ([low + 0.15, y0 + 0.2, (y0 + y1) / 2, y1 - 0.15].every((y) => !open(F, L, y, self).length))
      return;
    const rows = openings(F, L, y0, y1, spec, storeys, self, edgeIndex);
    // Rows that overlap in height cannot be cut from one wall: those stay panes on its face.
    const cut = [],
      flat = [];
    let last = -Infinity;
    for (const row of [...rows].sort((a, b) => a.y0 - b.y0))
      if (q.win >= 3 && row.y0 >= last - 1e-6) {
        cut.push(row);
        last = row.y1;
      } else flat.push(row);
    const depth = spec.depth ?? (spec.ribbon ? 0.14 : 0.24);
    if (cut.length) pierced(slot, F, L, low, y1, cut, color, { depth });
    else
      panel(
        slot,
        F,
        0,
        L,
        low,
        y1,
        0,
        q.win ? color : averaged(L, y0, y1, spec, storeys, color, low),
      );
    for (const row of cut) for (const o of row.list) dress(F, o, -depth);
    for (const row of flat)
      for (const o of row.list) {
        const framed = q.win >= 2 && o.s.surround !== 'none' && !o.ribbon;
        if (framed) {
          const b = 0.16,
            wide = { ...o, w: o.w + 2 * b, y0: o.y0 - b, y1: o.y1 + b };
          const trimColor = tone(o.s.trim, 'trim');
          const keep = faces.length;
          pane(F, wide, 0.035, trimColor);
          for (let i = keep; i < faces.length; i++) faces[i][0] = 'trim';
        }
        pane(F, o, framed ? 0.075 : 0.045, barred(o, tone(o.s.glass, 'glass')), opening(o.s.glass));
        if (o.ribbon) dress(F, o, 0.045);
      }
    if (q.win >= 2) for (const row of rows) shutters(F, row, self);
  }
  /** Open shutters folded back beside the windows of a row: `shutters: true`, a color or `{ color, kind, w }`. */
  function shutters(F, row, self) {
    const list = [...row.list].sort((a, b) => a.u - b.u);
    list.forEach((o, i) => {
      const S = o.s.shutters;
      if (!S || o.ribbon) return;
      const f = {
          color: '3c4a3c',
          kind: 'louvre',
          ...(S === true ? {} : typeof S === 'string' ? { color: S } : S),
        },
        rise = headRise(o.s.head, o.w, o.y1 - o.y0),
        y0 = o.y0 + 0.02,
        y1 = o.y1 - (rise > o.w * 0.3 ? rise : rise * 0.5) - 0.02,
        c = tone(f.color, 'trim'),
        want = f.w ?? min(o.w / 2, 0.75);
      if (y1 - y0 < 0.3) return;
      for (const side of [-1, 1]) {
        const next = list[i + side],
          wallEnd = side < 0 ? o.u : F.length - o.u,
          room = next
            ? (abs(next.u - o.u) - next.w / 2 - o.w / 2) / (next.s.shutters ? 2 : 1)
            : wallEnd - o.w / 2,
          leaf = min(want, room - 0.03);
        if (leaf < 0.16) continue;
        const near = o.u + side * (o.w / 2 + 0.015),
          far = near + side * leaf,
          a = min(near, far),
          b = max(near, far),
          p = F.P((a + b) / 2, (y0 + y1) / 2, 0.2);
        if (covered(p[0], p[2], p[1], self)) continue;
        const d = 0.115;
        block('trim', F, a, b, y0, y1, 0, d, c);
        if (q.win < 4 || f.kind === 'board') continue;
        // two fields in a frame: louvers, or sunk panels
        const rail = min(0.07, leaf * 0.16),
          mid = (y0 + y1) / 2;
        for (const [l, h] of y1 - y0 > 0.9
          ? [
              [y0 + rail, mid - rail / 2],
              [mid + rail / 2, y1 - rail],
            ]
          : [[y0 + rail, y1 - rail]]) {
          panel('trim', F, a + rail, b - rail, l, h, d + 0.004, shade(c, 0.74));
          if (f.kind !== 'louvre' || q.win < 6) continue;
          const n = max(3, min(9, round((h - l) / 0.11)));
          for (let k = 0; k < n; k++) {
            const y = l + ((h - l) * (k + 0.3)) / n;
            panel('trim', F, a + rail, b - rail, y, y + ((h - l) / n) * 0.52, d + 0.009, c);
          }
        }
      }
    });
  }

  // ---- timber framing -----------------------------------------------------------------------------
  /** `timber` of a volume: true, or `{ color, w, gap, d, from, edges, braces, gable }`. */
  const timbering = (m) =>
    m.timber && q.trim >= 1
      ? {
          color: '3f342c',
          w: 0.22,
          gap: 1.25,
          d: 0.05,
          from: 0,
          braces: 'ends',
          gable: true,
          ...(m.timber === true ? {} : m.timber),
        }
      : undefined;
  /** One beam on a wall face from (u0, y0) to (u1, y1), `w` wide; upright ones keep level ends. */
  function beam(F, u0, y0, u1, y1, w, d, color) {
    const l = hypot(u1 - u0, y1 - y0);
    if (l < 0.12) return;
    const upright = abs(y1 - y0) > abs(u1 - u0) * 0.4,
      a = upright ? ((w / 2) * l) / abs(y1 - y0) : 0,
      b = upright ? 0 : ((w / 2) * l) / abs(u1 - u0);
    const c = [
      [u0 - a, y0 - b],
      [u1 - a, y1 - b],
      [u1 + a, y1 + b],
      [u0 + a, y0 + b],
    ];
    poly(
      'trim',
      c.map(([u, y]) => V(F, u, y, d)),
      color,
      outOf(F),
    );
    if (q.trim < 4) return;
    // the edges of the beam show close by
    for (const [i, j] of [
      [0, 1],
      [2, 3],
    ]) {
      const mid = [(c[0][0] + c[2][0]) / 2, (c[0][1] + c[2][1]) / 2],
        [p, r] = [c[i], c[j]],
        n = [(p[0] + r[0]) / 2 - mid[0], (p[1] + r[1]) / 2 - mid[1]];
      poly('trim', [V(F, ...p, 0), V(F, ...r, 0), V(F, ...r, d), V(F, ...p, d)], color, [
        F.along[0] * n[0],
        n[1],
        F.along[1] * n[0],
      ]);
    }
  }
  /** The frame of one wall: sills and plates at the floors, posts beside the windows and between them, braces. */
  function timberWall(F, y0, y1, rows, storeys, o, self) {
    const L = F.length,
      c = tone(o.color, 'trim'),
      heights = Array.isArray(storeys) ? storeys : Array.from({ length: storeys }, () => 1),
      total = heights.reduce((t, v) => t + v, 0),
      w = min(o.w, L / 5);
    const free = (u, y) => {
      const p = F.P(u, y, 0.35);
      return !covered(p[0], p[2], y, self);
    };
    let y = y0;
    heights.forEach((h, k) => {
      const lo = y,
        hi = y + ((y1 - y0) * h) / total;
      y = hi;
      if (k < o.from) return;
      const mid = (lo + hi) / 2;
      const runs = open(F, L, mid, self).map(([a, b]) => [a * L, b * L]);
      const holes = rows.filter((r) => r.floor === k).flatMap((r) => r.list);
      for (const [a, b] of runs) {
        if (b - a < 0.5) continue;
        beam(F, a, lo + w / 2, b, lo + w / 2, w, o.d + 0.004, c);
        beam(F, a, hi - w / 2, b, hi - w / 2, w, o.d + 0.004, c);
        const inRun = holes.filter((v) => v.u > a && v.u < b).sort((p, r) => p.u - r.u);
        if (q.trim >= 2)
          for (const e of inRun)
            for (const at of [e.y0 - w / 2, e.y1 + w / 2])
              if (at - lo > w * 1.2 && hi - at > w * 1.2)
                beam(F, e.u - e.w / 2 - w, at, e.u + e.w / 2 + w, at, w * 0.8, o.d + 0.002, c);
        // posts: the ends, both sides of each window, and the walls between at `gap`
        const spans = [];
        let from = a + w / 2;
        for (const e of inRun) {
          spans.push([from, e.u - e.w / 2 - w / 2]);
          from = e.u + e.w / 2 + w / 2;
        }
        spans.push([from, b - w / 2]);
        const posts = new Set();
        const rail = lo + (hi - lo) * 0.52;
        spans.forEach(([p, r], i) => {
          if (r - p < -0.02) return;
          const n = max(1, round((r - p) / (o.gap * (q.trim < 2 ? 1.8 : 1))));
          for (let j = 0; j <= n; j++) posts.add(round((p + ((r - p) * j) / n) * 1000) / 1000);
          const end = i === 0 || i === spans.length - 1,
            each = (r - p) / n;
          if (q.trim >= 2 && each > 0.75) {
            for (let j = 0; j < n; j++) {
              const u0 = p + each * j + w / 2,
                u1 = u0 + each - w;
              const x = o.braces === 'x' || (o.braces === 'all' ? false : undefined);
              const here =
                o.braces === 'all' ||
                o.braces === 'x' ||
                (o.braces === 'ends' && end && j % 2 === 0);
              if (here && x) {
                beam(F, u0, lo + w, u1, hi - w, w * 0.7, o.d - 0.004, c);
                beam(F, u1, lo + w, u0, hi - w, w * 0.7, o.d - 0.008, c);
              } else if (here) {
                const up = (i === 0) === j < n / 2;
                beam(F, up ? u1 : u0, lo + w, up ? u0 : u1, hi - w, w * 0.8, o.d - 0.004, c);
              } else if (each > 0.95) beam(F, u0, rail, u1, rail, w * 0.8, o.d, c);
            }
          }
        });
        let last = -9;
        for (const u of [...posts].sort((p, r) => p - r)) {
          if (u - last < w * 1.15 || !free(u, mid)) continue;
          last = u;
          beam(F, u, lo + w, u, hi - w, w, o.d, c);
        }
      }
    });
  }
  /** The frame of a gable: a sill, rails, posts and the rafters along the verge. */
  function timberGable(points, toward, o) {
    const l = hypot(toward[0], toward[2]) || 1,
      n = [toward[0] / l, toward[2] / l],
      along = [n[1], -n[0]];
    const p0 = points[0],
      F = {
        along,
        normal: n,
        P: (u, y, d) => [p0[0] + along[0] * u + n[0] * d, y, p0[2] + along[1] * u + n[1] * d],
      };
    const P = points.map((p) => [(p[0] - p0[0]) * along[0] + (p[2] - p0[2]) * along[1], p[1]]);
    const cuts = (axis, v) => {
      const r = [];
      for (let i = 0; i < P.length; i++) {
        const a = P[i],
          b = P[(i + 1) % P.length];
        if (a[axis] > v === b[axis] > v) continue;
        r.push(a[1 - axis] + ((v - a[axis]) / (b[axis] - a[axis])) * (b[1 - axis] - a[1 - axis]));
      }
      return r.sort((a, b) => a - b);
    };
    const c = tone(o.color, 'trim'),
      w = o.w,
      lo = min(...P.map((p) => p[1])),
      hi = max(...P.map((p) => p[1])),
      ua = min(...P.map((p) => p[0])),
      ub = max(...P.map((p) => p[0]));
    if (hi - lo < 0.9 || ub - ua < 1.2) return;
    beam(F, ua + w * 0.4, lo + w / 2, ub - w * 0.4, lo + w / 2, w, o.d + 0.004, c);
    const step = 1.7 * (q.trim < 2 ? 1.8 : 1);
    for (let y = lo + step; y < hi - 0.7; y += step) {
      const x = cuts(1, y);
      if (x.length > 1) beam(F, x[0], y, x.at(-1), y, w * 0.9, o.d + 0.004, c);
    }
    const mid = (ua + ub) / 2,
      gap = o.gap * (q.trim < 2 ? 1.8 : 1);
    for (let k = 0; k * gap < (ub - ua) / 2; k++)
      for (const s of k ? [-1, 1] : [0]) {
        const u = mid + s * (k - 0.5 * (o.even ? 1 : 0)) * gap,
          y = cuts(0, u);
        if (y.length && y.at(-1) - lo > 0.55) beam(F, u, lo + w, u, y.at(-1) - w * 0.2, w, o.d, c);
      }
    // rafters just inside the verge
    for (let i = 0; i < P.length; i++) {
      const a = P[i],
        b = P[(i + 1) % P.length];
      if (abs(b[0] - a[0]) < 0.3 || abs(b[1] - a[1]) < 0.3) continue;
      const m = hypot(b[0] - a[0], b[1] - a[1]),
        s = [(b[1] - a[1]) / m, -(b[0] - a[0]) / m],
        down = s[1] < 0 ? 1 : -1;
      const off = [s[0] * down * w * 0.55, s[1] * down * w * 0.55];
      beam(F, a[0] + off[0], a[1] + off[1], b[0] + off[0], b[1] + off[1], w, o.d + 0.006, c);
    }
  }

  // ---- roofs --------------------------------------------------------------------------------------
  const ringLoft = (slot, ring, center, layers, color) => {
    for (let j = 0; j + 1 < layers.length; j++) {
      const [ya, ka] = layers[j],
        [yb, kb] = layers[j + 1];
      const at = (p, y, k) => [
        center[0] + (p[0] - center[0]) * k,
        y,
        center[1] + (p[1] - center[1]) * k,
      ];
      for (let i = 0; i < ring.length; i++) {
        const a = ring[i],
          b = ring[(i + 1) % ring.length],
          F = wallFace(a, b);
        const reach = (a[0] - center[0]) * F.normal[0] + (a[1] - center[1]) * F.normal[1];
        poly(slot, [at(a, ya, ka), at(b, ya, ka), at(b, yb, kb), at(a, yb, kb)], color, [
          F.normal[0] * (yb - ya),
          (ka - kb) * reach,
          F.normal[1] * (yb - ya),
        ]);
      }
    }
  };
  const swell = (kind, h, n = max(4, ceil(q.seg / 3))) => {
    const all = swellLayers(kind, h, q.seg < 9 ? 3 : n);
    // Far off, a curved cap keeps its foot, its widest ring, its waist and its tip.
    if (q.seg >= 9 || all.length <= 4) return all;
    const wide = all.reduce((m, p, i) => (p[1] > all[m][1] ? i : m), 0),
      waist = min(all.length - 2, wide + max(1, round((all.length - wide) * 0.45)));
    return [...new Set([0, wide, waist, all.length - 1])].sort((a, b) => a - b).map((i) => all[i]);
  };
  const swellLayers = (kind, h, n) => {
    const steps = (f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
    if (kind === 'dome') return steps((t) => [h * sin((t * PI) / 2), cos((t * PI) / 2)]);
    if (kind === 'saucer') return steps((t) => [h * (1 - (1 - t) * (1 - t)), 1 - t]);
    if (kind === 'pointed') return steps((t) => [h * t, sqrt(max(0, 1 - t ** 2)) * (1 - 0.18 * t)]);
    if (kind === 'onion')
      return [
        [0, 0.78],
        [0.1, 0.98],
        [0.2, 1.1],
        [0.3, 1.14],
        [0.4, 1.08],
        [0.5, 0.92],
        [0.6, 0.68],
        [0.7, 0.42],
        [0.8, 0.22],
        [0.9, 0.09],
        [1, 0.02],
      ]
        .filter((_, i) => q.seg >= 20 || i % 2 === 0)
        .map(([y, k]) => [y * h, k]);
    if (kind === 'bell')
      return [
        [0, 1.08],
        [0.08, 0.95],
        [0.22, 0.78],
        [0.38, 0.7],
        [0.52, 0.6],
        [0.66, 0.42],
        [0.8, 0.22],
        [1, 0.03],
      ].map(([y, k]) => [y * h, k]);
    // A Baroque helm: bulb, waist, lantern, small bulb.
    if (kind === 'baroque')
      return [
        [0, 1.06],
        [0.06, 1.02],
        [0.16, 0.94],
        [0.26, 0.74],
        [0.34, 0.42],
        [0.38, 0.36],
        [0.56, 0.34],
        [0.58, 0.44],
        [0.66, 0.42],
        [0.74, 0.24],
        [0.8, 0.09],
        [1, 0.02],
      ].map(([y, k]) => [y * h, k]);
    if (kind === 'kicked')
      return [
        [0, 1.1],
        [0.09, 0.86],
        [1, 0.01],
      ].map(([y, k]) => [y * h, k]);
    return [
      [0, 1],
      [h, 0.008],
    ];
  };
  const SWELLS = [
    'dome',
    'saucer',
    'pointed',
    'onion',
    'bell',
    'baroque',
    'kicked',
    'cone',
    'spire',
    'pyramid',
  ];

  function finial(x, y, z, h, kind = 'ball', color = tone('gold')) {
    if (!kind || q.bare) return;
    const r = max(0.05, h * 0.045);
    if (kind === 'cross') {
      boxAt('trim', x, y, z, r * 1.5, h, r * 1.5, color);
      boxAt('trim', x, y + h * 0.6, z, h * 0.5, r * 1.5, r * 1.4, color, design.crossDeg ?? 0);
      return;
    }
    rod('trim', [x, y - 0.1, z], [x, y + h, z], r, color, q.seg > 20 ? 6 : 4);
    if (kind === 'ball' || kind === 'crescent')
      turned(
        'trim',
        x,
        z,
        [
          [y + h * 0.28, 0.01],
          [y + h * 0.36, h * 0.09],
          [y + h * 0.44, h * 0.09],
          [y + h * 0.52, 0.01],
        ],
        color,
        max(5, floor(q.seg / 5)),
      );
    if (kind === 'crescent' && q.orn >= 2)
      for (let i = 0; i < 6; i++) {
        const a0 = PI * (0.85 + (i / 6) * 1.3 + 0.35),
          a1 = PI * (0.85 + ((i + 1) / 6) * 1.3 + 0.35),
          R = h * 0.17;
        rod(
          'trim',
          [x + R * cos(a0), y + h + R + R * sin(a0), z],
          [x + R * cos(a1), y + h + R + R * sin(a1), z],
          r * 0.9,
          color,
          4,
        );
      }
    if (kind === 'vane' && q.orn >= 2)
      boxAt('trim', x, y + h * 0.7, z, h * 0.5, h * 0.12, 0.05, color);
  }

  /** Merlons along a closed ring or an open path. */
  function merlons(
    slot,
    ring,
    y,
    { w = 1.1, gap = 0.75, h = 0.9, t = 0.42, closed = true, inset = 0, style = 'square' } = {},
    color,
  ) {
    if (q.orn === 0) return;
    const m = ring.length;
    for (let i = 0; i < (closed ? m : m - 1); i++) {
      const F = wallFace(ring[i], ring[(i + 1) % m]);
      if (F.length < w * 0.8) continue;
      const step = (w + gap) * (q.orn >= 2 ? 1 : q.orn === 1 ? 1.6 : 3);
      const n = max(1, round((F.length + gap) / step)),
        pitch = F.length / n,
        width = (pitch * w) / (w + gap);
      for (let k = 0; k < n; k++) {
        const c = (k + 0.5) * pitch;
        const u0 = c - width / 2,
          u1 = c + width / 2,
          out = -inset,
          back = -t - inset;
        if (style === 'square' || q.orn < 2) {
          block(slot, F, u0, u1, y, y + h, back, out, color, 'u');
          continue;
        }
        // Pointed merlons end in a small pyramid, swallowtails in a notch between two horns.
        const low = y + h * (style === 'pointed' ? 0.62 : 0.58),
          n = outOf(F),
          a = [F.along[0], 0, F.along[1]],
          minus = (v) => v.map((e) => -e);
        block(slot, F, u0, u1, y, low, back, out, color, style === 'pointed' ? 'ut' : 'u');
        const at = (u, yy, d) => V(F, u, yy, d);
        if (style === 'pointed') {
          const tip = at(c, y + h, (out + back) / 2);
          poly(slot, [at(u0, low, out), at(u1, low, out), tip], color, n);
          poly(slot, [at(u0, low, back), at(u1, low, back), tip], color, minus(n));
          poly(slot, [at(u0, low, back), at(u0, low, out), tip], color, minus(a));
          poly(slot, [at(u1, low, back), at(u1, low, out), tip], color, a);
        } else
          for (const [e, s] of [
            [u0, -1],
            [u1, 1],
          ]) {
            const side = s < 0 ? minus(a) : a,
              m = c + s * width * 0.06;
            poly(slot, [at(e, low, out), at(m, low, out), at(e, y + h, out)], color, n);
            poly(slot, [at(e, low, back), at(m, low, back), at(e, y + h, back)], color, minus(n));
            poly(
              slot,
              [at(e, low, out), at(e, low, back), at(e, y + h, back), at(e, y + h, out)],
              color,
              side,
            );
            poly(
              slot,
              [at(m, low, out), at(m, low, back), at(e, y + h, back), at(e, y + h, out)],
              color,
              [-side[0], 1, -side[2]],
            );
          }
      }
    }
  }

  function flatRoof(rings, y, slot, color) {
    if (rings.length === 1) {
      const ring = tidyRing(rings[0], 0.01);
      return sheet(
        slot,
        ring.map((p) => [p[0], y, p[1]]),
        ring.map((p) => [p[0], -p[1]]),
        color,
        [0, 1, 0],
      );
    }
    const solution = solveRoof(rings);
    if (solution) {
      for (const f of roofPolygons(solution, [[0, 0]], y))
        sheet(slot, f.points, f.flat, color, [0, 1, 0]);
      return;
    }
    // Several courts: cut the plain polygon with its holes into triangles.
    const points = rings.flat(),
      holes = rings.slice(1).map((_, i) => rings.slice(0, i + 1).reduce((t, r) => t + r.length, 0)),
      cut = earcut(points.flat(), holes);
    if (!cut.length) return fail('a courtyard roof could not be drawn');
    for (let i = 0; i < cut.length; i += 3)
      poly(
        slot,
        [0, 1, 2].map((k) => [points[cut[i + k]][0], y, points[cut[i + k]][1]]),
        color,
        [0, 1, 0],
      );
  }

  /** The roof of a volume. Returns its height above the eave. */
  /**
   * What one sees looking up under a deep East Asian eave: rafters side by side and, on Chinese and
   * Korean halls, bracket sets that step out from the wall. `a` starts the wall, `d`-`c` is the eave.
   */
  function underEave(F, a, c, d, { base, over, color, rafters, brackets, rise }) {
    const L = F.length,
      at = (p) => (p[0] - a[0]) * F.along[0] + (p[1] - a[1]) * F.along[1],
      from = at(d),
      to = at(c),
      close = q.level === 3,
      paint = typeof rafters === 'string' ? tone(rafters) : shade(color, 0.92),
      n = outOf(F),
      side = [F.along[0], 0, F.along[1]],
      step = close ? 0.45 : 0.9,
      count = max(1, floor((to - from - 0.3) / step)),
      w = close ? 0.06 : 0.09,
      h = 0.13;
    for (let i = 0; i <= count; i++) {
      const u = from + 0.15 + ((to - from - 0.3) * i) / count,
        // Beyond the wall's ends a rafter starts at the hip.
        start = u < 0 ? u / from : u > L ? (u - L) / (to - L) : 0;
      if (start > 0.85) continue;
      const up = rise(min(1, max(0, (u - from) / (to - from)))),
        d0 = over * start,
        d1 = over * 0.96,
        y0 = base + up * start,
        y1 = base + up * 0.96,
        P = (e, y, out) => V(F, u + e, y, out);
      poly(
        'trim',
        [P(-w, y0 - h, d0), P(w, y0 - h, d0), P(w, y1 - h, d1), P(-w, y1 - h, d1)],
        paint,
        [0, -1, 0],
      );
      poly('trim', [P(-w, y1 - h, d1), P(w, y1 - h, d1), P(w, y1, d1), P(-w, y1, d1)], paint, n);
      for (const s of [-1, 1])
        poly(
          'trim',
          [P(s * w, y0 - h, d0), P(s * w, y1 - h, d1), P(s * w, y1, d1), P(s * w, y0, d0)],
          paint,
          side.map((v) => v * s),
        );
    }
    if (!brackets || L < 2) return;
    const s = min(1.15, max(0.55, over * 0.62)),
      sets = max(1, round(L / (close ? 1.7 : 2.6))),
      tint = typeof brackets === 'string' ? tone(brackets) : shade(color, 0.86),
      top = base - h;
    for (let i = 0; i <= sets; i++) {
      const u = (L * i) / sets,
        put = (half, y0, y1, out) =>
          block(
            'trim',
            F,
            u - half * s,
            u + half * s,
            top - y0 * s,
            top - y1 * s,
            0,
            out * s,
            tint,
            'bt',
          );
      if (!close) {
        put(0.5, 0.45, 0.02, 0.45);
        continue;
      }
      put(0.17, 0.86, 0.62, 0.3);
      put(0.48, 0.62, 0.45, 0.26);
      put(0.13, 0.6, 0.42, 0.62);
      put(0.7, 0.42, 0.24, 0.32);
      put(0.14, 0.4, 0.2, 0.95);
    }
    // The beam that carries the rafters' outer third.
    const e = min(over * 0.6, 0.95 * s);
    block('trim', F, -e * 0.7, L + e * 0.7, top - 0.2 * s, top + 0.02, e - 0.1, e + 0.1, tint, 't');
  }

  /** Tiles, slates and shingles need a slope: a level roof beside them is lead or felt. */
  const level = PITCHED.test(landmarkSurfaces(design).roof.graph) ? 'flat' : 'roof';

  const graphOf = (slot) =>
    design.mat?.[slot === 'block' ? 'trim' : slot] ??
    (slot === 'roof' && design.eastern ? 'tile_ceramic' : (SLOTS[slot]?.[1] ?? ''));
  const broken = (design.parts ?? []).some((p) => p.ragged);
  /** Whether a roof has gutters: not on thatch, shakes or logs, not on ruins, not where the design says no. */
  const drains = (r, slot, over) =>
    over >= 0.14 &&
    !broken &&
    !design.eastern &&
    r.gutter !== false &&
    design.gutter !== false &&
    /slate|asphalt|tile_flat|metal|membrane/.test(graphOf(slot)) &&
    !/log|adobe|drywall|rammed|vertical|batten/.test(graphOf('wall'));
  /** A half-round tile end: six sides and the face, from the eave up the slope. */
  function tileEnd(slot, a, b, color, F) {
    const r = 0.075,
      along = [F.along[0], 0, F.along[1]],
      s = sub(b, a),
      l = hypot(...s),
      up = cross(
        along,
        s.map((v) => v / l),
      ),
      sign = up[1] < 0 ? -1 : 1;
    const at = (p, t) => p.map((v, i) => v + r * (cos(t) * along[i] + sin(t) * up[i] * sign));
    const n = 5,
      A = Array.from({ length: n + 1 }, (_, i) => at(a, (PI * i) / n)),
      B = Array.from({ length: n + 1 }, (_, i) => at(b, (PI * i) / n));
    for (let i = 0; i < n; i++) {
      const t = (PI * (i + 0.5)) / n;
      poly(
        slot,
        [A[i], A[i + 1], B[i + 1], B[i]],
        color,
        along.map((v, k) => v * cos(t) + up[k] * sign * sin(t)),
      );
    }
    poly(slot, [...A, at(a, PI * 1.33), at(a, PI * 1.67)], shade(color, 0.85), outOf(F));
  }
  /** How far a roof running on past the wall has sunk below the wall top, `d` metres out. */
  function eaveDip(rings, r, d) {
    const type = r?.type ?? 'flat',
      over = q.bare ? 0 : (r?.over ?? 0.35);
    if (!SLOPED.includes(type) || d >= over - 0.01) return 0;
    let first = tan((r.pitch ?? 38) * RAD);
    if (type === 'mansard' || type === 'gambrel' || type === 'barrel' || type === 'vault')
      first = 2;
    else if (r.rise || type === 'flared' || type === 'irimoya') {
      const solution = solveRoof(rings.map((ring) => tidyRing(ring, 0.02)));
      if (!solution) return 0;
      const reach = roofReach(solution);
      first = (r.rise ?? reach * (type === 'irimoya' ? 0.85 : 0.8)) / reach;
      if (type === 'flared' || type === 'irimoya') first *= 0.45 + 0.55 / max(2, ceil(q.seg / 6));
    }
    return (min(over * first, 0.5) * d) / over;
  }
  /** How steeply the eaves of a volume sink outward, per metre (0: no eaves over a slope). */
  const sinks = new Map();
  function eaveSlope(w) {
    const over = q.bare ? 0 : (w.m.roof?.over ?? 0.35);
    if (w.m.hidden || w.far || w.slab || over < 0.05) return 0;
    if (!SLOPED.includes(w.m.roof?.type)) return 0;
    const key = `${w.id}/${q.seg}`;
    if (!sinks.has(key))
      sinks.set(key, eaveDip([w.outer, ...(w.holes ?? [])], w.m.roof, over / 2) / (over / 2));
    return sinks.get(key);
  }
  /**
   * How much lower a thing outside a wall must sit to stay under the eaves above it, instead of
   * breaking through the slope. `pts` are its corners in plan, `y` its foot and `top` its upper side.
   */
  function underEaves(pts, y, top) {
    let drop = 0;
    for (const w of volumes) {
      if (top <= w.y1 - 0.55 || top > w.y1 + 0.6 || y > w.y1 - 0.1) continue;
      const slope = eaveSlope(w),
        over = w.m.roof?.over ?? 0.35;
      if (!slope) continue;
      let out = 0,
        middle = 0;
      for (const p of pts) {
        if (inside(p, w.outer)) continue;
        let near = Infinity;
        w.outer.forEach((a, i) => {
          const b = w.outer[(i + 1) % w.outer.length],
            dx = b[0] - a[0],
            dz = b[1] - a[1];
          const k = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / max(1e-9, dx * dx + dz * dz),
            c = max(0, min(1, k));
          near = min(near, hypot(p[0] - a[0] - dx * c, p[1] - a[1] - dz * c));
        });
        out = max(out, near);
        middle += near / pts.length;
      }
      if (out < 0.01 || middle > over) continue;
      drop = max(drop, top - (w.y1 - slope * min(out, over) - 0.06));
    }
    // What stands mostly above the slope is meant to: only a part hanging under it is moved.
    return drop > 0.75 * (top - y) || drop > 1 ? 0 : drop;
  }
  const alongEaves = (F, d, y, top) =>
    underEaves(
      [F.P(F.length * 0.3, 0, d), F.P(F.length * 0.7, 0, d)].map((p) => [p[0], p[2]]),
      y,
      top,
    );
  /**
   * The same for a loose board, beam or post, as [foot, height]: what stands on the ground or is tall gets
   * shorter, the rest moves down. Blocks thicker than that are left as they are.
   */
  function underSlope(x, y, z, w, h, d, deg) {
    if (min(w, d) > 0.8) return [y, h];
    const go = turn(deg);
    const drop = underEaves(
      [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([a, b]) => {
        const [u, v] = go((a * w) / 2, (b * d) / 2);
        return [x + u, z + v];
      }),
      y,
      y + h,
    );
    return y < 0.5 || h > 3 ? [y, h - drop] : [y - drop, h];
  }
  /** The highest roof slope over a point, or undefined. */
  function slopeAt(x, z) {
    let best;
    for (const r of roofs)
      for (const f of r.polys) {
        if (f.gable) continue;
        const plan = f.points.map((p) => [p[0], p[2]]);
        if (!inside([x, z], plan)) continue;
        const n = [0, 0, 0],
          m = f.points.length;
        f.points.forEach((a, i) => {
          const b = f.points[(i + 1) % m];
          n[0] += (a[1] - b[1]) * (a[2] + b[2]);
          n[1] += (a[2] - b[2]) * (a[0] + b[0]);
          n[2] += (a[0] - b[0]) * (a[1] + b[1]);
        });
        if (abs(n[1]) < 1e-6) continue;
        const o = f.points[0],
          y = o[1] - (n[0] * (x - o[0]) + n[2] * (z - o[2])) / n[1];
        if (best === undefined || y > best) best = y;
      }
    return best;
  }
  function roofOver(rings, y, r, wallSlot, wallColor, self) {
    const type = r.type ?? 'flat',
      slot = r.slot ?? (type === 'flat' ? level : 'roof'),
      color = tone(
        r.color,
        slot === 'roof2' ? 'roof2' : slot === 'glass' ? 'glass' : slot === 'wall' ? 'wall' : 'roof',
      );
    const outer = rings[0],
      center = r.at ?? centroid(outer);
    if (type === 'none') return 0;
    if (type === 'flat') {
      const p = r.parapet ?? 0,
        t = r.thick ?? 0.32;
      if (p > 0.05) {
        for (const ring of rings) {
          const inner = grow(ring, -t),
            m = ring.length;
          for (let i = 0; i < m; i++) {
            const j = (i + 1) % m,
              F = wallFace(ring[i], ring[j]);
            const n = outOf(F),
              at = (from, to, t) => [
                from[0] + (to[0] - from[0]) * t,
                from[1] + (to[1] - from[1]) * t,
              ];
            // Without windows the wall of a storey set flush on this one has a color of its own, so the
            // parapet stops beside it: the longest free stretch stays, and where it is cheap its twin.
            let runs = q.win ? [[0, 1]] : open(F, F.length, y + p / 2, undefined, -0.05);
            if (runs.length > 1) {
              const long = max(...runs.map(([t0, t1]) => t1 - t0));
              runs = runs.filter(([t0, t1]) => t1 - t0 > long * 0.95).slice(0, q.bare ? 2 : 1);
            }
            for (const [t0, t1] of runs) {
              const whole = t0 === 0 && t1 === 1,
                a = whole ? ring[i] : at(ring[i], ring[j], t0),
                b = whole ? ring[j] : at(ring[i], ring[j], t1),
                c = whole ? inner[j] : at(inner[i], inner[j], t1),
                d = whole ? inner[i] : at(inner[i], inner[j], t0);
              poly(
                wallSlot,
                [
                  [a[0], y, a[1]],
                  [b[0], y, b[1]],
                  [b[0], y + p, b[1]],
                  [a[0], y + p, a[1]],
                ],
                wallColor,
                n,
              );
              if (q.bare) continue;
              poly(
                wallSlot,
                [
                  [d[0], y, d[1]],
                  [c[0], y, c[1]],
                  [c[0], y + p, c[1]],
                  [d[0], y + p, d[1]],
                ],
                wallColor,
                n.map((v) => -v),
              );
              poly(
                'trim',
                [
                  [a[0], y + p, a[1]],
                  [b[0], y + p, b[1]],
                  [c[0], y + p, c[1]],
                  [d[0], y + p, d[1]],
                ],
                tone(r.coping, 'trim'),
                [0, 1, 0],
              );
            }
          }
          if (r.crenel)
            merlons(
              wallSlot,
              ring,
              y + p,
              { t, ...(r.crenel === true ? {} : r.crenel) },
              wallColor,
            );
          else if (q.trim >= 2 && r.copingOut !== 0)
            moulding(
              'trim',
              ring,
              y + p,
              [
                [0, -0.16],
                [0.07, -0.16],
                [0.07, -0.02],
                [0, 0.0],
              ],
              tone(r.coping, 'trim'),
              { top: false },
            );
        }
      }
      flatRoof(
        rings.map((ring) => (p > 0.05 && !q.bare ? grow(ring, -t) : ring)),
        y + (p > 0.05 ? 0.02 : 0),
        slot,
        color,
      );
      return p;
    }
    if (SWELLS.includes(type)) {
      const span = min(...outer.map((p) => hypot(p[0] - center[0], p[1] - center[1])));
      const rise = r.rise ?? span * (type === 'dome' ? 1 : type === 'spire' ? 4 : 1.2);
      const over = 1 + (r.over ?? 0.12) / max(0.5, span);
      const layers = swell(type === 'spire' || type === 'pyramid' ? 'cone' : type, rise).map(
        ([h, k]) => [y + h, k * (type === 'onion' ? 1 : over)],
      );
      if (over > 1 && type !== 'onion')
        ringLoft(
          'trim',
          outer,
          center,
          [
            [y - 0.12, 0.985],
            [y - 0.12, over],
            [y, over],
          ],
          tone(r.trim, 'trim'),
        );
      ringLoft(slot, outer, center, layers, color);
      if (r.ribs && q.roof >= 1)
        for (const p of outer) {
          for (let j = 0; j + 1 < layers.length; j++) {
            const at = ([yy, k]) => [
              center[0] + (p[0] - center[0]) * k * 1.012,
              yy,
              center[1] + (p[1] - center[1]) * k * 1.012,
            ];
            rod(
              'trim',
              at(layers[j]),
              at(layers[j + 1]),
              max(0.05, span * 0.02),
              tone(r.ribs === true ? 'trim' : r.ribs),
              4,
            );
          }
        }
      if (r.finial !== false)
        finial(
          center[0],
          y + rise - 0.05,
          center[1],
          r.finialH ?? max(0.6, rise * 0.12),
          r.finial ?? 'ball',
        );
      return rise;
    }
    if (type === 'shed') {
      // One plane, low at its downhill wall; `down` is the way the water runs, degrees.
      if (r.down !== undefined && !Number.isFinite(r.down))
        throw Error('shed roof: down takes degrees');
      const deg = r.down ?? longAxis(outer).deg + 90,
        dir = [cos(deg * RAD), sin(deg * RAD)];
      const along = outer.map((p) => p[0] * dir[0] + p[1] * dir[1]),
        lo = max(...along),
        hi = min(...along);
      const rise = r.rise ?? (lo - hi) * tan((r.pitch ?? 15) * RAD);
      const over = r.over ?? 0.3;
      const h = (p) => ((lo - (p[0] * dir[0] + p[1] * dir[1])) / max(0.1, lo - hi)) * rise;
      const wide = grow(outer, over);
      const n = [dir[0] * rise, lo - hi, dir[1] * rise];
      sheet(
        slot,
        wide.map((p) => [p[0], y + h(p) + 0.14, p[1]]),
        wide.map((p) => [p[0], -p[1]]),
        color,
        n,
      );
      sheet(
        'trim',
        wide.map((p) => [p[0], y + h(p), p[1]]),
        wide.map((p) => [p[0], -p[1]]),
        tone(r.trim, 'trim'),
        n.map((v) => -v),
      );
      for (let i = 0; i < wide.length; i++) {
        const a = wide[i],
          b = wide[(i + 1) % wide.length],
          F = wallFace(a, b);
        poly(
          'trim',
          [
            [a[0], y + h(a), a[1]],
            [b[0], y + h(b), b[1]],
            [b[0], y + h(b) + 0.14, b[1]],
            [a[0], y + h(a) + 0.14, a[1]],
          ],
          tone(r.trim, 'trim'),
          outOf(F),
        );
        const c = outer[i],
          d = outer[(i + 1) % outer.length];
        poly(
          wallSlot,
          [
            [c[0], y, c[1]],
            [d[0], y, d[1]],
            [d[0], y + h(d), d[1]],
            [c[0], y + h(c), c[1]],
          ],
          wallColor,
          outOf(F),
        );
      }
      return rise;
    }
    if (type === 'irimoya') {
      // Hip-and-gable: a flared hip cut off part way up, with a gabled roof standing on it.
      const solved = solveRoof(
        [tidyRing(outer, 0.02)],
        tidyRing(outer, 0.02).map(() => 1),
      );
      const reach = solved ? roofReach(solved) : 0,
        share = 1 - (r.gablet ?? 0.45),
        whole = r.rise ?? reach * 0.85,
        cut = whole * (0.45 * share + 0.55 * share * share);
      const inner = grow(outer, -reach * share);
      if (reach > 0.8 && abs(planArea(inner)) > 1) {
        roofOver(
          rings,
          y,
          { ...r, type: 'flared', rise: whole, top: cut },
          wallSlot,
          wallColor,
          self,
        );
        roofOver(
          [inner],
          y + cut - 0.03,
          {
            ...r,
            type: 'gable',
            rise: whole - cut,
            top: undefined,
            over: 0.12,
            lift: 0,
            maxGable: 99,
            vergeOut: r.vergeOut ?? 0.45,
          },
          wallSlot,
          r.gableColor ? tone(r.gableColor) : wallColor,
          self,
        );
        return whole;
      }
      return roofOver(rings, y, { ...r, type: 'flared' }, wallSlot, wallColor, self);
    }
    // Everything else is the solved roof with a profile.
    const ringed = rings.map((ring) => tidyRing(ring, 0.02));
    const all = ringed.flatMap((ring) =>
      ring.map((p, i) => ({ F: wallFace(p, ring[(i + 1) % ring.length]), ring, i })),
    );
    const gabled = ['gable', 'barrel', 'gambrel', 'halfhip'].includes(type);
    const weights = all.map(() => 1);
    if (Array.isArray(r.gables)) {
      if (ringed[0].length !== outer.length) fail('gable edges need a tidy outline');
      for (const i of r.gables) weights[i] = 0;
    } else if (gabled) {
      const deg = r.dir ?? longAxis(ringed[0]).deg,
        d = [cos(deg * RAD), sin(deg * RAD)];
      const first = ringed[0].length;
      all.slice(0, first).forEach(({ F, ring, i }, k) => {
        const m = ring.length;
        const prev = wallFace(ring[(i + m - 1) % m], ring[i]),
          next = wallFace(ring[(i + 1) % m], ring[(i + 2) % m]);
        const bend = (A, B) => A.along[0] * B.along[1] - A.along[1] * B.along[0];
        // An end wall: both corners stick out, and both neighbours run back beside it.
        const end = bend(prev, F) < -0.5 && bend(F, next) < -0.5;
        const across = abs(F.along[0] * d[0] + F.along[1] * d[1]) < 0.5;
        if (end && (ring.length === 4 ? across : F.length < (r.maxGable ?? 16))) weights[k] = 0;
      });
      // Two gables side by side leave a corner with nothing to lean on.
      for (let k = 0; k < first; k++) if (!weights[k] && !weights[(k + 1) % first]) weights[k] = 1;
    }
    const solution = solveRoof(ringed, weights);
    if (!solution) {
      flatRoof(rings, y, slot, color);
      return 0;
    }
    const reach = roofReach(solution);
    const slope = r.rise ? r.rise / reach : tan((r.pitch ?? 38) * RAD);
    let rise = min(reach * slope, r.max ?? Infinity);
    let profile = [
      [0, 0],
      [rise / slope, rise],
    ];
    if (type === 'mansard' || type === 'gambrel') {
      const run = min(reach * 0.4, r.lower ?? 1.3),
        high = r.lowerRise ?? run * 2.6,
        rest = reach - run,
        crown = r.deck === true ? 0 : min(rest * tan((r.upper ?? 16) * RAD), r.crown ?? Infinity);
      profile = [
        [0, 0],
        [run, high],
        ...(crown > 0.05
          ? [[run + rest * (crown / (rest * tan((r.upper ?? 16) * RAD))), high + crown]]
          : []),
      ];
      rise = high + crown;
    } else if (type === 'barrel' || type === 'vault') {
      rise = r.rise ?? reach;
      const n = max(3, ceil(q.seg / 4));
      profile = Array.from({ length: n + 1 }, (_, i) => {
        const a = ((i / n) * PI) / 2;
        return [reach * (1 - cos(a)), rise * sin(a)];
      });
    } else if (type === 'flared') {
      // East Asian and bell-cast roofs: shallow at the eave, steeper toward the ridge.
      rise = r.rise ?? reach * 0.8;
      const n = max(2, ceil(q.seg / 6));
      profile = Array.from({ length: n + 1 }, (_, i) => [
        (reach * i) / n,
        rise * (0.45 * (i / n) + 0.55 * (i / n) ** 2),
      ]);
    }
    if (r.top && r.top < rise)
      profile = [...profile.filter((p) => p[1] < r.top), ...[[cutAt(profile, r.top), r.top]]];
    const polys = roofPolygons(solution, profile, y);
    const over = q.bare ? 0 : (r.over ?? 0.35),
      first = profile[1]
        ? (profile[1][1] - profile[0][1]) / max(1e-6, profile[1][0] - profile[0][0])
        : 0;
    const drop = min(over * first, 0.5),
      thick = r.thick ?? 0.16;
    for (const f of polys) {
      const line = solution.lines[f.edge],
        toward = [line.n[0] * -1, 0.6, line.n[1]];
      if (f.gable) {
        sheet(wallSlot, f.points, f.plane, wallColor, [-line.n[0], 0, line.n[1]]);
        if (r.timber) timberGable(f.points, [-line.n[0], 0, line.n[1]], r.timber);
      } else
        sheet(
          f.deck && slot === 'roof' ? level : slot,
          f.points,
          f.flat,
          f.deck && r.deckColor ? tone(r.deckColor) : color,
          f.deck ? [0, 1, 0] : toward,
        );
    }
    // Eaves: the slope runs on past the wall, with a board and a soffit under it.
    let k0 = 0;
    for (const ring of ringed) {
      const m = ring.length;
      const spread = (reach) =>
        ring.map((p, i) => {
          const wi = weights[k0 + ((i + m - 1) % m)],
            wo = weights[k0 + i];
          const A = wallFace(ring[(i + m - 1) % m], p),
            B = wallFace(p, ring[(i + 1) % m]);
          const da = wi ? reach : 0,
            db = wo ? reach : 0;
          const det = A.normal[0] * B.normal[1] - A.normal[1] * B.normal[0];
          if (abs(det) < 0.12)
            return [p[0] + A.normal[0] * max(da, db), p[1] + A.normal[1] * max(da, db)];
          const x = (da * B.normal[1] - db * A.normal[1]) / det,
            z = (A.normal[0] * db - B.normal[0] * da) / det;
          const l = hypot(x, z),
            s = l > reach * 2.4 ? (reach * 2.4) / l : 1;
          return [p[0] + x * s, p[1] + z * s];
        });
      const wide = spread(over),
        gutter = q.roof >= 4 && drains(r, slot, over) ? spread(over + 0.12) : undefined;
      for (let i = 0; i < m; i++) {
        if (!weights[k0 + i] || over < 0.02) continue;
        const j = (i + 1) % m,
          a = ring[i],
          b = ring[j],
          c = wide[j],
          d = wide[i],
          F = wallFace(a, b),
          n = outOf(F),
          t = tone(r.trim, 'trim');
        // Swept eaves rise toward the corners that stick out.
        const juts = (k) => {
          const A = wallFace(ring[(k + m - 1) % m], ring[k]),
            B = wallFace(ring[k], ring[(k + 1) % m]);
          return A.along[0] * B.along[1] - A.along[1] * B.along[0] < -0.2;
        };
        const lift = q.roof >= 1 ? (r.lift ?? (type === 'flared' ? over * 0.42 : 0)) : 0,
          la = lift && juts(i) ? lift : 0,
          lb = lift && juts(j) ? lift : 0,
          parts = la || lb ? max(2, ceil(q.seg / 5)) : 1;
        const curl = (k) =>
          la * Math.pow(max(0, 1 - 2 * k), 2.4) + lb * Math.pow(max(0, 2 * k - 1), 2.4);
        const mix = (p, w2, k, h) => [p[0] + (w2[0] - p[0]) * k, h, p[1] + (w2[1] - p[1]) * k];
        for (let e = 0; e < parts; e++) {
          const k = e / parts,
            g = (e + 1) / parts,
            hk = y - drop + curl(k),
            hg = y - drop + curl(g);
          poly(
            slot,
            [mix(a, b, k, y), mix(a, b, g, y), mix(d, c, g, hg), mix(d, c, k, hk)],
            color,
            [n[0] * drop, over, n[2] * drop],
          );
          poly(
            'trim',
            [
              mix(d, c, k, hk),
              mix(d, c, g, hg),
              mix(d, c, g, hg - thick),
              mix(d, c, k, hk - thick),
            ],
            t,
            n,
          );
          poly(
            'trim',
            [
              mix(a, b, k, y - drop - thick),
              mix(a, b, g, y - drop - thick),
              mix(d, c, g, hg - thick),
              mix(d, c, k, hk - thick),
            ],
            shade(t, 0.8),
            [0, -1, 0],
          );
        }
        if (type === 'flared' && (r.rafters ?? design.eastern) && over >= 0.6 && q.trim >= 4)
          underEave(F, a, c, d, {
            base: y - drop - thick,
            over,
            color: t,
            rafters: r.rafters,
            brackets: r.brackets ?? design.brackets ?? design.eastern === 'cn',
            // Straight pieces between the corners of the drawn edge, as the soffit has them.
            rise: (k) => {
              const e = min(parts - 1, floor(k * parts)),
                u = k * parts - e;
              return curl(e / parts) * (1 - u) + curl((e + 1) / parts) * u;
            },
          });
        if (q.roof >= 4 && ROUND_TILE.test(graphOf(slot)) && r.tileEnds !== false && over > 0.05) {
          // The round ends of the cover tiles along the eave.
          const run = hypot(c[0] - d[0], c[1] - d[1]),
            count = floor(run / 0.3),
            up = [(a[0] - d[0]) / over, (a[1] - d[1]) / over];
          for (let e = 0; e < count; e++) {
            const k = (e + 0.5) / count,
              piece = min(parts - 1, floor(k * parts)),
              f = k * parts - piece;
            const h =
                y - drop + curl(piece / parts) * (1 - f) + curl((piece + 1) / parts) * f + 0.02,
              x = d[0] + (c[0] - d[0]) * k,
              z = d[1] + (c[1] - d[1]) * k;
            const back = min(over, 0.45),
              l = (over * n[0] + 0 * up[0]) / over,
              w = (over * n[2] + 0 * up[1]) / over;
            tileEnd(
              slot,
              [x + l * 0.04, h - (0.04 * drop) / over, z + w * 0.04],
              [x - l * back, h + (back * drop) / over, z - w * back],
              color,
              F,
            );
          }
        }
        if (gutter) {
          // A gutter along the board, and a pipe down the wall at each outer corner.
          const g0 = gutter[i],
            g1 = gutter[j],
            hi = y - drop - 0.01,
            lo = hi - 0.11,
            gc = tone(
              r.gutterColor ??
                design.gutterColor ??
                (BOARDED.test(graphOf(wallSlot)) ? undefined : '4d5154'),
              'trim',
            );
          const P = (p, h) => [p[0], h, p[1]];
          poly(sleek, [P(g0, lo), P(g1, lo), P(g1, hi), P(g0, hi)], gc, n);
          poly(sleek, [P(d, lo - 0.02), P(c, lo - 0.02), P(g1, lo), P(g0, lo)], gc, [0, -1, 0]);
          poly(
            sleek,
            [P(d, hi - 0.03), P(c, hi - 0.03), P(g1, hi - 0.03), P(g0, hi - 0.03)],
            shade(gc, 0.45),
            [0, 1, 0],
          );
          const low = volumes[self]?.y0;
          if (low !== undefined && F.length > 3)
            for (const [at, corner] of [
              [0.24, juts(i)],
              [F.length - 0.24, juts(j) && !weights[k0 + j]],
            ]) {
              if (!corner) continue;
              const free = (h) =>
                open(F, F.length, h, self).some(
                  ([e0, e1]) => at / F.length > e0 && at / F.length < e1,
                );
              const head = lo - max(0.2, over * 0.6);
              let end = head;
              while (end > low + 0.3 && free(end - 0.3)) end -= 0.3;
              if (end > low + 0.3 && head - end < 1.2) continue;
              if (end <= low + 0.3) end = low - 0.1;
              const top = F.P(at, lo, over + 0.05),
                bend = F.P(at, head, 0.12),
                foot = F.P(at, end, 0.12);
              rod(sleek, top, bend, 0.045, gc, 6);
              rod(sleek, bend, foot, 0.045, gc, 6);
            }
        }
        // A hip ridge runs out over the corner.
        if (type === 'flared' && design.eastern && q.roof >= 2 && r.caps !== false && la)
          rod(
            slot,
            [a[0], y + 0.04, a[1]],
            [d[0], y - drop + la + 0.04, d[1]],
            0.13,
            ridgeTone(r),
            4,
          );
        // Hip tiles reach the corner of the eave.
        if (
          type !== 'flared' &&
          q.roof >= 2 &&
          r.caps !== false &&
          over > 0.1 &&
          m <= 24 &&
          weights[k0 + ((i + m - 1) % m)] &&
          juts(i)
        )
          rod(slot, [a[0], y, a[1]], [d[0], y - drop, d[1]], 0.11, ridgeTone(r), 4);
        // The eave's open end where a gable stands beside it.
        for (const [k, p, w2, s] of [
          [(i + m - 1) % m, a, d, -1],
          [j, b, c, 1],
        ])
          if (!weights[k0 + k])
            poly(
              'trim',
              [
                [p[0], y, p[1]],
                [w2[0], y - drop, w2[1]],
                [w2[0], y - drop - thick, w2[1]],
                [p[0], y - drop - thick, p[1]],
              ],
              t,
              [F.along[0] * s, 0, F.along[1] * s],
            );
      }
      k0 += m;
    }
    // Gable edges: a board or a raised coping along each slope.
    const verge = r.verge ?? 'board';
    if (verge !== 'none' && !q.bare)
      for (const f of polys) {
        if (!f.gable) continue;
        const line = solution.lines[f.edge],
          n = [-line.n[0], 0, line.n[1]];
        const w = verge === 'coped' ? 0.36 : (r.vergeOut ?? 0.22),
          up = verge === 'coped' ? 0.42 : 0.08,
          down = verge === 'coped' ? 0 : 0.2;
        const vs = verge === 'coped' ? wallSlot : 'trim',
          vc = verge === 'coped' ? wallColor : tone(r.trim, 'trim');
        const inD = verge === 'coped' ? 0.3 : 0.02,
          outD = verge === 'coped' ? 0.06 : w;
        const shift = (p, d, dy) => [p[0] + n[0] * d, p[1] + dy, p[2] + n[2] * d];
        if (verge === 'stepped') {
          const pts = f.points,
            ys = pts.map((p) => p[1]),
            top = max(...ys),
            steps = r.steps ?? max(4, round((top - y) / 0.9));
          const base = pts.filter((p) => p[1] < y + 0.01);
          if (base.length < 2) continue;
          const F = wallFace([base[0][0], base[0][2]], [base.at(-1)[0], base.at(-1)[2]]),
            G =
              F.normal[0] * n[0] + F.normal[1] * n[2] > 0
                ? F
                : wallFace([base.at(-1)[0], base.at(-1)[2]], [base[0][0], base[0][2]]);
          const L = G.length;
          for (let s = 0; s < steps; s++) {
            const half = (L / 2) * (1 - s / steps);
            block(
              wallSlot,
              G,
              L / 2 - half,
              L / 2 + half,
              y + ((top - y) * s) / steps,
              y + ((top - y) * (s + 1)) / steps + 0.35,
              -0.4,
              0.05,
              wallColor,
              'u',
            );
            if (q.trim >= 3)
              for (const sgn of [-1, 1]) {
                const e = L / 2 + sgn * half,
                  g = L / 2 + sgn * (half - L / 2 / steps),
                  yy = y + ((top - y) * (s + 1)) / steps + 0.35;
                block(
                  'trim',
                  G,
                  min(e, g) - 0.05,
                  max(e, g) + 0.05,
                  yy,
                  yy + 0.1,
                  -0.45,
                  0.1,
                  tone('trim'),
                );
              }
          }
          continue;
        }
        for (let i = 0; i < f.points.length; i++) {
          const a = f.points[i],
            b = f.points[(i + 1) % f.points.length];
          if (abs(a[1] - b[1]) < 0.02 && a[1] < y + 0.02) continue;
          if (a[1] < y + 0.02 && b[1] < y + 0.02) continue;
          const A = shift(a, outD, up),
            B = shift(b, outD, up),
            C = shift(b, outD, -down),
            D = shift(a, outD, -down);
          poly(vs, [A, B, C, D], vc, n);
          poly(
            vs,
            [A, B, shift(b, -inD, up), shift(a, -inD, up)],
            verge === 'coped' ? tone('trim') : color,
            [0, 1, 0],
          );
          poly(
            vs,
            [shift(a, -inD, up), shift(b, -inD, up), shift(b, -inD, -0.02), shift(a, -inD, -0.02)],
            vc,
            n.map((v) => -v),
          );
          if (down > 0)
            poly(vs, [D, C, shift(b, 0, -down), shift(a, 0, -down)], shade(vc, 0.8), [0, -1, 0]);
        }
      }
    // Ridge and hip tiles.
    if (q.roof >= 2 && r.caps !== false) {
      const seen = new Map(),
        slopes = polys.filter((f) => !f.gable && !f.deck);
      const cap = ridgeTone(r);
      for (const f of slopes)
        for (let i = 0; i < f.points.length; i++) {
          const a = f.points[i],
            b = f.points[(i + 1) % f.points.length];
          if (hypot(...sub(a, b)) < 0.4 || (a[1] < y + 0.02 && b[1] < y + 0.02)) continue;
          const key = [a, b]
            .map((p) => p.map((v) => round(v * 20)).join())
            .sort()
            .join('|');
          const c = f.points.reduce(
            (s, p) => s.map((v, k) => v + p[k] / f.points.length),
            [0, 0, 0],
          );
          const other = seen.get(key);
          if (other) {
            // Valleys sink and a swept slope bends inward; only edges that stand out carry tiles.
            const away = sub(c, a),
              n = other.normal;
            if ((away[0] * n[0] + away[1] * n[1] + away[2] * n[2]) / hypot(...away) < -0.05)
              rod(slot, a, b, 0.11, cap, 4);
          } else {
            let normal = [0, 0, 0];
            for (let k = 1; k + 1 < f.points.length; k++)
              normal = cross(sub(f.points[k], f.points[0]), sub(f.points[k + 1], f.points[0])).map(
                (v, axis) => v + normal[axis],
              );
            const l = hypot(...normal) * (normal[1] < 0 ? -1 : 1);
            seen.set(key, { normal: normal.map((v) => v / l) });
          }
        }
    }
    if (r.crest && q.orn >= 2) {
      const top = max(...polys.flatMap((f) => f.points.map((p) => p[1])));
      const pts = polys.flatMap((f) => f.points).filter((p) => p[1] > top - 0.02);
      const a = pts.reduce((m, p) => (p[0] + p[2] < m[0] + m[2] ? p : m), pts[0]),
        b = pts.reduce(
          (m, p) => (hypot(p[0] - a[0], p[2] - a[2]) > hypot(m[0] - a[0], m[2] - a[2]) ? p : m),
          a,
        );
      const L = hypot(b[0] - a[0], b[2] - a[2]);
      if (L > 1) {
        const F = facade([a[0], a[2]], [b[0] - a[0], b[2] - a[2]]),
          n = round(L / 0.5);
        for (let i = 0; i < n; i++)
          block(
            'trim',
            F,
            (L * (i + 0.2)) / n,
            (L * (i + 0.8)) / n,
            top,
            top + (i % 2 ? 0.35 : 0.55),
            -0.05,
            0.05,
            tone(r.crest === true ? 'metal' : r.crest),
            'u',
          );
      }
    }
    roofs.push({
      self,
      polys,
      solution,
      profile,
      y,
      slope: first,
      slot,
      color,
      trim: r.trim,
      wallSlot,
      wallColor,
    });
    return rise;
  }
  const cutAt = (profile, h) => {
    for (let i = 1; i < profile.length; i++)
      if (profile[i][1] >= h) {
        const [a, ha] = profile[i - 1],
          [b, hb] = profile[i];
        return a + ((h - ha) / (hb - ha)) * (b - a);
      }
    return profile.at(-1)[0];
  };
  const roofs = [];

  // ---- volumes ------------------------------------------------------------------------------------
  const volumes = (design.masses ?? []).map((m, id) => {
    // A shape written straight into the volume (`ring`, `rect`, …) counts as its `of`.
    const shape = m.of ?? (m.ring || m.rect || m.circle || m.apse ? m : undefined);
    const o = outline(shape, (m.grow ?? 0) + (m.y || m.hidden ? 0 : id * 0.045));
    const y0 = m.y ?? 0;
    return { m, id, y0, y1: y0 + m.h, ...o };
  });
  for (const v of volumes) v.far = (v.m.near ?? 0) > q.level;
  if (ground) seatVolumes(volumes);
  for (const v of volumes)
    if (!v.m.ghost && !v.m.hidden && !v.far && !v.slab)
      solids.push({
        seat: v.seat,
        id: v.id,
        ring: v.outer,
        y0: v.y0 - (v.m.y ? 0.2 : bury + 1),
        y1: v.y1 + (v.m.roof?.rise ?? 0) * 0.4,
      });
  /**
   * Volumes that touch share one lift unless the ground between them falls far; long thin ones (ramparts, curtain walls)
   * follow the slope; thin lawns and yards on uneven ground are left to the terrain.
   */
  function seatVolumes(list) {
    for (const v of list) {
      const rings = [v.outer, ...v.holes],
        size = rings.reduce((t, ring, i) => t + (i ? -1 : 1) * abs(planArea(ring)), 0),
        length = rings.reduce(
          (t, ring) =>
            t +
            ring.reduce(
              (k, p, i) =>
                k +
                hypot(p[0] - ring[(i + 1) % ring.length][0], p[1] - ring[(i + 1) % ring.length][1]),
              0,
            ),
          0,
        );
      const spots = along(v.outer)
        .map((p) => land(...p))
        .sort((a, b) => a - b);
      v.low = spots[0];
      v.size = size;
      v.lift = spots[floor(spots.length * 0.6)];
      const uneven = spots.at(-1) - spots[0];
      v.thin = !v.m.y && uneven > 1 && (2 * size) / length < 7 && length > 60;
      v.slab = !v.m.y && !v.thin && v.m.h < 0.65 && size > 150 && uneven > 0.6;
      v.root = v;
    }
    const find = (v) => (v.root === v ? v : find(v.root));
    for (const a of list)
      for (const b of list) {
        if (a.id >= b.id || a.slab || b.slab || find(a) === find(b)) continue;
        const [small, large] = a.size < b.size ? [a, b] : [b, a];
        const wide = grow(large.outer, 0.35);
        const shared = along(small.outer, 2).filter((p) => inside(p, wide)).length;
        if (!shared) continue;
        const over = a.m.y || b.m.y || a.m.hidden || b.m.hidden;
        if (!over && (a.thin || b.thin || abs(a.lift - b.lift) > 4)) continue;
        if (over && large.thin) small.thin = true;
        else find(b).root = find(a);
      }
    const groups = new Map();
    for (const v of list) {
      const root = find(v),
        g = groups.get(root) ?? groups.set(root, { seat: {}, sum: 0, size: 0 }).get(root);
      if (!v.m.y && !v.slab) {
        g.sum += v.lift * v.size;
        g.size += v.size;
      }
      v.group = g;
    }
    for (const v of list) {
      const { seat: s, sum, size } = v.group;
      s.lift ??= size ? sum / size : v.lift;
      v.seat = v.thin ? { shear: true } : s;
      v.deep = v.thin ? 0.8 : max(0, s.lift - v.low);
    }
  }
  /** Openings and steps with `at` and no `mass` stand on a face of their own, looking toward `deg`. */
  const free = (f) =>
    Array.isArray(f.at) &&
    f.mass === undefined &&
    f.edge === undefined &&
    ['door', 'portal', 'window', 'rose', 'steps'].includes(f.t);
  const edgeFrame = (feature) => {
    if (free(feature)) {
      const F = frameAt(...feature.at, feature.deg ?? design.deg ?? 0);
      return { v: { id: 'free', m: {}, y0: 0, y1: 9 }, F, e: 0, L: F.length ?? 0, u: 0 };
    }
    const v = volumes[feature.mass ?? 0] ?? fail(`missing volume ${feature.mass}`);
    const e = feature.edge ?? design.front ?? 0,
      ring = v.outer;
    if (e >= ring.length) fail(`volume ${feature.mass ?? 0} has no edge ${e}`);
    const F = wallFace(ring[e], ring[(e + 1) % ring.length]);
    return { v, F, e, L: F.length, u: feature.x ?? F.length * (feature.u ?? 0.5) };
  };
  const listEdges = (feature) => {
    if (feature.edges === 'all')
      return (volumes[feature.mass ?? 0] ?? fail('missing volume')).outer.map((_, i) => i);
    return feature.edges ?? [feature.edge ?? design.front ?? 0];
  };
  // Doors, porticoes and bays clear the windows behind them.
  for (const f of design.parts ?? []) {
    if (!['door', 'portal', 'bay', 'rose', 'clock', 'relief', 'clear', 'gate'].includes(f.t))
      continue;
    if (free(f)) continue;
    const { v, u, e } = edgeFrame(f);
    const w = f.w ?? (f.r ? f.r * 2 : 1.6);
    const y0 = v.y0 + (f.y ?? 0) - (f.r ?? 0);
    taken.push({
      self: v.id,
      edge: e,
      u0: u - w / 2 - 0.25,
      u1: u + w / 2 + 0.25,
      y0,
      y1: y0 + (f.h ?? (f.r ? f.r * 2 : 2.6)) + 0.2,
    });
  }

  // An upper storey drawn a little above the one it stands on gets its walls carried down to that
  // storey's wall top, so no slit of sky shows between its foot and the lower roof. Over a sloping roof
  // that closes any gap; over a flat one only a slit, since a higher gap there is an open gallery or
  // belfry on posts. `stack: false` leaves such slits open, `stack: true` closes every gap below 9 m.
  const stacked = new Map();
  if (design.stack !== false) {
    const onRing = (p, ring) =>
      inside(p, ring) ||
      ring.some((a, i) => {
        const b = ring[(i + 1) % ring.length];
        const dx = b[0] - a[0],
          dz = b[1] - a[1];
        const s = max(
          0,
          min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz || 1)),
        );
        return hypot(p[0] - a[0] - dx * s, p[1] - a[1] - dz * s) < 0.4;
      });
    for (const v of volumes) {
      if (!v.m?.y || v.m.hidden || v.slab) continue;
      let foot = -Infinity,
        under;
      for (const w of volumes)
        if (w !== v && !w.m?.hidden && !w.slab && w.y0 < v.y0 - 0.01)
          if (w.y1 > foot && v.outer.every((p) => onRing(p, w.outer))) {
            foot = w.y1;
            under = w;
          }
      if (foot > v.y0 - 0.02) continue; // it stands on the storey below
      const flat = (under?.m?.roof?.type ?? 'flat') === 'flat';
      // An eave or gallery wider than the core it stands on stays as drawn.
      const core = volumes.some(
        (w) =>
          w !== v &&
          !w.m?.hidden &&
          w.y1 > foot + 0.3 &&
          w.y0 < v.y0 - 0.3 &&
          w.outer.every((p) => inside(p, v.outer)),
      );
      if (core) continue;
      if (v.y0 - foot < (design.stack === true || !flat ? 9 : 1.7)) {
        stacked.set(v.id, v.y0 - foot + 0.05);
        design.stackReport?.push([v.id, v.y0, v.y0 - foot, v.outer]);
      }
    }
  }
  const isPodium = ({ m, y0, y1 }) =>
    (m?.slot === 'base' ? y1 - y0 <= 2.6 : y1 - y0 <= 1.2 && y0 <= 0.5) &&
    (m?.roof?.type ?? 'flat') === 'flat';
  for (const v of volumes) {
    const { m, id, y0, y1, outer, holes } = v;
    // A hidden volume only lends its edges to parts, such as an arcade round a smaller hall.
    if (m.hidden || v.far || v.slab) {
      v.rise = 0;
      continue;
    }
    sitOn(v);
    const slot = m.slot ?? 'wall',
      color = tone(m.color, slot in TONES ? slot : 'wall');
    const rings = [outer, ...holes];
    const skip = new Set(m.skip ?? []);
    const low = m.y ? y0 - (stacked.get(id) ?? 0) : y0 - bury;
    const storeys = m.floors ?? max(1, round(m.h / 3.8));
    rings.forEach((ring, r) => {
      ring.forEach((p, i) => {
        if (r === 0 && skip.has(i)) return;
        const F = wallFace(p, ring[(i + 1) % ring.length]);
        const spec = style(r === 0 ? (m.faces?.[i] ?? m.face) : (m.courtFace ?? m.face));
        wall(slot, F, y0, y1, spec, storeys, color, id, r === 0 ? i : `c${r}:${i}`, low);
        const beams = timbering(m);
        if (beams && F.length > 0.9 && (!beams.edges || (r === 0 && beams.edges.includes(i))))
          timberWall(
            F,
            y0,
            y1,
            openings(F, F.length, y0, y1, spec, storeys, id, r === 0 ? i : `c${r}:${i}`),
            storeys,
            beams,
            id,
          );
        // Pilasters or strips between the bays.
        const pil = m.pilasters;
        if (
          pil &&
          q.trim >= 1 &&
          F.length > 3 &&
          (!pil.edges || pil.edges.includes(i)) &&
          r === 0
        ) {
          const bay = pil.bay ?? spec.bay ?? 4,
            n = max(1, round((F.length - 1.1) / bay)),
            w = pil.w ?? 0.6,
            d = pil.d ?? 0.16;
          const c = tone(pil.color, 'trim'),
            ya = y0 + (pil.y ?? m.base?.h ?? 0),
            yb = y1 - (pil.under ?? 0.4);
          for (let k = 0; k <= n; k++) {
            const u = 0.55 + ((F.length - 1.1) * k) / n;
            const at = F.P(u, ya, 0.4);
            if (covered(at[0], at[2], ya + 1, id)) continue;
            block(pil.slot ?? 'trim', F, u - w / 2, u + w / 2, ya, yb, 0, d, c, 'b');
            if (q.trim >= 3 && pil.caps !== false) {
              block(
                pil.slot ?? 'trim',
                F,
                u - w * 0.62,
                u + w * 0.62,
                yb - 0.42,
                yb,
                0,
                d + 0.09,
                c,
                'b',
              );
              block(
                pil.slot ?? 'trim',
                F,
                u - w * 0.6,
                u + w * 0.6,
                ya,
                ya + 0.34,
                0,
                d + 0.07,
                c,
                'b',
              );
            }
          }
        }
        if (m.quoins && q.trim >= 3 && r === 0 && F.length > 2) {
          const c = tone(m.quoins === true ? 'trim' : m.quoins),
            n = max(2, round((y1 - y0) / 0.46));
          for (let k = 0; k < n; k++) {
            const wide = k % 2 ? 0.34 : 0.62,
              ya = y0 + ((y1 - y0) * k) / n;
            block(
              'trim',
              F,
              -0.055,
              wide,
              ya + 0.015,
              ya + (y1 - y0) / n - 0.015,
              0,
              0.055,
              c,
              'b',
            );
            block(
              'trim',
              F,
              F.length - (0.96 - wide),
              F.length + 0.055,
              ya + 0.015,
              ya + (y1 - y0) / n - 0.015,
              0,
              0.055,
              c,
              'b',
            );
          }
        }
      });
      if (m.base !== false && !m.y && q.trim >= 1) {
        const b = { h: 0.7, out: 0.1, ...(m.base ?? {}) };
        moulding(
          'base',
          ring,
          y0,
          [
            [b.out, -bury],
            [b.out, b.h - 0.06],
            [0, b.h],
          ],
          tone(b.color, 'base'),
          { top: false, self: id },
        );
      }
      const courses = m.courses ?? 0;
      if (courses && q.trim >= 1) {
        const list = Array.isArray(storeys) ? storeys : Array.from({ length: storeys }, () => 1);
        const total = list.reduce((a, b) => a + b, 0);
        let sum = 0;
        for (let k = 0; k + 1 < list.length; k++) {
          sum += list[k];
          if (Array.isArray(courses) && !courses.includes(k + 1)) continue;
          moulding(
            'trim',
            ring,
            y0 + (sum / total) * (y1 - y0),
            COURSE,
            tone(m.courseColor, 'trim'),
            { self: id },
          );
        }
      }
      const profile = CORNICES[m.cornice ?? 'none'];
      if (profile && q.trim >= 1) {
        const k = m.corniceScale ?? 1,
          // Eaves come down outside the wall: the shelf goes under them, not through the roof.
          dip = eaveDip(rings, m.roof, max(...profile.map(([d]) => d)) * k),
          yc = dip > 0 ? y1 - dip - 0.06 : y1;
        moulding(
          'trim',
          ring,
          yc,
          profile.map(([d, h]) => [d * k, h * k]),
          tone(m.corniceColor, 'trim'),
          { self: id },
        );
        // Brackets or dentils under the shelf.
        if (m.dentils && q.trim >= 4 && r === 0)
          ring.forEach((p, i) => {
            const F = wallFace(p, ring[(i + 1) % ring.length]),
              step = m.dentils === true ? 0.7 : m.dentils,
              n = floor(F.length / step);
            for (let j = 0; j < n; j++) {
              const u = ((j + 0.5) * F.length) / n;
              block(
                'trim',
                F,
                u - step * 0.22,
                u + step * 0.22,
                yc - 0.62 * k,
                yc - 0.36 * k,
                0.04,
                0.24 * k,
                tone(m.corniceColor, 'trim'),
                'bt',
              );
            }
          });
      }
    });
    // A low podium is topped with its own stone: roofing belongs on roofs.
    const cover =
      isPodium(v) && !m.roof?.slot
        ? { ...m.roof, type: 'flat', slot, color: m.roof?.color ?? m.color ?? slot }
        : (m.roof ?? { type: 'flat' });
    v.rise = roofOver(
      rings,
      y1,
      timbering(m)?.gable ? { ...cover, timber: timbering(m) } : cover,
      m.roof?.gableSlot ?? slot,
      tone(m.roof?.gableColor, m.color ?? slot),
      id,
    );
  }

  // ---- parts --------------------------------------------------------------------------------------
  /** A column with base and capital. */
  function column(
    x,
    z,
    y,
    h,
    r,
    { order = 'doric', color, slot = 'trim', taper = 0.85, deg = 0 } = {},
  ) {
    const c = tone(color, 'trim');
    if (order === 'square' || order === 'pier') {
      boxAt(slot, x, y, z, r * 2, h, r * 2, c, deg, q.orn < 1 ? 'ub' : '');
      if (q.orn >= 2) {
        boxAt(slot, x, y + h - r * 0.7, z, r * 2.5, r * 0.7 - 0.01, r * 2.5, c, deg);
        boxAt(slot, x, y, z, r * 2.4, r * 0.6, r * 2.4, c, deg);
      }
      return;
    }
    if (q.orn < 1) {
      turned(
        slot,
        x,
        z,
        [
          [y, r * 1.2],
          [y + h, r * 1.1],
        ],
        c,
        4,
        { deg: deg + 45, capTop: false },
      );
      return;
    }
    const n = max(5, min(24, round(q.seg * 0.45)));
    const cap = order === 'corinthian' ? r * 2.3 : order === 'ionic' ? r * 1.1 : r * 0.7;
    if (q.orn >= 6 && r > 0.1 && h > r * 7)
      return carved(slot, x, z, y, h, r, order, taper, c, deg, n);
    const layers =
      q.orn >= 2
        ? [
            [y, r * 1.35],
            [y + r * 0.35, r * 1.35],
            [y + r * 0.45, r * 1.02],
          ]
        : [[y, r]];
    layers.push([y + h * 0.34, r]);
    layers.push([y + h - cap - r * 0.4, r * taper]);
    if (q.orn >= 1) {
      if (order === 'corinthian')
        layers.push(
          [y + h - cap - r * 0.35, r * taper * 1.08],
          [y + h - cap * 0.55, r * 1.05],
          [y + h - r * 0.4, r * 1.45],
        );
      else layers.push([y + h - cap, r * taper], [y + h - r * 0.4, r * 1.25]);
    } else layers.push([y + h, r * taper]);
    turned(slot, x, z, layers, c, n, { capTop: q.orn < 1 });
    if (q.orn >= 1) boxAt(slot, x, y + h - r * 0.4, z, r * 2.75, r * 0.4, r * 2.75, c, deg);
    if (order === 'ionic' && q.orn >= 3)
      for (const s of [-1, 1]) {
        const [dx, dz] = turn(deg)(s * r * 1.22, 0);
        boxAt(slot, x + dx, y + h - r * 1.15, z + dz, r * 0.62, r * 0.75, r * 2.3, c, deg);
      }
  }
  /** A column seen from close by: plinth and torus, a shaft with entasis, a carved capital. */
  function carved(slot, x, z, y, h, r, order, taper, c, deg, n) {
    const bulge = (y0, r0, e, up) =>
      [0, 0.25, 0.5, 0.75, 1].map((t) => [y0 + up * t, r0 + e * sin(PI * t)]);
    const top = y + h,
      cap = order === 'corinthian' ? r * 2.3 : order === 'ionic' ? r * 1.1 : r * 0.75,
      neck = r * taper,
      from = top - cap;
    boxAt(slot, x, y, z, r * 2.75, r * 0.24, r * 2.75, c, deg, 'u');
    const layers = [...bulge(y + r * 0.24, r * 1.12, r * 0.2, r * 0.26)];
    if (order !== 'doric')
      layers.push([y + r * 0.6, r * 1.06], ...bulge(y + r * 0.68, r * 1.04, r * 0.12, r * 0.16));
    const foot = layers.at(-1)[0] + r * 0.06;
    for (const [t, k] of [
      [0, 1],
      [0.33, 0.995],
      [0.6, 0.96],
      [0.82, 0.915],
      [1, 0.87],
    ])
      layers.push([foot + (from - foot - r * 0.12) * t, neck + (r - neck) * ((k - 0.87) / 0.13)]);
    layers.push([from - r * 0.1, neck * 1.09], [from - r * 0.03, neck * 1.09], [from, neck]);
    if (order === 'corinthian')
      layers.push(
        [from + cap * 0.45, neck * 1.04],
        [from + cap * 0.72, r * 1.12],
        [top - r * 0.32, r * 1.38],
      );
    else {
      const e = order === 'ionic' ? top - r * 0.55 : top - r * 0.34;
      layers.push([from + (e - from) * 0.3, neck * 1.02]);
      for (const [t, k] of [
        [0.35, 0.45],
        [0.7, 0.85],
        [1, 1],
      ])
        layers.push([from + (e - from) * (0.3 + 0.7 * t), neck + (r * 1.26 - neck) * k]);
    }
    turned(slot, x, z, layers, c, n, { capTop: false });
    const turnBy = turn(deg);
    if (order === 'ionic') {
      boxAt(slot, x, top - r * 0.2, z, r * 2.5, r * 0.2, r * 2.4, c, deg);
      boxAt(slot, x, top - r * 0.56, z, r * 2.1, r * 0.36, r * 2.1, c, deg);
      for (const s of [-1, 1]) {
        const roll = (d0, d1, radius, k) => {
          const a = turnBy(s * r * 1.12, d0),
            b = turnBy(s * r * 1.12, d1),
            yy = top - r * 0.74;
          rod(slot, [x + a[0], yy, z + a[1]], [x + b[0], yy, z + b[1]], radius, shade(c, k), 14);
        };
        roll(-r * 1.12, r * 1.12, r * 0.5, 0.97);
        roll(-r * 1.17, r * 1.17, r * 0.34, 1);
        roll(-r * 1.24, r * 1.24, r * 0.14, 0.95);
      }
      return;
    }
    if (order === 'corinthian') {
      // Two rows of eight leaves that curl over, and a scroll under each corner of the abacus.
      for (const [y0, tall, base, turnOf] of [
        [from, cap * 0.4, neck * 1.02, 0],
        [from + cap * 0.06, cap * 0.66, neck * 1.04, 0.5],
      ])
        for (let i = 0; i < 8; i++) {
          const a = deg * RAD + ((i + turnOf) / 8) * TAU,
            out = [cos(a), sin(a)],
            l = [-out[1], out[0]];
          const P = (s, rr, yy) => [x + out[0] * rr + l[0] * s, yy, z + out[1] * rr + l[1] * s];
          const line = [
            [y0, base, 0.36],
            [y0 + tall * 0.6, base + r * 0.09, 0.32],
            [y0 + tall, base + r * 0.36, 0.22],
            [y0 + tall * 0.84, base + r * 0.5, 0.1],
          ];
          for (let k = 0; k + 1 < line.length; k++) {
            const [ya, ra, wa] = line[k],
              [yb, rb, wb] = line[k + 1];
            poly(
              slot,
              [P(-wa * r, ra, ya), P(wa * r, ra, ya), P(wb * r, rb, yb), P(-wb * r, rb, yb)],
              shade(c, turnOf ? 1 : 0.95),
              [out[0] * (yb - ya), ra - rb, out[1] * (yb - ya)],
            );
          }
        }
      for (const [sx, sz] of [
        [1, 1],
        [1, -1],
        [-1, -1],
        [-1, 1],
      ]) {
        const [dx, dz] = turnBy(sx * r * 1.12, sz * r * 1.12),
          [ex, ez] = turnBy(-sz * r * 0.13, sx * r * 0.13);
        rod(
          slot,
          [x + dx - ex, top - r * 0.5, z + dz - ez],
          [x + dx + ex, top - r * 0.5, z + dz + ez],
          r * 0.24,
          c,
          8,
        );
      }
      boxAt(slot, x, top - r * 0.32, z, r * 2.75, r * 0.32, r * 2.75, c, deg);
      return;
    }
    boxAt(slot, x, top - r * 0.34, z, r * 2.7, r * 0.34, r * 2.7, c, deg);
  }
  /** A gable-shaped block standing on a wall frame: front triangle, slopes, moulded edges. */
  function pediment(
    F,
    u,
    w,
    y,
    rise,
    back,
    front,
    { slot = 'trim', color, roofSlot = 'roof', roofColor, tympanum } = {},
  ) {
    const c = tone(color, slot === 'wall' ? 'wall' : 'trim'),
      rc = tone(roofColor, 'roof'),
      n = outOf(F),
      a = [F.along[0], 0, F.along[1]];
    const P = (du, dy, d) => V(F, u + du, y + dy, d);
    const W = w / 2;
    poly(
      slot,
      [P(-W, 0, front - 0.12), P(W, 0, front - 0.12), P(0, rise, front - 0.12)],
      tone(tympanum, slot === 'wall' ? (color ?? 'wall') : (color ?? 'trim')),
      n,
    );
    for (const s of [-1, 1]) {
      const up = [a[0] * s * rise, W, a[2] * s * rise];
      poly(
        roofSlot,
        [
          P(s * (W + 0.15), 0.14, front + 0.1),
          P(0, rise + 0.22, front + 0.1),
          P(0, rise + 0.22, back),
          P(s * (W + 0.15), 0.14, back),
        ],
        rc,
        up,
      );
      poly(
        slot,
        [
          P(s * (W + 0.15), -0.12, front + 0.1),
          P(0, rise - 0.12, front + 0.1),
          P(0, rise + 0.22, front + 0.1),
          P(s * (W + 0.15), 0.14, front + 0.1),
        ],
        c,
        n,
      );
      poly(
        slot,
        [
          P(s * (W + 0.15), -0.12, front + 0.1),
          P(0, rise - 0.12, front + 0.1),
          P(0, rise - 0.12, front - 0.12),
          P(s * (W + 0.15), -0.12, front - 0.12),
        ],
        shade(c, 0.85),
        up.map((v) => -v),
      );
      poly(
        slot,
        [
          P(s * W, 0, front - 0.12),
          P(s * (W + 0.15), 0.14, front - 0.12),
          P(s * (W + 0.15), 0.14, back),
          P(s * W, 0, back),
        ],
        c,
        [a[0] * s, 0, a[2] * s],
      );
    }
    poly(
      slot,
      [P(-W, 0, back), P(W, 0, back), P(0, rise, back)],
      c,
      n.map((v) => -v),
    );
  }
  function steps(F, u, w, y1, n, out, { going = 0.34, color, sides, rise, slot = 'trim' } = {}) {
    if (q.orn < 1 && n < 6) return;
    const c = tone(color, slot),
      h = rise ?? y1 / n;
    // A long narrow flight runs straight between two side walls; a short one can be climbed from three sides.
    const flight = sides === undefined && n >= 8 && w < 6;
    sides = !flight && (sides ?? true);
    if (flight && q.orn >= 1) {
      const end = out + n * going + 0.12,
        d = shade(c, 0.92),
        along = [F.along[0], 0, F.along[1]],
        ahead = [F.normal[0], 0, F.normal[1]];
      for (const s of [-1, 1]) {
        const a = u + s * (w / 2 + 0.01),
          b = u + s * (w / 2 + 0.3),
          high = y1 + 0.3,
          low = h + 0.36;
        const wall = (x) => [
          V(F, x, -bury, 0),
          V(F, x, -bury, end),
          V(F, x, low, end),
          V(F, x, high, out),
          V(F, x, high, 0),
        ];
        poly(
          slot,
          wall(a),
          d,
          along.map((v) => -s * v),
        );
        poly(
          slot,
          wall(b),
          d,
          along.map((v) => s * v),
        );
        poly(
          slot,
          [V(F, a, low, end), V(F, b, low, end), V(F, b, high, out), V(F, a, high, out)],
          c,
          [0, 1, 0],
        );
        poly(
          slot,
          [V(F, a, high, out), V(F, b, high, out), V(F, b, high, 0), V(F, a, high, 0)],
          c,
          [0, 1, 0],
        );
        poly(
          slot,
          [V(F, a, -bury, end), V(F, b, -bury, end), V(F, b, low, end), V(F, a, low, end)],
          d,
          ahead,
        );
      }
    }
    for (let k = 0; k < n; k++) {
      const spread = sides ? (n - 1 - k) * going : 0;
      const top = y1 - (n - 1 - k) * h;
      block(
        slot,
        F,
        u - w / 2 - spread,
        u + w / 2 + spread,
        k === 0 ? -bury : top - h,
        top,
        0,
        out + (n - k) * going,
        k % 2 ? c : shade(c, 0.96),
        'bu',
      );
    }
  }
  function doorway(F, u, y, w, h, f) {
    const s = {
      head: f.head,
      surround: f.surround ?? 'flat',
      trim: f.trim,
      lights: f.lights ?? [2, 1],
      sill: false,
      band: f.band,
    };
    const o = { u, w, y0: y, y1: y + h, s, i: 0 };
    const c = tone(f.color, 'door');
    const start = faces.length;
    pane(F, o, 0.05, c);
    for (let i = start; i < faces.length; i++) faces[i][0] = 'door';
    if (q.trim >= 1) dressDoor(F, o, f);
  }
  function dressDoor(F, o, f) {
    const { s } = o,
      rise = headRise(s.head, o.w, o.y1 - o.y0),
      spring = o.y1 - rise,
      b = s.band ?? 0.24,
      c = tone(s.trim, 'trim');
    if (s.surround !== 'none') {
      for (const [p, r] of [
        [o.u - o.w / 2 - b, o.u - o.w / 2],
        [o.u + o.w / 2, o.u + o.w / 2 + b],
      ])
        block('trim', F, p, r, o.y0, spring, 0, 0.16, c, 'bu');
      if (!rise) block('trim', F, o.u - o.w / 2 - b, o.u + o.w / 2 + b, o.y1, o.y1 + b, 0, 0.16, c);
      else {
        // Recessed orders for church and castle doors.
        const orders = q.trim >= 3 ? (f.orders ?? 1) : 1;
        for (let k = 0; k < orders; k++) {
          const e = k * b * 0.8,
            curve = headCurve(s.head, o.w + 2 * e, rise + e),
            outer = headCurve(s.head, o.w + 2 * (e + b), rise + e + b),
            d = 0.16 + k * 0.1;
          for (let i = 0; i + 1 < curve.length; i++) {
            poly(
              'trim',
              [curve[i], curve[i + 1], outer[i + 1], outer[i]].map(([du, dy]) =>
                V(F, o.u + du, spring + dy, d),
              ),
              shade(c, 1 - 0.05 * k),
              outOf(F),
            );
            const e2 = [outer[i], outer[i + 1]],
              nr = [-(e2[1][1] - e2[0][1]), e2[1][0] - e2[0][0]];
            poly(
              'trim',
              [
                V(F, o.u + e2[0][0], spring + e2[0][1], d),
                V(F, o.u + e2[1][0], spring + e2[1][1], d),
                V(F, o.u + e2[1][0], spring + e2[1][1], 0),
                V(F, o.u + e2[0][0], spring + e2[0][1], 0),
              ],
              c,
              [F.along[0] * nr[0], nr[1], F.along[1] * nr[0]],
            );
          }
          if (k > 0)
            for (const sg of [-1, 1])
              block(
                'trim',
                F,
                min(sg * (o.w / 2 + e), sg * (o.w / 2 + e + b)) + o.u,
                max(sg * (o.w / 2 + e), sg * (o.w / 2 + e + b)) + o.u,
                o.y0,
                spring,
                0,
                d,
                shade(c, 1 - 0.05 * k),
                'bu',
              );
        }
      }
    }
    if (q.trim >= 3) {
      const leaf = tone(f.color, 'door'),
        dark = shade(leaf, 0.72),
        light = shade(leaf, 1.25);
      const n = o.w > 1.4 ? 2 : 1;
      for (let i = 0; i < n; i++) {
        const w = o.w / n,
          c0 = o.u - o.w / 2 + w * (i + 0.5);
        for (const [ya, yb] of [
          [0.08, 0.42],
          [0.48, 0.92],
        ])
          if (q.trim >= 6 && !(f.glazed && ya > 0.4)) {
            const [p0, p1, h0, h1] = [
              c0 - w * 0.36,
              c0 + w * 0.36,
              o.y0 + (spring - o.y0) * ya,
              o.y0 + (spring - o.y0) * yb,
            ];
            block('door', F, p0, p1, h0, h1, 0.05, 0.085, light);
            const e = min(0.09, w * 0.1);
            block('door', F, p0 + e, p1 - e, h0 + e, h1 - e, 0.085, 0.11, light);
          } else
            panel(
              'door',
              F,
              c0 - w * 0.36,
              c0 + w * 0.36,
              o.y0 + (spring - o.y0) * ya,
              o.y0 + (spring - o.y0) * yb,
              0.085,
              f.glazed && ya > 0.4 ? tone('glass') : light,
            );
        if (q.trim >= 6 && spring - o.y0 > 1.7) {
          // A handle on the side that opens, and a threshold.
          const hu = n === 2 ? o.u + (i ? 0.09 : -0.09) : o.u + o.w / 2 - 0.12;
          block(
            sleek,
            F,
            hu - 0.025,
            hu + 0.025,
            o.y0 + 0.94,
            o.y0 + 1.12,
            0.05,
            0.15,
            tone('metal'),
            '',
          );
          if (!i)
            block('trim', F, o.u - o.w / 2, o.u + o.w / 2, o.y0 - 0.02, o.y0 + 0.05, 0, 0.2, c);
        }
      }
      if (n === 2) panel('door', F, o.u - 0.03, o.u + 0.03, o.y0, spring, 0.12, dark);
    }
  }
  /** An open arcade or colonnade: a thick wall with openings through it. */
  function screen(slot, F, L, y0, y1, list, t, color, { topColor, ends = true, low = y0 } = {}) {
    if (q.orn < 1) {
      // Far off, an open arcade is a wall with dark arches.
      panel(slot, F, 0, L, low, y1, 0, color);
      if (q.win >= 1 && L > 4)
        for (const o of list) {
          const from = faces.length;
          pane(F, { ...o, s: { head: 'flat' } }, 0.045, shade(color, 0.5));
          for (let i = from; i < faces.length; i++) faces[i][0] = slot;
        }
      poly(
        slot,
        [V(F, 0, y1, 0), V(F, L, y1, 0), V(F, L, y1, -t), V(F, 0, y1, -t)],
        tone(topColor, 'trim'),
        [0, 1, 0],
      );
      return;
    }
    const row = { y0: min(...list.map((o) => o.y0)), y1: max(...list.map((o) => o.y1)), list };
    const lift = q.win;
    if (q.win < 3) q = { ...q, win: 3 };
    const base = { ...F, P: F.P };
    pierced(slot, base, L, low, y1, [row], color, { depth: t, open: true });
    pierced(slot, base, L, low, y1, [row], color, { depth: t, open: true, face: -1 });
    q = { ...q, win: lift };
    const a = [F.along[0], 0, F.along[1]];
    poly(
      slot,
      [V(F, 0, y1, 0), V(F, L, y1, 0), V(F, L, y1, -t), V(F, 0, y1, -t)],
      tone(topColor, 'trim'),
      [0, 1, 0],
    );
    if (ends) {
      poly(
        slot,
        [V(F, 0, low, 0), V(F, 0, y1, 0), V(F, 0, y1, -t), V(F, 0, low, -t)],
        color,
        a.map((v) => -v),
      );
      poly(slot, [V(F, L, low, 0), V(F, L, y1, 0), V(F, L, y1, -t), V(F, L, low, -t)], color, a);
    }
  }
  /** Height of the roof over a volume `t` meters in from its wall. */
  const roofHeight = (roof, t) => {
    const p = roof.profile;
    for (let i = 1; i < p.length; i++)
      if (t <= p[i][0])
        return (
          p[i - 1][1] + ((t - p[i - 1][0]) / (p[i][0] - p[i - 1][0])) * (p[i][1] - p[i - 1][1])
        );
    return p.at(-1)[1];
  };
  /** How far the volume reaches behind a point of its wall. */
  const across = (v, F, u) => {
    const p = F.P(u, 0, 0),
      [dx, dz] = [-F.normal[0], -F.normal[1]];
    let far = Infinity;
    v.outer.forEach((a, i) => {
      const b = v.outer[(i + 1) % v.outer.length],
        ex = b[0] - a[0],
        ez = b[1] - a[1],
        den = dx * ez - dz * ex;
      if (abs(den) < 1e-9) return;
      const t = ((a[0] - p[0]) * ez - (a[1] - p[2]) * ex) / den,
        k = ((a[0] - p[0]) * dz - (a[1] - p[2]) * dx) / den;
      if (t > 0.05 && k >= 0 && k <= 1) far = min(far, t);
    });
    return far;
  };
  /** A dormer or cross gable: a small house front `inn` meters in from the wall line of a roof edge. */
  function dormer(F, u, y, w, h, back, front, f, wallSlot, wallColor, roofSlot, roofColor) {
    const kind = f.roof ?? 'gable',
      rise = f.rise ?? (kind === 'shed' || kind === 'flat' ? 0.25 : w * 0.45);
    const n = outOf(F),
      a = [F.along[0], 0, F.along[1]],
      P = (du, dy, d) => V(F, u + du, y + dy, d),
      W = w / 2;
    const low = f.low ?? -0.4;
    const faceSpec = style(
      f.face ?? { bay: w, w: w * 0.62, h: 0.68, lights: [2, 2], surround: 'none', sill: false },
    );
    const G = { ...facade([F.P(u - W, 0, front)[0], F.P(u - W, 0, front)[2]], F.along), length: w };
    wall(
      f.slot ?? wallSlot,
      G,
      y,
      y + h,
      { ...faceSpec, edge: 0.12 },
      1,
      f.color ? tone(f.color) : wallColor,
      `d${u}`,
      -1,
      y + low,
    );
    for (const s of [-1, 1])
      poly(
        f.slot ?? wallSlot,
        [P(s * W, low, front), P(s * W, h, front), P(s * W, h, back), P(s * W, low, back)],
        f.color ? tone(f.color) : wallColor,
        [a[0] * s, 0, a[2] * s],
      );
    const t = tone(f.trim, 'trim'),
      o = f.over ?? 0.18;
    if (kind === 'gable' && f.closed)
      poly(
        f.slot ?? wallSlot,
        [P(-W, 0, back), P(W, 0, back), P(W, h, back), P(0, h + rise, back), P(-W, h, back)],
        f.color ? tone(f.color) : wallColor,
        n.map((k) => -k),
      );
    if (kind === 'gable' || kind === 'hip') {
      const setBack = kind === 'hip' ? min(W, (front - back) * 0.6) : 0;
      if (!setBack)
        poly(
          f.slot ?? wallSlot,
          [P(-W, h, front), P(W, h, front), P(0, h + rise, front)],
          f.color ? tone(f.color) : wallColor,
          n,
        );
      else
        poly(
          roofSlot,
          [
            P(-W - o, h - 0.05, front + o),
            P(W + o, h - 0.05, front + o),
            P(0, h + rise, front - setBack),
          ],
          roofColor,
          [n[0], 1, n[2]],
        );
      for (const s of [-1, 1]) {
        const eave = h - (o * rise) / W;
        const up = [a[0] * s * rise, W, a[2] * s * rise];
        const f0 = setBack ? front + o : front + o;
        poly(
          roofSlot,
          [
            P(s * (W + o), eave + 0.08, f0),
            P(0, h + rise + 0.08, setBack ? front - setBack : f0),
            P(0, h + rise + 0.08, back),
            P(s * (W + o), eave + 0.08, back),
          ],
          roofColor,
          up,
        );
        if (!setBack) {
          poly(
            'trim',
            [
              P(s * (W + o), eave + 0.08, f0),
              P(0, h + rise + 0.08, f0),
              P(0, h + rise - 0.12, f0),
              P(s * (W + o), eave - 0.12, f0),
            ],
            t,
            n,
          );
          poly(
            'trim',
            [
              P(s * (W + o), eave - 0.12, f0),
              P(0, h + rise - 0.12, f0),
              P(0, h + rise - 0.12, front),
              P(s * (W + o), eave - 0.12, front),
            ],
            shade(t, 0.8),
            up.map((v) => -v),
          );
        }
        poly(
          'trim',
          [
            P(s * (W + o), eave + 0.08, f0),
            P(s * (W + o), eave - 0.12, f0),
            P(s * (W + o), eave - 0.12, back),
            P(s * (W + o), eave + 0.08, back),
          ],
          t,
          [a[0] * s, 0, a[2] * s],
        );
      }
      if (f.finial && q.orn >= 1) {
        const p = P(0, h + rise, front);
        finial(p[0], p[1], p[2], f.finial === true ? 1 : f.finial, 'ball', t);
      }
      if (f.coped && q.trim >= 1)
        for (const s of [-1, 1]) {
          poly(
            f.slot ?? wallSlot,
            [
              P(s * (W + 0.1), h - 0.1, front + 0.07),
              P(0, h + rise + 0.05, front + 0.07),
              P(0, h + rise + 0.5, front + 0.07),
              P(s * (W + 0.1), h + 0.35, front + 0.07),
            ],
            t,
            n,
          );
        }
      return;
    }
    if (kind === 'round') {
      const m = max(4, floor(q.seg / 4)),
        arc = Array.from({ length: m + 1 }, (_, i) => [
          -(W + 0.1) * cos((PI * i) / m),
          h - 0.05 + rise * sin((PI * i) / m),
        ]);
      for (let i = 0; i < m; i++) {
        const [A, B] = [arc[i], arc[i + 1]];
        poly(
          roofSlot,
          [
            P(A[0], A[1] + 0.1, front + o),
            P(B[0], B[1] + 0.1, front + o),
            P(B[0], B[1] + 0.1, back),
            P(A[0], A[1] + 0.1, back),
          ],
          roofColor,
          [a[0] * -(B[1] - A[1]), B[0] - A[0], a[2] * -(B[1] - A[1])],
        );
        poly(
          f.slot ?? wallSlot,
          [
            P(A[0], h - 0.05, front + 0.05),
            P(B[0], h - 0.05, front + 0.05),
            P(B[0], B[1], front + 0.05),
            P(A[0], A[1], front + 0.05),
          ],
          t,
          n,
        );
      }
      return;
    }
    const slopeBack = kind === 'shed' ? rise + (front - back) * 0.12 : 0.02;
    poly(
      roofSlot,
      [
        P(-W - o, h + 0.1, front + o),
        P(W + o, h + 0.1, front + o),
        P(W + o, h + 0.1 + slopeBack, back),
        P(-W - o, h + 0.1 + slopeBack, back),
      ],
      roofColor,
      [n[0] * slopeBack, front - back, n[2] * slopeBack],
    );
    poly(
      'trim',
      [
        P(-W - o, h - 0.06, front + o),
        P(W + o, h - 0.06, front + o),
        P(W + o, h + 0.1, front + o),
        P(-W - o, h + 0.1, front + o),
      ],
      t,
      n,
    );
    poly(
      'trim',
      [
        P(-W - o, h - 0.06, front + o),
        P(W + o, h - 0.06, front + o),
        P(W + o, h - 0.06, front),
        P(-W - o, h - 0.06, front),
      ],
      shade(t, 0.8),
      [0, -1, 0],
    );
    for (const s of [-1, 1])
      poly(
        'trim',
        [
          P(s * (W + o), h - 0.06, front + o),
          P(s * (W + o), h + 0.1, front + o),
          P(s * (W + o), h + 0.1 + slopeBack, back),
          P(s * (W + o), h - 0.06, back),
        ],
        t,
        [a[0] * s, 0, a[2] * s],
      );
  }
  function rosette(F, u, y, r, petals, f) {
    const n = max(8, round(q.seg * 0.7));
    const circle = (R, d) =>
      Array.from({ length: n }, (_, i) =>
        V(F, u + R * cos((i / n) * TAU), y + R * sin((i / n) * TAU), d),
      );
    const c = tone(f.trim, 'trim');
    if (q.orn >= 1) {
      const a = circle(r * 1.16, 0.1),
        b = circle(r, 0.1),
        e = circle(r * 1.16, 0);
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        poly('trim', [a[i], a[j], b[j], b[i]], c, outOf(F));
        if (q.orn >= 3) poly('trim', [a[i], a[j], e[j], e[i]], c, sub(a[i], V(F, u, y, 0.1)));
      }
    }
    poly(opening(f.glass), circle(r, 0.045), tone(f.glass, 'glass'), outOf(F));
    if (q.orn >= 2)
      for (let i = 0; i < petals; i++) {
        const t = (i / petals) * TAU,
          w = r * 0.045;
        const at = (R, s) =>
          V(F, u + R * cos(t) - s * w * sin(t), y + R * sin(t) + s * w * cos(t), 0.1);
        poly('trim', [at(r * 0.2, -1), at(r, -1), at(r, 1), at(r * 0.2, 1)], c, outOf(F));
      }
    if (q.orn >= 2) {
      const m = 10,
        k = (R, i) => V(F, u + R * cos((i / m) * TAU), y + R * sin((i / m) * TAU), 0.11);
      for (let i = 0; i < m; i++)
        poly(
          'trim',
          [k(r * 0.24, i), k(r * 0.24, i + 1), k(r * 0.15, i + 1), k(r * 0.15, i)],
          c,
          outOf(F),
        );
    }
  }
  function dial(F, u, y, r, d, f = {}) {
    const n = max(8, round(q.seg * 0.7));
    const circle = (R, dd) =>
      Array.from({ length: n }, (_, i) =>
        V(F, u + R * cos((i / n) * TAU), y + R * sin((i / n) * TAU), dd),
      );
    poly('trim', circle(r * 1.12, d + 0.04), tone(f.rim ?? 'metal'), outOf(F));
    poly('trim', circle(r, d + 0.09), tone(f.face ?? 'f2eedf'), outOf(F));
    if (q.orn >= 1) {
      const hand = (t, l, w) => {
        const at = (R, s) =>
          V(F, u + R * sin(t) + s * w * cos(t), y + R * cos(t) - s * w * sin(t), d + 0.135);
        poly(
          'trim',
          [at(-0.12 * r, -1), at(l, -1), at(l, 1), at(-0.12 * r, 1)],
          tone(f.hands ?? '23262a'),
          outOf(F),
        );
      };
      hand(5.24, r * 0.55, r * 0.055);
      hand(1.05, r * 0.82, r * 0.04);
    }
    if (q.orn >= 3)
      for (let i = 0; i < 12; i++) {
        const t = (i / 12) * TAU,
          at = (R, s) =>
            V(
              F,
              u + R * sin(t) + s * r * 0.03 * cos(t),
              y + R * cos(t) - s * r * 0.03 * sin(t),
              d + 0.12,
            );
        poly(
          'trim',
          [at(r * 0.8, -1), at(r * 0.95, -1), at(r * 0.95, 1), at(r * 0.8, 1)],
          tone(f.hands ?? '23262a'),
          outOf(F),
        );
      }
  }
  /** A tower in stages with an ornamental top. */
  function tower(f) {
    const [x, z] = f.at,
      sides = f.n ?? 4,
      W = f.w ?? (f.r ? f.r * 2 : 5),
      D = f.d ?? W,
      deg = f.deg ?? design.deg ?? 0;
    const y0 = f.y ?? 0,
      slot = f.slot ?? 'wall',
      color = tone(f.color, slot);
    const ringAt = (k) => {
      if (sides === 4) return outline({ rect: [x, z, W * k, D * k, deg] }).outer;
      const n = sides === 'round' ? max(8, round(q.seg / 4) * 4) : sides;
      const r = ((W / 2) * k) / (sides === 'round' ? 1 : cos(PI / n));
      return outline({ circle: [x, z, r, n, deg + 180 / n] }).outer;
    };
    const stages = Array.isArray(f.stages)
      ? f.stages
      : Array.from({ length: f.stages ?? 3 }, () => 1);
    const total = stages.reduce((a, b) => a + b, 0),
      shrink = f.shrink ?? 0.975;
    let y = y0,
      ring = ringAt(1);
    stages.forEach((share, k) => {
      const h = (f.h * share) / total;
      ring = ringAt(Math.pow(shrink, k));
      const last = k === stages.length - 1;
      const plain = style(
        f.face ?? {
          bay: 99,
          w: min(0.9, W * 0.16),
          h: 0.34,
          lights: [1, 2],
          surround: 'none',
          head: f.head,
        },
      );
      const bell =
        f.belfry === false
          ? plain
          : style({
              bay: 99,
              n: 2,
              w: min(W * 0.2, 1.6),
              h: 0.62,
              head: f.head ?? 'round',
              surround: 'arch',
              lights: [1, 5],
              glass: '2b2f31',
              sillAt: 0.2,
              ...(f.belfry ?? {}),
            });
      ring.forEach((p, i) => {
        const F = wallFace(p, ring[(i + 1) % ring.length]);
        if (F.length < (sides === 'round' ? 99 : 0.1)) {
          panel(slot, F, 0, F.length, k === 0 && !f.y ? y - bury : y, y + h, 0, color);
          return;
        }
        const spec = last
          ? bell
          : f.faces?.[k] === null
            ? FACES.blank
            : style(f.faces?.[k] ?? plain);
        wall(
          slot,
          F,
          y,
          y + h,
          spec,
          1,
          color,
          f.self ?? 'tower',
          -1,
          k === 0 && !f.y ? y - bury : y,
        );
      });
      if (sides === 'round' && q.win >= 1 && f.slits !== false) {
        const m = last && f.belfry ? 8 : 3;
        for (let i = 0; i < m; i++) {
          const a = ((i + (k % 2) * 0.5) / m) * 360 + (f.turn ?? 0),
            G = frameAt(
              x + (W / 2) * Math.pow(shrink, k) * cos((a + 90) * RAD),
              z + (W / 2) * Math.pow(shrink, k) * sin((a + 90) * RAD),
              a,
            );
          const ww = last && f.belfry ? min(W * 0.16, 1.3) : 0.45,
            hh = last && f.belfry ? h * 0.55 : min(1.5, h * 0.4);
          pane(
            G,
            { u: 0, w: ww, y0: y + h * 0.3, y1: y + h * 0.3 + hh, s: { head: f.head ?? 'round' } },
            0.03,
            tone('glass'),
          );
        }
      }
      y += h;
      if (!last || f.cornice !== false)
        moulding(
          'trim',
          ring,
          y,
          last ? (CORNICES[f.cornice ?? 'simple'] ?? COURSE) : COURSE,
          tone(f.trim, 'trim'),
        );
      if (f.quoins && q.trim >= 3 && sides === 4)
        ring.forEach((p, i) => {
          const F = wallFace(p, ring[(i + 1) % 4]),
            n = max(2, round(h / 0.5));
          for (let j = 0; j < n; j++) {
            const wide = j % 2 ? 0.32 : 0.56,
              ya = y - h + (h * j) / n;
            block(
              'trim',
              F,
              -0.05,
              wide,
              ya + 0.02,
              ya + h / n - 0.02,
              0,
              0.05,
              tone(f.quoins === true ? 'trim' : f.quoins),
            );
            block(
              'trim',
              F,
              F.length - (0.88 - wide),
              F.length + 0.05,
              ya + 0.02,
              ya + h / n - 0.02,
              0,
              0.05,
              tone(f.quoins === true ? 'trim' : f.quoins),
            );
          }
        });
    });
    if (f.buttress && sides === 4 && q.orn >= 1) {
      const r0 = ringAt(1);
      r0.forEach((p, i) => {
        const F = wallFace(p, r0[(i + 1) % 4]),
          w = W * 0.13;
        for (const u of [0, F.length - w])
          [0.45, 0.75, 0.92].forEach((k, j) => {
            block(
              slot,
              F,
              u,
              u + w,
              j === 0 ? y0 - bury : y0 + f.h * [0, 0.45, 0.75][j],
              y0 + f.h * k,
              0,
              W * (0.13 - 0.035 * j),
              color,
              'b',
            );
          });
      });
    }
    if (f.clock) {
      const cy =
          y0 + f.h * (f.clock.at ?? (f.belfry === false ? 0.86 : 1 - stages.at(-1) / total - 0.09)),
        cr = f.clock.r ?? W * 0.2;
      const k = Math.pow(shrink, max(0, stages.length - 2));
      if (sides === 4)
        ringAt(k).forEach((p, i, all) => {
          const F = wallFace(p, all[(i + 1) % 4]);
          if (!f.clock.sides || f.clock.sides.includes(i))
            dial(F, F.length / 2, cy, cr, 0.03, f.clock);
        });
    }
    const top = f.top ?? 'pyramid',
      topH = f.topH ?? W;
    if (top === 'crenel' || f.crenel) {
      const pr = f.parapet ?? 1;
      roofOver(
        [ring],
        y,
        {
          type: 'flat',
          parapet: pr * 0.45,
          crenel: {
            h: pr * 0.6,
            w: 0.9,
            gap: 0.65,
            ...(typeof f.crenel === 'object' ? f.crenel : {}),
          },
          thick: 0.35,
          color: f.deck ?? 'roof',
        },
        slot,
        color,
        'tower',
      );
    }
    if (f.pinnacles && sides === 4)
      for (const p of ring) {
        const h = f.pinnacles === true ? W * 0.5 : f.pinnacles;
        boxAt(slot, p[0], y - 0.05, p[1], W * 0.13, h * 0.45, W * 0.13, color, deg);
        turned(
          slot,
          p[0],
          p[1],
          [
            [y + h * 0.4, W * 0.12],
            [y + h, 0.02],
          ],
          color,
          4,
          { deg: deg + 45, capTop: false },
        );
      }
    if (top !== 'crenel' && top !== 'none') {
      const inner = f.crenel ? grow(ring, -0.6) : ring;
      if (top === 'lantern' || top === 'cupola')
        cupola({ at: [x, z], y, r: W * 0.36, h: topH, n: 8, ...(f.lantern ?? {}) });
      else if (top === 'gable')
        roofOver(
          [inner],
          y,
          {
            type: 'gable',
            rise: topH,
            color: f.topColor,
            slot: f.topSlot,
            dir: f.topDir,
            over: 0.2,
            verge: f.verge,
          },
          slot,
          color,
          'tower',
        );
      else if (top === 'flat')
        roofOver(
          [inner],
          y,
          { type: 'flat', parapet: f.parapet ?? 0.5, color: f.deck },
          slot,
          color,
          'tower',
        );
      else if (top === 'broach' && sides === 4) {
        // An octagonal spire rising from the square with half pyramids at the corners.
        const c = tone(f.topColor, 'roof'),
          s = f.topSlot ?? 'roof',
          R = W / 2 / cos(PI / 8);
        turned(
          s,
          x,
          z,
          [
            [y, R],
            [y + topH, 0.03],
          ],
          c,
          8,
          { deg: deg + 22.5, capTop: false },
        );
        ring.forEach((p, i) => {
          const a = ring[(i + 3) % 4],
            b = ring[(i + 1) % 4],
            k = 0.29;
          const m = [x + (p[0] - x) * 0.62, y + topH * 0.24, z + (p[1] - z) * 0.62];
          const e = (o2) => [p[0] + (o2[0] - p[0]) * k, y, p[1] + (o2[1] - p[1]) * k];
          poly(s, [[p[0], y, p[1]], e(a), m], c, [p[0] - x, W, p[1] - z]);
          poly(s, [[p[0], y, p[1]], e(b), m], c, [p[0] - x, W, p[1] - z]);
        });
        finial(x, y + topH - 0.05, z, f.finialH ?? 1.6, f.finial ?? 'cross');
      } else
        roofOver(
          [inner],
          y,
          {
            type: top,
            rise: topH,
            color: f.topColor,
            slot: f.topSlot,
            over: f.crenel ? 0 : (f.over ?? 0.2),
            ribs: f.ribs,
            finial: f.finial,
            finialH: f.finialH,
            pitch: f.pitch,
            trim: f.trim,
          },
          slot,
          color,
          'tower',
        );
    }
    if (f.spirelet)
      turned(
        'roof',
        x,
        z,
        [
          [y + topH * 0.9, 0.3],
          [y + topH * 1.4, 0.02],
        ],
        tone('roof'),
        6,
      );
  }
  /** Drum, dome and lantern. */
  function cupola(f) {
    const [x, z] = f.at,
      y = f.y ?? 0,
      n = f.n ?? 'round',
      sides = n === 'round' ? q.seg : n;
    const R = f.r,
      drum = f.drum ?? f.h * 0.4,
      rise = f.rise ?? (f.h ? f.h - drum : R),
      deg = f.deg ?? design.deg ?? 0,
      slot = f.slot ?? 'wall',
      c = tone(f.color, slot);
    const half = 180 / sides;
    if (f.columns) {
      turned(
        slot,
        x,
        z,
        [
          [y - 0.3, R * 0.72],
          [y + drum, R * 0.72],
        ],
        shade(c, 0.9),
        max(6, sides),
        { deg: deg + half, capTop: false },
      );
      const m = f.columns;
      for (let i = 0; i < m && q.orn >= 1; i++) {
        const a = ((i + 0.5) / m) * TAU + deg * RAD;
        column(x + R * 0.93 * cos(a), z + R * 0.93 * sin(a), y, drum - 0.25, R * 0.055 + 0.05, {
          order: f.order ?? 'doric',
          color: f.trim,
        });
      }
      turned(
        'trim',
        x,
        z,
        [
          [y + drum - 0.25, R * 0.7],
          [y + drum - 0.25, R],
          [y + drum, R * 1.03],
        ],
        tone(f.trim, 'trim'),
        max(6, sides),
        { deg: deg + half },
      );
      turned(
        'trim',
        x,
        z,
        [
          [y - 0.3, R * 1.02],
          [y + 0.02, R * 1.02],
        ],
        tone(f.trim, 'trim'),
        max(6, sides),
        { deg: deg + half },
      );
    } else if (drum > 0.05)
      turned(
        slot,
        x,
        z,
        [
          [y - 0.4, R],
          [y + drum, R],
        ],
        c,
        max(5, sides),
        { deg: deg + half, capTop: false },
      );
    const wins = f.wins ?? (sides < 13 ? sides : 12);
    if (q.win >= 1 && wins && drum > 1)
      for (let i = 0; i < wins; i++) {
        const a = deg + (i / wins) * 360,
          r = R * (f.columns ? 0.72 : 1) * (n === 'round' ? 1 : cos(PI / sides)),
          G = frameAt(x + r * cos((a + 90) * RAD), z + r * sin((a + 90) * RAD), a);
        const w = min(((TAU * r) / wins) * 0.42, drum * 0.5);
        const o = {
          u: 0,
          w,
          y0: y + drum * 0.16,
          y1: y + drum * 0.84,
          s: { head: f.head ?? 'round' },
          i,
        };
        if (q.win >= 3) {
          const k = faces.length;
          pane(
            G,
            { ...o, w: w * 1.3, y0: o.y0 - w * 0.12, y1: o.y1 + w * 0.15 },
            0.06,
            tone(f.trim, 'trim'),
          );
          for (let j = k; j < faces.length; j++) faces[j][0] = 'trim';
        }
        pane(G, o, q.win >= 3 ? 0.11 : 0.06, tone('glass'));
      }
    if (q.trim >= 1)
      turned(
        'trim',
        x,
        z,
        [
          [y + drum - 0.3, R],
          [y + drum - 0.18, R * 1.07],
          [y + drum, R * 1.07],
        ],
        tone(f.trim, 'trim'),
        max(6, sides),
        { deg: deg + half },
      );
    const shape = f.shape ?? 'dome',
      rs = f.roofSlot ?? 'roof',
      rc = tone(f.dome ?? f.roofColor, rs);
    const layers = swell(shape, rise, max(3, ceil(q.seg / 4))).map(([h, k]) => [
      y + drum + h,
      max(0.012, k) * R * (f.swell ?? 1),
    ]);
    turned(rs, x, z, layers, rc, max(6, sides), { deg: deg + half, capTop: false });
    if (f.ribs && q.roof >= 1)
      for (let i = 0; i < f.ribs; i++) {
        const a = (i / f.ribs) * TAU + (deg + half) * RAD;
        for (let j = 0; j + 1 < layers.length; j++) {
          const at = ([yy, r]) => [x + r * 1.01 * cos(a), yy, z + r * 1.01 * sin(a)];
          rod(
            'trim',
            at(layers[j]),
            at(layers[j + 1]),
            R * 0.022 + 0.03,
            tone(f.ribColor, 'trim'),
            4,
          );
        }
      }
    const ytop = y + drum + rise;
    if (f.lantern) {
      const lr = f.lanternR ?? R * 0.18,
        lh = f.lantern === true ? R * 0.6 : f.lantern;
      turned(
        'trim',
        x,
        z,
        [
          [ytop - R * 0.08, lr * 1.25],
          [ytop, lr * 1.25],
          [ytop, lr],
          [ytop + lh * 0.6, lr],
          [ytop + lh * 0.6, lr * 1.2],
          [ytop + lh * 0.66, lr * 1.2],
        ],
        tone(f.trim, 'trim'),
        max(6, min(16, floor(q.seg / 2))),
      );
      if (q.win >= 1)
        for (let i = 0; i < 6; i++) {
          const a = i * 60,
            G = frameAt(x + lr * cos((a + 90) * RAD), z + lr * sin((a + 90) * RAD), a);
          panel(
            'glass',
            G,
            -lr * 0.3,
            lr * 0.3,
            ytop + lh * 0.1,
            ytop + lh * 0.52,
            0.05,
            tone('glass'),
          );
        }
      turned(
        rs,
        x,
        z,
        swell('dome', lh * 0.4, 4).map(([h, k]) => [ytop + lh * 0.64 + h, max(0.01, k) * lr * 1.1]),
        rc,
        max(6, min(16, floor(q.seg / 2))),
        { capTop: false },
      );
      finial(x, ytop + lh, z, f.finialH ?? max(0.8, R * 0.25), f.finial ?? 'ball');
    } else if (f.finial !== false)
      finial(x, ytop - 0.05, z, f.finialH ?? max(0.7, R * 0.3), f.finial ?? 'ball');
  }
  // ---- sculpture ------------------------------------------------------------------------------------
  /** Statues of this level, a rooftop figure counting as a third of one at eye level. */
  const casts = (design.parts ?? [])
    .filter((f) => (f.near ?? 0) <= q.level)
    .reduce((t, f) => {
      if (f.t !== 'statue' && f.t !== 'sculpt' && !(f.t === 'column' && f.statue)) return t;
      return t + (f.detail ?? 1) * ((f.y ?? 0) > 7 || (f.h ?? 3) < 1.6 ? 0.34 : 1);
    }, 0);
  /** The largest `detail` among them: a figure that is the landmark itself takes more of the level. */
  const castDetail = (design.parts ?? []).reduce(
    (t, f) => (f.t === 'statue' || f.t === 'sculpt' ? max(t, f.detail ?? 1) : t),
    1,
  );
  /** Dark, green or gilded figures are cast metal; the others stone or paint without joints. */
  function cast(c) {
    if (c === 'metal' || c === 'gold') return 'bronze';
    const hex = tones[c] ?? c;
    if (typeof hex !== 'string' || !/^[0-9a-f]{6}$/.test(hex)) return sleek;
    const [r, g, b] = hex.match(/../g).map((v) => parseInt(v, 16)),
      light = 0.3 * r + 0.59 * g + 0.11 * b;
    return light < 100 || (light < 165 && g > r + 8 && g > b - 6 && b > r - 12) ? 'bronze' : sleek;
  }
  /**
   * A sculpted figure or the design's own blended volumes, `h` high, standing at (x, y, z). All sculptures of a
   * design share a fixed part of the level's triangles; one that stands alone gets more.
   */
  function sculpted(x, y, z, h, f, slot, fallback = 'metal') {
    const far = y > 7 || h < 1.6 ? 0.34 : 1;
    const most = [420, 1500, 4600, 9000][q.level],
      // beside a building the walls come first, unless `detail` says otherwise
      room =
        ((design.masses ?? []).length
          ? min(0.42, [0.07, 0.08, 0.12, 0.16][q.level] * castDetail)
          : 0.42) * BUDGET[q.level];
    const full = LADDER[q.level][0].seg;
    let want = min(most, room / max(1, casts)) * (f.detail ?? 1) * far * (q.seg / full);
    if (q.bare) want *= 0.5;
    // a few fixed sizes, so that equal figures are worked out once
    let target = 56;
    while (target * 1.35 <= want) target = round(target * 1.35);
    const go = turn(f.deg ?? 0);
    const paints = new Map();
    const paint = (c) => {
      if (!paints.has(c)) paints.set(c, tone(c, fallback));
      return paints.get(c);
    };
    for (const [tri, n, c] of sculpture(f, h, target)) {
      const at = tri.map(([u, v, w]) => {
        const [a, b] = go(u, w);
        return [x + a, y + v, z + b];
      });
      const [a, b] = go(n[0], n[2]);
      emit(
        slot ? smooth(slot) : cast(c ?? f.color ?? fallback),
        at,
        [a, n[1], b],
        paint(c ?? f.color),
      );
    }
  }

  /** Frame and bars on a pane drawn as a thin glass box, so that close by it reads as a window. */
  function glazing(x, y, z, w, h, d, deg, f) {
    if (f.slot !== 'glass' || f.bars === false || q.win < 4 || h < 0.55 || h > 5) return;
    const flat = d <= 0.32 && w >= 0.55 && w <= 4,
      side = w <= 0.32 && d >= 0.55 && d <= 4;
    if (!flat && !side) return;
    const wide = flat ? w : d,
      half = (flat ? d : w) / 2 + 0.02;
    const c = tone(f.frame, 'frame' in tones ? 'frame' : 'trim'),
      cols = max(1, min(5, round(wide / 0.6))),
      rows = max(1, min(6, round(h / 0.65))),
      t = 0.06,
      m = 0.045;
    for (const back of [0, 180]) {
      const F = frameAt(x, z, deg + (flat ? 0 : 90) + back),
        a = wide / 2;
      const strip = (u0, u1, y0, y1) => panel('paint', F, u0, u1, y0, y1, half, c);
      strip(-a, -a + t, y, y + h);
      strip(a - t, a, y, y + h);
      strip(-a + t, a - t, y, y + t);
      strip(-a + t, a - t, y + h - t, y + h);
      for (let i = 1; i < cols; i++) {
        const u = -a + (wide * i) / cols;
        strip(u - m / 2, u + m / 2, y + t, y + h - t);
      }
      for (let i = 1; i < rows; i++) {
        const v = y + (h * i) / rows;
        strip(-a + t, a - t, v - m / 2, v + m / 2);
      }
    }
  }

  /** Half outlines of shaped wall tops, from the middle (0) to the end (1), heights 0 to 1. */
  const arc = (u0, v0, u1, v1, bulge, n = max(2, ceil(q.seg / 5))) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const a = ((i / n) * PI) / 2;
      return bulge > 0
        ? [u0 + (u1 - u0) * sin(a), v1 + (v0 - v1) * cos(a)]
        : [u0 + (u1 - u0) * (1 - cos(a)), v0 + (v1 - v0) * sin(a)];
    });
  const OUTLINES = {
    triangle: () => [
      [0, 1],
      [1, 0],
    ],
    tablet: () => [
      [0, 1],
      [1, 1],
    ],
    raised: () => [
      [0, 1],
      [0.42, 1],
      [0.42, 0.5],
      [1, 0.5],
    ],
    arch: () => arc(0, 1, 1, 0, 1, max(3, ceil(q.seg / 3))),
    mission: () => [
      ...arc(0, 1, 0.36, 0.7, 1),
      [0.36, 0.62],
      [0.5, 0.62],
      ...arc(0.5, 0.62, 0.86, 0.2, -1),
      [1, 0.2],
    ],
    dutch: () => [
      ...arc(0, 1, 0.2, 0.88, 1),
      [0.26, 0.88],
      [0.26, 0.76],
      ...arc(0.26, 0.76, 0.56, 0.4, -1),
      [0.62, 0.4],
      [0.62, 0.32],
      ...arc(0.62, 0.32, 0.93, 0.06, -1),
      [1, 0.06],
    ],
    baroque: () => [
      [0, 1],
      [0.36, 0.84],
      [0.36, 0.78],
      [0.31, 0.78],
      [0.31, 0.5],
      ...arc(0.31, 0.5, 0.84, 0.12, -1),
      [1, 0.12],
    ],
    ogee: () => [...arc(0, 1, 0.45, 0.5, -1), ...arc(0.45, 0.5, 1, 0, 1)],
    stepped: (n = 5) =>
      Array.from({ length: n }, (_, i) => [
        [i / n, 1 - i / n],
        [(i + 1) / n, 1 - i / n],
      ]).flat(),
  };
  /** A wall top cut to an outline: mission, Dutch and Baroque gables, false fronts. */
  function front(f) {
    const { v, F, L, u } = edgeFrame(f);
    const w = (f.w ?? L) / 2,
      h = f.h ?? w,
      y = v.y0 + (f.y ?? v.y1 - v.y0),
      d = f.out ?? 0.06,
      t = f.thick ?? 0.5;
    const slot = f.slot ?? v.m.slot ?? 'wall',
      c = tone(f.color ?? v.m.color, slot in TONES ? slot : 'wall'),
      cc = tone(f.trim, 'trim');
    const half = Array.isArray(f.shape)
      ? f.shape
      : (OUTLINES[f.shape ?? 'mission'] ?? fail(`unknown front ${f.shape}`))(f.steps);
    const line = [
      ...half.map(([k, g]) => [-k * w, g * h]).reverse(),
      ...half.map(([k, g]) => [k * w, g * h]),
    ];
    const n = outOf(F),
      back = n.map((k) => -k);
    const low = f.low ?? 0.02;
    for (let i = 0; i + 1 < line.length; i++) {
      const [ua, ha] = line[i],
        [ub, hb] = line[i + 1];
      const wide = ub - ua,
        run = hypot(wide, hb - ha);
      if (run < 0.004) continue;
      if (wide > 0.004)
        for (const [dd, dir] of [
          [d, n],
          [d - t, back],
        ])
          poly(
            slot,
            [
              V(F, u + ua, y - low, dd),
              V(F, u + ub, y - low, dd),
              V(F, u + ub, y + hb, dd),
              V(F, u + ua, y + ha, dd),
            ],
            c,
            dir,
          );
      // Coping along the outline.
      const nu = -(hb - ha) / run,
        nv = wide / run,
        out = [F.along[0] * nu, nv, F.along[1] * nu];
      const at = (k, g, o, dd) => V(F, u + k + nu * o, y + g + nv * o, dd);
      const lip = q.trim >= 1 ? 0.09 : 0,
        rim = q.trim >= 1 ? 0.05 : 0;
      poly(
        'trim',
        [
          at(ua, ha, rim, d + lip),
          at(ub, hb, rim, d + lip),
          at(ub, hb, rim, d - t - lip),
          at(ua, ha, rim, d - t - lip),
        ],
        cc,
        out,
      );
      if (lip)
        for (const [dd, dir] of [
          [d + lip, n],
          [d - t - lip, back],
        ])
          poly(
            'trim',
            [
              at(ua, ha, -0.16, dd),
              at(ub, hb, -0.16, dd),
              at(ub, hb, rim, dd),
              at(ua, ha, rim, dd),
            ],
            cc,
            dir,
          );
    }
    if (q.win >= 1)
      for (const [i, o] of (f.holes ?? []).entries()) {
        const hole = {
          u: u + (o.x ?? 0),
          w: o.w ?? 1,
          y0: y + (o.y ?? 0.6),
          y1: y + (o.y ?? 0.6) + (o.h ?? 1.8),
          s: { head: o.head ?? 'round' },
          i,
        };
        for (const [G, dd] of [
          [F, d],
          [{ ...F, normal: F.normal.map((k) => -k), P: (a, b, e) => F.P(a, b, -e) }, t - d],
        ]) {
          if (q.win >= 2) {
            const k = faces.length;
            pane(
              G,
              { ...hole, w: hole.w + 0.36, y0: hole.y0 - 0.14, y1: hole.y1 + 0.18 },
              dd + 0.035,
              cc,
            );
            for (let j = k; j < faces.length; j++) faces[j][0] = 'trim';
          }
          pane(G, hole, dd + 0.075, tone(o.glass, 'dark'), o.glass ? opening(o.glass) : 'dark');
        }
      }
    const top = half[0][1] * h;
    const p0 = F.P(u, 0, d - t / 2);
    if (f.finial)
      finial(
        p0[0],
        y + top - 0.02,
        p0[2],
        f.finialH ?? max(1, h * 0.25),
        f.finial,
        tone(f.finialColor, 'trim'),
      );
    if (f.urns && q.orn >= 1)
      for (const k of Array.isArray(f.urns) ? f.urns : [-1, 1]) {
        const e = half.findLast(([g]) => g <= abs(k) + 1e-6) ?? half.at(-1),
          p = F.P(u + k * (w - 0.3), 0, d - t / 2),
          b = y + e[1] * h;
        turned(
          'trim',
          p[0],
          p[2],
          [
            [b, 0.24],
            [b + 0.35, 0.24],
            [b + 0.4, 0.12],
            [b + 0.8, 0.3],
            [b + 1.1, 0.2],
            [b + 1.7, 0.02],
          ],
          cc,
          max(5, min(12, floor(q.seg / 3))),
          { capTop: false },
        );
      }
  }

  /** Parts that find their own ground, piece by piece. */
  const SEATED = new Set([
    'wall',
    'rampart',
    'boxes',
    'rods',
    'sheet',
    'chimneys',
    'falls',
    'cave',
    'dam',
  ]);
  /** Parts whose `at` may carry the height itself: [x, y, z], or [x, z] with a separate `y`. */
  const LIFTED = new Set(['box', 'finial', 'flag']);
  /** Parts that belong to one wall and cannot stand free. */
  const ON_WALL = new Set(['steps', 'canopy', 'balcony']);
  /** How thick the floor of a raised, open porch is. */
  const deckOf = (f) => (f.open === true ? 0.3 : f.open);
  const lifted = ({ at, y = 0 }) => (at.length === 2 ? [at[0], y, at[1]] : at);
  /**
   * The line a bridge follows. `path` holds [x, y, z] along the deck, as in the placement's `deckProfile`; without it
   * the bridge runs straight for `len` meters from `at`, turned by `deg`, with its road `hump` higher in the middle.
   */
  function lane(f) {
    if (f.path) {
      const pts = f.path
          .map((v) => (v.length === 2 ? [v[0], v[1], 0] : v))
          .sort((a, b) => a[0] - b[0]),
        U0 = pts[0][0],
        U1 = pts.at(-1)[0];
      const seg = (u) => {
        let i = 0;
        while (i + 2 < pts.length && u > pts[i + 1][0]) i++;
        return i;
      };
      const slope = pts.slice(1).map((b, i) => (b[2] - pts[i][2]) / max(1e-6, b[0] - pts[i][0]));
      const line = (u) => {
        const i = seg(u),
          [a, b] = [pts[i], pts[i + 1]],
          t = (u - a[0]) / max(1e-6, b[0] - a[0]);
        // across the bridge: the mean direction at a corner, so that both sides meet there
        const near =
            abs(u - a[0]) < 1e-3 && i > 0
              ? i - 1
              : abs(u - b[0]) < 1e-3 && i + 2 < pts.length
                ? i + 1
                : i,
          k = tan((Math.atan2(slope[i], 1) + Math.atan2(slope[near], 1)) / 2),
          l = hypot(k, 1);
        return { y: a[1] + (b[1] - a[1]) * t, z: a[2] + (b[2] - a[2]) * t, n: [-k / l, 1 / l] };
      };
      const at = (u, v, s) => {
        const o = line(u);
        return [u + o.n[0] * s, v, o.z + o.n[1] * s];
      };
      const road = (u) => line(u).y;
      return {
        U0,
        U1,
        cuts: pts.map((v) => v[0]),
        road,
        at,
        P: (u, h, s) => at(u, road(u) + h, s),
        side: (a, b, d) => {
          const n = line((a + b) / 2).n;
          return [n[0] * d, 0, n[1] * d];
        },
      };
    }
    const L = f.len ?? 40,
      y = f.y ?? 0,
      hump = f.hump ?? 0,
      G = frameAt(f.at?.[0] ?? 0, f.at?.[1] ?? 0, f.deg ?? 0),
      road = (u) => y + hump * max(0, 1 - ((2 * u) / L) ** 2),
      m = hump ? 12 : 1;
    return {
      U0: -L / 2,
      U1: L / 2,
      cuts: Array.from({ length: m + 1 }, (_, i) => -L / 2 + (L * i) / m),
      road,
      at: (u, v, s) => G.P(u, v, s),
      P: (u, h, s) => G.P(u, road(u) + h, s),
      side: (_a, _b, d) => [G.normal[0] * d, 0, G.normal[1] * d],
    };
  }
  /** How many of a long row of rods the present step of the detail ladder keeps. */
  const spare = () => (q.bare ? 0.3 : q.win === 0 ? 0.45 : q.orn === 0 ? 0.65 : 1);
  /** Strips and bars that follow the line of a bridge. */
  function bars(way, slot) {
    const { P, cuts, U0, U1 } = way,
      up = [0, 1, 0];
    const strip = (a, b, s0, s1, h0, color, sl = slot) =>
      poly(sl, [P(a, h0, s0), P(b, h0, s0), P(b, h0, s1), P(a, h0, s1)], color, up);
    const box = (s0, s1, v0, v1, color, sl = slot, from = U0, to = U1, lid = color) => {
      // a bar along the deck between two lines beside it and two heights above it
      const u = [from, ...cuts.filter((k) => k > from + 0.01 && k < to - 0.01), to];
      for (let i = 0; i + 1 < u.length; i++) {
        const [a, b] = [u[i], u[i + 1]];
        strip(a, b, s0, s1, v1, lid, sl);
        poly(sl, [P(a, v0, s0), P(b, v0, s0), P(b, v0, s1), P(a, v0, s1)], color, [0, -1, 0]);
        for (const [s, d] of [
          [s0, -1],
          [s1, 1],
        ])
          poly(sl, [P(a, v0, s), P(b, v0, s), P(b, v1, s), P(a, v1, s)], color, way.side(a, b, d));
      }
      for (const [e, d] of [
        [from, -1],
        [to, 1],
      ])
        poly(sl, [P(e, v0, s0), P(e, v0, s1), P(e, v1, s1), P(e, v1, s0)], color, [d, 0, 0]);
    };
    return { strip, box };
  }
  /** What lies on a bridge: roadway, walkways, lines, tracks and lamps. */
  function roadway(f, way, w, slot) {
    const { P, cuts, U0, U1 } = way,
      L = U1 - U0,
      top = tone(f.deck ?? '6f6f6d'),
      { strip, box } = bars(way, slot);
    const walk = f.walk ?? 0,
      inner = w / 2 - walk;
    if (q.level >= 1) {
      for (let i = 0; i + 1 < cuts.length; i++)
        strip(cuts[i], cuts[i + 1], -inner + 0.02, inner - 0.02, 0.03, top);
      if (walk)
        for (const s of [-1, 1]) {
          const [a, b] = [s * inner, s * (w / 2 - 0.02)];
          box(min(a, b), max(a, b), 0.01, f.kerb ?? 0.18, tone(f.walkColor ?? 'a8a49b'));
        }
    }
    const marks = tone('e9e6dc'),
      along = (s, from, to, half, h, color) => {
        const u = [from, ...cuts.filter((k) => k > from + 0.01 && k < to - 0.01), to];
        for (let i = 0; i + 1 < u.length; i++) strip(u[i], u[i + 1], s - half, s + half, h, color);
      };
    if (f.lanes && q.level >= 1) {
      const lanes = f.lanes,
        across = (2 * inner - 0.6) / lanes;
      for (const s of [-1, 1]) along(s * (inner - 0.3), U0, U1, 0.07, 0.06, marks);
      for (let i = 1; i < lanes; i++) {
        const s = -inner + 0.3 + across * i;
        if (lanes % 2 === 0 && i === lanes / 2 && f.twoWay !== false)
          for (const e of lanes > 2 ? [-0.14, 0.14] : [0])
            along(s + e, U0, U1, 0.06, 0.06, tone(f.centre ?? 'e9e6dc'));
        else {
          const n = min([0, 0, 60, 160][q.level], floor(L / 9));
          for (let k = 0; k < n; k++) {
            const a = U0 + (L * (k + 0.33)) / n;
            along(s, a, a + min(3, L / n / 2), 0.06, 0.06, marks);
          }
        }
      }
    }
    if (f.tracks && q.level >= 1) {
      const n = f.tracks,
        gap = f.gauge ?? 1.435;
      for (let i = 0; i < n; i++) {
        const s = (i - (n - 1) / 2) * 3.7;
        along(s, U0, U1, 1.5, 0.08, tone(f.ballast ?? '7d766c'));
        if (q.level >= 2)
          for (const e of [-1, 1])
            box(
              s + (e * gap) / 2 - 0.05,
              s + (e * gap) / 2 + 0.05,
              0.1,
              0.27,
              tone('8a7f78'),
              'trim',
            );
        if (q.level === 3) {
          const m = min(260, floor(L / 0.9));
          for (let k = 0; k < m; k++) {
            const a = U0 + (L * (k + 0.5)) / m;
            strip(a - 0.13, a + 0.13, s - 1.25, s + 1.25, 0.12, tone(f.sleepers ?? '6a5a4a'));
          }
        }
      }
    }
    if (f.lamps && q.level >= 1) {
      // posts along both edges: `every` meters, `h` high, `arm` toward the road
      const o = { every: 30, h: 7, arm: 1.2, r: 0.07, in: 0.3, ...f.lamps },
        n = max(1, round(min([0, 14, 60, 90][q.level], L / o.every) * spare())),
        lc = tone(o.color ?? '4a4d4c', 'trim');
      for (let i = 0; i < n; i++)
        for (const s of o.side ? [o.side] : [-1, 1]) {
          const u = U0 + (L * (i + 0.5)) / n,
            e = s * (w / 2 - o.in),
            e1 = e - s * o.arm;
          rod('trim', P(u, 0, e), P(u, o.h, e), o.r, lc, 4);
          if (o.arm) rod('trim', P(u, o.h, e), P(u, o.h + 0.1, e1), o.r * 0.8, lc, 4);
          if (q.level >= 2)
            box(
              min(e1, e1 - s * 0.6),
              max(e1, e1 - s * 0.6),
              o.h - 0.02,
              o.h + 0.14,
              tone(o.head ?? 'd9d6c8'),
              'trim',
              u - 0.14,
              u + 0.14,
            );
        }
    }
  }
  /** Parapets or railings along both edges of a bridge. */
  function edgeRails(f, way, w, slot) {
    if (f.parapet === false) return;
    const pr = { h: 1, t: 0.4, style: 'solid', ...f.parapet },
      { P, cuts, U0, U1 } = way,
      L = U1 - U0,
      set = pr.in ?? 0;
    for (const s of pr.side ? [pr.side] : [-1, 1]) {
      const e = s * (w / 2 - set);
      if (pr.style === 'rail') {
        const r = pr.r ?? 0.04,
          rc = tone(pr.color, 'trim');
        for (const v of q.orn >= 2 ? (pr.bars ?? [0.35, 0.68, 1]) : [1])
          for (let i = 0; i + 1 < cuts.length; i++)
            rod(
              'trim',
              P(cuts[i], pr.h * v, e),
              P(cuts[i + 1], pr.h * v, e),
              max(r, [0.09, 0.06, 0, 0][q.level]),
              rc,
              4,
            );
        const n = max(
          1,
          round(
            min([10, 48, 170, 420][q.level], L / (pr.every ?? (q.orn >= 4 ? 1.8 : 3.6))) * spare(),
          ),
        );
        for (let i = 0; i <= n && !(q.level === 0 && q.orn === 0); i++) {
          const u = U0 + (L * i) / n;
          rod('trim', P(u, -0.05, e), P(u, pr.h, e), r * 1.2, rc, 4);
        }
        continue;
      }
      const pc = tone(pr.color ?? f.color, slot),
        [i0, i1] = [e - pr.t / 2, e + pr.t / 2];
      for (let i = 0; i + 1 < cuts.length; i++) {
        const [a, b] = [cuts[i], cuts[i + 1]];
        for (const [k, d] of [
          [i0, -1],
          [i1, 1],
        ])
          poly(
            slot,
            [P(a, -0.02, k), P(b, -0.02, k), P(b, pr.h, k), P(a, pr.h, k)],
            pc,
            way.side(a, b, d),
          );
        poly(
          'trim',
          [P(a, pr.h, i0), P(b, pr.h, i0), P(b, pr.h, i1), P(a, pr.h, i1)],
          tone(pr.cap ?? f.trimColor, 'trim'),
          [0, 1, 0],
        );
      }
      for (const [u, d] of [
        [U0, -1],
        [U1, 1],
      ]) {
        const v = way.side(U0, U1, 1);
        poly(slot, [P(u, -0.02, i0), P(u, -0.02, i1), P(u, pr.h, i1), P(u, pr.h, i0)], pc, [
          v[2] * d,
          0,
          -v[0] * d,
        ]);
      }
    }
  }
  const PARTS = {
    tower,
    front,
    dome: cupola,
    cupola,
    door(f) {
      const { v, F, u } = edgeFrame(f);
      const y = v.y0 + (f.y ?? 0),
        w = f.w ?? 1.6,
        h = f.h ?? 2.7;
      if (f.steps)
        steps(F, u, w + 1.2, f.y ?? f.steps * 0.17, f.steps, 0.7, { color: f.stepColor });
      doorway(F, u, y, w, h, f);
      if (f.hood && q.orn >= 1) {
        if (f.hood === 'pediment') pediment(F, u, w + 1, y + h + 0.5, (w + 1) * 0.28, 0, 0.55, {});
        else
          block(
            'trim',
            F,
            u - w / 2 - 0.5,
            u + w / 2 + 0.5,
            y + h + 0.35,
            y + h + 0.6,
            0,
            f.hood === true ? 0.9 : f.hood,
            tone(f.trim, 'trim'),
          );
      }
    },
    portal(f) {
      // A projecting gabled or flat-topped doorcase, as on churches, temples and gates.
      const { v, F, u } = edgeFrame(f),
        y = v.y0 + (f.y ?? 0),
        w = f.w ?? 5,
        h = f.h ?? 6,
        d = f.d ?? 1.2,
        slot = f.slot ?? 'wall',
        c = tone(f.color, slot);
      block(slot, F, u - w / 2, u + w / 2, y - bury, y + h, -0.05, d, c, 'bu');
      if (f.rise)
        pediment(F, u, w, y + h, f.rise, -0.05, d, {
          slot,
          color: f.color ?? slot,
          roofColor: f.roofColor,
        });
      else if (q.trim >= 1)
        block(
          'trim',
          F,
          u - w / 2 - 0.12,
          u + w / 2 + 0.12,
          y + h - 0.35,
          y + h + 0.1,
          -0.05,
          d + 0.14,
          tone('trim'),
        );
      const G = {
        ...facade([F.P(u - w / 2, 0, d)[0], F.P(u - w / 2, 0, d)[2]], F.along),
        length: w,
      };
      doorway(G, w / 2, y, f.doorW ?? w * 0.45, f.doorH ?? h * 0.62, {
        orders: 2,
        ...f,
        w: undefined,
        h: undefined,
        color: f.doorColor,
      });
    },
    portico(f) {
      const { v, F, L, u } = edgeFrame(f);
      const w = f.w ?? min(L * 0.7, 12),
        d = f.depth ?? 3,
        y = f.y ?? (f.steps ?? 3) * 0.17,
        h = f.h ?? v.y1 - v.y0 - y,
        n = f.cols ?? f.n ?? 4,
        r = f.r ?? min(h * 0.055, w / n / 4),
        c = tone(f.color, 'trim');
      block(
        'trim',
        F,
        u - w / 2 - r * 2,
        u + w / 2 + r * 2,
        f.open ? y - deckOf(f) : -bury,
        y,
        -0.05,
        d + r * 2,
        tone(f.stepColor, 'trim'),
        f.open ? 'b' : 'bu',
      );
      if (f.steps !== 0 && !f.open)
        steps(F, u, w + r * 2, y - 0.16, max(1, (f.steps ?? 3) - 1), d + r * 2, { sides: false });
      const at = (k, dd) => F.P(u - w / 2 + r + ((w - 2 * r) * k) / (n - 1), 0, dd);
      const deg = Math.atan2(F.along[1], F.along[0]) / RAD;
      const entab = f.entab ?? max(0.5, h * 0.13);
      for (let k = 0; k < n; k++) {
        const p = at(k, d - r);
        column(p[0], p[2], y, h - entab, r, { order: f.order, color: f.color, deg });
      }
      const rows = f.rows ?? (d > 4.5 ? 2 : 1);
      for (let j = 1; j < rows; j++)
        for (const k of f.deep ? Array.from({ length: n }, (_, i) => i) : [0, n - 1]) {
          const p = at(k, (d - r) * (1 - j / rows));
          column(p[0], p[2], y, h - entab, r, { order: f.order, color: f.color, deg });
        }
      const yb = y + h - entab;
      block(
        'trim',
        F,
        u - w / 2 - r * 0.4,
        u + w / 2 + r * 0.4,
        yb,
        yb + entab * 0.7,
        -0.05,
        d,
        c,
        'b',
      );
      block(
        'trim',
        F,
        u - w / 2 - r * 1.2,
        u + w / 2 + r * 1.2,
        yb + entab * 0.7,
        yb + entab,
        -0.05,
        d + r * 0.8,
        c,
        'b',
      );
      if (q.trim >= 4) {
        const m = round(w / 0.55);
        for (let i = 0; i < m; i++)
          block(
            'trim',
            F,
            u - w / 2 + (w * (i + 0.25)) / m,
            u - w / 2 + (w * (i + 0.75)) / m,
            yb + entab * 0.5,
            yb + entab * 0.69,
            d,
            d + r * 0.5,
            c,
            'bt',
          );
      }
      if (f.ped !== 0) {
        const rise = f.ped ?? w * 0.2;
        pediment(F, u, w + r * 2, yb + entab, rise, -(f.back ?? 0.2), d + r * 0.6, {
          color: f.color,
          roofColor: f.roofColor,
          tympanum: f.tympanum,
        });
      } else if (f.rail) balustrade(F, u - w / 2, u + w / 2, yb + entab, d - 0.2, c);
    },
    colonnade(f) {
      // Columns along walls or a free path carrying a beam and, if wanted, a roof back to the wall.
      for (const e of listEdges(f)) {
        const { v, F, L } = edgeFrame({ ...f, edge: e });
        const inset = f.inset ?? 0.4,
          d = f.depth ?? 2.5,
          y = f.y ?? 0,
          bay = f.bay ?? 3;
        // Without a roof of its own the beam runs under the eaves of the building, not through them.
        const top = v.y0 + y + (f.h ?? 4) + (f.beam ?? 0.35),
          drop = f.roof === 0 ? alongEaves(F, d, v.y0 + y, top) : 0,
          h = (f.h ?? 4) - drop;
        const n = f.n ?? max(1, round((L - 2 * inset) / bay)),
          r = f.r ?? 0.24;
        const deg = Math.atan2(F.along[1], F.along[0]) / RAD;
        const step = q.bare ? 5 : q.orn === 0 ? 2 : 1;
        for (let i = 0; i <= n; i += step) {
          const p = F.P(inset + ((L - 2 * inset) * i) / n, 0, d - r);
          column(p[0], p[2], v.y0 + y, h, r, {
            order: f.order ?? 'square',
            color: f.color,
            slot: f.slot,
            deg,
          });
        }
        const a = f.extend ? -d : inset - r,
          b = f.extend ? L + d : L - inset + r;
        block(
          'trim',
          F,
          a,
          b,
          v.y0 + y + h,
          v.y0 + y + h + (f.beam ?? 0.35),
          d - 2 * r,
          d,
          tone(f.beamColor ?? f.color, 'trim'),
          '',
        );
        if (f.open) {
          const under = v.y0 + y - deckOf(f);
          block('trim', F, a, b, under, v.y0 + y, -0.05, d + 0.1, tone(f.deck ?? f.color, 'trim'));
        } else if (y > 0.05)
          block('base', F, a, b, v.y0 - bury, v.y0 + y, -0.05, d + 0.15, tone('base'), 'bu');
        if (f.roof !== 0)
          leanTo(F, a - 0.25, b + 0.25, v.y0 + y + h + (f.beam ?? 0.35), f.rise ?? 0.8, d + 0.4, f);
        if (f.rail && q.orn >= 2)
          balustrade(F, a, b, v.y0 + y, d - r * 1.4, tone(f.railColor ?? f.color, 'trim'), f.rail);
      }
    },
    arcade(f) {
      for (const e of listEdges(f)) {
        const { v, F, L } = edgeFrame({ ...f, edge: e });
        const d = f.depth ?? 0,
          t = f.thick ?? 0.6,
          h = f.h ?? 5,
          bay = f.bay ?? 4,
          y = v.y0 + (f.y ?? 0);
        const u0 = f.u0 ?? 0,
          u1 = f.u1 ?? L,
          len = u1 - u0;
        const G = { ...facade([F.P(u0, 0, d)[0], F.P(u0, 0, d)[2]], F.along), length: len };
        const n = f.n ?? max(1, round((len - 0.8) / bay)),
          w = f.w ?? bay * 0.72,
          oh = f.open ?? h * 0.8;
        const list = Array.from({ length: n }, (_, i) => ({
          u: 0.4 + ((len - 0.8) * (i + 0.5)) / n,
          w: min(w, ((len - 0.8) / n) * 0.9),
          y0: y + 0.02,
          y1: y + oh,
          s: { head: f.head ?? 'round' },
          i,
        }));
        const c = tone(f.color, f.slot ?? 'wall');
        screen(f.slot ?? 'wall', G, len, y, y + h, list, t, c, { low: f.y ? y : y - bury });
        if (q.trim >= 2)
          for (const o of list) {
            const s = {
              head: f.head ?? 'round',
              surround: 'arch',
              jambs: false,
              sill: false,
              lights: [1, 1],
              keystone: f.keystone,
            };
            const lift = q.win;
            q = { ...q, win: 3 };
            dress(G, { ...o, s }, -t);
            q = { ...q, win: lift };
          }
        if (q.trim >= 1)
          block('trim', G, -0.05, len + 0.05, y + h - 0.25, y + h, 0, 0.14, tone(f.trim, 'trim'));
        if (d > 0.5 && f.roof !== 0)
          leanTo(F, u0 - 0.1, u1 + 0.1, y + h, f.rise ?? d * 0.35, d + 0.3, f);
      }
    },
    veranda(f) {
      const floors = f.floors ?? 1,
        h = f.h ?? 3;
      for (let k = 0; k < floors; k++) {
        const y = (f.y ?? 0.35) + k * (h + 0.35);
        PARTS.colonnade({
          order: 'square',
          r: 0.1,
          bay: 2.6,
          rail: 1,
          depth: 2.4,
          color: f.color ?? 'trim',
          ...f,
          y: k ? y : (f.y ?? 0.35),
          h,
          roof: k === floors - 1 ? f.roof : 0,
          open: k ? 0.2 : f.open,
        });
      }
    },
    steps(f) {
      const { F, u, v } = edgeFrame(f);
      // Steps up to a podium are cut from the same stone.
      const own =
        !f.slot && isPodium(v) ? { slot: v.m.slot ?? 'wall', color: f.color ?? v.m.color } : {};
      steps(F, u, f.w ?? 4, v.y0 + (f.h ?? (f.n ?? 5) * 0.17), f.n ?? 5, f.out ?? 0.6, {
        ...f,
        ...own,
      });
    },
    bay(f) {
      const { v, F, u } = edgeFrame(f),
        w = f.w ?? 3,
        d = f.depth ?? 1.1,
        y = v.y0 + (f.y ?? 0),
        h = f.h ?? v.y1 - v.y0;
      const shape = f.shape ?? 'cant';
      const pts =
        shape === 'box'
          ? [
              [-0.5, -0.1],
              [-0.5, d],
              [0.5, d],
              [0.5, -0.1],
            ]
          : shape === 'bow'
            ? Array.from({ length: 7 }, (_, i) => [
                -0.5 * cos((i / 6) * PI),
                i === 0 || i === 6 ? -0.1 : d * sin((i / 6) * PI),
              ])
            : [
                [-0.5, -0.1],
                [-0.28, d],
                [0.28, d],
                [0.5, -0.1],
              ];
      const ring = outwardRing(
        pts.map(([k, dd]) => {
          const p = F.P(u + k * w, 0, dd);
          return [p[0], p[2]];
        }),
      );
      const slot = f.slot ?? v.m.slot ?? 'wall',
        color = tone(f.color ?? v.m.color, slot);
      const spec = style(
        f.face ?? {
          ...style(v.m.face),
          bay: 99,
          n: 1,
          w: shape === 'box' ? w * 0.6 : w * 0.36,
          edge: 0.15,
        },
      );
      ring.forEach((p, i) => {
        const G = wallFace(p, ring[(i + 1) % ring.length]);
        if (G.normal[0] * F.normal[0] + G.normal[1] * F.normal[1] < -0.9) return;
        wall(
          slot,
          G,
          y,
          y + h,
          { ...spec, w: min(spec.w, G.length * 0.78) },
          f.floors ?? v.m.floors ?? 2,
          color,
          `b${u}`,
          -1,
          f.y ? y : y - bury,
        );
      });
      if (f.y)
        sheet(
          'trim',
          ring.map((p) => [p[0], y, p[1]]),
          ring.map((p) => [p[0], -p[1]]),
          tone('trim'),
          [0, -1, 0],
        );
      if (q.trim >= 1)
        moulding('trim', ring, y + h, CORNICES[f.cornice ?? 'eaves'] ?? COURSE, tone('trim'));
      roofOver([ring], y + h, { type: 'flat', over: 0.15, ...(f.roof ?? {}) }, slot, color, 'bay');
    },
    turret(f) {
      const at = f.at ?? (volumes[f.mass ?? 0] ?? fail('missing volume')).outer[f.corner ?? 0];
      if (f.corbel && f.y)
        turned(
          f.slot ?? 'wall',
          at[0],
          at[1],
          [
            [f.y - (f.w ?? 2.4) * 0.6, (f.w ?? 2.4) * 0.12],
            [f.y, (f.w ?? 2.4) / 2],
          ],
          tone(f.color, f.slot ?? 'wall'),
          f.n && f.n !== 'round' ? f.n : max(8, round(q.seg / 4) * 4),
          { capTop: false, deg: (f.deg ?? 0) + (f.n && f.n !== 'round' ? 180 / f.n : 0) },
        );
      tower({
        n: 'round',
        w: 2.4,
        stages: 2,
        shrink: 1,
        top: 'cone',
        topH: 3,
        belfry: false,
        ...f,
        at,
      });
    },
    dormers(f) {
      const roofsOf = roofs.filter((r) => r.self === (f.mass ?? 0));
      if (!roofsOf.length) fail('dormers need a sloping roof');
      const roof = roofsOf[0];
      for (const e of listEdges(f)) {
        const { F, L } = edgeFrame({ ...f, edge: e });
        const n = f.n ?? max(1, round(L / (f.bay ?? 4))),
          w = f.w ?? 1.5,
          h = f.h ?? 1.4,
          inn = f.in ?? 0.7;
        const y = roof.y + roofHeight(roof, inn),
          rise = f.rise ?? w * 0.45;
        // Run back until the slope has climbed past the dormer's own roof.
        let back = inn;
        while (roofHeight(roof, back) < roofHeight(roof, inn) + h + rise && back < inn + 9)
          back += 0.2;
        for (let i = 0; i < n; i++) {
          const u = f.us ? f.us[i] * L : (L * (i + 0.5)) / n;
          if (f.us && f.us[i] === undefined) continue;
          dormer(
            F,
            u,
            y,
            w,
            h,
            -back,
            -inn,
            f,
            f.slot ?? roof.wallSlot,
            roof.wallColor,
            roof.slot,
            roof.color,
          );
        }
      }
    },
    gable(f) {
      // A gabled front flush with (or proud of) the wall, its roof running back into the main one.
      const { v, F, u } = edgeFrame(f);
      const roof = roofs.find((r) => r.self === v.id);
      const w = f.w ?? 6,
        h = f.h ?? 0.6,
        rise = f.rise ?? w * 0.55,
        out = f.out ?? 0.12;
      // The roof ends in the main one, or at the middle of a narrow building, closed by a back wall.
      const most = max(1, min(14, across(v, F, u) / 2));
      let back = 1;
      if (roof) while (roofHeight(roof, back) < h + rise && back < most) back += 0.25;
      back = f.back ?? min(back, most);
      const closed = !roof || roofHeight(roof, back) < h + rise - 0.05;
      dormer(
        F,
        u,
        v.y1,
        w,
        h,
        -back,
        out,
        {
          roof: 'gable',
          rise,
          low: f.low ?? -0.02,
          face: f.face ?? 'blank',
          over: 0.25,
          closed,
          ...f,
        },
        v.m.slot ?? 'wall',
        tone(f.color ?? v.m.color, v.m.slot ?? 'wall'),
        roof?.slot ?? 'roof',
        roof?.color ?? tone('roof'),
      );
      if (f.window && q.win >= 1) {
        const o = {
          u,
          w: f.window.w ?? 1.2,
          y0: v.y1 + (f.window.y ?? h),
          y1: v.y1 + (f.window.y ?? h) + (f.window.h ?? 1.6),
          s: { head: 'round', ...f.window },
          i: 0,
        };
        pane(F, o, out + 0.05, tone('glass'));
      }
    },
    chimneys(f) {
      for (const [x, z, given, w = 1.1, d = 0.8, deg = design.deg ?? 0] of f.at) {
        // A stack shows above the slope it goes through, not just its pots.
        const slope = max(
          ...[
            [0, 0],
            [-w / 2, -d / 2],
            [w / 2, -d / 2],
            [w / 2, d / 2],
            [-w / 2, d / 2],
          ].map(([a, b]) => {
            const [u, v] = turn(deg)(a, b);
            return slopeAt(x + u, z + v) ?? -Infinity;
          }),
        );
        const top = slope - given < 2.5 ? max(given, slope + 0.7) : given;
        sit(x, z);
        const y0 = f.from ?? min(...volumes.map((v) => v.y1)) - 0.3,
          c = tone(f.color, f.slot ?? 'wall');
        boxAt(f.slot ?? 'wall', x, y0, z, w, top - y0, d, c, deg, 'u');
        if (q.orn >= 1)
          boxAt('trim', x, top - 0.35, z, w + 0.2, 0.22, d + 0.2, tone(f.trim, 'trim'), deg);
        // A second, smaller course under the cap.
        if (q.orn >= 6)
          boxAt('trim', x, top - 0.45, z, w + 0.1, 0.1, d + 0.1, tone(f.trim, 'trim'), deg, 't');
        if (q.orn >= 2 && f.pots !== 0) {
          const n = f.pots ?? max(1, round(w / 0.55));
          for (let i = 0; i < n; i++) {
            const [dx, dz] = turn(deg)(((i + 0.5) / n - 0.5) * w * 0.86, 0);
            turned(
              'trim',
              x + dx,
              z + dz,
              q.orn >= 6
                ? [
                    [top, 0.17],
                    [top + 0.08, 0.15],
                    [top + 0.46, 0.115],
                    [top + 0.5, 0.15],
                    [top + 0.6, 0.15],
                    [top + 0.6, 0.1],
                    [top + 0.5, 0.09],
                  ]
                : [
                    [top, 0.15],
                    [top + 0.6, 0.12],
                  ],
              tone(f.potColor ?? 'a8644a'),
              max(5, min(10, floor(q.seg / 4))),
            );
          }
        }
      }
    },
    buttresses(f) {
      if (q.orn < 1) return;
      for (const e of listEdges(f)) {
        const { v, F, L } = edgeFrame({ ...f, edge: e });
        const n = f.n ?? max(1, round(L / (f.bay ?? 5))),
          w = f.w ?? 0.8,
          d = f.d ?? 1.1,
          h = f.h ?? (v.y1 - v.y0) * 0.86,
          c = tone(f.color ?? v.m.color, f.slot ?? v.m.slot ?? 'wall'),
          slot = f.slot ?? v.m.slot ?? 'wall';
        for (let i = 0; i <= n; i++) {
          const u = (f.edge0 ?? 0.45) + ((L - 2 * (f.edge0 ?? 0.45)) * i) / n;
          const p = F.P(u, 0, d * 0.7);
          if (covered(p[0], p[2], v.y0 + 1, v.id)) continue;
          for (const [a, b, k] of q.orn >= 2
            ? [
                [0, 0.58, 1],
                [0.58, 1, 0.55],
              ]
            : [[0, 1, 0.8]]) {
            const ya = v.y0 + a * h,
              yb = v.y0 + b * h;
            block(slot, F, u - w / 2, u + w / 2, a ? ya : ya - bury, yb, -0.05, d * k, c, 'but');
            // Sloped weathering on each set-off.
            const back = b < 1 ? d * 0.55 : 0,
              rise = d * (k - back / d) * 1.1;
            poly(
              'trim',
              [
                V(F, u - w / 2, yb, d * k),
                V(F, u + w / 2, yb, d * k),
                V(F, u + w / 2, yb + rise, back),
                V(F, u - w / 2, yb + rise, back),
              ],
              tone('trim'),
              [F.normal[0], 1, F.normal[1]],
            );
            for (const s of [-1, 1])
              poly(
                slot,
                [
                  V(F, u + (s * w) / 2, yb, d * k),
                  V(F, u + (s * w) / 2, yb + rise, back),
                  V(F, u + (s * w) / 2, yb, back),
                ],
                c,
                [F.along[0] * s, 0, F.along[1] * s],
              );
            // One that rises past the wall is seen from behind too.
            if (b === 1 && yb + rise > v.y1 + 0.05) {
              const behind = [-F.normal[0], 0, -F.normal[1]],
                from = max(ya, v.y1 - 0.2);
              if (yb > from + 0.01)
                poly(
                  slot,
                  [
                    V(F, u - w / 2, from, -0.05),
                    V(F, u + w / 2, from, -0.05),
                    V(F, u + w / 2, yb, -0.05),
                    V(F, u - w / 2, yb, -0.05),
                  ],
                  c,
                  behind,
                );
              poly(
                slot,
                [
                  V(F, u - w / 2, yb, 0),
                  V(F, u + w / 2, yb, 0),
                  V(F, u + w / 2, yb + rise, 0),
                  V(F, u - w / 2, yb + rise, 0),
                ],
                c,
                behind,
              );
            }
          }
          if (f.pinnacle) {
            const pt = F.P(u, 0, d * 0.25),
              ph = f.pinnacle === true ? 2.4 : f.pinnacle,
              yb = v.y0 + h;
            boxAt(
              slot,
              pt[0],
              yb,
              pt[2],
              w * 0.75,
              ph * 0.45,
              w * 0.75,
              c,
              Math.atan2(F.along[1], F.along[0]) / RAD,
            );
            turned(
              slot,
              pt[0],
              pt[2],
              [
                [yb + ph * 0.42, w * 0.6],
                [yb + ph, 0.02],
              ],
              c,
              4,
              { deg: 45 + Math.atan2(F.along[1], F.along[0]) / RAD, capTop: false },
            );
          }
        }
      }
    },
    rose(f) {
      const { v, F, u } = edgeFrame(f);
      rosette(F, u, v.y0 + f.y, f.r ?? 2, f.petals ?? 12, f);
    },
    clock(f) {
      if (f.at) {
        dial(frameAt(...f.at, f.deg ?? 0), 0, f.y ?? 0, f.r ?? 1, f.d ?? 0.02, f);
        return;
      }
      const { v, F, u } = edgeFrame(f);
      dial(F, u, v.y0 + f.y, f.r ?? 1, f.d ?? 0.02, f);
    },
    window(f) {
      const { v, F, u } = edgeFrame(f);
      const o = {
        u,
        w: f.w ?? 2,
        y0: v.y0 + f.y,
        y1: v.y0 + f.y + (f.h ?? 3),
        s: { surround: 'arch', head: 'pointed', lights: [3, 4], ...f },
        i: 0,
      };
      if (q.win < 1) return;
      if (q.win >= 2) {
        const k = faces.length;
        pane(
          F,
          { ...o, w: o.w + 0.4, y0: o.y0 - 0.2, y1: o.y1 + 0.2 },
          0.04 + (f.d ?? 0),
          tone(f.trim, 'trim'),
        );
        for (let j = k; j < faces.length; j++) faces[j][0] = 'trim';
      }
      pane(F, o, 0.085 + (f.d ?? 0), tone(f.glass, 'glass'), opening(f.glass));
      if (q.win >= 4)
        dress(F, { ...o, s: { ...o.s, surround: 'none', sill: false } }, 0.085 + (f.d ?? 0));
      if (q.win >= 2 && f.shutters) shutters(F, { list: [{ ...o, w: o.w + 0.4 }] });
    },
    canopy(f) {
      if (f.edges)
        return void listEdges(f).map((e) => PARTS.canopy({ ...f, edges: null, edge: e }));
      const { v, F, u } = edgeFrame(f),
        w = f.w ?? 6,
        d = f.depth ?? f.d ?? 2.5,
        y = v.y0 + (f.y ?? 3.4),
        t = f.thick ?? 0.28,
        c = tone(f.color, f.slot ?? 'trim');
      block(f.slot ?? 'trim', F, u - w / 2, u + w / 2, y, y + t, -0.05, d, c, 'b');
      const posts = f.posts ?? 0;
      for (let i = 0; i < posts; i++) {
        const p = F.P(u - w / 2 + 0.3 + ((w - 0.6) * i) / max(1, posts - 1), 0, d - 0.35);
        turned(
          'trim',
          p[0],
          p[2],
          [
            [v.y0 - 0.3, f.r ?? 0.12],
            [y + 0.02, f.r ?? 0.12],
          ],
          tone(f.postColor, 'metal'),
          max(5, min(12, floor(q.seg / 4))),
        );
      }
    },
    /** The humped porch roof of Japanese shrines, temples and bath houses, on two posts. */
    karahafu(f) {
      const { v, F, u } = edgeFrame(f);
      const w = f.w ?? 5,
        d = f.depth ?? 2.6,
        y = v.y0 + (f.y ?? 3.4),
        rise = f.rise ?? w * 0.24,
        t = f.thick ?? 0.24,
        back = -(f.in ?? 1.5);
      const slot = f.slot ?? 'roof',
        roof = tone(f.color, slot),
        trim = tone(f.trim, 'trim'),
        wood = tone(f.wood ?? f.trim, 'trim');
      const n = 2 * max(2, ceil(q.seg / 4));
      // a convex middle that runs out into two hollow, slightly lifted ends
      const line = Array.from({ length: n + 1 }, (_, i) => {
        const k = (i / n) * 2 - 1,
          c = abs(k);
        return [
          u + (k * w) / 2,
          y + rise * (0.5 + 0.5 * cos(PI * min(1, c / 0.9))) + 0.05 * rise * c * c,
        ];
      });
      const up = (i) => {
        const [p, r] = [line[i], line[i + 1]];
        return [-(r[1] - p[1]) * F.along[0], r[0] - p[0], -(r[1] - p[1]) * F.along[1]];
      };
      for (let i = 0; i < n; i++) {
        const [p, r] = [line[i], line[i + 1]],
          m = up(i);
        poly(
          slot,
          [
            V(F, p[0], p[1] + t, back),
            V(F, r[0], r[1] + t, back),
            V(F, r[0], r[1] + t, d),
            V(F, p[0], p[1] + t, d),
          ],
          roof,
          m,
        );
        poly(
          'trim',
          [V(F, p[0], p[1], 0), V(F, r[0], r[1], 0), V(F, r[0], r[1], d), V(F, p[0], p[1], d)],
          wood,
          m.map((k) => -k),
        );
        // the thick barge board
        const low = q.trim >= 2 ? 0.16 : 0;
        poly(
          'trim',
          [
            V(F, p[0], p[1] - low, d + 0.02),
            V(F, r[0], r[1] - low, d + 0.02),
            V(F, r[0], r[1] + t, d + 0.02),
            V(F, p[0], p[1] + t, d + 0.02),
          ],
          trim,
          outOf(F),
        );
      }
      for (const [e, side] of [
        [line[0], -1],
        [line[n], 1],
      ])
        poly(
          slot,
          [
            V(F, e[0], e[1], back),
            V(F, e[0], e[1], d),
            V(F, e[0], e[1] + t, d),
            V(F, e[0], e[1] + t, back),
          ],
          roof,
          [F.along[0] * side, 0, F.along[1] * side],
        );
      if (q.trim < 1) return;
      const beamAt = y - 0.28,
        r = f.post ?? min(0.34, w * 0.05),
        in_ = d - 0.45;
      block(
        'trim',
        F,
        u - w * 0.44,
        u + w * 0.44,
        beamAt,
        y - 0.02,
        in_ - 0.14,
        in_ + 0.14,
        wood,
        '',
      );
      // the carved field between beam and roof
      const field = line.filter(([x]) => abs(x - u) < w * 0.34).map(([x, h]) => V(F, x, h, in_));
      if (field.length > 2)
        poly(
          'trim',
          [
            V(F, field.length && u - w * 0.34, y - 0.02, in_),
            ...field,
            V(F, u + w * 0.34, y - 0.02, in_),
          ],
          tone(f.fieldColor ?? f.wood, 'trim'),
          outOf(F),
        );
      if (f.crest !== false && q.trim >= 2)
        block(
          'trim',
          F,
          u - 0.22,
          u + 0.22,
          y + rise + t - 0.05,
          y + rise + t + 0.32,
          d - 0.5,
          d + 0.06,
          tone(f.crest, 'gold'),
          '',
        );
      if (f.posts !== false)
        for (const k of [-1, 1])
          block(
            'trim',
            F,
            u + k * w * 0.4 - r / 2,
            u + k * w * 0.4 + r / 2,
            f.foot ?? v.y0,
            beamAt,
            in_ - r / 2,
            in_ + r / 2,
            wood,
            'bu',
          );
    },
    fins(f) {
      if (q.orn < 1) return;
      for (const e of listEdges(f)) {
        const { v, F, L } = edgeFrame({ ...f, edge: e }),
          bay = (f.bay ?? 1.5) * (q.orn >= 4 ? 1 : q.orn >= 2 ? 2 : 4),
          n = max(1, round(L / bay)),
          w = f.w ?? 0.12;
        const ya = v.y0 + (f.y ?? 0),
          yb = ya + (f.h ?? v.y1 - v.y0 - (f.y ?? 0));
        for (let i = 0; i <= n; i++) {
          const u = min(L - w / 2, max(w / 2, (L * i) / n));
          block(
            f.slot ?? 'trim',
            F,
            u - w / 2,
            u + w / 2,
            ya,
            yb,
            -0.02,
            f.d ?? 0.35,
            tone(f.color, 'trim'),
            'b',
          );
        }
      }
    },
    bands(f) {
      const v = volumes[f.mass ?? 0] ?? fail('missing volume');
      const out = f.out ?? f.d ?? f.depth ?? 0.1,
        h = f.h ?? 0.4,
        color = tone(f.color, f.slot ?? 'trim');
      const some = Array.isArray(f.edges) ? f.edges : f.edge === undefined ? null : [f.edge];
      for (const y of f.ys) {
        if (some)
          for (const e of some) {
            const { F, L } = edgeFrame({ ...f, edge: e }),
              at = v.y0 + y - alongEaves(F, out, v.y0 + y, v.y0 + y + h);
            block(f.slot ?? 'trim', F, 0, L, at, at + h, -0.02, out, color, 'b');
          }
        else
          moulding(
            f.slot ?? 'trim',
            v.outer,
            v.y0 +
              y -
              max(
                ...v.outer.map((p, i) =>
                  alongEaves(
                    wallFace(p, v.outer[(i + 1) % v.outer.length]),
                    out,
                    v.y0 + y,
                    v.y0 + y + h,
                  ),
                ),
              ),
            // A deep band is a ledge that is seen from above, so it keeps its top at every level.
            [[0, 0], [out, 0], [out, h], ...(out > 0.25 ? [] : [[0, h]])],
            color,
            { top: out > 0.25 },
          );
      }
    },
    balcony(f) {
      if (f.edges)
        return void listEdges(f).map((e) => PARTS.balcony({ ...f, edges: null, edge: e }));
      const { v, F, u } = edgeFrame(f),
        w = f.w ?? 3,
        d = f.depth ?? f.d ?? 1.1,
        y = v.y0 + (f.y ?? 4);
      block('trim', F, u - w / 2, u + w / 2, y - 0.22, y, -0.05, d, tone(f.color, 'trim'), 'b');
      balustrade(
        F,
        u - w / 2,
        u + w / 2,
        y,
        d - 0.08,
        tone(f.rail, f.rail ? undefined : 'metal'),
        1,
        -0.05,
      );
      if (q.orn >= 2)
        for (const s of [-1, 1])
          block(
            'trim',
            F,
            u + s * w * 0.38 - 0.1,
            u + s * w * 0.38 + 0.1,
            y - 0.75,
            y - 0.22,
            -0.05,
            d * 0.55,
            tone(f.color, 'trim'),
            'bt',
          );
    },
    balustrade(f) {
      for (const e of listEdges(f)) {
        const { v, F, L } = edgeFrame({ ...f, edge: e });
        balustrade(
          F,
          0,
          L,
          v.y0 + (f.y ?? v.y1 - v.y0),
          f.d ?? -0.2,
          tone(f.color, 'trim'),
          f.kind ?? 'stone',
        );
      }
    },
    minaret(f) {
      const [x, z] = f.at,
        r = f.r ?? 1.5,
        h = f.h ?? 30,
        y = f.y ?? 0,
        c = tone(f.color, f.slot ?? 'wall'),
        slot = f.slot ?? 'wall',
        n = f.n ?? max(8, round(q.seg / 4) * 4),
        b = f.balconies ?? 1;
      const base = f.base ?? h * 0.14;
      if (f.square !== false)
        boxAt(
          slot,
          x,
          y - bury,
          z,
          r * 2.5,
          base + bury,
          r * 2.5,
          c,
          f.deg ?? design.deg ?? 0,
          'u',
        );
      const shaft = [
        [y + base, r * 1.2],
        [y + base + r, r],
      ];
      for (let i = 1; i <= b; i++) {
        const yy = y + base + ((h * 0.8 - base) * i) / b,
          k = r * (1 - 0.08 * i);
        shaft.push(
          [yy - r * 0.9, k],
          [yy - 0.05, k * 1.55],
          [yy + 0.9, k * 1.55],
          [yy + 0.9, k * 1.42],
          [yy + 0.05, k * 1.42],
          [yy + 0.05, k * 0.86],
        );
      }
      const last = r * (1 - 0.08 * b) * 0.86;
      shaft.push([y + h * 0.88, last]);
      turned(slot, x, z, shaft, c, n);
      const kind = f.top ?? 'cone';
      const tops = swell(kind, h * 0.12, max(4, floor(q.seg / 5))).map(([yy, k]) => [
        y + h * 0.88 + yy,
        max(0.012, k) * last * 1.12,
      ]);
      turned('roof', x, z, tops, tone(f.topColor, 'roof'), n, { capTop: false, capBottom: true });
      finial(x, y + h - 0.05, z, h * 0.04 + 0.6, f.finial ?? 'crescent');
    },
    beacon(f) {
      // A lighthouse tower: shaft with day marks, windows and gallery, then the glazed lantern and its cap.
      const [x, z] = f.at,
        y = f.y ?? 0,
        h = f.h ?? 15,
        r = f.r ?? 3,
        rt = f.top ?? r * 0.72,
        slot = f.slot ?? 'wall',
        c = tone(f.color, slot),
        deg = f.deg ?? 0;
      const round_ = (f.n ?? 'round') === 'round',
        n = round_ ? max(q.level > 0 ? 10 : 8, q.seg) : f.n,
        turnBy = round_ ? 0 : 90 - deg + 180 / n;
      // A many-sided tower is given by the distance to its sides, a round one by its radius.
      const wide = round_ ? 1 : 1 / cos(PI / n);
      const G = { out: 0.8, ...(f.gallery === false ? { out: 0, none: true } : f.gallery) },
        L = f.lantern === false ? undefined : (f.lantern ?? {});
      const flare = f.flare ?? 0,
        curve = f.curve ?? 0;
      const radius = (yy) => {
        const t = min(1, max(0, (yy - y) / h));
        return rt + (r - rt) * Math.pow(1 - t, 1 + curve) + flare * max(0, 1 - t / 0.16) ** 2;
      };
      const trim = tone(f.trimColor ?? f.trim, 'trim'),
        iron = tone(G.color ?? f.iron ?? L?.color ?? '2f3437');
      if (f.legs) {
        // An iron skeleton: battered legs, rings and crossed ties round a stair tube.
        const k = f.legs === true ? 4 : f.legs,
          legN = max(3, k),
          stages = f.stages ?? max(2, round(h / 6));
        const at = (i, yy, s = 1) => {
          const a = (90 - deg + ((i + 0.5) / legN) * 360) * RAD,
            d = (radius(yy) * s) / cos(PI / legN);
          return [x + d * cos(a), yy, z + d * sin(a)];
        };
        const thick = f.leg ?? max(0.1, r * 0.035);
        for (let i = 0; i < legN; i++) {
          rod('trim', at(i, y - bury), at(i, y + h), thick, c, q.orn >= 3 ? 8 : 4);
          for (let j = 1; j <= stages; j++) {
            const y0 = y + (h * (j - 1)) / stages,
              y1 = y + (h * j) / stages;
            rod('trim', at(i, y1), at(i + 1, y1), thick * 0.7, c, 4);
            if (q.level > 0 || stages < 4) {
              rod('trim', at(i, y0 + 0.2), at(i + 1, y1), thick * 0.35, c, 3);
              rod('trim', at(i + 1, y0 + 0.2), at(i, y1), thick * 0.35, c, 3);
            }
          }
        }
        if (f.tube !== false)
          turned(
            slot,
            x,
            z,
            [
              [y - bury, f.tube ?? 0.9],
              [y + h, f.tube ?? 0.9],
            ],
            tone(f.tubeColor ?? f.color, slot),
            max(8, floor(q.seg / 2)),
          );
      } else {
        // The shaft in the bands of its day mark; the last band that covers a height wins.
        const marks = f.marks ?? [];
        const cuts = new Set([y - bury, y, y + h]);
        const steps = curve || flare ? (q.level > 1 ? 10 : q.level ? 5 : 3) : 1;
        for (let i = 1; i < steps; i++) cuts.add(y + (h * i) / steps);
        if (flare) for (const t of q.level ? [0.04, 0.09, 0.16] : [0.07]) cuts.add(y + h * t);
        for (const [a, b] of marks) for (const v of [a, b]) if (v > 0 && v < h) cuts.add(y + v);
        const ys = [...cuts].sort((a, b) => a - b);
        for (let i = 0; i + 1 < ys.length; i++) {
          const mid = (ys[i] + ys[i + 1]) / 2 - y,
            mark = marks.findLast(([a, b]) => mid >= a && mid <= b);
          turned(
            slot,
            x,
            z,
            [
              [ys[i], radius(ys[i]) * wide],
              [ys[i + 1], radius(ys[i + 1]) * wide],
            ],
            mark ? tone(mark[2]) : c,
            n,
            { deg: turnBy, capTop: false },
          );
        }
        if (f.spiral) {
          // Barber stripes: slanted ribbons just above the shaft, bent where its facets meet.
          const { turns = 1.5, bands = 2, color = '20242a' } = f.spiral,
            m = round((turns + 1) * n);
          for (let b = 0; b < bands; b++)
            for (let i = 0; i < m; i++) {
              const edge = (k, s) => {
                const t = min(1, max(0, (k / n - b / bands + s - 0.5) / turns)),
                  yy = y + h * t,
                  a = turnBy * RAD + (k / n) * TAU,
                  d = radius(yy) * wide + 0.035;
                return [x + d * cos(a), yy, z + d * sin(a)];
              };
              const s = 0.5 / bands,
                a = turnBy * RAD + ((i + 0.5) / n) * TAU;
              poly(slot, [edge(i, 0), edge(i + 1, 0), edge(i + 1, s), edge(i, s)], tone(color), [
                cos(a),
                0.05,
                sin(a),
              ]);
            }
        }
        // openings set into the shaft, facing `deg` (0 = +z, 90 = +x)
        const opening = (at, yy, w, hh, sheetSlot, col, frame) => {
          const a = at * RAD,
            d = min(radius(yy), radius(yy + hh)),
            deep = max(0.3, 2 * (max(radius(yy), radius(yy + hh)) - d) + 0.3);
          const put = (s, ww, y0, tall, out, cc) =>
            boxAt(
              s,
              x + (max(radius(yy), radius(yy + hh)) + out - deep / 2) * sin(a),
              y0,
              z + (max(radius(yy), radius(yy + hh)) + out - deep / 2) * cos(a),
              ww,
              tall,
              deep,
              cc,
              -at,
              'b',
            );
          if (q.trim >= 1 && frame) put('trim', w + 0.36, yy - 0.18, hh + 0.4, 0.04, frame);
          put(sheetSlot, w, yy, hh, 0.09, col);
          if (q.win >= 3 && sheetSlot === 'glass') {
            put('trim', 0.06, yy, hh, 0.12, tone(f.sash ?? 'e8e6dd'));
            put('trim', w, yy + hh / 2 - 0.03, 0.06, 0.12, tone(f.sash ?? 'e8e6dd'));
          }
        };
        if (q.win > 0) {
          const W = f.windows === false ? undefined : { n: max(1, round(h / 6)), ...f.windows };
          if (W) {
            const list = [W.deg ?? deg].flat();
            for (const at of list)
              for (let i = 0; i < W.n; i++) {
                const lo = W.from ?? h * 0.3,
                  hi = W.to ?? h * 0.82;
                const yy = y + (W.n === 1 ? (lo + hi) / 2 : lo + ((hi - lo) * i) / (W.n - 1));
                opening(
                  at + (W.step ?? 0) * i,
                  yy,
                  W.w ?? 0.6,
                  W.h ?? 1.1,
                  'glass',
                  tone('glass'),
                  W.frame === false ? undefined : tone(W.frame, 'trim'),
                );
              }
          }
          if (f.door !== false) {
            const D = { w: 1, h: 2.1, ...f.door };
            opening(D.deg ?? deg, y + (D.y ?? 0), D.w, D.h, 'door', tone(D.color, 'door'), trim);
          }
        }
      }
      // galleries: a corbelled or bracketed deck with a railing or a solid parapet
      const sides = max(8, round_ ? min(n, 32) : n);
      const deck = (yy, inner, out, style, rail, color, k = sides, by = turnBy) => {
        const o = 1 / cos(PI / k),
          R = inner + out,
          under = style === 'corbel' ? min(1.6, out * 1.15) : 0.12;
        const deckColor = tone(
          G.deck ?? (style === 'corbel' ? f.color : undefined),
          style === 'corbel' ? slot : 'trim',
        );
        turned(
          style === 'corbel' ? slot : 'trim',
          x,
          z,
          style === 'corbel'
            ? [
                [yy - under, inner * o],
                [yy - under * 0.45, (inner + out * 0.45) * o],
                [yy - 0.14, R * o],
                [yy + 0.06, R * o],
              ]
            : [
                [yy - under, inner * o * 0.98],
                [yy - under, R * o],
                [yy + 0.06, R * o],
              ],
          deckColor,
          k,
          { deg: by },
        );
        const pt = (i, d, v) => {
          const a = by * RAD + (i / k) * TAU;
          return [x + d * o * cos(a), v, z + d * o * sin(a)];
        };
        if (style === 'brackets' && q.orn >= 2)
          for (let i = 0; i < k; i += k > 16 ? 2 : 1)
            rod('trim', pt(i, inner, yy - out * 1.05), pt(i, R - 0.12, yy - 0.1), 0.05, color, 4);
        if (rail === false) return;
        if (rail === 'solid' || q.orn < 1) {
          if (rail !== 'solid') return;
          turned(
            slot,
            x,
            z,
            [
              [yy + 0.05, (R - 0.02) * o],
              [yy + 1, (R - 0.02) * o],
              [yy + 1, (R - 0.24) * o],
              [yy + 0.05, (R - 0.24) * o],
            ],
            deckColor,
            k,
            { deg: by, capTop: false },
          );
          return;
        }
        const rows = q.orn >= 3 ? [0.38, 0.72, 1.06] : [1.02],
          skip = q.orn >= 2 ? 1 : 2;
        for (let i = 0; i < k; i++) {
          if (i % skip === 0)
            rod('trim', pt(i, R - 0.1, yy), pt(i, R - 0.1, yy + 1.08), 0.035, color, 4);
          for (const v of rows)
            rod('trim', pt(i, R - 0.1, yy + v), pt(i + 1, R - 0.1, yy + v), 0.028, color, 3);
        }
      };
      let top = y + h;
      if (!G.none)
        deck(
          top,
          f.legs ? rt * 0.6 : rt,
          f.legs ? G.out + rt * 0.4 : G.out,
          G.style ?? 'corbel',
          G.rail ?? 'iron',
          iron,
        );
      if (f.watch) {
        // a watch room between the main gallery and the lantern
        const W = { r: rt * 0.86, h: 2.2, out: 0.5, ...f.watch };
        turned(
          W.slot ?? slot,
          x,
          z,
          [
            [top, W.r * wide],
            [top + W.h, W.r * wide],
          ],
          tone(W.color ?? f.color, slot),
          n,
          { deg: turnBy },
        );
        top += W.h;
        if (W.out) deck(top, W.r, W.out, 'plain', 'iron', iron);
      }
      if (!L) return;
      const m = q.level === 0 ? 8 : (L.n ?? (rt > 2 ? 12 : 10)),
        lr = L.r ?? rt * 0.72,
        sill = L.sill ?? 0.9,
        gh = L.h ?? max(1.6, lr * 1.15),
        frame = tone(L.color ?? f.iron ?? '2f3437'),
        o = 1 / cos(PI / m),
        by = 90 - deg + 180 / m;
      const at = (i, v, d = lr) => {
        const a = by * RAD + (i / m) * TAU;
        return [x + d * o * cos(a), v, z + d * o * sin(a)];
      };
      turned(
        'trim',
        x,
        z,
        [
          [top, lr * o * 1.02],
          [top + sill, lr * o * 1.02],
        ],
        L.sillColor ? tone(L.sillColor) : frame,
        m,
        { deg: by },
      );
      const g0 = top + sill,
        g1 = g0 + gh;
      turned(
        'glass',
        x,
        z,
        [
          [g0, lr * o * 0.97],
          [g1, lr * o * 0.97],
        ],
        tone(L.glass ?? 'a9bcc2'),
        m,
        { deg: by, capTop: false },
      );
      if (q.level > 0) {
        const bar = max(0.03, lr * 0.028),
          style = L.bars ?? 'square';
        for (let i = 0; i < m; i++) {
          rod('trim', at(i, g0), at(i, g1), bar, frame, 4);
          if (q.orn >= 2 && style === 'square')
            for (const t of gh > 2.2 ? [1 / 3, 2 / 3] : [0.5])
              rod('trim', at(i, g0 + gh * t), at(i + 1, g0 + gh * t), bar * 0.8, frame, 3);
          if (q.orn >= 2 && style === 'diamond') {
            rod('trim', at(i, g0), at(i + 1, g1), bar * 0.8, frame, 3);
            rod('trim', at(i + 1, g0), at(i, g1), bar * 0.8, frame, 3);
          }
        }
      }
      // cornice, cap, ventilator and vane
      const over = lr + (L.over ?? 0.22),
        cap = tone(L.roof ?? L.color ?? f.iron ?? '2f3437'),
        rise = L.rise ?? lr * 0.75;
      turned(
        'trim',
        x,
        z,
        [
          [g1 - 0.02, lr * o * 0.98],
          [g1, over * o],
          [g1 + 0.2, over * o],
        ],
        frame,
        m,
        { deg: by },
      );
      const kind = L.top ?? 'dome',
        layers = swell(kind, rise, max(4, floor(q.seg / 5))).map(([v, k]) => [
          g1 + 0.2 + v,
          max(0.02, k * over * 0.94) * o,
        ]);
      turned(L.roofSlot ?? 'trim', x, z, layers, cap, m, { deg: by, capTop: false });
      const tip = g1 + 0.2 + rise,
        ball = L.ball ?? lr * 0.17;
      if (ball && q.level > 0)
        turned(
          'trim',
          x,
          z,
          [
            [tip - ball * 0.7, ball * 0.6],
            [tip, ball * 0.6],
            [tip + ball * 0.4, ball],
            [tip + ball * 1.1, ball],
            [tip + ball * 1.7, 0.02],
          ],
          cap,
          max(6, floor(q.seg / 5)),
        );
      rod('trim', [x, tip, z], [x, tip + ball * 1.7 + (L.rod ?? 1.1), z], 0.035, frame, 4);
      if (L.vane && q.orn >= 2)
        boxAt('trim', x, tip + ball * 1.7 + 0.7, z, 0.7, 0.18, 0.04, frame, deg);
    },
    coveredbridge(f) {
      // A roofed timber bridge that stays open to walk and drive through. It runs along x, turned by `deg`.
      const L = f.len ?? 30,
        w = f.w ?? 5,
        h = f.h ?? 4,
        y = f.y ?? 0,
        rise = f.rise ?? w * 0.36,
        t = f.thick ?? 0.16,
        G = frameAt(f.at?.[0] ?? 0, f.at?.[1] ?? 0, f.deg ?? 0),
        half = w / 2;
      const c = tone(f.color, 'wall'),
        trim = tone(f.trimColor, 'trim'),
        timber = tone(f.timber ?? '7b6146'),
        P = (u, v, d) => G.P(u, v, d);
      const A = [G.along[0], 0, G.along[1]],
        N = [G.normal[0], 0, G.normal[1]],
        neg = (v) => v.map((k) => -k);
      const slab = (slot, u0, u1, y0, y1, d0, d1, col, skip = '') =>
        block(slot, G, u0, u1, y0, y1, d0, d1, col, skip);
      // deck and its beams
      const drop = f.beam ?? 0.7;
      slab('base', -L / 2, L / 2, y - drop, y - 0.03, -half, half, timber);
      // side walls: boards with real openings
      const vent = f.vent ?? 0,
        tall = h - vent,
        side = [f.windows ?? []].flat();
      for (const s of [-1, 1]) {
        const d0 = s > 0 ? half - t : -half,
          d1 = s > 0 ? half : -half + t;
        const holes = side
          .filter((o) => (o.side ?? s) === s)
          .flatMap((o) => {
            const n = o.n ?? 1,
              span = o.span ?? L * 0.8;
            return Array.from({ length: n }, (_, i) => ({
              ...o,
              x: (o.x ?? 0) + (n === 1 ? 0 : -span / 2 + (span * i) / (n - 1)),
              w: o.w ?? 1.2,
              h: o.h ?? 0.8,
              y: o.y ?? h * 0.5,
            }));
          })
          .sort((a, b) => a.x - b.x);
        let u = -L / 2;
        for (const o of q.level > 0 ? holes : []) {
          if (o.x - o.w / 2 <= u) continue;
          slab('wall', u, o.x - o.w / 2, y, y + tall, d0, d1, c, 'u');
          slab('wall', o.x - o.w / 2, o.x + o.w / 2, y, y + o.y, d0, d1, c, 'u');
          if (o.y + o.h < tall - 0.05)
            slab('wall', o.x - o.w / 2, o.x + o.w / 2, y + o.y + o.h, y + tall, d0, d1, c, '');
          u = o.x + o.w / 2;
        }
        slab('wall', u, L / 2, y, y + tall, d0, d1, c, 'u');
        // plate under the eaves and the posts that carry it across an open strip
        slab(
          'trim',
          -L / 2,
          L / 2,
          y + h - 0.22,
          y + h,
          s > 0 ? half - t - 0.06 : -half - 0.02,
          s > 0 ? half + 0.02 : -half + t + 0.06,
          f.vent ? timber : c,
        );
        const bays = f.bays ?? max(3, round(L / 3.2));
        if (vent || q.orn >= 3)
          for (let i = 0; i <= bays; i++) {
            const uu = -L / 2 + 0.15 + ((L - 0.3) * i) / bays;
            const inD = s * (half - t - 0.1);
            slab(
              'trim',
              uu - 0.11,
              uu + 0.11,
              vent && q.orn < 3 ? y + tall : y,
              y + h - 0.2,
              inD - 0.1,
              inD + 0.1,
              timber,
              'ut',
            );
            if (i < bays && q.orn >= 2) {
              const v = uu + (L - 0.3) / bays;
              const truss = f.truss ?? 'x',
                inner = s * (half - t - 0.1);
              if (truss === 'x' || truss === 'lattice' || truss === 'howe')
                rod('trim', P(uu, y + 0.15, inner), P(v, y + h - 0.3, inner), 0.09, timber, 4);
              if (truss === 'x' || truss === 'lattice')
                rod('trim', P(v, y + 0.15, inner), P(uu, y + h - 0.3, inner), 0.09, timber, 4);
              if (truss === 'king' && i % 2 === 0)
                rod('trim', P(uu, y + 0.15, inner), P(v, y + h - 0.3, inner), 0.1, timber, 4);
              if (truss === 'king' && i % 2 === 1)
                rod('trim', P(v, y + 0.15, inner), P(uu, y + h - 0.3, inner), 0.1, timber, 4);
            }
          }
        if (f.arch && q.orn >= 1) {
          // Burr arch: a long timber rib on the inner face of each truss
          const k = q.orn >= 3 ? 14 : 7,
            inner = s * (half - t - 0.28),
            on = (i) =>
              P(
                -L / 2 + 0.4 + ((L - 0.8) * i) / k,
                y + 0.1 + h * 0.86 * (1 - ((2 * i) / k - 1) ** 2),
                inner,
              );
          for (let i = 0; i < k; i++) rod('trim', on(i), on(i + 1), 0.16, timber, 4);
        }
      }
      if ((f.lanes ?? 1) === 2)
        slab('wall', 0.3 - L / 2, L / 2 - 0.3, y, y + h, -0.14, 0.14, timber, 'u');
      // portals: a gabled wall cut open for each lane
      const D = { h: h * 0.86, shape: 'flat', cut: 0.7, ...f.portal },
        lanes = f.lanes ?? 1,
        room = (w - 2 * t) / lanes,
        dw = min(room - 0.3, D.w ?? room - 0.7),
        out = f.shelter ?? 0,
        eave = f.over ?? 0.4,
        pc = f.portal?.color ? tone(f.portal.color) : c;
      const roofAt = (d) => y + h + rise * (1 - abs(d) / (half + eave));
      const steps = D.shape === 'arch' ? (q.level > 1 ? 12 : 6) : 1;
      const cuts = [[-half, y]];
      for (let k = 0; k < lanes; k++) {
        const m = lanes === 1 ? 0 : (k - 0.5) * room;
        const pts = [];
        if (D.shape === 'cant') {
          const e = min(D.cut, dw / 2.4);
          pts.push([-dw / 2, D.h - e], [-dw / 2 + e, D.h], [dw / 2 - e, D.h], [dw / 2, D.h - e]);
        } else if (D.shape === 'arch') {
          const e = D.rise ?? min(dw / 2, D.h * 0.45);
          for (let i = 0; i <= steps * 2; i++) {
            const a = PI - (i / (steps * 2)) * PI;
            pts.push([(cos(a) * dw) / 2, D.h - e + e * sin(a)]);
          }
        } else pts.push([-dw / 2, D.h], [dw / 2, D.h]);
        cuts.push([m - dw / 2, y], ...pts.map(([d, v]) => [m + d, y + v]), [m + dw / 2, y]);
      }
      cuts.push([half, y]);
      for (const e of [-1, 1]) {
        const uu = e * (L / 2 + out),
          back = uu - e * 0.2,
          crown = D.crown;
        const top = (d) =>
          crown === 'stepped'
            ? y + h + rise * (abs(d) < half * 0.4 ? 1.15 : abs(d) < half * 0.75 ? 0.72 : 0.3)
            : crown === 'flat'
              ? y + h + rise * 1.05
              : roofAt(d) - 0.02;
        const extra = crown === 'stepped' ? [half * 0.4, half * 0.75] : [0];
        const line = [];
        for (let i = 0; i + 1 < cuts.length; i++) {
          line.push(cuts[i]);
          const [d0, v0] = cuts[i],
            [d1, v1] = cuts[i + 1];
          for (const m of extra.flatMap((k) => [-k, k]).sort((a, b) => a - b))
            if (m > d0 + 1e-4 && m < d1 - 1e-4)
              line.push([m, v0 + ((v1 - v0) * (m - d0)) / (d1 - d0)]);
        }
        line.push(cuts.at(-1));
        for (let i = 0; i + 1 < line.length; i++) {
          const [d0, v0] = line[i],
            [d1, v1] = line[i + 1];
          if (d1 - d0 > 1e-4) {
            const mid = (d0 + d1) / 2,
              t0 = crown === 'stepped' ? top(mid) : top(d0),
              t1 = crown === 'stepped' ? top(mid) : top(d1);
            const quad = (q0) => [P(q0, v0, d0), P(q0, v1, d1), P(q0, t1, d1), P(q0, t0, d0)];
            poly('wall', quad(uu), pc, e > 0 ? A : neg(A));
            poly('wall', quad(back), pc, e > 0 ? neg(A) : A);
            if (crown)
              poly(
                'trim',
                [P(uu, t0, d0), P(uu, t1, d1), P(back, t1, d1), P(back, t0, d0)],
                trim,
                [0, 1, 0],
              );
            if (v0 > y + 1e-3 || v1 > y + 1e-3)
              poly(
                'trim',
                [P(uu, v0, d0), P(uu, v1, d1), P(back, v1, d1), P(back, v0, d0)],
                trim,
                [0, -1, 0],
              );
          } else if (abs(v1 - v0) > 1e-4) {
            const into = v1 > v0 ? N : neg(N);
            poly(
              'trim',
              [P(uu, v0, d0), P(uu, v1, d1), P(back, v1, d1), P(back, v0, d0)],
              trim,
              into,
            );
          }
        }
        for (const s of [-1, 1]) {
          // the outer cheeks of the portal, and the slanted wings of a weather shelter
          poly(
            'wall',
            [
              P(uu, y, s * half),
              P(back, y, s * half),
              P(back, y + h, s * half),
              P(uu, y + h, s * half),
            ],
            pc,
            s > 0 ? N : neg(N),
          );
          if (out)
            slab(
              'wall',
              min(e * (L / 2), back),
              max(e * (L / 2), back),
              y,
              y + h,
              s > 0 ? half - t : -half,
              s > 0 ? half : -half + t,
              pc,
              'u',
            );
        }
        if (q.trim >= 2 && D.frame !== false && !crown) {
          // boards along the gable and beside the opening
          for (const s of [-1, 1]) {
            const p0 = P(uu + e * 0.05, roofAt(half + eave * 0.9) - 0.1, s * (half + eave * 0.9)),
              p1 = P(uu + e * 0.05, roofAt(0) - 0.1, 0);
            rod('trim', p0, p1, 0.09, trim, 4);
          }
        }
      }
      // the roof: two boards with an overhang
      const RL = L / 2 + out + (D.crown ? -0.1 : (f.gable ?? 0.45)),
        rc = tone(f.roofColor, 'roof'),
        th = 0.12;
      const lo = y + h,
        hi = y + h + rise,
        e = half + eave;
      for (const s of [-1, 1]) {
        const up = [N[0] * s * rise, e, N[2] * s * rise];
        const q4 = (k) => [
          P(-RL, lo + k, s * e),
          P(RL, lo + k, s * e),
          P(RL, hi + k, 0),
          P(-RL, hi + k, 0),
        ];
        poly('roof', q4(th), rc, up);
        poly('roof', q4(0), shade(rc, 0.75), neg(up));
        poly(
          'roof',
          [P(-RL, lo, s * e), P(RL, lo, s * e), P(RL, lo + th, s * e), P(-RL, lo + th, s * e)],
          rc,
          s > 0 ? N : neg(N),
        );
        for (const k of [-1, 1])
          poly(
            'roof',
            [
              P(k * RL, lo, s * e),
              P(k * RL, hi, 0),
              P(k * RL, hi + th, 0),
              P(k * RL, lo + th, s * e),
            ],
            rc,
            k > 0 ? A : neg(A),
          );
      }
      if (q.roof >= 1) slab('roof', -RL, RL, hi + th - 0.05, hi + th + 0.06, -0.14, 0.14, rc, 'u');
      // abutments and piers of laid stone
      const stone = tone(f.stone, 'base'),
        deep = f.drop ?? 4;
      const ab = f.abut ?? 1.6;
      if (ab)
        for (const s of [-1, 1])
          slab(
            'base',
            s > 0 ? L / 2 - ab * 0.35 : -L / 2 - ab * 0.65,
            s > 0 ? L / 2 + ab * 0.65 : -L / 2 + ab * 0.35,
            y - deep,
            y - 0.05,
            -half - 0.35,
            half + 0.35,
            stone,
            '',
          );
      for (const p of f.piers ?? []) {
        const [u, thick = 1.6] = [p].flat();
        slab(
          'base',
          u - thick / 2,
          u + thick / 2,
          y - deep,
          y - drop,
          -half - 0.4,
          half + 0.4,
          stone,
          '',
        );
      }
    },
    truss(f) {
      // Steel or timber lattice between two points: chords, posts and diagonals, in one plane or two.
      const A = f.from,
        B = f.to,
        d = sub(B, A),
        L = hypot(d[0], d[2]) || 1e-6,
        along = [d[0] / L, 0, d[2] / L],
        side = [-along[2], 0, along[0]];
      const h = f.h ?? 2,
        w = f.w ?? 0,
        slot = f.slot ?? 'trim',
        c = tone(f.color ?? '6f777c'),
        r = f.r ?? max(0.06, abs(h) * 0.035),
        web = f.web ?? r * 0.6,
        type = f.type ?? 'warren';
      const full = f.bays ?? max(2, round(hypot(...d) / max(0.5, abs(h)))),
        cut = q.bare
          ? 5
          : q.level === 0 && full > 12
            ? 3
            : q.orn < 1 || (q.level === 0 && full > 8)
              ? 2
              : 1,
        bays = max(1, ceil(full / cut));
      // `sag` lifts the lower chord in the middle and `camber` the upper one, as in an arch or a bow.
      const bow = (t) => 4 * t * (1 - t);
      const at = (i, up, s) => {
        const t = i / bays;
        return [
          A[0] + d[0] * t + side[0] * s,
          A[1] + d[1] * t + (up ? h + (f.camber ?? 0) * bow(t) : (f.sag ?? 0) * bow(t)),
          A[2] + d[2] * t + side[2] * s,
        ];
      };
      const n = q.orn >= 4 ? 6 : 4,
        straight = !f.sag && !f.camber;
      const planes = w ? [-w / 2, w / 2] : [0];
      for (const s of planes) {
        for (const up of [false, true])
          if (straight) rod(slot, at(0, up, s), at(bays, up, s), r, c, n);
          else for (let i = 0; i < bays; i++) rod(slot, at(i, up, s), at(i + 1, up, s), r, c, n);
        for (let i = 0; i <= bays; i++) {
          if (type !== 'warren' || i === 0 || i === bays)
            rod(slot, at(i, false, s), at(i, true, s), web, c, q.bare ? 3 : 4);
          if (i === bays) break;
          const rising = type === 'warren' ? i % 2 === 0 : i < bays / 2;
          if (type !== 'posts')
            rod(slot, at(i, !rising, s), at(i + 1, rising, s), web, c, q.bare ? 3 : 4);
          if (type === 'x' && !q.bare)
            rod(slot, at(i, rising, s), at(i + 1, !rising, s), web, c, 4);
        }
      }
      if (w && f.ties !== false)
        for (const up of f.ties === 'top' ? [true] : f.ties === 'bottom' ? [false] : [false, true])
          for (let i = 0; i <= bays; i += q.level < 2 ? (q.orn < 1 ? 4 : 2) : 1) {
            rod(slot, at(i, up, -w / 2), at(i, up, w / 2), web, c, 4);
            if (q.orn >= 3 && i < bays)
              rod(slot, at(i, up, -w / 2), at(i + 1, up, w / 2), web * 0.7, c, 3);
          }
    },
    cable(f) {
      // A hanging cable (`sag` above 0), an arch rib (`sag` below 0) or a straight stay, with hangers to a deck.
      const A = f.from,
        B = f.to,
        d = sub(B, A),
        L = hypot(d[0], d[2]) || 1e-6,
        side = [-d[2] / L, d[0] / L],
        sag = f.sag ?? 0,
        lean = f.lean ?? 0;
      const slot = f.slot ?? 'trim',
        c = tone(f.color ?? '868c90', slot),
        thin = L * [0.0014, 0.0007, 0, 0][q.level],
        r = max(f.r ?? 0.2, thin);
      const n = sag || lean ? [q.orn ? 8 : 6, 14, 26, 44][q.level] : 1;
      const at = (t, s = 0) => {
        const k = 4 * t * (1 - t),
          o = s * (f.w ?? 0) * 0.5 + lean * k * (s || 1);
        return [
          A[0] + d[0] * t + side[0] * o,
          A[1] + d[1] * t - sag * k,
          A[2] + d[2] * t + side[1] * o,
        ];
      };
      const rows = f.w ? [-1, 1] : [0];
      for (const s of rows) {
        if (f.box) {
          // A box rib: its section stays upright across the span and turns with the curve.
          const [bw, bh] = f.box,
            ring = [];
          for (let i = 0; i <= n; i++) {
            const p = at(i / n, s),
              a = at(max(0, i - 0.5) / n, s),
              b = at(min(n, i + 0.5) / n, s),
              w = [side[0], 0, side[1]],
              v0 = cross(sub(b, a), w),
              l0 = hypot(...v0) || 1,
              v = v0.map((x) => x / l0),
              up = v[1] < 0 ? v.map((x) => -x) : v;
            const q4 = (a1, b1) =>
              p.map((x, j) => x + (w[j] * a1 * bw) / 2 + (up[j] * b1 * bh) / 2);
            ring.push([q4(-1, -1), q4(1, -1), q4(1, 1), q4(-1, 1)]);
          }
          const out = (pts, mid) =>
            poly(
              slot,
              pts,
              c,
              mid.map((m, j) => pts.reduce((t, p) => t + p[j], 0) / pts.length - m),
            );
          for (let i = 0; i < n; i++) {
            const mid = at((i + 0.5) / n, s);
            for (let k = 0; k < 4; k++)
              out(
                [ring[i][k], ring[i][(k + 1) % 4], ring[i + 1][(k + 1) % 4], ring[i + 1][k]],
                mid,
              );
          }
          out(ring[0], at(1 / n, s));
          out(ring[n], at(1 - 1 / n, s));
        } else
          for (let i = 0; i < n; i++)
            rod(slot, at(i / n, s), at((i + 1) / n, s), r, c, q.orn >= 4 ? 6 : 4);
        const H = f.hang;
        if (H) {
          const full = max(1, round(L / (H.every ?? 6))),
            cut = [4, 2, 1, 1][q.level],
            count = max(1, round((full / (full > 8 ? cut : 1)) * spare())),
            hr = max(H.r ?? 0.06, thin * 0.7),
            hc = tone(H.color ?? f.color ?? '868c90', slot);
          for (let i = 1; i < count; i++) {
            const t = i / count,
              p = at(t, s),
              y = Array.isArray(H.y) ? H.y[0] + (H.y[1] - H.y[0]) * t : (H.y ?? 0),
              back = H.straight
                ? at(t, s).map(
                    (x, j) => x - (j === 1 ? 0 : side[j / 2] * lean * 4 * t * (1 - t) * (s || 1)),
                  )
                : p,
              foot = [back[0], y, back[2]];
            if (abs(p[1] - y) > 0.4) rod(slot, foot, p, hr, hc, 4);
          }
        }
      }
      if (f.w && f.brace) {
        const from = f.brace.from ?? 0,
          m = max(1, round((L * (1 - 2 * from)) / (f.brace.every ?? 12) / (q.level === 0 ? 2 : 1)));
        for (let i = 0; i <= m; i++) {
          const t = from + ((1 - 2 * from) * i) / m;
          if (t > 0.001 && t < 0.999)
            rod(slot, at(t, -1), at(t, 1), max(f.brace.r ?? 0.2, thin), c, 4);
        }
      }
    },
    archbridge(f) {
      // A masonry (or concrete) arch bridge along x, turned by `deg`: `y` is the road, `spans` its openings.
      const way = lane(f),
        { U0, U1, road, cuts } = way,
        w = f.w ?? 8,
        y = f.path ? min(road(U0), road(U1)) : (f.y ?? 0),
        drop = f.drop ?? 6,
        bent = cuts.length > 2,
        slot = f.slot ?? 'wall',
        c = tone(f.color, slot),
        ring = tone(f.ringColor ?? f.trimColor, 'trim');
      const N = way.side(U0, U1, 1),
        neg = (v) => v.map((k) => -k),
        A = [N[2], 0, -N[0]],
        P = (u, v, s) => way.at(u, v, s);
      const openings = f.spans?.length ?? 1,
        steps = [
          max(2, min(6, floor(26 / openings))),
          max(6, min(12, floor(110 / openings))),
          max(12, min(20, floor(420 / openings))),
          max(20, min(40, floor(1600 / openings))),
        ][q.level];
      // the lower line of the bridge, from end to end: ground, arch, pier, arch, ground
      const line = [[U0, y - drop]],
        arcs = [];
      for (const sp of [...(f.spans ?? [])].sort((a, b) => a[0] - b[0])) {
        const [x, sw, rise = sw / 2, crown = 0.9] = sp,
          top = road(x) - crown,
          foot = top - rise,
          arc = [];
        const pointed = f.pointed ?? 0;
        for (let i = 0; i <= steps; i++) {
          const t = PI - (PI * i) / steps,
            k = sin(t);
          arc.push([
            x + (cos(t) * sw) / 2,
            foot + rise * (pointed ? k * (1 - pointed * 0.18 * (1 - k)) : k),
          ]);
        }
        line.push(
          [x - sw / 2, y - drop],
          ...(foot > y - drop + 0.02 ? arc : arc.map(([u, v]) => [u, max(v, y - drop)])),
          [x + sw / 2, y - drop],
        );
        arcs.push(arc);
      }
      line.push([U1, y - drop]);
      const fine = [];
      for (let i = 0; i + 1 < line.length; i++) {
        fine.push(line[i]);
        const [u0, v0] = line[i],
          [u1, v1] = line[i + 1],
          inner = bent ? cuts.filter((k) => k > u0 + 1e-3 && k < u1 - 1e-3) : [];
        for (const k of inner) fine.push([k, v0 + ((v1 - v0) * (k - u0)) / (u1 - u0)]);
      }
      fine.push(line.at(-1));
      for (let i = 0; i + 1 < fine.length; i++) {
        const [u0, v0] = fine[i],
          [u1, v1] = fine[i + 1];
        if (u1 - u0 > 1e-4) {
          for (const s of [-1, 1])
            poly(
              slot,
              [
                P(u0, v0, (s * w) / 2),
                P(u1, v1, (s * w) / 2),
                P(u1, road(u1), (s * w) / 2),
                P(u0, road(u0), (s * w) / 2),
              ],
              c,
              s > 0 ? N : neg(N),
            );
          poly(
            slot,
            [
              P(u0, road(u0), -w / 2),
              P(u1, road(u1), -w / 2),
              P(u1, road(u1), w / 2),
              P(u0, road(u0), w / 2),
            ],
            tone(f.deck ?? '8d8a84'),
            [0, 1, 0],
          );
        }
        if (v0 > y - drop + 1e-3 || v1 > y - drop + 1e-3) {
          const mid = [(u0 + u1) / 2, (v0 + v1) / 2],
            hole =
              arcs.find((a) => mid[0] >= a[0][0] - 0.01 && mid[0] <= a.at(-1)[0] + 0.01) ?? arcs[0];
          const centre = (hole[0][0] + hole.at(-1)[0]) / 2;
          poly(
            slot,
            [P(u0, v0, -w / 2), P(u1, v1, -w / 2), P(u1, v1, w / 2), P(u0, v0, w / 2)],
            shade(c, 0.92),
            [A[0] * (centre - mid[0]), -max(0.01, abs(u1 - u0)) * 4, A[2] * (centre - mid[0])],
          );
        }
      }
      for (const s of [-1, 1])
        poly(
          slot,
          [
            P(s > 0 ? U1 : U0, y - drop, -w / 2),
            P(s > 0 ? U1 : U0, y - drop, w / 2),
            P(s > 0 ? U1 : U0, road(s > 0 ? U1 : U0), w / 2),
            P(s > 0 ? U1 : U0, road(s > 0 ? U1 : U0), -w / 2),
          ],
          c,
          s > 0 ? A : neg(A),
        );
      if (q.trim >= 1 && f.ring !== false)
        for (const arc of arcs) {
          // the ring of voussoirs, a little proud of the wall
          const t = f.ring ?? 0.55,
            o = [(arc[0][0] + arc.at(-1)[0]) / 2, arc[0][1]];
          const outer = arc.map(([u, v]) => {
            const a = u - o[0],
              b = v - o[1] + 1e-3,
              l = hypot(a, b);
            return [u + (a / l) * t, min(road(u) - 0.1, v + (b / l) * t)];
          });
          for (const s of [-1, 1])
            for (let i = 0; i + 1 < arc.length; i++)
              poly(
                'trim',
                [arc[i], arc[i + 1], outer[i + 1], outer[i]].map(([u, v]) =>
                  P(u, v, s * (w / 2 + 0.05)),
                ),
                q.orn >= 3 && i % 2 ? shade(ring, 0.93) : ring,
                s > 0 ? N : neg(N),
              );
        }
      if (f.lanes || f.tracks || f.walk || f.lamps) roadway(f, way, w, slot);
      edgeRails(f, way, w, slot);
      // a string course below the parapet
      if (f.course && q.trim >= 1) {
        const o = { h: 0.35, out: 0.18, down: 0, ...(f.course === true ? {} : f.course) },
          oc = tone(o.color ?? f.ringColor ?? f.trimColor, 'trim');
        for (const s of [-1, 1])
          for (let i = 0; i + 1 < cuts.length; i++) {
            const [u0, u1] = [cuts[i], cuts[i + 1]],
              e0 = (s * w) / 2,
              e1 = s * (w / 2 + o.out),
              v = (u, d) => road(u) - o.down - d;
            poly(
              'trim',
              [
                P(u0, v(u0, o.h), e1),
                P(u1, v(u1, o.h), e1),
                P(u1, v(u1, 0), e1),
                P(u0, v(u0, 0), e1),
              ],
              oc,
              way.side(u0, u1, s),
            );
            poly(
              'trim',
              [P(u0, v(u0, 0), e0), P(u1, v(u1, 0), e0), P(u1, v(u1, 0), e1), P(u0, v(u0, 0), e1)],
              oc,
              [0, 1, 0],
            );
            poly(
              'trim',
              [
                P(u0, v(u0, o.h), e0),
                P(u1, v(u1, o.h), e0),
                P(u1, v(u1, o.h), e1),
                P(u0, v(u0, o.h), e1),
              ],
              shade(oc, 0.9),
              [0, -1, 0],
            );
          }
      }
      // flat buttresses on the piers, up to the string course or to `top` below the road
      if (f.pilasters && q.level >= 1) {
        const o = { out: 0.4, top: 0.1, share: 0.9, ...(f.pilasters === true ? {} : f.pilasters) },
          all = [...(f.spans ?? [])].sort((a2, b2) => a2[0] - b2[0]);
        for (let i = 0; i + 1 < all.length; i++) {
          const a0 = all[i][0] + all[i][1] / 2,
            a1 = all[i + 1][0] - all[i + 1][1] / 2,
            m = (a0 + a1) / 2,
            h = (o.w ?? max(0.8, (a1 - a0) * o.share)) / 2,
            top = road(m) - o.top;
          for (const s of [-1, 1]) {
            const e0 = (s * w) / 2,
              e1 = s * (w / 2 + o.out),
              lo = y - drop,
              pc = tone(o.color ?? f.color, slot);
            poly(
              slot,
              [P(m - h, lo, e1), P(m + h, lo, e1), P(m + h, top, e1), P(m - h, top, e1)],
              pc,
              way.side(m - h, m + h, s),
            );
            for (const d of [-1, 1])
              poly(
                slot,
                [
                  P(m + d * h, lo, e0),
                  P(m + d * h, lo, e1),
                  P(m + d * h, top, e1),
                  P(m + d * h, top + o.out, e0),
                ],
                pc,
                d > 0 ? A : neg(A),
              );
            poly(
              'trim',
              [
                P(m - h, top, e1),
                P(m + h, top, e1),
                P(m + h, top + o.out, e0),
                P(m - h, top + o.out, e0),
              ],
              ring,
              [0, 1, 0],
            );
          }
        }
      }
      if (f.cutwaters) {
        // pointed piers against the current, between neighbouring arches
        const all = [...(f.spans ?? [])].sort((a, b) => a[0] - b[0]);
        for (let i = 0; i + 1 < all.length; i++) {
          const u0 = all[i][0] + all[i][1] / 2,
            u1 = all[i + 1][0] - all[i + 1][1] / 2,
            t = max(0.8, u1 - u0),
            u = (u0 + u1) / 2,
            top = y - drop + (f.cutwaters === true ? drop * 0.55 : f.cutwaters);
          for (const s of [-1, 1]) {
            const p = [
              [u - t / 2, (s * w) / 2],
              [u, s * (w / 2 + t * 0.75)],
              [u + t / 2, (s * w) / 2],
            ];
            for (let k = 0; k < 2; k++) {
              const [a, b] = [p[k], p[k + 1]];
              poly(
                slot,
                [
                  P(a[0], y - drop, a[1]),
                  P(b[0], y - drop, b[1]),
                  P(b[0], top, b[1]),
                  P(a[0], top, a[1]),
                ],
                c,
                [A[0] * (k ? 1 : -1) + N[0] * s, 0, A[2] * (k ? 1 : -1) + N[2] * s],
              );
              poly(
                'trim',
                [P(a[0], top, a[1]), P(b[0], top, b[1]), P(u, top + t * 0.5, (s * w) / 2)],
                ring,
                [0, 1, 0],
              );
            }
          }
        }
      }
    },
    deck(f) {
      // A bridge deck along its own profile: roadway, lines or tracks, walkways, girders, railings and piers.
      const way = lane(f),
        { road, U0, U1 } = way,
        w = f.w ?? 8,
        t = f.thick ?? 0.8,
        slot = f.slot ?? 'wall',
        c = tone(f.color, slot),
        top = tone(f.deck ?? '6f6f6d'),
        up = [0, 1, 0];
      const { box } = bars(way, slot);
      box(-w / 2, w / 2, -t, 0, c, slot, U0, U1, top);
      if (f.girders) {
        const g = { n: 2, h: 1.5, w: 0.4, in: 0.8, ...f.girders },
          n = q.level === 0 ? min(2, g.n) : g.n;
        for (let i = 0; i < n; i++) {
          const s = n === 1 ? 0 : (w / 2 - g.in) * ((2 * i) / (n - 1) - 1);
          box(s - g.w / 2, s + g.w / 2, -t - g.h, -t + 0.02, tone(g.color ?? f.color, slot));
        }
      }
      roadway(f, way, w, slot);
      edgeRails(f, way, w, slot);
      for (const p of f.piers ?? []) {
        // x, w along the bridge, d across it, foot (height below the anchor), cap, twin shafts, round
        const u = p.x,
          a = p.w ?? 1.6,
          d = p.d ?? w * 0.7,
          ph = road(u) - t - (f.girders ? (f.girders.h ?? 1.5) : 0),
          foot = p.foot ?? -(f.drop ?? 12),
          k = p.batter ?? 0,
          pc = tone(p.color ?? f.pierColor ?? f.color, slot),
          cap = p.cap ? { h: 1, out: 0.4, ...p.cap } : undefined,
          body = cap ? ph - cap.h : ph;
        const shaft = (s, half, aa, y0, y1, grow) => {
          const at = (y, g) =>
            p.round
              ? Array.from({ length: [6, 10, 16, 24][q.level] }, (_, i) => {
                  const z = (2 * PI * i) / [6, 10, 16, 24][q.level];
                  return way.at(u + cos(z) * (aa / 2 + g), y, s + sin(z) * (half + g));
                })
              : p.pointed
                ? [
                    way.at(u - aa / 2 - g, y, s - half),
                    way.at(u, y, s - half - aa * 0.8 - g),
                    way.at(u + aa / 2 + g, y, s - half),
                    way.at(u + aa / 2 + g, y, s + half),
                    way.at(u, y, s + half + aa * 0.8 + g),
                    way.at(u - aa / 2 - g, y, s + half),
                  ]
                : [
                    way.at(u - aa / 2 - g, y, s - half - g),
                    way.at(u + aa / 2 + g, y, s - half - g),
                    way.at(u + aa / 2 + g, y, s + half + g),
                    way.at(u - aa / 2 - g, y, s + half + g),
                  ];
          const lo = at(y0, grow),
            hi = at(y1, 0),
            mid = way.at(u, 0, s);
          for (let i = 0; i < lo.length; i++) {
            const j = (i + 1) % lo.length;
            poly(slot, [lo[i], lo[j], hi[j], hi[i]], pc, [
              (lo[i][0] + lo[j][0]) / 2 - mid[0],
              0.01,
              (lo[i][2] + lo[j][2]) / 2 - mid[2],
            ]);
          }
          sheet(
            slot,
            hi,
            hi.map((v) => [v[0], v[2]]),
            shade(pc, 1.05),
            up,
          );
          return hi;
        };
        const shafts = p.twin ? [-1, 1].map((e) => (e * (d - p.twin)) / 2) : [0],
          half = (p.twin ?? d) / 2;
        for (const s of shafts) shaft(s, half, a, foot, body, k * (body - foot));
        if (cap) {
          const e = d / 2 + cap.out,
            b = a / 2 + cap.out;
          const c0 = [
              [u - b, -e],
              [u + b, -e],
              [u + b, e],
              [u - b, e],
            ],
            lo = c0.map(([x, s]) => way.at(x, body, s)),
            hi = c0.map(([x, s]) => way.at(x, ph, s)),
            mid = way.at(u, 0, 0);
          for (let i = 0; i < 4; i++) {
            const j = (i + 1) % 4;
            poly(slot, [lo[i], lo[j], hi[j], hi[i]], pc, [
              (lo[i][0] + lo[j][0]) / 2 - mid[0],
              0,
              (lo[i][2] + lo[j][2]) / 2 - mid[2],
            ]);
          }
          poly(slot, lo, shade(pc, 0.9), [0, -1, 0]);
          poly(slot, hi, pc, up);
        }
      }
    },
    wall(f) {
      // A free-standing wall along a path, with battlements if asked for.
      let pts = f.path,
        h = f.h ?? 6;
      const closed = f.closed ?? false,
        t = f.thick ?? 1.6,
        y = f.y ?? 0,
        slot = f.slot ?? 'wall',
        c = tone(f.color, slot);
      if (ground) {
        seat = { shear: true };
        bury = sunk + 0.6;
      }
      if (f.ragged && f.holes && q.level > 0) return openRuin(f, pts, closed, t, h, y, slot, c);
      if (f.ragged) return ruined(f, pts, closed, t, h, y, slot, c);
      if (ground) pts = paced(pts, closed, h);
      if (pts.heights) h = pts.heights;
      const m = pts.length;
      const ordered = closed ? outwardRing(pts) : pts;
      if (closed) {
        const inner = grow(ordered, -t);
        for (let i = 0; i < m; i++) {
          const j = (i + 1) % m,
            F = wallFace(ordered[i], ordered[j]),
            a = ordered[i],
            b = ordered[j],
            e = inner[j],
            g = inner[i],
            n = outOf(F);
          poly(
            slot,
            [
              [a[0], y - bury, a[1]],
              [b[0], y - bury, b[1]],
              [b[0], y + h, b[1]],
              [a[0], y + h, a[1]],
            ],
            c,
            n,
          );
          poly(
            slot,
            [
              [g[0], y - bury, g[1]],
              [e[0], y - bury, e[1]],
              [e[0], y + h, e[1]],
              [g[0], y + h, g[1]],
            ],
            c,
            n.map((v) => -v),
          );
          poly(
            'trim',
            [
              [a[0], y + h, a[1]],
              [b[0], y + h, b[1]],
              [e[0], y + h, e[1]],
              [g[0], y + h, g[1]],
            ],
            tone(f.top, 'trim'),
            [0, 1, 0],
          );
        }
      } else
        for (let i = 0; i + 1 < m; i++) {
          const F = wallFace(pts[i], pts[i + 1]),
            hi = Array.isArray(h) ? h[i] : h;
          block(
            slot,
            F,
            i ? -t * 0.25 : 0,
            F.length + (i + 2 < m ? t * 0.25 : 0),
            y - bury,
            y + hi,
            -t / 2 - i * 0.004,
            t / 2 + i * 0.004,
            c,
            'u',
          );
        }
      if (f.crenel && !Array.isArray(h)) {
        const o = {
          w: 1.2,
          gap: 0.8,
          h: 1,
          t: 0.5,
          ...(f.crenel === true ? {} : f.crenel),
          closed,
        };
        if (closed) merlons(slot, ordered, y + h, o, c);
        else
          for (let i = 0; i + 1 < m; i++) {
            const F = wallFace(pts[i], pts[i + 1]),
              a = F.P(0, 0, t / 2),
              b = F.P(F.length, 0, t / 2);
            merlons(
              slot,
              [
                [a[0], a[2]],
                [b[0], b[2]],
              ],
              y + h,
              { ...o, closed: false },
              c,
            );
          }
      }
    },
    rampart(f) {
      // An earth or masonry rampart: battered outer face, parapet, wall walk and a slope behind.
      const closed = f.closed ?? true,
        h = f.h ?? 5,
        y = f.y ?? 0,
        slot = f.slot ?? 'wall',
        c = tone(f.color, slot),
        green = tone(f.top ?? '7d8a56'),
        topSlot = f.topSlot ?? 'roof2';
      const parapet = { t: 2.2, h: 1.3, ...(f.parapet ?? {}) },
        walk = f.walk ?? 5,
        slope = f.slope ?? h * 1.3;
      if (ground) {
        seat = { shear: true };
        bury = sunk + 0.6;
      }
      let path = closed ? outwardRing(f.path) : f.path;
      if (ground) path = paced(path, closed, h);
      const m = path.length;
      /** The path moved by d to its outer side, mitred, with sharp corners held back. */
      const moved = (d) =>
        path.map((p, i) => {
          const a = closed || i > 0 ? path[(i + m - 1) % m] : undefined,
            b = closed || i + 1 < m ? path[(i + 1) % m] : undefined;
          const A = a && wallFace(a, p).normal,
            B = b && wallFace(p, b).normal;
          if (!A || !B) return [p[0] + (A ?? B)[0] * d, p[1] + (A ?? B)[1] * d];
          const k = d / max(0.34, 1 + A[0] * B[0] + A[1] * B[1]);
          return [p[0] + (A[0] + B[0]) * k, p[1] + (A[1] + B[1]) * k];
        });
      const top = y + h,
        deck = top - parapet.h;
      const section = [
        [f.batter ?? h * 0.18, y - bury, slot, c],
        [0, top, topSlot, green],
        [-parapet.t, top, q.level ? topSlot : null, green],
        [-parapet.t - (q.level ? 0.25 : 0), deck, topSlot, green],
        [
          -parapet.t - walk,
          deck,
          f.inner ?? topSlot,
          f.inner ? tone(f.innerColor, f.inner) : green,
        ],
        [-parapet.t - walk - slope, y - bury, null, green],
      ].filter((_, i) => q.level || (i !== 2 && i !== 3));
      const lines = section.map(([d]) => moved(d));
      for (let i = 0; i + (closed ? 0 : 1) < m; i++) {
        const j = (i + 1) % m,
          n = wallFace(path[i], path[j]).normal;
        section.forEach(([d0, y0, s, tint], k) => {
          if (!s || k + 1 >= section.length) return;
          const [d1, y1] = section[k + 1],
            A = lines[k],
            B = lines[k + 1];
          const up = d0 - d1;
          poly(
            s,
            [
              [A[i][0], y0, A[i][1]],
              [A[j][0], y0, A[j][1]],
              [B[j][0], y1, B[j][1]],
              [B[i][0], y1, B[i][1]],
            ],
            tint,
            [n[0] * (y1 - y0), up, n[1] * (y1 - y0)],
          );
        });
      }
      if (!closed)
        for (const i of [0, m - 1]) {
          const pts = section.map(([, yy], k) => [lines[k][i][0], yy, lines[k][i][1]]);
          const F = i ? wallFace(path[m - 2], path[m - 1]) : wallFace(path[0], path[1]);
          const s = i ? 1 : -1;
          for (let k = 1; k + 1 < pts.length; k++)
            poly(slot, [pts[0], pts[k], pts[k + 1]], c, [F.along[0] * s, 0, F.along[1] * s]);
        }
    },
    gate(f) {
      // An arched way through a block: gatehouse, triumphal arch, lychgate.
      const F = f.at ? { ...frameAt(f.at[0], f.at[1], f.deg ?? design.deg ?? 0) } : null;
      const w = f.w ?? 10,
        h = f.h ?? 8,
        t = f.thick ?? 4,
        slot = f.slot ?? 'wall',
        c = tone(f.color, slot);
      if (!F) return;
      const G = {
        ...facade([F.P(-w / 2, 0, t / 2)[0], F.P(-w / 2, 0, t / 2)[2]], F.along),
        length: w,
      };
      const list = (f.arches ?? [{ w: w * 0.4, h: h * 0.66 }]).map((a, i) => ({
        u: w * (a.u ?? 0.5),
        w: a.w,
        y0: (f.y ?? 0) + 0.02,
        y1: (f.y ?? 0) + a.h,
        s: { head: a.head ?? f.head ?? 'round' },
        i,
      }));
      screen(slot, G, w, f.y ?? 0, (f.y ?? 0) + h, list, t, c, { low: (f.y ?? 0) - bury });
      if (q.orn < 1 && !q.bare) {
        // The far level of `screen` is one face; a gatehouse stands free, so close it.
        const lo = (f.y ?? 0) - bury,
          hi = (f.y ?? 0) + h,
          n = outOf(G);
        poly(
          slot,
          [V(G, 0, lo, -t), V(G, w, lo, -t), V(G, w, hi, -t), V(G, 0, hi, -t)],
          c,
          n.map((v) => -v),
        );
        for (const [u, s] of [
          [0, -1],
          [w, 1],
        ])
          poly(slot, [V(G, u, lo, 0), V(G, u, hi, 0), V(G, u, hi, -t), V(G, u, lo, -t)], c, [
            G.along[0] * s,
            0,
            G.along[1] * s,
          ]);
      }
      if (q.trim >= 1) {
        const ring = outline({ rect: [f.at[0], f.at[1], w, t, f.deg ?? design.deg ?? 0] }).outer,
          profile = CORNICES[f.cornice ?? 'simple'] ?? COURSE,
          dip = f.roof ? eaveDip([ring], f.roof, max(...profile.map(([d]) => d))) : 0;
        moulding(
          'trim',
          ring,
          (f.y ?? 0) + h - (dip > 0 ? dip + 0.06 : 0),
          profile,
          tone(f.trim, 'trim'),
        );
      }
      if (f.roof)
        roofOver(
          [outline({ rect: [f.at[0], f.at[1], w, t, f.deg ?? design.deg ?? 0] }).outer],
          (f.y ?? 0) + h,
          f.roof,
          slot,
          c,
          'gate',
        );
      if (f.crenel)
        merlons(
          slot,
          outline({ rect: [f.at[0], f.at[1], w, t, f.deg ?? design.deg ?? 0] }).outer,
          (f.y ?? 0) + h,
          f.crenel === true ? {} : f.crenel,
          c,
        );
    },
    torii(f) {
      // Shinto gate: two leaning posts, a tie beam and a lintel whose ends rise.
      const G = frameAt(f.at[0], f.at[1], f.deg ?? design.deg ?? 0),
        w = f.w ?? 5,
        h = f.h ?? w * 1.05,
        r = f.r ?? w * 0.045,
        y = f.y ?? 0,
        slot = f.slot ?? sleek,
        c = tone(f.color ?? 'b8432f'),
        top = f.top ? tone(f.top) : c,
        rise = f.style === 'shinmei' ? 0 : h * 0.07;
      const F = { ...facade([G.P(-w, 0, 0)[0], G.P(-w, 0, 0)[2]], G.along), length: w * 2 };
      for (const s of [-1, 1]) {
        const p = G.P((s * w) / 2, 0, 0);
        turned(
          slot,
          p[0],
          p[2],
          [
            [y - bury, r * 1.12],
            [y + h * 0.9, r],
          ],
          c,
          6,
        );
      }
      block(slot, F, w * 0.36, w * 1.64, y + h * 0.7, y + h * 0.77, -r * 0.7, r * 0.7, c, '');
      if (q.orn >= 1)
        block(slot, F, w * 0.95, w * 1.05, y + h * 0.77, y + h * 0.9, -r * 0.6, r * 0.6, c, 'ut');
      const over = w * 0.72;
      swept(slot, F, w - over, w + over, y + h * 0.88, rise, h * 0.06, r * 1.1, c);
      swept(slot, F, w - over * 1.04, w + over * 1.04, y + h * 0.94, rise, h * 0.06, r * 1.7, top);
    },
    ridge(f) {
      // A roof ridge with rising ends (`tail` in meters), as on Hokkien and Taiwanese temples.
      const G = frameAt(f.at[0], f.at[1], f.deg ?? design.deg ?? 0),
        w = f.w ?? 10,
        slot = f.slot ?? 'trim',
        c = tone(f.color, slot);
      const F = { ...facade([G.P(-w / 2, 0, 0)[0], G.P(-w / 2, 0, 0)[2]], G.along), length: w };
      swept(slot, F, 0, w, f.y ?? 6, f.tail ?? w * 0.09, f.h ?? 0.7, (f.d ?? 0.4) / 2, c, true);
    },
    falls(f) {
      // A waterfall on the real terrain. The published heights smear a cliff into a steep slope, so the
      // cliff is drawn back in: level with the ground at `top`, upright near `foot`, fading out sideways.
      const run = hypot(f.foot[0] - f.top[0], f.foot[1] - f.top[1]),
        d = [(f.foot[0] - f.top[0]) / run, (f.foot[1] - f.top[1]) / run],
        l = [-d[1], d[0]],
        w = f.w ?? 6,
        seed = f.seed ?? 1;
      const at = (s, t) => [f.top[0] + d[0] * t + l[0] * s, f.top[1] + d[1] * t + l[1] * s];
      const height = (s, t) =>
        ground ? land(...at(s, t)) : -(f.h ?? run) * min(1, max(0, t / run));
      const P = (s, t, y) => {
        const [x, z] = at(s, t);
        return [x, y, z];
      };
      const drop = max(2, height(0, 0) - height(0, run)),
        spread = f.spread ?? 1.35,
        wide = max(f.wide ?? max(w * 2.4, drop * 0.9), w * 1.3, w * spread * 1.35),
        batter = f.batter ?? 0.1,
        // Very tall walls are smoother for their height.
        rugged = min(drop, 130);
      const rockSlot = f.slot ?? 'base',
        rockColor = tone(f.color, rockSlot),
        capSlot = f.capSlot ?? 'wall',
        capColor = tone(f.cap ?? '5c6a45'),
        wet = f.waterSlot ?? sleek,
        white = tone(f.water ?? 'eef4f6');
      const much = q.level ? sqrt(f.detail ?? 1) : 1,
        cols = round([f.fine ? 18 : 10, 36, 66, 120][q.level] * much),
        rows = round([f.fine ? 3 : 2, 9, 18, 34][q.level] * much);
      /** Smooth noise between 0 and 1, the same at every level of detail. */
      const grain = (x, y, k) => {
        const i0 = floor(x),
          j0 = floor(y),
          a = x - i0,
          b = y - j0,
          u = a * a * (3 - 2 * a),
          v = b * b * (3 - 2 * b),
          g = (i, j) => chance((i0 + i) * 1.7 + seed * 13, (j0 + j) * 2.3 + k);
        return (g(0, 0) * (1 - u) + g(1, 0) * u) * (1 - v) + (g(0, 1) * (1 - u) + g(1, 1) * u) * v;
      };
      const lump = 2 + rugged * 0.1,
        bed0 = 1.5 + rugged * 0.07,
        clear = 0.5 + drop * 0.035;
      // A river is level from bank to bank, whatever the smoothed ground under it does.
      const banked = height(0, 0) + drop * 0.12,
        level = min(
          height(0, 0) + max(0.6, drop * 0.12),
          max(...Array.from({ length: 9 }, (_, i) => height((i / 8 - 0.5) * w, 0))),
        ),
        channel = (s) => min(1, max(0, 1 - (abs(s) - w * 0.55) / max(2, w * 0.12)));
      // One column of the cliff: where its lip and foot stand and how high the lip is.
      const column = (s) => {
        const side = abs(s) / (wide / 2),
          ease = min(
            1,
            max(0, (1 - side) / max(0.25, 1 - (w * max(0.6, spread * 0.54)) / (wide / 2))),
          ),
          keep = ease * ease * (3 - 2 * ease),
          back = min(height(s, 0), banked) * (1 - channel(s)) + level * channel(s),
          low = height(s, run);
        let t = 0;
        while (t < run && height(s, t) > low + max(0.4, (back - low) * 0.08)) t += run / 40;
        // Buttresses that every level shares, and finer ones close up.
        const wave = (reach, k) => {
          const g = s / reach,
            n0 = floor(g);
          return (
            chance(n0 + seed * 13, k) * (1 - g + n0) +
            chance(n0 + 1 + seed * 13, k) * (g - n0) -
            0.5
          );
        };
        const rough =
          (wave(wide / 8, 5) * 0.12 + (q.level > 1 ? wave(wide / 40, 6) * 0.05 : 0)) *
          rugged *
          (side > w / wide ? 1 : 0.2);
        const foot = max(1.5, min(run, t) + rough),
          lip = max(0.5, foot - drop * batter),
          under = height(s, lip);
        const top = under + max(0, back - under) * keep - (1 - keep) * 0.6;
        // Beside a canyon wall the ground can rise toward the foot; the face still ends below its lip.
        const end = min(height(s, foot), height(s, foot + 3), top) - 1.6;
        return { s, foot, lip, back, keep, top, low: end };
      };
      const all = Array.from({ length: cols + 1 }, (_, i) => {
        // Closer columns behind the water, wider ones at the sides.
        const u = (i / cols) * 2 - 1;
        return column((wide / 2) * Math.sign(u) * abs(u));
      });
      const face = (c, k) => {
        const v = k / rows,
          y =
            c.top + (c.low - c.top) * (v + (k % rows ? ((chance(c.s, k) - 0.5) * 0.4) / rows : 0));
        let bump = 0;
        if (k % rows && q.level) {
          // Buttresses, blocks and ledges: rock at three scales, and beds that stand out toward their foot.
          const rock =
              0.55 * grain(c.s / lump, y / (lump * 1.6), 21) +
              0.29 * grain(c.s / (lump * 0.42), y / (lump * 0.5), 22) +
              0.16 * (q.level > 1 ? grain(c.s / (lump * 0.16), y / (lump * 0.17), 23) : 0.5),
            bedding = y / bed0 + 0.7 * grain(c.s / (lump * 2), 0.5, 24),
            ledge = 1 - (bedding - floor(bedding));
          bump =
            rugged *
            (0.075 * (rock - 0.36) + 0.02 * ledge) *
            min(1, v * 5, (1 - v) * 5) *
            (0.3 + 0.7 * c.keep);
          // Behind the water the wall stays clear of it.
          if (abs(c.s) < (w / 2) * (1 + (spread - 1) * v) + 0.8)
            bump = min(bump * 0.4, clear * 0.45);
        } else if (k % rows) bump = (chance(round(c.s * 7) + seed, k * 3.1) - 0.5) * rugged * 0.045;
        return P(c.s, c.lip + (c.foot - c.lip) * v + bump, y);
      };
      const tread = [f.fine ? 2 : 1, 3, 4, 5][q.level];
      // Height of the block's upper side at t, from behind the cliff to its lip.
      const crest = (c, t) => {
        const under = height(c.s, t);
        return t <= 0 ? c.back - 0.3 : under + max(0, c.back - under) * c.keep - (1 - c.keep) * 0.6;
      };
      const cap = (c, k) => {
        const t = -2 + (c.lip + 2) * (k / tread);
        return k === tread ? P(c.s, c.lip, c.top) : P(c.s, t, crest(c, t));
      };
      const bed = (c, k) => {
        if (k === 3) return face(c, rows);
        // Always under both the ground and the block's own upper side, a straight line between caps.
        const t = -2 + (c.foot + 2) * (k / 3),
          u = ((t + 2) / (c.lip + 2)) * tread,
          j = min(tread - 1, floor(u)),
          // Past the lip the upper side is the cliff face, bumps and all.
          drops = (t - c.lip) / max(0.1, c.foot - c.lip),
          upper =
            u < tread
              ? cap(c, j)[1] + (cap(c, j + 1)[1] - cap(c, j)[1]) * (u - j)
              : c.top + (c.low - c.top) * min(1, drops + 0.08);
        return P(c.s, t, min(height(c.s, t), upper) - 1.8);
      };
      const out = [d[0], 0.15, d[1]];
      const facet = (pts, color, toward, slot, vary = 0.24) =>
        poly(
          slot,
          pts,
          shade(color, 0.98 + vary * (chance(pts[0][0] * 1.7 + pts[1][1], pts[2][2]) - 0.5)),
          toward,
        );
      const across0 = (p) => (p[0] - f.top[0]) * l[0] + (p[2] - f.top[1]) * l[1];
      // Weathered in bands, darker where the spray keeps it wet, green on ledges that hold soil.
      const stone = (pts) => {
        const m = [0, 1, 2].map((j) => (pts[0][j] + pts[1][j] + pts[2][j]) / 3),
          sideways = across0(m),
          n0 = cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])),
          flat = abs(n0[1]) / (hypot(...n0) || 1);
        const near = max(0, 1 - max(0, abs(sideways) - (w / 2) * spread) / (w * 0.5 + drop * 0.1)),
          band = grain(sideways / (lump * 1.4), m[1] / (lump * 0.4), 31),
          green =
            f.ledges !== false &&
            flat > 0.42 &&
            near < 0.5 &&
            grain(sideways / lump, m[1] / lump, 33) > 0.45;
        poly(
          rockSlot,
          pts,
          shade(
            green ? capColor : rockColor,
            (0.86 + 0.24 * band + 0.1 * (chance(pts[0][0] * 1.7 + pts[1][1], pts[2][2]) - 0.5)) *
              (1 - 0.2 * near),
          ),
          out,
        );
      };
      for (let i = 0; i < cols; i++) {
        const a = all[i],
          b = all[i + 1];
        for (let k = 0; k < rows; k++) {
          const [A, B, C, D] = [face(a, k), face(b, k), face(b, k + 1), face(a, k + 1)];
          if ((i + k) % 2) {
            stone([A, B, C]);
            stone([A, C, D]);
          } else {
            stone([A, B, D]);
            stone([B, C, D]);
          }
        }
        // The ground above the cliff, carried level to the lip and settling into the slope at the sides:
        // green where soil can lie, bare rock where it is steep.
        for (let k = 0; k < tread; k++) {
          const four = [cap(a, k), cap(b, k), cap(b, k + 1), cap(a, k + 1)],
            up = cross(sub(four[2], four[0]), sub(four[3], four[1])),
            bare = abs(up[1]) / (hypot(...up) || 1) < 0.66 + 0.16 * grain(a.s / lump, k, 35);
          facet(four, bare ? rockColor : capColor, [0, 1, 0], bare ? rockSlot : capSlot, 0.05);
        }
        // Below the ground, following it: the underside that closes the block.
        for (let k = 0; k < 3; k++)
          poly(
            rockSlot,
            [bed(a, k), bed(b, k), bed(b, k + 1), bed(a, k + 1)],
            shade(rockColor, 0.8),
            [0, -1, 0],
          );
        poly(rockSlot, [cap(a, 0), cap(b, 0), bed(b, 0), bed(a, 0)], shade(rockColor, 0.8), [
          -d[0],
          0,
          -d[1],
        ]);
      }
      for (const [c, e] of [
        [all[0], -1],
        [all[cols], 1],
      ]) {
        const upper = [
            ...Array.from({ length: tread }, (_, k) => cap(c, k)),
            ...Array.from({ length: rows + 1 }, (_, k) => face(c, k)),
          ],
          lower = [0, 1, 2, 3].map((k) => bed(c, k));
        const along = (v) => (v[0] - f.top[0]) * d[0] + (v[2] - f.top[1]) * d[1];
        let i = 0,
          k = 0;
        const last = upper.length - 1;
        while (i < last || k < 3) {
          const up = k === 3 || (i < last && along(upper[i + 1]) <= along(lower[k + 1]));
          poly(
            rockSlot,
            up ? [upper[i], upper[i + 1], lower[k]] : [upper[i], lower[k + 1], lower[k]],
            shade(rockColor, 0.85),
            [l[0] * e, 0, l[1] * e],
          );
          if (up) i++;
          else k++;
        }
      }
      // The water: a river to the lip, strands that fall free of the rock and widen, foam and a pool.
      const mid = column(0),
        n = max(1, min([2, 8, 20, 40][q.level], ceil(w / 0.6))),
        steps = [2, 6, 12, 20][q.level];
      const lipY =
        min(...all.filter((c) => abs(c.s) <= w / 2 + 0.1).map((c) => c.top), mid.top) + 0.25;
      // The river above the lip lies on the ground, so that no edge of it hangs in the air.
      const reach = Math.min(14, drop * 0.3),
        end = mid.lip + clear * 0.4,
        across = max(1, min([1, 2, 4, 6][q.level], ceil(w / 4)));
      // Dark, quiet water that breaks into white at the lip.
      const riverColor = tone(f.river ?? '66909c'),
        quiet = (k, i) =>
          shade(
            riverColor.map((v, j) => v + (white[j] - v) * [0, 0.04, 0.16, 0.5][k]),
            0.95 + 0.1 * chance(i + seed, k),
          );
      const strand = Array.from({ length: across + 1 }, (_, i) => {
        const sideways = (i / across - 0.5) * w,
          c = column(sideways);
        return [-reach, -reach / 2, 0, mid.lip * 0.78, end].map((t, k) =>
          P(
            sideways,
            t,
            k === 4
              ? lipY
              : max(k < 3 ? height(sideways, t) : lipY, t >= 0 ? crest(c, max(0.01, t)) : -1e9) +
                  0.3,
          ),
        );
      });
      for (let i = 0; i < across; i++)
        for (let k = 0; k < 4; k++)
          poly(
            wet,
            [strand[i][k], strand[i + 1][k], strand[i + 1][k + 1], strand[i][k + 1]],
            quiet(k, i),
            [0, 1, 0],
          );
      // Its sides, ends and underside, a meter down or into the ground, so that it is a solid ribbon.
      const under = strand.map((line) =>
        line.map(([x, y, z], k) => [x, k < 3 && ground ? min(y - 1, land(x, z) - 0.6) : y - 1, z]),
      );
      for (let i = 0; i < across; i++) {
        for (let k = 0; k < 4; k++)
          poly(
            wet,
            [under[i][k], under[i + 1][k], under[i + 1][k + 1], under[i][k + 1]],
            riverColor,
            [0, -1, 0],
          );
        for (const [k, side] of [
          [0, -1],
          [4, 1],
        ])
          poly(
            wet,
            [strand[i][k], strand[i + 1][k], under[i + 1][k], under[i][k]],
            k ? white : riverColor,
            [d[0] * side, 0, d[1] * side],
          );
      }
      for (const [i, side] of [
        [0, -1],
        [across, 1],
      ])
        for (let k = 0; k < 4; k++)
          poly(wet, [strand[i][k], strand[i][k + 1], under[i][k + 1], under[i][k]], riverColor, [
            l[0] * side,
            0,
            l[1] * side,
          ]);
      const poolY = height(0, mid.foot + 1) + 0.35;
      const stream = (u, v) => {
        // u across from -1 to 1, v down from 0 to 1
        const half =
            (w / 2) *
            (1 + (spread - 1) * v) *
            (v > 0 && q.level ? 0.95 + 0.12 * grain(u * 1.6 + 9, (v * drop) / 9, 43) : 1),
          // Folds in the sheet of water, long down the fall and narrow across it.
          ripple =
            v > 0 && v < 1 && q.level
              ? (grain((u * w) / max(1.7, (w / n) * 3.2), (v * drop) / 34, 41) - 0.5) *
                min(clear * 1.1, 0.4 + w * 0.035) *
                min(1, v * 6)
              : 0;
        return P(
          u * half,
          mid.lip + clear * (0.4 + 0.9 * sqrt(v)) + (mid.foot - mid.lip) * v + ripple,
          lipY + (poolY - lipY) * v,
        );
      };
      for (let i = 0; i < n; i++) {
        const u0 = (i / n) * 2 - 1,
          u1 = ((i + 1) / n) * 2 - 1;
        if ((f.split ?? []).some(([p0, p1]) => (u0 + u1) / 2 > p0 && (u0 + u1) / 2 < p1)) continue;
        for (let k = 0; k < steps; k++)
          poly(
            wet,
            [
              stream(u0, k / steps),
              stream(u1, k / steps),
              stream(u1, (k + 1) / steps),
              stream(u0, (k + 1) / steps),
            ],
            shade(white, 0.92 + 0.16 * grain((u0 * w) / 1.9, ((k / steps) * drop) / 26, 42)),
            out,
          );
      }
      const into = clear * 1.6,
        inward = ([x, y, z]) => [x - d[0] * into, y, z - d[1] * into];
      // The back of the water, for where the rock beside it falls away.
      for (let k = 0; k < steps; k++)
        poly(
          wet,
          [
            inward(stream(-1, k / steps)),
            inward(stream(1, k / steps)),
            inward(stream(1, (k + 1) / steps)),
            inward(stream(-1, (k + 1) / steps)),
          ],
          shade(white, 0.8),
          [-d[0], -0.1, -d[1]],
        );
      for (const e of [-1, 1])
        for (let k = 0; k < steps; k++) {
          const a = stream(e, k / steps),
            b = stream(e, (k + 1) / steps);
          poly(
            wet,
            [
              a,
              b,
              [b[0] - d[0] * into, b[1], b[2] - d[1] * into],
              [a[0] - d[0] * into, a[1], a[2] - d[1] * into],
            ],
            shade(white, 0.86),
            [l[0] * e, 0, l[1] * e],
          );
        }
      if (f.pool !== false) {
        const r = f.pool ?? min(18, max(w * 1.1, drop * 0.16)),
          m = [7, 10, 16, 24][q.level],
          center = mid.foot + clear + r * 0.45;
        const rim = (k, scale) => {
          const g = (k / m) * TAU,
            wob = 0.88 + 0.24 * chance(k % m, seed + 3);
          return [cos(g) * r * scale * wob, center + sin(g) * r * 0.8 * scale * wob];
        };
        const top = P(0, center, poolY + 0.02);
        for (let k = 0; k < m; k++) {
          const a = rim(k, 1),
            b = rim(k + 1, 1);
          poly(
            wet,
            [top, P(a[0], a[1], poolY), P(b[0], b[1], poolY)],
            tone(f.poolColor ?? '7fa7ab'),
            [0, 1, 0],
          );
          poly(
            wet,
            [
              P(a[0], a[1], poolY),
              P(b[0], b[1], poolY),
              P(b[0], b[1], poolY - 4),
              P(a[0], a[1], poolY - 4),
            ],
            tone(f.poolColor ?? '7fa7ab'),
            [
              d[0] * sin((k / m) * TAU) + l[0] * cos((k / m) * TAU),
              0,
              d[1] * sin((k / m) * TAU) + l[1] * cos((k / m) * TAU),
            ],
          );
        }
        // Foam where the water strikes: a low white mound.
        const fm = max(5, m / 2),
          fr = (w / 2) * spread + 0.6,
          fh = min(4, drop * 0.05) + 0.3,
          ft = mid.foot + clear * 1.3;
        const lobes = max(1, min([1, 3, 6, 9][q.level], round(fr / 1.4)));
        for (let j = 0; j < lobes; j++) {
          const s0 = lobes === 1 ? 0 : (((j + 0.5) / lobes) * 2 - 1) * fr * 0.82,
            reach0 = lobes === 1 ? fr : (fr / lobes) * 1.7,
            deep = max(1.2, reach0 * (lobes === 1 ? 0.45 : 0.8)),
            t0 = ft + (lobes === 1 ? 0 : (chance(j, seed + 5) - 0.4) * deep * 0.7),
            peak = P(s0, t0, poolY + fh * (lobes === 1 ? 1 : 0.55 + 0.7 * chance(j, seed + 6)));
          for (let k = 0; k < fm; k++) {
            const g0 = (k / fm) * TAU,
              g1 = ((k + 1) / fm) * TAU;
            const rim0 = (g, r0, up) =>
                P(
                  s0 + cos(g) * reach0 * r0,
                  t0 + sin(g) * deep * r0,
                  poolY + 0.06 + j * 0.004 + (peak[1] - poolY) * up,
                ),
              tint = shade(white, 0.98 + 0.08 * chance(k + j * 7, seed));
            if (q.level < 2) poly(wet, [peak, rim0(g0, 1, 0), rim0(g1, 1, 0)], tint, [0, 1, 0]);
            else {
              const o = [
                d[0] * sin((g0 + g1) / 2) + l[0] * cos((g0 + g1) / 2),
                0.8,
                d[1] * sin((g0 + g1) / 2) + l[1] * cos((g0 + g1) / 2),
              ];
              poly(wet, [peak, rim0(g0, 0.6, 0.7), rim0(g1, 0.6, 0.7)], tint, [0, 1, 0]);
              poly(
                wet,
                [rim0(g0, 0.6, 0.7), rim0(g1, 0.6, 0.7), rim0(g1, 1, 0), rim0(g0, 1, 0)],
                tint,
                o,
              );
            }
          }
        }
      }
    },
    dam(f) {
      // A dam along its mapped crest line. Its foot follows the terrain; `at` runs in meters along the path.
      const type = f.type ?? 'gravity',
        walk = f.walk ?? { gravity: 7, arch: 4, embankment: 9, wall: 5 }[type],
        slot = f.slot ?? (type === 'embankment' ? 'roof2' : 'wall'),
        concrete = tone(f.color, slot),
        batter = f.batter ?? { gravity: 0.75, arch: 0.14, embankment: 2.1, wall: 0.05 }[type],
        behind = f.up ?? (type === 'embankment' ? 2.3 : 0),
        seed = f.seed ?? 1;
      const path = f.path,
        far = [0];
      for (let i = 1; i < path.length; i++)
        far.push(far[i - 1] + hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
      const length = far[far.length - 1];
      const on = (u) => {
        const v = min(length, max(0, u));
        let i = 0;
        while (i + 2 < path.length && far[i + 1] < v) i++;
        const t = (v - far[i]) / max(0.001, far[i + 1] - far[i]);
        return [
          path[i][0] + (path[i + 1][0] - path[i][0]) * t,
          path[i][1] + (path[i + 1][1] - path[i][1]) * t,
        ];
      };
      const ease = min(length / 6, f.smooth ?? 6);
      const ahead = (u) => {
        const a = on(u - ease),
          b = on(u + ease),
          k = hypot(b[0] - a[0], b[1] - a[1]) || 1;
        return [(b[0] - a[0]) / k, (b[1] - a[1]) / k];
      };
      const mid = on(length / 2),
        axis = ahead(length / 2);
      const seen = (s, d) => land(mid[0] - axis[1] * s * d, mid[1] + axis[0] * s * d);
      const reach = max(40, (f.h ?? 30) * 1.2);
      const sideOf = f.down
        ? Math.sign((f.down[0] - mid[0]) * -axis[1] + (f.down[1] - mid[1]) * axis[0]) || 1
        : seen(1, reach) <= seen(-1, reach)
          ? 1
          : -1;
      /** A point at u along the crest, d downstream of its upstream edge, at height yy. */
      const P = (u, d, yy) => {
        const [x, z] = on(u),
          [ax, az] = ahead(u),
          o = (d - walk / 2) * sideOf;
        return [x - az * o, yy, z + ax * o];
      };
      const outward = (u) => {
        const [ax, az] = ahead(u);
        return [-az * sideOf, ax * sideOf];
      };
      const h = f.h ?? 30,
        y = f.y ?? (ground ? max(...path.map(([x, z]) => land(x, z))) : h);
      // The downstream face: how far out it stands `dd` below the crest.
      const face = (dd) =>
        type === 'gravity' ? max(walk, dd * batter) : walk + max(0, dd - (f.neck ?? 0)) * batter;
      const drops = new Map();
      /** How far below the crest the dam meets the ground on its downstream side. */
      const depth = (u) => {
        const key = round(u * 4);
        if (drops.has(key)) return drops.get(key);
        let dd = h;
        if (ground)
          for (let k = 1; k <= 80; k++) {
            const at = (h * k) / 80,
              p = P(u, face(at) + 1, 0);
            if (land(p[0], p[2]) > y - at) {
              dd = at;
              break;
            }
          }
        else if (f.valley) dd = h * min(1, max(0.06, min(u, length - u) / (length * f.valley)));
        dd = max(2.5, dd) + (ground ? 2 : 0.5);
        drops.set(key, dd);
        return dd;
      };
      const spills = (f.spill ?? []).map((s) => {
        const w = s.w ?? 30,
          bays = s.bays ?? max(1, round(w / 14));
        return {
          ...s,
          w,
          bays,
          u0: s.at - w / 2,
          u1: s.at + w / 2,
          gate: s.gate ?? 8,
          pier: s.pier ?? min(3, (w / bays) * 0.18),
          color: s.color ? tone(s.color, slot) : shade(concrete, 1.05),
        };
      });
      const spillAt = (u) => spills.find((s) => u > s.u0 && u < s.u1);
      // Stations: every level keeps the ends, the spillways and the bends of the path.
      const most = [f.fine ? 30 : 16, 44, 96, 170][q.level],
        pace = max([18, 10, 6, 3][q.level], length / most);
      const marks = new Set([0, length]);
      for (const s of spills) marks.add(max(0, s.u0)).add(min(length, s.u1));
      const fixed = [...marks].sort((a, b) => a - b),
        stations = [];
      for (let i = 0; i + 1 < fixed.length; i++) {
        const n = max(1, ceil((fixed[i + 1] - fixed[i]) / pace));
        for (let k = 0; k < n; k++) stations.push(fixed[i] + ((fixed[i + 1] - fixed[i]) * k) / n);
      }
      stations.push(length);
      const rows = [2, 4, 7, 12][q.level],
        block = f.block ?? 15;
      /** [d, dd] from the upstream foot over the crest to the downstream foot. */
      const section = (u, s) => {
        const deep = depth(u),
          list = [[-deep * behind, deep]];
        let from;
        if (s) {
          const g = min(s.gate, deep * 0.8);
          list.push(
            [-g * behind, g],
            [walk * 0.35, g],
            [max(walk * 0.8, face(g) * 0.92), g * 1.12],
          );
          from = min(
            deep * 0.92,
            max(g * 1.45, walk / max(batter, 0.05) > deep ? 0 : walk / batter),
          );
        } else {
          list.push([0, 0], [walk * 0.5, 0], [walk, 0]);
          from = type === 'gravity' ? min(deep * 0.92, walk / batter) : 0;
        }
        for (let k = s || type === 'gravity' ? 0 : 1; k <= rows; k++) {
          const dd = from + ((deep - from) * k) / rows;
          list.push([face(dd), dd]);
        }
        return list;
      };
      const road = tone(f.road ?? (type === 'embankment' ? '8b8478' : '9a968c')),
        slope = f.upColor ? tone(f.upColor) : shade(concrete, 0.92);
      const surface = (list, u0, u1, other, s) => {
        const n0 = outward((u0 + u1) / 2),
          tint = 0.95 + 0.1 * chance(floor((u0 + u1) / 2 / block), seed);
        for (let k = 0; k + 1 < list.length; k++) {
          const [d0, a] = list[k],
            [d1, b] = list[k + 1],
            [e0, c] = other[k],
            [e1, g] = other[k + 1];
          const crest = !s && (k === 1 || k === 2),
            run = d1 - d0,
            fall = b - a;
          // Lifts and weathering: darker toward the foot, each block a little its own.
          const age =
            k > 3 ? 1.03 - 0.12 * ((k - 3) / rows) + 0.03 * (chance(k, seed + 5) - 0.5) : 1;
          const color = crest ? road : k === 0 ? slope : shade(s ? s.color : concrete, tint * age);
          poly(
            crest ? (f.roadSlot ?? 'roof') : slot,
            [P(u0, d0, y - a), P(u1, e0, y - c), P(u1, e1, y - g), P(u0, d1, y - b)],
            s?.flow && k > 1 ? tone(s.flow === true ? 'e9f0f1' : s.flow) : color,
            k === 0
              ? [-n0[0], behind, -n0[1]]
              : [n0[0] * max(0, fall), max(0.02, run), n0[1] * max(0, fall)],
          );
        }
        const a = list[list.length - 1],
          b = other[other.length - 1];
        poly(
          slot,
          [
            P(u0, list[0][0], y - list[0][1]),
            P(u1, other[0][0], y - other[0][1]),
            P(u1, b[0], y - b[1]),
            P(u0, a[0], y - a[1]),
          ],
          shade(concrete, 0.7),
          [0, -1, 0],
        );
      };
      /** A block between two places on the crest line. */
      const solid = (u0, u1, d0, d1, y0, y1, s, c, bottom = true) => {
        const n = outward((u0 + u1) / 2),
          t = ahead((u0 + u1) / 2);
        const quad = (pts, toward, k = 1) => poly(s, pts, k === 1 ? c : shade(c, k), toward);
        quad([P(u0, d0, y1), P(u1, d0, y1), P(u1, d1, y1), P(u0, d1, y1)], [0, 1, 0]);
        quad([P(u0, d1, y0), P(u1, d1, y0), P(u1, d1, y1), P(u0, d1, y1)], [n[0], 0, n[1]]);
        quad([P(u0, d0, y0), P(u1, d0, y0), P(u1, d0, y1), P(u0, d0, y1)], [-n[0], 0, -n[1]]);
        quad([P(u0, d0, y0), P(u0, d1, y0), P(u0, d1, y1), P(u0, d0, y1)], [-t[0], 0, -t[1]]);
        quad([P(u1, d0, y0), P(u1, d1, y0), P(u1, d1, y1), P(u1, d0, y1)], [t[0], 0, t[1]]);
        if (bottom)
          quad([P(u0, d0, y0), P(u1, d0, y0), P(u1, d1, y0), P(u0, d1, y0)], [0, -1, 0], 0.7);
      };
      /** An upright slab across the dam: `line` is its upper edge [d, dd], `under` how deep it reaches. */
      const slab = (u, thick, line, under, c) => {
        const t = ahead(u),
          n = outward(u),
          [a, b] = [u - thick / 2, u + thick / 2];
        for (let k = 0; k + 1 < line.length; k++) {
          const [d0, y0] = line[k],
            [d1, y1] = line[k + 1],
            [z0, z1] = [under[k], under[k + 1]];
          poly(slot, [P(a, d0, y - y0), P(b, d0, y - y0), P(b, d1, y - y1), P(a, d1, y - y1)], c, [
            n[0] * max(0, y1 - y0),
            max(0.02, d1 - d0),
            n[1] * max(0, y1 - y0),
          ]);
          for (const [v, e] of [
            [a, -1],
            [b, 1],
          ])
            poly(
              slot,
              [P(v, d0, y - z0), P(v, d1, y - z1), P(v, d1, y - y1), P(v, d0, y - y0)],
              shade(c, 0.94),
              [t[0] * e, 0, t[1] * e],
            );
        }
        const last = line.length - 1;
        for (const [k, e] of [
          [0, -1],
          [last, 1],
        ]) {
          const [d, top] = line[k];
          if (under[k] - top > 0.05)
            poly(
              slot,
              [P(a, d, y - under[k]), P(b, d, y - under[k]), P(b, d, y - top), P(a, d, y - top)],
              c,
              [n[0] * e, 0, n[1] * e],
            );
        }
      };
      for (let i = 0; i + 1 < stations.length; i++) {
        const [u0, u1] = [stations[i], stations[i + 1]],
          s = spillAt((u0 + u1) / 2);
        surface(section(u0, s), u0, u1, section(u1, s), s);
        if (s || f.parapet === false) continue;
        const rail = { h: 1.1, t: 0.45, ...f.parapet };
        if (q.level > 0)
          for (const d of [0, walk - rail.t])
            solid(u0, u1, d, d + rail.t, y - 0.05, y + rail.h, slot, tone(rail.color, slot), false);
      }
      for (const [u, e] of [
        [0, -1],
        [length, 1],
      ]) {
        const list = section(u, undefined),
          t = ahead(u);
        for (let k = 1; k + 1 < list.length; k++)
          poly(
            slot,
            [
              P(u, list[0][0], y - list[0][1]),
              P(u, list[k][0], y - list[k][1]),
              P(u, list[k + 1][0], y - list[k + 1][1]),
            ],
            shade(concrete, 0.9),
            [t[0] * e, 0, t[1] * e],
          );
      }
      for (const s of spills) {
        const g = s.gate,
          bay = s.w / s.bays,
          pierColor = tone(s.pierColor ?? f.color, slot),
          rise = s.rise ?? 0,
          nose = max(0.5, s.nose ?? min(4, g * 0.35));
        const out = max(walk + 1, face(g * 1.35) + 1.5);
        const back = g * behind;
        const upper = [
            [-nose - back, -rise],
            [walk, -rise],
            [out, g * 0.95],
          ],
          lower = (u) => {
            const deep = depth(u);
            return [min(deep, g * 1.7), min(deep, g * 1.9), min(deep, g * 1.35 + 3)];
          };
        for (let k = 0; k <= s.bays; k++) {
          const u = s.u0 + bay * k,
            edge = k === 0 || k === s.bays;
          if (q.level === 0 && !edge && s.bays > 12 && k % 2) continue;
          slab(u, s.pier * (edge ? 1.2 : 1), upper, lower(u), pierColor);
          if (edge && s.chute !== false) {
            // The wall that keeps the water on its way down.
            const deep = depth(u),
              high = s.wall ?? min(5, max(1.6, g * 0.4)),
              n = [1, 3, 5, 8][q.level];
            const at = Array.from({ length: n + 1 }, (_, i) => {
              const dd = min(deep, g) + ((deep - min(deep, g)) * i) / n;
              return [face(dd), dd];
            });
            slab(
              u,
              max(0.8, s.pier * 0.5),
              at.map(([d, dd]) => [d + high * 0.5, dd - high * 0.8]),
              at.map(([, dd]) => dd + 0.6 + (high * 0.5) / max(0.4, batter)),
              pierColor,
            );
          }
        }
        if (s.gates !== false) {
          const plate = tone(s.gateColor ?? '5d666b'),
            d = walk * 0.3;
          for (let k = 0; k < s.bays; k++) {
            const u0 = s.u0 + bay * k + s.pier / 2,
              u1 = u0 + bay - s.pier;
            const open = s.open?.includes(k) ? g * 0.35 : 0;
            solid(u0, u1, d - 0.35, d, y - g - 0.2 + open, y - g * 0.06 + open, 'trim', plate);
            if (q.level > 1)
              for (const v of [0.25, 0.5, 0.75])
                solid(
                  u0,
                  u1,
                  d,
                  d + 0.4,
                  y - g * v + open - 0.2,
                  y - g * v + open + 0.2,
                  'trim',
                  shade(plate, 0.85),
                );
          }
        }
        if (s.bridge !== false) {
          const deck = (s.deck ?? min(walk, 7)) + 0.2,
            top = y + rise,
            n = max(1, min(ceil(s.w / pace), s.bays));
          for (let k = 0; k < n; k++) {
            const u0 = s.u0 + (s.w * k) / n,
              u1 = s.u0 + (s.w * (k + 1)) / n;
            solid(u0, u1, walk - deck, walk + 0.2, top - 0.9, top + 0.12, slot, road);
            if (q.level > 0)
              for (const d of [walk - deck, walk - 0.3])
                solid(u0, u1, d, d + 0.3, top, top + 1.1, slot, pierColor, false);
          }
        }
        if (s.hoist) {
          // Towers on the piers with a machine deck across them, for lift gates.
          const H = { h: 10, d: min(4, walk * 0.6), color: undefined, ...s.hoist },
            c = tone(H.color ?? s.pierColor ?? f.color, 'wall'),
            d0 = H.at ?? 0.2,
            top = y + rise;
          for (let k = 0; k <= s.bays; k++) {
            const u = s.u0 + bay * k,
              t = s.pier * 0.42;
            solid(u - t, u + t, d0, d0 + H.d, top - 0.1, top + H.h, 'wall', c, false);
          }
          const beam = H.beam ?? 1.6;
          solid(
            s.u0 - s.pier / 2,
            s.u1 + s.pier / 2,
            d0 - 0.4,
            d0 + H.d + 0.4,
            top + H.h,
            top + H.h + beam,
            'wall',
            c,
          );
          if (H.house)
            for (let k = 0; k < s.bays; k++) {
              const u = s.u0 + bay * (k + 0.5);
              solid(
                u - bay * 0.3,
                u + bay * 0.3,
                d0,
                d0 + H.d,
                top + H.h + beam - 0.05,
                top + H.h + beam + H.house,
                'wall',
                tone(H.houseColor ?? H.color ?? f.color, 'wall'),
                false,
              );
            }
        }
      }
      // Ribs down the face: buttresses, or the posts of a steel dam.
      if (f.ribs) {
        const R = { every: 12, t: 1.2, out: 1.6, ...f.ribs },
          n = max(1, floor(length / R.every)),
          skip = q.level === 0 ? ceil(n / 14) : 1,
          c = tone(R.color ?? f.color, slot);
        for (let k = 0; k <= n; k += skip) {
          const u = (length * k) / n;
          if (spillAt(u)) continue;
          const deep = depth(u),
            m = [1, 2, 3, 4][q.level];
          const at = Array.from({ length: m + 1 }, (_, i) => {
            const dd = (R.from ?? 1.5) + ((deep - (R.from ?? 1.5)) * i) / m;
            return [face(dd), dd];
          });
          if (deep < 5) continue;
          slab(
            u,
            R.t,
            at.map(([d, dd]) => [d + R.out, dd]),
            at.map(([, dd]) => dd + 0.5 + R.out / max(0.3, batter)),
            c,
          );
        }
      }
      // Openings in the face: outlets, drains, gallery doors.
      if (q.level > 0)
        for (const o of f.ports ?? []) {
          const n = o.n ?? 1,
            w = o.w ?? 3,
            tall = o.h ?? w,
            c = tone(o.color ?? '3a3d3e');
          for (let k = 0; k < n; k++) {
            const u = o.at + (k - (n - 1) / 2) * (o.gap ?? w * 2.5),
              dd = o.dd ?? depth(u) * 0.6;
            if (dd + tall / 2 > depth(u) - 2) continue;
            const m = outward(u);
            poly(
              'base',
              [
                P(u - w / 2, face(dd + tall / 2) + 0.12, y - dd - tall / 2),
                P(u + w / 2, face(dd + tall / 2) + 0.12, y - dd - tall / 2),
                P(u + w / 2, face(dd - tall / 2) + 0.12, y - dd + tall / 2),
                P(u - w / 2, face(dd - tall / 2) + 0.12, y - dd + tall / 2),
              ],
              c,
              [m[0], 0.2, m[1]],
            );
          }
        }
      // Gatehouses and towers standing on the crest or against the upstream face.
      for (const o of f.houses ?? []) {
        const w = o.w ?? 6,
          d = abs((o.d ?? walk * 0.8) - walk) < 0.3 ? walk + 0.7 : (o.d ?? walk * 0.8),
          tall = o.h ?? 5,
          d0 = o.up ? -d + 0.5 : (walk - d) / 2 + (o.out ?? 0),
          foot = o.up ? (o.drop ?? 12) : o.out ? (o.drop ?? 6) : 0.1,
          c = tone(o.color ?? f.color, 'wall'),
          top = y + tall,
          [u0, u1] = [o.at - w / 2, o.at + w / 2];
        solid(u0, u1, d0, d0 + d, y - foot, top, 'wall', c, foot > 1);
        const cap = tone(o.roofColor ?? '6b6f70');
        if (o.roof === 'flat' || !o.roof)
          solid(u0 - 0.3, u1 + 0.3, d0 - 0.3, d0 + d + 0.3, top, top + 0.5, 'roof', cap);
        else {
          const peak = P(o.at, d0 + d / 2, top + (o.rise ?? min(w, d) * 0.5)),
            e = 0.4;
          const ring = [
            P(u0 - e, d0 - e, top),
            P(u1 + e, d0 - e, top),
            P(u1 + e, d0 + d + e, top),
            P(u0 - e, d0 + d + e, top),
          ];
          ring.forEach((p, i) => {
            const r = ring[(i + 1) % 4],
              m = [(p[0] + r[0]) / 2 - peak[0], 0, (p[2] + r[2]) / 2 - peak[2]];
            poly('roof', [p, r, peak], cap, [m[0], hypot(m[0], m[2]), m[2]]);
          });
          poly('roof', ring, cap, [0, -1, 0]);
        }
        if (q.level > 1 && o.windows !== false) {
          const n = o.windows ?? max(1, floor(w / 2.6)),
            c1 = tone('glass');
          for (const [d1, e] of [
            [d0 - 0.06, -1],
            [d0 + d + 0.06, 1],
          ])
            for (let k = 0; k < n; k++) {
              const u = u0 + (w * (k + 0.5)) / n,
                ww = min(0.6, w / n / 3),
                m = outward(u);
              poly(
                'glass',
                [
                  P(u - ww, d1, y + tall * 0.35),
                  P(u + ww, d1, y + tall * 0.35),
                  P(u + ww, d1, y + tall * 0.75),
                  P(u - ww, d1, y + tall * 0.75),
                ],
                c1,
                [m[0] * e, 0, m[1] * e],
              );
            }
        }
      }
    },
    cave(f) {
      // A cave mouth: a rock face that stands out of the slope, the opening in it, and a dark recess that
      // follows the ground inward. Its upper side runs back level until it meets the hill.
      const [cx, cz] = f.at ?? [0, 0],
        w = f.w ?? 5,
        h = f.h ?? 3,
        wide = max(f.wide ?? w * 2.6, w * 1.25),
        high = max(f.high ?? h * 2, h * 1.12 + 0.4),
        seed = f.seed ?? 1,
        rough = f.rough ?? 1,
        batter = f.batter ?? 0.12;
      let d = f.toward;
      if (!d) {
        // Downhill, over the width of the face.
        const r = max(6, wide / 2);
        d = [land(cx - r, cz) - land(cx + r, cz), land(cx, cz - r) - land(cx, cz + r)];
        if (hypot(...d) < 0.05) d = [0, 1];
      }
      d = d.map((v) => v / hypot(...d));
      const l = [-d[1], d[0]];
      const at = (s, t) => [cx + d[0] * t + l[0] * s, cz + d[1] * t + l[1] * s];
      const height = (s, t) => land(...at(s, t));
      const P = (s, t, y) => {
        const [x, z] = at(s, t);
        return [x, y, z];
      };
      const slot = f.slot ?? 'base',
        color = tone(f.color, slot),
        stain = tone(f.stain ?? f.color, slot),
        capSlot = f.capSlot ?? 'wall',
        capColor = tone(f.cap ?? '5c6a45'),
        floorColor = tone(f.floor ?? f.stain ?? f.color, slot);
      const much = q.level ? sqrt(f.detail ?? 1) : 1,
        count = (n) => max(2, round(n[q.level] * much)),
        mouths = 2 * count([3, 7, 15, 24]),
        flanks = count([4, 11, 21, 40]),
        rows = count([3, 11, 23, 44]),
        inner = count([2, 5, 8, 12]),
        tread = [2, 4, 6, 9][q.level];
      const grain = noise2(seed);
      const rugged = min(high, 60) * rough,
        lump = 1 + min(high, 60) * 0.16,
        bed0 = f.bed ?? 0.5 + min(high, 60) * 0.075,
        beds = f.beds ?? 0.6;
      // The opening: a rounded arch (`arch` 2), flatter for a long shelter (4 and more), pointed below 2.
      const power = f.arch ?? 2.4,
        peak = f.skew ?? 0;
      const rise = (s) => {
        const u = min(1, abs((2 * s) / w - peak) / (1 + (s * 2 > peak * w ? -peak : peak)));
        const ragged = 1 + 0.3 * rough * (grain((s / w) * 5 + 3, 0.5, 51) - 0.5);
        return u >= 1 ? 0 : h * Math.pow(1 - Math.pow(u, power), 1 / power) * ragged;
      };
      const reach = f.depth ?? h * 1.7;
      const column = (s) => {
        const side = abs(s) / (wide / 2),
          ragged =
            side >= 1
              ? 0
              : 0.3 * (grain(s / (wide * 0.13), 0.5, 55) - 0.5) * min(1, (1 - side) * 5),
          ease = min(1, max(0, (1 - side + ragged) / (f.taper ?? 0.6))),
          keep = ease * ease * (3 - 2 * ease),
          open = rise(s),
          foot =
            ((grain(s / (lump * 2.2), 0.5, 52) - 0.5) * 0.3 +
              (grain(s / (lump * 0.7), 0.5, 56) - 0.5) * 0.12) *
            rugged *
            keep *
            (open ? 0.5 : 1),
          floorY = height(s, foot),
          crag = (reach, k) => grain(s / reach, 0.5, k) - 0.5,
          profile =
            0.86 +
            (0.36 * crag(wide * 0.19, 53) +
              0.17 * crag(wide * 0.07, 57) +
              (q.level > 1 ? 0.08 * crag(wide * 0.022, 58) : 0)) *
              min(1.3, rough) +
            (f.lean ?? 0) * (s / wide);
        const tall = max(high * keep * profile, open ? open + 0.35 * h + 0.3 : 0);
        const lip = foot - tall * batter - 0.2,
          top = floorY + tall - (1 - keep) * 0.7;
        // Back to where the hill reaches the top of the face, or down to level ground.
        const far = max(high * (f.back ?? 1.8), 3) * (0.25 + 0.75 * keep);
        let back = 0.6;
        while (back < far && height(s, lip - back) < top + 0.3) back += far / 24;
        return { s, open, foot, lip, top, back, keep, floorY, low: floorY - 1.4 };
      };
      const spots = [];
      for (let i = flanks; i > 0; i--)
        spots.push(-w / 2 - (wide - w) * 0.5 * Math.pow(i / flanks, 1.25));
      for (let i = 0; i <= mouths; i++) {
        // Closer columns at the jambs, where the arch is steep.
        const u = (i / mouths) * 2 - 1;
        spots.push((w / 2) * (u < 0 ? -1 : 1) * (1 - Math.pow(1 - abs(u), 1.5)));
      }
      for (let i = 1; i <= flanks; i++)
        spots.push(w / 2 + (wide - w) * 0.5 * Math.pow(i / flanks, 1.25));
      const all = spots.map(column),
        first = flanks,
        last = flanks + mouths;
      const sill = (c) => (c.open ? c.floorY + c.open : c.low);
      const face = (c, k) => {
        const v = k / rows,
          bottom = sill(c),
          y =
            c.top +
            (bottom - c.top) * (v + (k % rows ? ((chance(c.s * 3, k) - 0.5) * 0.45) / rows : 0));
        const rock =
            0.55 * grain(c.s / lump, y / (lump * 1.2), 21) +
            0.29 * grain(c.s / (lump * 0.42), y / (lump * 0.45), 22) +
            0.16 * (q.level > 1 ? grain(c.s / (lump * 0.15), y / (lump * 0.16), 23) : 0.5),
          bedding = y / bed0 + (f.beds > 1.5 ? 0.5 : 1.6) * grain(c.s / (lump * 2), 0.5, 24),
          ledge = 1 - (bedding - floor(bedding)),
          // Upright cracks and ribs, and beds that come and go.
          rib = grain(c.s / (lump * 0.34), y / (lump * 2.4), 25) - 0.5,
          bedded =
            beds * min(1, max(0, 2.4 * grain(c.s / (lump * 1.1), y / (lump * 0.9), 26) - 0.6));
        // The brow leans out over the mouth.
        const brow = c.open ? 0.1 * h * v * v : 0;
        const bump =
          k && q.level
            ? rugged *
              (0.24 * (rock - 0.44) + 0.07 * rib + 0.034 * bedded * (ledge - 0.5)) *
              min(1, v * 6) *
              (0.25 + 0.75 * c.keep)
            : k
              ? (chance(round(c.s * 7) + seed, k * 3.1) - 0.5) * rugged * 0.07
              : 0;
        return P(c.s, c.lip + (c.foot - c.lip) * v + bump + brow, y);
      };
      const crest = (c, t) => {
        const u = min(1, max(0, (c.lip - t) / (c.back + 1.6))),
          end = min(height(c.s, c.lip - c.back - 1.6), c.top) - 0.5,
          hill = end > c.top - 1.2,
          lumps =
            q.level && u > 0 && u < 1
              ? (0.3 * (grain(c.s / lump, t / lump, 61) - 0.45) +
                  0.14 * (grain(c.s / (lump * 0.36), t / (lump * 0.36), 62) - 0.5)) *
                rugged *
                c.keep
              : 0;
        // Level where the hill is behind it, a rounded back where it stands free.
        return (
          c.top + (end - c.top) * (hill ? u : Math.pow(u, 1.7)) + lumps * min(1, 5 * u, 4 * (1 - u))
        );
      };
      const cap = (c, k) => {
        if (k === tread) return face(c, 0);
        const t = c.lip - (c.back + 1.6) * (1 - k / tread);
        return P(c.s, t, crest(c, t));
      };
      const front = (c) =>
        c.open ? [face(c, rows), P(c.s, c.foot + 0.1, c.floorY + 0.12)] : [face(c, rows)];
      const outward = (p) => (p[0] - cx) * d[0] + (p[2] - cz) * d[1];
      const bed = (c, k) => {
        const t0 = c.lip - c.back - 1.6,
          t1 = outward(front(c).at(-1));
        if (k === 3) return P(c.s, t1, c.low);
        const t = t0 + (t1 - t0) * (k / 3);
        return P(
          c.s,
          t,
          min(height(c.s, t), t < c.lip ? crest(c, t) : c.top, c.floorY + 0.4) - 1.6,
        );
      };
      const out = [d[0], 0.12, d[1]];
      const facet = (named, pts, base, toward, vary = 0.14) =>
        poly(
          named,
          pts,
          shade(base, 1 + vary * (chance(pts[0][0] * 1.7 + pts[1][1], pts[2][2]) - 0.5)),
          toward,
        );
      /** The side of a facet by the way its corners run. */
      const turned = (p, e) => cross(sub(p[1], p[0]), sub(p[2], p[0])).map((v) => v * e);
      const across0 = (p) => (p[0] - cx) * l[0] + (p[2] - cz) * l[1];
      const stone = (pts, inside) => {
        const m = [0, 1, 2].map((j) => (pts[0][j] + pts[1][j] + pts[2][j]) / 3),
          sideways = across0(m),
          n0 = cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])),
          flat = n0[1] / (hypot(...n0) || 1),
          band = grain(sideways / (lump * 1.5), m[1] / (lump * 0.35), 31),
          streak = grain(sideways / (lump * 0.35), m[1] / (lump * 2.6), 32),
          // Soil and plants on ledges, more of them away from the mouth.
          soil =
            (f.ledges ?? 0.4) * (abs(sideways) < w * 0.6 ? 0.6 : 1) +
            0.5 * max(0, flat - 0.35) -
            0.25 -
            grain(sideways / lump, m[1] / lump, 33),
          green = inside || flat < 0.2 ? 0 : min(1, max(0, soil * 3 + 0.5));
        const tinted = mixTone(color, stain, min(1, max(0, streak * 1.5 - 0.5)));
        poly(
          slot,
          pts,
          shade(
            mixTone(tinted, capColor, green * 0.85),
            0.84 + 0.26 * band + 0.1 * (chance(pts[0][0] * 1.7 + pts[1][1], pts[2][2]) - 0.5),
          ),
          n0,
        );
      };
      const split = (i, k, [A, B, C, D], draw) => {
        if ((i + k) % 2) {
          draw([A, B, C]);
          draw([A, C, D]);
        } else {
          draw([A, B, D]);
          draw([B, C, D]);
        }
      };
      for (let i = 0; i + 1 < all.length; i++) {
        const a = all[i],
          b = all[i + 1];
        for (let k = 0; k < rows; k++)
          split(i, k, [face(a, k), face(b, k), face(b, k + 1), face(a, k + 1)], (p) => stone(p));
        for (let k = 0; k < tread; k++)
          split(i, k, [cap(a, k), cap(b, k), cap(b, k + 1), cap(a, k + 1)], (p) => {
            const n0 = cross(sub(p[1], p[0]), sub(p[2], p[0])),
              level = abs(n0[1]) / (hypot(...n0) || 1),
              // Turf where soil can lie, bare rock where it is steep and along the edge.
              soil =
                0.55 * grain(across0(p[0]) / (lump * 1.3), outward(p[0]) / (lump * 1.3), 35) +
                0.45 * grain(across0(p[0]) / (lump * 0.5), outward(p[0]) / (lump * 0.5), 36),
              turf =
                min(1, max(0, (soil - 1 + (f.turf ?? 0.72)) * 2.6 + 0.5)) *
                min(1, max(0, (level - 0.3) * 3)) *
                (k === tread - 1 ? 0.35 : 1);
            facet(
              turf > 0.6 ? capSlot : slot,
              p,
              mixTone(
                shade(color, 0.86 + 0.16 * grain(across0(p[0]) / lump, p[0][1] / lump, 37)),
                capColor,
                turf,
              ),
              n0,
            );
          });
        for (let k = 0; k < 3; k++)
          poly(
            slot,
            [bed(a, k), bed(b, k), bed(b, k + 1), bed(a, k + 1)],
            shade(color, 0.7),
            [0, -1, 0],
          );
        poly(slot, [cap(a, 0), cap(b, 0), bed(b, 0), bed(a, 0)], shade(color, 0.8), [
          -d[0],
          0,
          -d[1],
        ]);
        // The threshold below the opening, down to the underside.
        if (i >= first && i < last) {
          const sa = front(a).at(-1),
            sb = front(b).at(-1);
          poly(
            slot,
            [sa, sb, P(b.s, outward(sb), b.low), P(a.s, outward(sa), a.low)],
            shade(floorColor, 0.9),
            out,
          );
        }
      }
      // The recess: a floor on the rising ground and a roof that comes down to it, darker with every meter.
      const hall = all.slice(first, last + 1);
      const floorAt = (c, k) => {
        if (!k) return P(c.s, c.foot + 0.1, c.floorY + 0.12);
        const t = c.foot + 0.1 - (reach * k) / inner;
        return P(
          c.s,
          t,
          max(c.floorY + 0.12, height(c.s, t) + 0.3) +
            (q.level ? 0.05 * h * grain(c.s / lump, t / lump, 71) : 0),
        );
      };
      const roofAt = (c, k) => {
        if (!k) return c.open ? face(c, rows) : floorAt(c, 0);
        const under = floorAt(c, k),
          u = k / inner,
          vault =
            c.floorY +
            c.open *
              (1 - Math.pow(u, 3)) *
              (1 + 0.12 * (q.level ? grain(c.s / lump + 5, u * 4, 72) - 0.5 : 0));
        return [under[0], k === inner ? under[1] : max(under[1], vault), under[2]];
      };
      const dim = (p) => max(0.06, 1 - Math.pow(max(0, -outward(p)) / (h * 0.55), 0.8));
      for (let i = 0; i + 1 < hall.length; i++)
        for (let k = 0; k < inner; k++) {
          const a = hall[i],
            b = hall[i + 1],
            F = [floorAt(a, k), floorAt(b, k), floorAt(b, k + 1), floorAt(a, k + 1)],
            R = [roofAt(a, k), roofAt(b, k), roofAt(b, k + 1), roofAt(a, k + 1)];
          if (R.every((p, j) => p[1] - F[j][1] < 0.02)) continue;
          const dark = F.reduce((t, p) => t + dim(p), 0) / 4,
            deep = dark < 0.3;
          split(i, k, F, (p) =>
            facet(deep ? 'dark' : slot, p, shade(floorColor, dark * 0.9), turned(p, -1), 0.2),
          );
          split(i, k, R, (p) =>
            facet(
              deep ? 'dark' : slot,
              p,
              shade(mixTone(color, stain, 0.5), dark * 0.72),
              turned(p, 1),
              0.2,
            ),
          );
        }
      // Where the face runs out at both ends.
      for (const [c, e] of [
        [all[0], -1],
        [all.at(-1), 1],
      ]) {
        const upper = [
            ...Array.from({ length: tread }, (_, k) => cap(c, k)),
            ...Array.from({ length: rows + 1 }, (_, k) => face(c, k)),
          ],
          lower = [0, 1, 2, 3].map((k) => bed(c, k));
        let i = 0,
          k = 0;
        const end = upper.length - 1;
        while (i < end || k < 3) {
          const up = k === 3 || (i < end && outward(upper[i + 1]) <= outward(lower[k + 1]));
          poly(
            slot,
            up ? [upper[i], upper[i + 1], lower[k]] : [upper[i], lower[k + 1], lower[k]],
            shade(color, 0.85),
            [l[0] * e, 0, l[1] * e],
          );
          if (up) i++;
          else k++;
        }
      }
      if (f.stream) {
        // Water that comes out of the mouth, a thin ribbon on the ground.
        const v = f.stream,
          half = (v.w ?? w * 0.5) / 2,
          s0 = v.x ?? 0,
          water = tone(v.color ?? '55706e'),
          t0 = -reach * 0.55,
          t1 = v.out ?? h * 1.5,
          m = [2, 6, 12, 20][q.level];
        const line = Array.from({ length: m + 1 }, (_, k) => {
          const t = t0 + ((t1 - t0) * k) / m,
            mid = s0 + half * 0.5 * (grain(t / (half * 3 + 2), 0.5, 81) - 0.5),
            y = max(height(mid - half, t), height(mid, t), height(mid + half, t)) + 0.38;
          return [mid, t, y];
        });
        for (let k = m - 1; k >= 0; k--) line[k][2] = max(line[k][2], line[k + 1][2]);
        for (let k = 0; k < m; k++) {
          const [a, b] = [line[k], line[k + 1]],
            four = (e) => [
              P(a[0] - half, a[1], a[2] - e),
              P(a[0] + half, a[1], a[2] - e),
              P(b[0] + half, b[1], b[2] - e),
              P(b[0] - half, b[1], b[2] - e),
            ],
            top = four(0),
            low = four(1),
            dark = min(1, max(0.12, dim(P(a[0], (a[1] + b[1]) / 2, 0))));
          poly(sleek, top, shade(water, dark), [0, 1, 0]);
          poly(sleek, low, shade(water, dark * 0.8), [0, -1, 0]);
          for (const [i, j, e] of [
            [0, 3, -1],
            [1, 2, 1],
          ])
            poly(sleek, [top[i], top[j], low[j], low[i]], shade(water, dark * 0.9), [
              l[0] * e,
              0,
              l[1] * e,
            ]);
          if (!k)
            poly(sleek, [top[0], top[1], low[1], low[0]], shade(water, dark * 0.8), [
              -d[0],
              0,
              -d[1],
            ]);
          if (k === m - 1)
            poly(
              sleek,
              [top[3], top[2], low[2], low[3]],
              shade(water, dark * 0.9),
              d.length ? [d[0], 0, d[1]] : d,
            );
        }
      }
    },
    crag(f) {
      // A large natural rock: a sea stack, a tor, a pillar. Its outline narrows by a profile and is broken by
      // ribs, cracks and ledges at three scales, the same rock at every level of detail.
      const CRAGS = {
        dome: [1.04, 1, 0.95, 0.88, 0.78, 0.63, 0.42, 0.14],
        peak: [1.05, 0.93, 0.8, 0.66, 0.51, 0.35, 0.19, 0.05],
        stack: [1.08, 0.94, 0.87, 0.85, 0.84, 0.78, 0.66, 0.4],
        table: [1.1, 1, 0.95, 0.93, 0.92, 0.92, 0.9, 0.82],
        boulder: [0.8, 0.94, 1, 1, 0.96, 0.85, 0.64, 0.3],
        mushroom: [0.62, 0.5, 0.48, 0.6, 0.86, 1, 0.96, 0.6],
      };
      const shape = Array.isArray(f.shape)
        ? f.shape
        : (CRAGS[f.shape ?? 'dome'] ?? fail(`unknown crag ${f.shape}`));
      const slot = f.slot ?? 'base',
        color = tone(f.color, slot),
        stain = tone(f.stain ?? f.color, slot),
        seed = f.seed ?? 1,
        h = f.h ?? 10,
        y0 = f.y ?? 0,
        lean = f.lean ?? [0, 0],
        rough = f.rough ?? 1;
      const N = max(8, 4 * round(([20, 48, 92, 168][q.level] * sqrt(f.detail ?? 1)) / 4)),
        R = max(4, round([6, 13, 27, 50][q.level] * sqrt(f.detail ?? 1)));
      let [x, z] = f.at ?? [0, 0],
        spokeAt;
      if (f.of || f.ring) {
        const ring = f.ring ?? outline(f.of).outer;
        [x, z] = f.at ?? centroid(ring);
        spokeAt = (a) => {
          const dx = cos(a),
            dz = sin(a);
          let best = 0.5;
          ring.forEach((p, i) => {
            const r = ring[(i + 1) % ring.length],
              ex = r[0] - p[0],
              ez = r[1] - p[1],
              det = dx * -ez + dz * ex;
            if (abs(det) < 1e-9) return;
            const px = p[0] - x,
              pz = p[1] - z,
              along = (px * -ez + pz * ex) / det,
              v = (dx * pz - dz * px) / det;
            if (v >= 0 && v <= 1 && along > best) best = along;
          });
          return [dx * best, dz * best];
        };
      } else {
        const put = turn(f.deg ?? 0);
        spokeAt = (a) => put((cos(a) * (f.w ?? 10)) / 2, (sin(a) * (f.d ?? f.w ?? 10)) / 2);
      }
      const spokes = Array.from({ length: N }, (_, i) => spokeAt((i / N) * TAU)),
        mean = spokes.reduce((t, p) => t + hypot(...p), 0) / N,
        rugged = min(h, mean * 2, 50) * rough,
        lump = 0.6 + rugged * 0.22,
        bed0 = f.bed ?? 0.4 + rugged * 0.09;
      const grain = noise3(seed);
      const widthAt = (v) => {
        const r = v * (shape.length - 1),
          r0 = min(shape.length - 2, floor(r));
        return shape[r0] + (shape[r0 + 1] - shape[r0]) * (r - r0);
      };
      const point = (i, k) => {
        const v = k / R,
          j = i % N,
          s = spokes[j],
          reach = hypot(...s) || 1,
          px = s[0],
          pz = s[1],
          yy = h * v;
        const big = grain(px / (lump * 2.4) + 7, yy / (lump * 3), pz / (lump * 2.4), 41) - 0.5,
          rock = grain(px / lump + 3, yy / (lump * 1.2), pz / lump, 42) - 0.5,
          small = grain(px / (lump * 0.4), yy / (lump * 0.42), pz / (lump * 0.4), 43) - 0.5,
          fine =
            q.level > 1
              ? grain(px / (lump * 0.15), yy / (lump * 0.16), pz / (lump * 0.15), 44) - 0.5
              : 0,
          rib = grain(px / (lump * 0.5) + 11, yy / (lump * 4), pz / (lump * 0.5), 45) - 0.5,
          bedding = yy / bed0 + 2.4 * grain(px / (lump * 2), 0.5, pz / (lump * 2), 46),
          ledge =
            (0.5 - (bedding - floor(bedding))) *
            min(
              1.4,
              max(
                0,
                3.4 * grain(px / (lump * 1.6), yy / (lump * 1.2), pz / (lump * 1.6), 52) - 1.3,
              ),
            );
        const bump =
          rugged *
          (0.34 * big +
            0.2 * rock +
            0.1 * small +
            0.035 * fine +
            0.11 * (f.ribs ?? 1) * rib +
            0.05 * (f.beds ?? 0.6) * ledge);
        const wide = max(0.05, widthAt(v)),
          r = max(reach * 0.03, reach * wide + bump * min(1, wide * 2)),
          up = v > 0 && v < 1 ? (chance(j * 5.3 + seed, k * 5.7) - 0.5) * 0.5 * (h / R) : 0;
        // The crest is as uneven as the sides.
        const crest =
          v * v * rugged * 0.16 * (grain((px * wide) / lump, 3.5, (pz * wide) / lump, 47) - 0.5);
        return [
          x + (s[0] / reach) * r + lean[0] * v * v,
          k ? y0 + yy + up + crest : y0 - bury,
          z + (s[1] / reach) * r + lean[1] * v * v,
        ];
      };
      const rings = Array.from({ length: R + 1 }, (_, k) =>
        Array.from({ length: N }, (_, i) => point(i, k)),
      );
      const top = f.cap ? tone(f.cap) : undefined,
        tide = f.tide ? tone(f.tideColor ?? '3f3d36') : undefined;
      const facet = (pts) => {
        const m = [0, 1, 2].map((j) => (pts[0][j] + pts[1][j] + pts[2][j]) / 3),
          n0 = cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])),
          v = (m[1] - y0) / h,
          // The rings run the same way round everywhere, so the turning of a facet tells its outer side.
          toward = n0.map((d) => -d),
          flat = toward[1] / (hypot(...n0) || 1);
        const at = (d, k) => grain(m[0] / d, m[1] / d, m[2] / d, k),
          // Turf or bird lime from `capFrom` upward, where the rock is not too steep.
          soil = f.cap
            ? min(1, max(0, (v - (f.capFrom ?? 0.6)) * 4 + 1.6 * (at(lump, 48) - 0.5))) *
              min(1, max(0, (flat - (f.capSlope ?? 0.3)) * 4))
            : 0;
        const streak = grain(m[0] / (lump * 0.5), m[1] / (lump * 3), m[2] / (lump * 0.5), 49);
        let c = mixTone(color, stain, min(1, max(0, 1.7 * streak - 0.5)));
        if (soil) c = mixTone(c, top, soil);
        if (tide)
          c = mixTone(
            c,
            tide,
            min(1, max(0, (f.tide - (m[1] - y0)) / max(0.3, f.tide * 0.35) + at(lump, 50) - 0.5)),
          );
        poly(
          soil > 0.6 && f.capSlot ? f.capSlot : slot,
          pts,
          shade(
            c,
            0.86 + 0.22 * at(lump * 0.7, 51) + 0.1 * (chance(m[0] * 1.3, m[2] * 0.7 + m[1]) - 0.5),
          ),
          toward,
        );
      };
      for (let k = 0; k < R; k++)
        for (let i = 0; i < N; i++) {
          const j = (i + 1) % N,
            [a, b, c, d] = [rings[k][i], rings[k][j], rings[k + 1][j], rings[k + 1][i]];
          if ((i + k) % 2) {
            facet([a, b, c]);
            facet([a, c, d]);
          } else {
            facet([a, b, d]);
            facet([b, c, d]);
          }
        }
      // The top: rings that close in on the middle, as uneven as the sides.
      const T = max(1, round([1, 3, 6, 11][q.level] * min(1, 0.35 + widthAt(1)))),
        last = rings[R],
        mid = [0, 1, 2].map((j) => last.reduce((t, p) => t + p[j], 0) / N),
        inner = [last];
      for (let j = 1; j < T; j++)
        inner.push(
          last.map((p) => {
            const u = j / T,
              px = p[0] + (mid[0] - p[0]) * u,
              pz = p[2] + (mid[2] - p[2]) * u,
              hump =
                0.6 * grain((px - x) / lump, 3.5, (pz - z) / lump, 47) +
                0.4 * grain((px - x) / (lump * 0.35), 3.5, (pz - z) / (lump * 0.35), 53);
            return [
              px,
              p[1] + (mid[1] - p[1]) * u + rugged * 0.17 * (hump - 0.4) * min(1, 3 * u),
              pz,
            ];
          }),
        );
      const peak = [mid[0], inner.at(-1).reduce((t, p) => t + p[1], 0) / N + rugged * 0.01, mid[2]];
      for (let k = 0; k < T; k++)
        for (let i = 0; i < N; i++) {
          const j = (i + 1) % N,
            [a, b] = [inner[k][i], inner[k][j]];
          if (k === T - 1) facet([a, b, peak]);
          else {
            facet([a, b, inner[k + 1][j]]);
            facet([a, inner[k + 1][j], inner[k + 1][i]]);
          }
        }
    },
    rockarch(f) {
      // A natural arch or a leaning fin: rock along a line of points `[x, y, z, r]`, `flat` times as deep as wide.
      const pts = f.path,
        slot = f.slot ?? 'base',
        color = tone(f.color, slot),
        stain = tone(f.stain ?? f.color, slot),
        grain = noise3(f.seed ?? 1),
        rough = f.rough ?? 1,
        flat = f.flat ?? 1;
      const n = max(4, round([8, 20, 40, 72][q.level] * sqrt(f.detail ?? 1))),
        m = [6, 12, 24, 44][q.level];
      const at = (t) => {
        // Catmull-Rom through the points.
        const u = min(pts.length - 1.0001, max(0, t * (pts.length - 1))),
          i = floor(u),
          // `bend` 0 joins the points with straight pieces, 1 with a smooth curve.
          w = u - i,
          bend = f.bend ?? 0.35,
          p = (k) => pts[min(pts.length - 1, max(0, i + k))];
        return [0, 1, 2, 3].map((k) => {
          const [a, b, c, d] = [p(-1)[k], p(0)[k], p(1)[k], p(2)[k]];
          return (
            (b + (c - b) * w) * (1 - bend) +
            bend *
              (0.5 *
                (2 * b +
                  (c - a) * w +
                  (2 * a - 5 * b + 4 * c - d) * w * w +
                  (3 * b - a - 3 * c + d) * w * w * w))
          );
        });
      };
      const [first, last] = [pts[0], pts.at(-1)],
        plan = [last[0] - first[0], last[2] - first[2]],
        size = hypot(...plan) || 1,
        side = [-plan[1] / size, 0, plan[0] / size];
      const rings = Array.from({ length: n + 1 }, (_, i) => {
        const t = i / n,
          c = at(t),
          a = at(max(0, t - 0.01)),
          b = at(min(1, t + 0.01)),
          along = [0, 1, 2].map((k) => b[k] - a[k]),
          len = hypot(...along) || 1,
          up = cross(
            side,
            along.map((v) => v / len),
          );
        return Array.from({ length: m }, (_, j) => {
          const g = (j / m) * TAU,
            r = c[3],
            dir = [0, 1, 2].map((k) => up[k] * cos(g) + side[k] * sin(g) * flat),
            w = [0, 1, 2].map((k) => c[k] + dir[k] * r),
            lump = r * 0.55;
          const bump =
            r *
            rough *
            (0.42 * (grain(w[0] / lump / 2, w[1] / lump / 2, w[2] / lump / 2, 41) - 0.5) +
              0.34 * (grain(w[0] / lump, w[1] / lump, w[2] / lump, 42) - 0.5) +
              0.2 * (grain(w[0] / lump / 0.4, w[1] / lump / 0.4, w[2] / lump / 0.4, 43) - 0.5) +
              (q.level > 1
                ? 0.08 *
                  (grain(w[0] / lump / 0.15, w[1] / lump / 0.15, w[2] / lump / 0.15, 44) - 0.5)
                : 0));
          return [0, 1, 2].map((k) => c[k] + dir[k] * (r + bump));
        });
      });
      const centers = Array.from({ length: n + 1 }, (_, i) => at(i / n));
      // Which way round the rings run: the first ring's facets look away from its center.
      const hand = (() => {
        const [a, b, d] = [rings[0][0], rings[0][1], rings[1][0]],
          n0 = cross(sub(b, a), sub(d, a)),
          o = sub(a, centers[0].slice(0, 3));
        return n0[0] * o[0] + n0[1] * o[1] + n0[2] * o[2] < 0 ? -1 : 1;
      })();
      const facet = (p, i) => {
        const mid = [0, 1, 2].map((k) => (p[0][k] + p[1][k] + p[2][k]) / 3),
          s = max(0.6, centers[i][3] * 0.35),
          streak = grain(mid[0] / s, mid[1] / (s * 4), mid[2] / s, 49),
          tide = f.tide ? min(1, max(0, (f.tide - mid[1]) / (f.tide * 0.35))) : 0;
        const base = mixTone(color, stain, min(1, max(0, 1.7 * streak - 0.5)));
        poly(
          slot,
          p,
          shade(
            tide ? mixTone(base, tone(f.tideColor ?? '3f3d36'), tide) : base,
            0.86 +
              0.22 * grain(mid[0] / s, mid[1] / s, mid[2] / s, 51) +
              0.1 * (chance(mid[0] * 1.3, mid[2] * 0.7 + mid[1]) - 0.5),
          ),
          cross(sub(p[1], p[0]), sub(p[2], p[0])).map((v) => v * hand),
        );
      };
      for (let i = 0; i < n; i++)
        for (let j = 0; j < m; j++) {
          const k = (j + 1) % m,
            [a, b, c, d] = [rings[i][j], rings[i][k], rings[i + 1][k], rings[i + 1][j]];
          facet([a, b, c], i);
          facet([a, c, d], i);
        }
      for (const [ring, i, e] of [
        [rings[0], 0, 1],
        [rings[n], n, -1],
      ]) {
        const c = centers[i].slice(0, 3),
          next = centers[i + e];
        ring.forEach((p, j) => {
          poly(
            slot,
            [c, p, ring[(j + 1) % m]],
            shade(color, 0.8),
            [0, 1, 2].map((k) => c[k] - next[k]),
          );
        });
      }
    },
    rock(f) {
      // Natural rock: rings of a noisy outline that narrows by a profile, drawn in flat facets.
      const ROCKS = {
        crag: [
          [0, 1.04],
          [0.22, 0.95],
          [0.45, 0.84],
          [0.66, 0.68],
          [0.84, 0.47],
          [1, 0.2],
        ],
        boulder: [
          [0, 0.84],
          [0.2, 1],
          [0.48, 1],
          [0.72, 0.84],
          [0.9, 0.55],
          [1, 0.22],
        ],
        stack: [
          [0, 1.06],
          [0.2, 0.92],
          [0.45, 0.84],
          [0.7, 0.86],
          [0.9, 0.72],
          [1, 0.45],
        ],
        table: [
          [0, 1.06],
          [0.25, 0.95],
          [0.5, 0.9],
          [0.78, 0.9],
          [0.95, 0.86],
          [1, 0.74],
        ],
        balanced: [
          [0, 0.62],
          [0.3, 0.4],
          [0.52, 0.42],
          [0.64, 0.95],
          [0.82, 1],
          [1, 0.62],
        ],
      };
      const N = 32,
        shape = Array.isArray(f.shape)
          ? f.shape
          : (ROCKS[f.shape ?? 'crag'] ?? fail(`unknown rock ${f.shape}`));
      const slot = f.slot ?? 'base',
        c = tone(f.color, slot),
        rough = f.rough ?? 0.16,
        seed = f.seed ?? 1,
        h = f.h ?? 6,
        y = f.y ?? 0;
      let [x, z] = f.at ?? [0, 0],
        spokes;
      if (f.of) {
        // Follow a mapped outline: the farthest crossing on each spoke from its center.
        const ring = outline(f.of).outer;
        [x, z] = centroid(ring);
        spokes = Array.from({ length: N }, (_, k) => {
          const dx = cos((k / N) * PI * 2),
            dz = sin((k / N) * PI * 2);
          let best = 0.5;
          ring.forEach((p, i) => {
            const r = ring[(i + 1) % ring.length],
              ex = r[0] - p[0],
              ez = r[1] - p[1],
              det = dx * -ez + dz * ex;
            if (abs(det) < 1e-9) return;
            const px = p[0] - x,
              pz = p[1] - z,
              along = (px * -ez + pz * ex) / det,
              v = (dx * pz - dz * px) / det;
            if (v >= 0 && v <= 1 && along > best) best = along;
          });
          return [dx * best, dz * best];
        });
      } else {
        const put = turn(f.deg ?? 0);
        spokes = Array.from({ length: N }, (_, k) =>
          put(
            (cos((k / N) * PI * 2) * (f.w ?? 8)) / 2,
            (sin((k / N) * PI * 2) * (f.d ?? f.w ?? 8)) / 2,
          ),
        );
      }
      // Finer levels add spokes and rows between the coarse ones, with smaller bumps on the same shape.
      const every = q.level === 0 && q.orn >= 1 ? 4 : [8, 4, 2, 1][q.level],
        lean = f.lean ?? [0, 0],
        ids = Array.from({ length: N / every }, (_, k) => k * every),
        fine = q.level >= 2 ? (q.level === 3 ? 3 : 2) : 1;
      const wobble = (i, r) => {
        const at = (k) => chance((k % N) * 3.7 + seed * 17, r * 7 + seed) - 0.5,
          u = (i % 4) / 4;
        return at(i - (i % 4)) * (1 - u) + at(i - (i % 4) + 4) * u;
      };
      const rows =
        q.level === 0
          ? shape.map((_, k) => k).filter((k) => k % 2 === 0 || k === shape.length - 1)
          : [];
      if (!rows.length)
        for (let k = 0; k + 1 < shape.length * fine - fine + 2; k++) rows.push(k / fine);
      const ring = rows.map((r) => {
        const r0 = min(shape.length - 1, floor(r)),
          r1 = min(shape.length - 1, r0 + 1),
          u = r - r0,
          v = shape[r0][0] + (shape[r1][0] - shape[r0][0]) * u,
          k = shape[r0][1] + (shape[r1][1] - shape[r0][1]) * u;
        return ids.map((i) => {
          const small = u || i % 4 ? (chance(i * 1.9 + seed, r * 11.3) - 0.5) * 0.35 : 0,
            wob = 1 + rough * 2 * (wobble(i, r0) * (1 - u) + wobble(i, r1) * u + small),
            up = v === 0 || v === 1 ? 0 : (chance(i * 5.3 + seed, r * 5.7) - 0.5) * 0.08;
          return [
            x + spokes[i][0] * k * wob + lean[0] * v,
            v === 0
              ? y - bury
              : y + h * (v + up * rough * 4 - (v === 1 ? chance(i, seed) * 0.05 : 0)),
            z + spokes[i][1] * k * wob + lean[1] * v,
          ];
        });
      });
      const facet = (p, r, e, up) => {
        const m = [0, 1, 2].map((k) => (p[k] + r[k] + e[k]) / 3);
        const n = cross(sub(r, p), sub(e, p));
        const axis = [x + (lean[0] * (m[1] - y)) / h, m[1], z + (lean[1] * (m[1] - y)) / h];
        let toward = [m[0] - axis[0], 0, m[2] - axis[2]];
        if (abs(n[1]) > 3 * hypot(n[0], n[2])) toward = [0, up, 0];
        poly(
          slot,
          [p, r, e],
          shade(c, 0.92 + 0.16 * chance(m[0] * 1.3, m[2] * 0.7 + m[1])),
          toward,
        );
      };
      const widthAt = (r) => {
        const r0 = min(shape.length - 1, floor(r)),
          r1 = min(shape.length - 1, r0 + 1);
        return shape[r0][1] + (shape[r1][1] - shape[r0][1]) * (r - r0);
      };
      for (let r = 0; r + 1 < ring.length; r++) {
        // A nearly level facet looks up where the rock narrows and down under an overhang.
        const up = widthAt(rows[r]) >= widthAt(rows[r + 1]) ? 1 : -1;
        ids.forEach((_, k) => {
          const j = (k + 1) % ids.length,
            [p, e, g, o] = [ring[r][k], ring[r][j], ring[r + 1][j], ring[r + 1][k]];
          if ((k + r) % 2) {
            facet(p, e, g, up);
            facet(p, g, o, up);
          } else {
            facet(p, e, o, up);
            facet(e, g, o, up);
          }
        });
      }
      const cap = ring.at(-1),
        mid = [
          cap.reduce((t, p) => t + p[0], 0) / cap.length,
          max(...cap.map((p) => p[1])) + h * 0.02,
          cap.reduce((t, p) => t + p[2], 0) / cap.length,
        ];
      cap.forEach((p, k) => {
        poly(
          f.top ? 'roof2' : slot,
          [p, cap[(k + 1) % cap.length], mid],
          f.top ? tone(f.top) : shade(c, 1.05),
          [0, 1, 0],
        );
      });
    },
    column(f) {
      column(f.at[0], f.at[1], f.y ?? 0, f.h, f.r ?? 0.5, {
        order: f.order,
        color: f.color,
        slot: f.slot,
        deg: f.deg,
      });
      if (f.statue)
        sculpted(f.at[0], (f.y ?? 0) + f.h, f.at[1], f.statue, {
          ...(f.figure ?? {}),
          color: f.statueColor,
          deg: f.deg,
        });
    },
    obelisk(f) {
      const [x, z] = f.at,
        w = f.w ?? 2,
        h = f.h ?? 15,
        y = f.y ?? 0,
        slot = f.slot ?? 'trim',
        c = tone(f.color, slot === 'trim' ? 'trim' : slot);
      const r = (w / 2) * sqrt(2);
      turned(
        slot,
        x,
        z,
        [
          [y - bury, r],
          [y + h * 0.92, r * 0.62],
          [y + h, 0.02],
        ],
        c,
        4,
        { deg: 45 + (f.deg ?? design.deg ?? 0), capTop: false },
      );
    },
    /** The design's own sculpture: volumes blended into one surface, `h` high; see landmark-sculpture.mjs. */
    sculpt(f) {
      const [x, z] = f.at;
      sculpted(x, f.y ?? 0, z, f.h ?? f.tall ?? fail('a sculpt needs h'), f, f.slot);
    },
    statue(f) {
      const [x, z] = f.at,
        [pw, ph] = f.pedestal ?? [2, 2.4],
        y = f.y ?? 0;
      if (ph) {
        boxAt(
          'base',
          x,
          y - bury,
          z,
          pw * 1.3,
          bury + ph * 0.16,
          pw * 1.3,
          tone(f.base, 'base'),
          f.deg ?? 0,
          'u',
        );
        boxAt(
          'trim',
          x,
          y + ph * 0.16,
          z,
          pw,
          ph * 0.74,
          pw,
          tone(f.stone, 'trim'),
          f.deg ?? 0,
          'u',
        );
        boxAt(
          'trim',
          x,
          y + ph * 0.9,
          z,
          pw * 1.15,
          ph * 0.1,
          pw * 1.15,
          tone(f.stone, 'trim'),
          f.deg ?? 0,
        );
      }
      sculpted(x, y + ph, z, f.h ?? 3, f, f.slot);
    },
    box(f) {
      const [x, , z] = f.at,
        [w, tall, d] = f.size;
      const [y, h] = underSlope(x, f.at[1], z, w, tall, d, f.deg ?? design.deg ?? 0);
      glazing(x, y, z, w, h, d, f.deg ?? design.deg ?? 0, f);
      boxAt(
        f.slot ?? 'wall',
        x,
        y,
        z,
        w,
        h,
        d,
        tone(f.color, f.slot ?? 'wall'),
        f.deg ?? design.deg ?? 0,
      );
    },
    boxes(f) {
      for (const [x, y1, z, w, tall, d, deg = f.deg ?? design.deg ?? 0] of f.at) {
        const [y, h] = underSlope(x, y1, z, w, tall, d, deg);
        sit(x, z, min(w, d) / 2);
        glazing(x, y, z, w, h, d, deg, f);
        const foot = y < 0.05 ? bury - sunk : 0;
        boxAt(
          f.slot ?? 'wall',
          x,
          y - foot,
          z,
          w,
          h + foot,
          d,
          tone(f.color, f.slot ?? 'wall'),
          deg,
        );
      }
    },
    turned(f) {
      const [x, z] = f.at;
      turned(f.slot ?? 'wall', x, z, f.layers, tone(f.color, f.slot ?? 'wall'), f.n ?? q.seg, {
        deg: f.deg ?? 0,
        capBottom: f.capBottom ?? true,
      });
    },
    prism(f) {
      const { outer } = outline(f.of);
      const y = f.y ?? 0,
        c = tone(f.color, f.slot ?? 'wall');
      if (f.inset) return leaning(f, outer, y, c);
      outer.forEach((p, i) => {
        panel(
          f.slot ?? 'wall',
          { ...wallFace(p, outer[(i + 1) % outer.length]) },
          0,
          wallFace(p, outer[(i + 1) % outer.length]).length,
          f.y ? y : y - bury,
          y + f.h,
          0,
          c,
        );
      });
      flatRoof(
        [outer],
        y + f.h,
        f.topSlot ?? f.slot ?? 'wall',
        tone(f.top ?? f.color, f.slot ?? 'wall'),
      );
      if (f.y)
        sheet(
          f.slot ?? 'wall',
          outer.map((p) => [p[0], y, p[1]]),
          outer.map((p) => [p[0], -p[1]]),
          shade(c, 0.8),
          [0, -1, 0],
        );
    },
    rods(f) {
      for (const [a, b, r = 0.08] of f.lines) {
        const foot = a[1] <= b[1] ? a : b;
        sit(foot[0], foot[2], 0.1);
        rod(f.slot ?? 'trim', a, b, r, tone(f.color, 'metal'), q.seg > 24 ? 8 : 4);
      }
    },
    sheet(f) {
      // Free facets, drawn on both sides: sails, folded plates, glass. `one` draws only the side they
      // turn to; `copies` repeats them at each `[x, y, z]`, for fields of dishes or panels.
      const all = f.faces.flat();
      const mx = all.reduce((t, p) => t + p[0] / all.length, 0),
        mz = all.reduce((t, p) => t + p[2] / all.length, 0);
      const c = tone(f.color, f.slot ?? 'roof');
      for (const [dx, dy, dz] of f.copies ?? [[0, 0, 0]]) {
        sit(mx + dx, mz + dz);
        for (const p of f.faces) {
          const start = faces.length;
          const q = f.copies ? p.map((v) => [v[0] + dx, v[1] + dy, v[2] + dz]) : p;
          poly(f.slot ?? 'roof', q, c);
          if (f.one) continue;
          const n = faces.length;
          for (let i = start; i < n; i++) {
            const [s, pts, nrm] = faces[i];
            const t = 0.05;
            faces.push([
              s,
              pts.map((v) => v.map((k, j) => k - nrm[j] * t)).reverse(),
              nrm.map((v) => -v),
              shade(c, 0.9),
              seat,
            ]);
            count += pts.length - 2;
          }
        }
      }
    },
    finial(f) {
      const [x, y, z] = lifted(f);
      finial(x, y, z, f.h ?? 2, f.kind ?? 'ball', tone(f.color, 'gold'));
    },
    flag(f) {
      const [x, y, z] = lifted(f),
        h = f.h ?? 8;
      // On a building the pole goes on down into the roof, so that a foot set too high does not hang.
      rod('trim', [x, y > 3 ? y - 1.6 : y, z], [x, y + h, z], 0.06, tone('e8e8e4'), 5);
      if (q.orn >= 1 && f.color)
        PARTS.sheet({
          slot: 'trim',
          color: f.color,
          faces: [
            [
              [x + 0.06, y + h - 0.1, z],
              [x + 2, y + h - 0.25, z + 0.2],
              [x + 2, y + h - 1.4, z + 0.2],
              [x + 0.06, y + h - 1.25, z],
            ],
          ],
        });
    },
    clear() {},
    /**
     * Ivy: a leafy skin on a wall with an irregular edge, `w` wide and `h` high from `y`, centered at
     * `u` or `x` of an edge, or on the line `path: [a, b]`. `thick` is how far it stands out, `lean` how
     * far a battered wall draws back per meter of height, `seed` another shape. `over: true` lets it hang past
     * the ends and the top of the wall and draws its back.
     */
    ivy(f) {
      const own = f.path !== undefined;
      const frame = own ? null : edgeFrame(f);
      const F = own ? wallFace(f.path[0], f.path[1]) : frame.F,
        mid = own ? (f.x ?? F.length * (f.u ?? 0.5)) : frame.u;
      const w = f.w ?? 4,
        h = f.h ?? 5,
        y = (own ? 0 : frame.v.y0) + (f.y ?? 0),
        thick = f.thick ?? min(0.45, 0.12 + w * 0.05),
        seed = f.seed ?? 1,
        c = tone(f.color ?? '4f5a37', 'base');
      const cell = [1e9, 1.7, 0.85, 0.6][q.level],
        nx = q.level ? max(2, min(12, round(w / cell))) : 1,
        ny = q.level ? max(2, min(16, round(h / cell))) : 1;
      const r = (a, b) => chance(a + seed * 13.7, b + seed * 5.3);
      // The edge wanders slowly and is frayed leaf by leaf; the patch thins toward its top.
      const wander = (t, k) => {
        const i = floor(t * 3),
          v = t * 3 - i;
        return r(i, k) * (1 - v) + r(i + 1, k) * v;
      };
      const reach = (t, side, j) =>
        w * 0.5 * (1 - 0.42 * t * wander(t, side + 20) - 0.3 * wander(t, side + 30)) +
        (q.level ? (r(j, side + 40) - 0.5) * min(0.7, (h / ny) * 0.8) : 0);
      const top = (v, i) =>
        h * (1 - 0.34 * wander(v, 50)) +
        (q.level ? (r(i, 60) - 0.5) * min(0.8, (w / nx) * 0.9) : 0);
      const at = (i, j) => {
        const v = i / nx,
          t = j / ny,
          left = -reach(t, 1, j),
          right = reach(t, 2, j);
        const rim = i === 0 || i === nx || j === ny,
          yy = max(0, t * top(v, i));
        const d = rim ? 0.02 : thick * (0.45 + 0.55 * r(i * 7 + j, j * 3 + 70));
        const u = mid + left + (right - left) * v;
        const along = own || f.over ? u : min(F.length + 0.02, max(-0.02, u));
        return V(F, along, y + yy - (j ? 0 : (f.y ?? 0) > 0.3 ? 0 : 0.3), d - (f.lean ?? 0) * yy);
      };
      const n3 = outOf(F);
      for (let i = 0; i < nx; i++)
        for (let j = 0; j < ny; j++) {
          const P = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)],
            k = 0.82 + 0.36 * r(i * 5 + j * 11, 80);
          const leaf = [c[0] * k * (0.94 + 0.16 * r(i + j * 3, 90)), c[1] * k, c[2] * k * 0.96].map(
            (e) => min(1, e),
          );
          const cutA = (i + j) % 2 === 0;
          poly('base', cutA ? [P[0], P[1], P[2]] : [P[0], P[1], P[3]], leaf, n3);
          poly('base', cutA ? [P[0], P[2], P[3]] : [P[1], P[2], P[3]], shade(leaf, 0.93), n3);
          // Leaves that stand clear of the wall are seen from behind too.
          if (f.over && q.level)
            for (const T of cutA
              ? [
                  [0, 1, 2],
                  [0, 2, 3],
                ]
              : [
                  [0, 1, 3],
                  [1, 2, 3],
                ])
              poly(
                'base',
                T.map((k) => P[k]),
                shade(leaf, 0.8),
                n3.map((v) => -v),
              );
        }
    },
    /** A name in plain capitals, on a wall or standing free; `h` is the height of a letter. */
    sign(f) {
      const onWall = !f.at,
        { v, F, u } = onWall
          ? edgeFrame(f)
          : { v: { y0: 0 }, F: frameAt(...f.at, f.deg ?? design.deg ?? 0), u: 0 };
      const h = f.h ?? 0.6,
        y = v.y0 + (f.y ?? 0),
        thin = (f.weight ?? 0.15) * h,
        gap = (f.gap ?? 0.34) * h;
      const rows = String(f.text ?? fail('a sign needs text'))
        .toUpperCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replaceAll('Ø', 'O')
        .replaceAll('Æ', 'AE')
        .replaceAll('ß', 'SS')
        .replaceAll('Ł', 'L')
        .replaceAll('’', "'")
        .split('\n');
      const long = (row) =>
        [...row].reduce(
          (t, ch) =>
            t + (ch === ' ' ? 0.42 * h : (LETTERS[ch] ?? fail(`no letter ${ch}`))[0] * h + gap),
          -gap,
        );
      const fit = min(1, (f.w ?? Infinity) / max(...rows.map(long))),
        wide = max(...rows.map(long)) * fit,
        line = h * 1.5,
        tall = line * (rows.length - 1) + h,
        pad = h * 0.45,
        c = tone(f.color, 'metal'),
        d0 = f.d ?? 0.08;
      if (f.board)
        block(
          f.boardSlot ?? 'trim',
          F,
          u - wide / 2 - pad,
          u + wide / 2 + pad,
          y - pad,
          y + tall + pad,
          onWall ? -0.02 : -d0,
          d0,
          tone(f.board),
          onWall ? 'b' : '',
        );
      const face = f.board ? d0 + 0.03 : onWall ? max(0.06, d0) : 0;
      // From afar a line of letters is a paler or darker band.
      if (q.level < 2 && h < 1.1) return;
      if (q.level === 0) return;
      rows.forEach((row, k) => {
        let x = u - (long(row) * fit) / 2;
        const y0 = y + line * (rows.length - 1 - k);
        for (const ch of row) {
          if (ch === ' ') {
            x += 0.42 * h * fit;
            continue;
          }
          const [w, ...lines] = LETTERS[ch];
          for (const pts of lines) {
            // Strokes run on past their ends just far enough for the corner between two to be full.
            const heading = (k) => Math.atan2(pts[k + 3] - pts[k + 1], pts[k + 2] - pts[k]),
              reach = (k) => {
                if (k < 0 || k + 5 >= pts.length) return 0.5;
                const bend = abs(heading(k + 2) - heading(k));
                return min(0.5, 0.5 * tan(min(bend, TAU - bend, 1.7) / 2));
              };
            for (let i = 0; i + 3 < pts.length; i += 2) {
              const ax = pts[i] * h * fit,
                ay = pts[i + 1] * h,
                bx = pts[i + 2] * h * fit,
                by = pts[i + 3] * h,
                l = max(1e-6, hypot(bx - ax, by - ay)),
                ex = ((bx - ax) / l) * thin,
                ey = ((by - ay) / l) * thin,
                e0 = reach(i - 2),
                e1 = reach(i);
              const corners = [
                [ax - ex * e0 - ey / 2, ay - ey * e0 + ex / 2],
                [ax - ex * e0 + ey / 2, ay - ey * e0 - ex / 2],
                [bx + ex * e1 + ey / 2, by + ey * e1 - ex / 2],
                [bx + ex * e1 - ey / 2, by + ey * e1 + ex / 2],
              ].map(([px, py]) => [x + px, y0 + py]);
              poly(
                'paint',
                corners.map(([px, py]) => V(F, px, py, face)),
                c,
                outOf(F),
              );
              // Standing letters have a back, read the other way round.
              if (!onWall && !f.board)
                poly(
                  'paint',
                  corners.map(([px, py]) => V(F, px, py, face - 0.12)),
                  c,
                  outOf(F).map((n) => -n),
                );
            }
          }
          x += (w * h + gap) * fit;
        }
      });
    },
    relief(f) {
      const { v, F, u } = edgeFrame(f),
        d = f.d ?? 0.1,
        foot = v.y0 + f.y,
        y = foot - alongEaves(F, d, foot, foot + (f.h ?? 1));
      block(
        f.slot ?? 'trim',
        F,
        u - (f.w ?? 3) / 2,
        u + (f.w ?? 3) / 2,
        y,
        y + (f.h ?? 1),
        -0.02,
        f.d ?? 0.1,
        tone(f.color, f.slot ?? 'trim'),
      );
    },
  };
  /** A path cut into stretches short enough for a wall to follow the ground within a level's tolerance. */
  function paced(pts, closed, h) {
    const slack = [3, 1.4, 0.6, 0.45][q.level];
    const pieces = (a, b) => {
      const most = max(1, ceil(hypot(b[0] - a[0], b[1] - a[1]) / 8));
      const at = (t) => land(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t);
      for (let n = 1; n < most; n++) {
        let off = 0;
        for (let k = 0; k < n; k++)
          for (const t of [0.25, 0.5, 0.75])
            off = max(off, abs(at((k + t) / n) - (at(k / n) * (1 - t) + at((k + 1) / n) * t)));
        if (off < slack) return n;
      }
      return most;
    };
    const out = [],
      heights = [];
    const last = closed ? pts.length : pts.length - 1;
    for (let i = 0; i < last; i++) {
      const a = pts[i],
        b = pts[(i + 1) % pts.length],
        n = pieces(a, b);
      for (let k = 0; k < n; k++) {
        out.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
        heights.push(Array.isArray(h) ? h[min(i, h.length - 1)] : h);
      }
    }
    if (!closed) out.push(pts.at(-1));
    if (Array.isArray(h)) out.heights = heights;
    return out;
  }
  /** A number between 0 and 1 that depends only on its arguments. */
  const chance = (a, b = 0) => {
    const v = sin(a * 127.1 + b * 311.7) * 43758.5453;
    return v - floor(v);
  };
  /** Smooth noise between 0 and 1 over a plane, for rock: the same at every level of detail. */
  const noise2 = (seed) => (x, y, k) => {
    const i0 = floor(x),
      j0 = floor(y),
      a = x - i0,
      b = y - j0,
      u = a * a * (3 - 2 * a),
      v = b * b * (3 - 2 * b),
      g = (i, j) => chance((i0 + i) * 1.7 + seed * 13, (j0 + j) * 2.3 + k);
    return (g(0, 0) * (1 - u) + g(1, 0) * u) * (1 - v) + (g(0, 1) * (1 - u) + g(1, 1) * u) * v;
  };
  /** The same in space. */
  const noise3 = (seed) => (a, b, c, k) => {
    const l = floor(c),
      w = c - l,
      flat = (d) => noise2(seed + (l + d) * 0.702)(a, b, k),
      t = w * w * (3 - 2 * w);
    return flat(0) * (1 - t) + flat(1) * t;
  };
  const mixTone = (a, b, t) => a.map((c, i) => c + (b[i] - c) * t);
  /**
   * The broken top of one edge in `n` stretches: `[left, right]` heights of each. Most neighbors slope
   * into one another; at some joints a step stays, as where a stretch of masonry has dropped out.
   */
  function brokenTops(i, L, n, h0, h1, loss, every) {
    const tops = Array.from({ length: n }, (_, k) => {
      const u = (k + 0.5) / n,
        slow = chance(floor((i * 7 + u * L) / 9), 3),
        fast = chance(i * 53 + round((u * L) / every), 1);
      return (h0 + (h1 - h0) * u) * (1 - loss * (0.65 * slow + 0.35 * fast));
    });
    // How far the two stretches at joint `k` lean toward each other: 1 = they meet.
    const lean = (k) => min(1, 0.15 + chance(i * 17 + round((L * k) / n / every), 11));
    return tops.map((top, k) => [
      k ? top + (tops[k - 1] - top) * 0.5 * lean(k) : top,
      k + 1 < n ? top + (tops[k + 1] - top) * 0.5 * lean(k + 1) : top,
    ]);
  }
  /** Broken tops seen from close by: the single stones that are left of each stretch. */
  function stones(tops, i, L, t) {
    if (q.orn < 6) return tops;
    const k = max(1, round(L / tops.length / 0.55));
    if (k < 2) return tops;
    return tops.flatMap(([left, right], j) =>
      Array.from({ length: k }, (_, m) => {
        const u = (m + 0.5) / k,
          h = left + (right - left) * u,
          // Courses are about as high as a quarter of the wall is thick.
          course = min(0.24, max(0.1, t * 0.2)),
          drop = floor(chance(i * 41 + j * k + m, 29) * 3.2) - 1.4;
        const v = h + max(-0.16 * h, min(0.12 * h, drop * course)),
          lean = (chance(j * k + m, i + 57) - 0.5) * course * 0.5;
        return [v - lean, v + lean];
      }),
    );
  }
  /** Normal of a wall top that rises by `rise` over the length `run` along the wall. */
  const slopeUp = (a, run, rise) => {
    const l = hypot(run, rise) || 1;
    return [(-a[0] * rise) / l, run / l, (-a[2] * rise) / l];
  };
  /** Broken walls: stretches of uneven height, `ragged` the share of the height that may be missing. */
  function ruined(f, pts, closed, t, h, y, slot, c) {
    const every = f.step ?? 2.2,
      coarse = [6, 3, 1.4, 1][q.level] * every;
    const line = closed ? [...pts, pts[0]] : pts;
    const loss = f.ragged === true ? 0.45 : f.ragged;
    for (let i = 0; i + 1 < line.length; i++) {
      const F = wallFace(line[i], line[i + 1]);
      let n = max(1, round(F.length / coarse));
      const h0 = Array.isArray(h) ? h[min(i, h.length - 1)] : h,
        h1 = Array.isArray(h) ? h[min(i + 1, h.length - 1)] : h;
      if (F.length < 0.05) continue;
      const tops = stones(brokenTops(i, F.length, n, h0, h1, loss, every), i, F.length, t);
      n = tops.length;
      const L = F.length,
        n3 = outOf(F),
        back = n3.map((v) => -v),
        a = [F.along[0], 0, F.along[1]];
      const at = (u, yy, d) => V(F, u, yy, d);
      tops.forEach(([left, right], k) => {
        const u0 = k ? (L * k) / n : i || closed ? -t * 0.25 : 0,
          u1 = k + 1 < n ? (L * (k + 1)) / n : i + 2 < line.length || closed ? L + t * 0.25 : L;
        const y0 = y + left,
          y1 = y + right,
          half = t / 2 + (i % 2) * 0.006;
        poly(
          slot,
          [at(u0, y - bury, half), at(u1, y - bury, half), at(u1, y1, half), at(u0, y0, half)],
          c,
          n3,
        );
        poly(
          slot,
          [at(u0, y - bury, -half), at(u1, y - bury, -half), at(u1, y1, -half), at(u0, y0, -half)],
          c,
          back,
        );
        poly(
          slot,
          [at(u0, y0, half), at(u1, y1, half), at(u1, y1, -half), at(u0, y0, -half)],
          shade(c, 0.94),
          slopeUp(a, u1 - u0, y1 - y0),
        );
        const side = (u, lo, hi, dir) => {
          if (hi - lo > 0.01)
            poly(
              slot,
              [at(u, lo, half), at(u, lo, -half), at(u, hi, -half), at(u, hi, half)],
              shade(c, 0.94),
              dir,
            );
        };
        side(
          u0,
          k ? min(y0, y + tops[k - 1][1]) : y - bury,
          y0,
          a.map((v) => -v),
        );
        side(u1, k + 1 < n ? min(y1, y + tops[k + 1][0]) : y - bury, y1, a);
      });
    }
  }
  /**
   * Broken walls with openings: `holes: [{ edge, at, n, bay, w, h, sill, head }]`, `at` from the start of
   * the edge in meters (default: centered), `n` of them `bay` apart. An opening whose head reaches the
   * broken top stays open to the sky.
   */
  function openRuin(f, pts, closed, t, h, y, slot, c) {
    const every = f.step ?? 2.2,
      coarse = [6, 3, 1.4, 1][q.level] * every,
      line = closed ? [...pts, pts[0]] : pts,
      loss = f.ragged === true ? 0.45 : f.ragged;
    for (let i = 0; i + 1 < line.length; i++) {
      const F = wallFace(line[i], line[i + 1]),
        L = F.length,
        n3 = outOf(F),
        a = [F.along[0], 0, F.along[1]],
        half = t / 2 + (i % 2) * 0.006;
      // A path that repeats its first point has an edge without length.
      if (L < 0.05) continue;
      const h0 = Array.isArray(h) ? h[min(i, h.length - 1)] : h,
        h1 = Array.isArray(h) ? h[min(i + 1, h.length - 1)] : h;
      const start = i || closed ? -t * 0.25 : 0,
        end = i + 2 < line.length || closed ? L + t * 0.25 : L;
      const holes = f.holes
        .filter((o) => (o.edge ?? 0) === i)
        .flatMap((o) => {
          const n = o.n ?? 1,
            bay = o.bay ?? o.w * 2,
            mid = o.at ?? L / 2;
          return Array.from({ length: n }, (_, k) => {
            const u = mid + (k - (n - 1) / 2) * bay;
            return { ...o, u, u0: u - o.w / 2, u1: u + o.w / 2, sill: o.sill ?? 0 };
          });
        })
        .filter((o) => o.u0 > start + 0.2 && o.u1 < end - 0.2);
      const tops = stones(
        brokenTops(i, L, max(1, round(L / coarse)), h0, h1, loss, every),
        i,
        L,
        t,
      );
      const n = tops.length,
        cuts = [start, end, ...holes.flatMap((o) => [o.u0, o.u1])];
      for (let k = 1; k < n; k++) cuts.push((L * k) / n);
      // A pointed head rises to the middle, a round one in two steps on each side.
      const spring = (o) =>
        o.head === 'flat' ? 0 : min(o.h * 0.45, o.w * (o.head === 'round' ? 0.5 : 0.8));
      for (const o of holes) {
        if (o.head !== 'flat') cuts.push(o.u);
        if (o.head === 'round' && q.level > 1) cuts.push(o.u - o.w * 0.3, o.u + o.w * 0.3);
        if (o.head !== 'flat' && q.level > 2)
          for (const k of o.head === 'round' ? [0.15, 0.4, 0.46] : [0.12, 0.25, 0.38])
            cuts.push(o.u - o.w * k, o.u + o.w * k);
      }
      const us = [...cuts].sort((p, r) => p - r).filter((u, k, all) => !k || u - all[k - 1] > 0.02);
      const headAt = (o, u) => {
        const x = min(1, abs(u - o.u) / (o.w / 2)),
          s = spring(o);
        const v =
          o.head === 'round'
            ? sqrt(max(0, 1 - x * x))
            : q.level > 2
              ? sqrt(max(0, 1 - Math.pow((x + 0.6) / 1.6, 2))) / 0.927
              : 1 - x;
        return y + o.sill + o.h - s + s * v;
      };
      const at = (u, yy, d) => V(F, u, yy, d);
      const columns = [];
      for (let k = 0; k + 1 < us.length; k++) {
        const u0 = us[k],
          u1 = us[k + 1],
          m = (u0 + u1) / 2,
          tooth = min(n - 1, max(0, floor((m / L) * n))),
          [left, right] = tops[tooth];
        const topAt = (u) => y + left + (right - left) * min(1, max(0, (u / L) * n - tooth)),
          t0 = topAt(u0),
          t1 = topAt(u1),
          top = min(t0, t1);
        const o = holes.find((e) => m > e.u0 && m < e.u1);
        const spans = [];
        if (!o || y + o.sill >= top - 0.1) spans.push([y - bury, y - bury, t0, t1]);
        else {
          if (o.sill > 0.05) spans.push([y - bury, y - bury, y + o.sill, y + o.sill]);
          const l0 = headAt(o, u0),
            l1 = headAt(o, u1);
          if (top - max(l0, l1) > 0.25) spans.push([l0, l1, t0, t1]);
        }
        columns.push({ u0, u1, spans });
      }
      columns.forEach((col, k) => {
        const { u0, u1, spans } = col;
        for (const [l0, l1, t0, t1] of spans) {
          for (const [d, dir] of [
            [half, n3],
            [-half, n3.map((e) => -e)],
          ])
            poly(slot, [at(u0, l0, d), at(u1, l1, d), at(u1, t1, d), at(u0, t0, d)], c, dir);
          poly(
            slot,
            [at(u0, t0, half), at(u1, t1, half), at(u1, t1, -half), at(u0, t0, -half)],
            shade(c, 0.94),
            slopeUp(a, u1 - u0, t1 - t0),
          );
          if (l0 > y - bury + 0.01)
            poly(
              slot,
              [at(u0, l0, half), at(u1, l1, half), at(u1, l1, -half), at(u0, l0, -half)],
              shade(c, 0.8),
              [0, -1, 0],
            );
        }
        // Where the neighbor has no wall at some height, this stretch shows its end there.
        for (const [u, other, s] of [
          [u0, columns[k - 1], -1],
          [u1, columns[k + 1], 1],
        ]) {
          const lowAt = (e, right) => e[right ? 1 : 0],
            highAt = (e, right) => e[right ? 3 : 2];
          let open = spans.map((e) => [lowAt(e, s > 0), highAt(e, s > 0)]);
          for (const e of other?.spans ?? []) {
            const lo = lowAt(e, s < 0),
              hi = highAt(e, s < 0);
            open = open.flatMap(([p, r]) =>
              [
                [p, min(r, lo)],
                [max(p, hi), r],
              ].filter(([b, d]) => d - b > 0.01),
            );
          }
          for (const [p, r] of open)
            poly(
              slot,
              [at(u, p, half), at(u, p, -half), at(u, r, -half), at(u, r, half)],
              shade(c, 0.88),
              a.map((e) => e * s),
            );
        }
      });
    }
  }
  /** A body with battered walls: the top is drawn in by `inset`; `rows` are windows on the slope. */
  function leaning(f, outer, y, c) {
    const slot = f.slot ?? 'wall',
      low = f.y ? 0 : -bury / f.h,
      top = grow(outer, -f.inset),
      mix = (p, r, v) => [p[0] + (r[0] - p[0]) * v, y + f.h * v, p[1] + (r[1] - p[1]) * v];
    outer.forEach((p, i) => {
      const j = (i + 1) % outer.length,
        r = outer[j],
        F = wallFace(p, r),
        n = [F.normal[0], f.inset / f.h, F.normal[1]];
      poly(
        slot,
        [mix(p, top[i], low), mix(r, top[j], low), mix(r, top[j], 1), mix(p, top[i], 1)],
        c,
        n,
      );
      if (q.win < 1) return;
      for (const row of f.rows ?? []) {
        if (row.edges && !row.edges.includes(i)) continue;
        const v0 = row.y / f.h,
          v1 = (row.y + row.h) / f.h,
          a = mix(p, top[i], v0),
          b = mix(r, top[j], v0),
          L = hypot(b[0] - a[0], b[2] - a[2]),
          m = max(0, floor((L - (row.edge ?? row.w)) / row.bay));
        const put = (u, v, d) => {
          const e = mix(p, top[i], v),
            g = mix(r, top[j], v),
            l = hypot(g[0] - e[0], g[2] - e[2]) || 1,
            k = 0.5 + u / l;
          return [
            e[0] + (g[0] - e[0]) * k + F.normal[0] * d,
            e[1],
            e[2] + (g[2] - e[2]) * k + F.normal[1] * d,
          ];
        };
        const box = (u0, u1, w0, w1, d, paint, on) =>
          poly(on, [put(u0, w0, d), put(u1, w0, d), put(u1, w1, d), put(u0, w1, d)], paint, n);
        for (let k = 0; k < m; k++) {
          const u = (k - (m - 1) / 2) * row.bay,
            w = row.w / 2;
          // Tibetan windows sit in a dark trapezoid under a small awning.
          if (row.frame && q.trim >= 1) {
            const t = tone(row.frame);
            poly(
              slot,
              [
                put(u - w * 1.55, v0 - (row.h * 0.08) / f.h, 0.03),
                put(u + w * 1.55, v0 - (row.h * 0.08) / f.h, 0.03),
                put(u + w * 1.25, v1 + (row.h * 0.1) / f.h, 0.03),
                put(u - w * 1.25, v1 + (row.h * 0.1) / f.h, 0.03),
              ],
              t,
              n,
            );
          }
          box(u - w, u + w, v0, v1, 0.06, tone(row.color, 'glass'), 'glass');
          if (row.hood && q.orn >= 2) {
            const up = v1 + (row.h * 0.12) / f.h,
              e = [put(u - w * 1.3, up, 0), put(u + w * 1.3, up, 0)],
              g = [put(u - w * 1.3, up, 0.5), put(u + w * 1.3, up, 0.5)],
              t = tone(row.hood);
            poly('trim', [g[0], g[1], e[1], e[0]], t, [0, 1, 0]);
            poly('trim', [g[0], g[1], e[1], e[0]], shade(t, 0.8), [0, -1, 0]);
          }
        }
      }
    });
    const lid = top.map((p) => [p[0], y + f.h, p[1]]);
    sheet(
      f.topSlot ?? slot,
      lid,
      lid.map((p) => [p[0], -p[2]]),
      tone(f.top ?? f.color, f.topSlot ?? slot),
      [0, 1, 0],
    );
    if (f.y)
      sheet(
        slot,
        outer.map((p) => [p[0], y, p[1]]),
        outer.map((p) => [p[0], -p[1]]),
        shade(c, 0.8),
        [0, -1, 0],
      );
    if (f.band && q.trim >= 1)
      moulding(
        'trim',
        top,
        y + f.h,
        [
          [0, -f.band],
          [0.12, -f.band],
          [0.12, 0],
          [0, 0],
        ],
        tone(f.bandColor, 'trim'),
        {
          top: false,
        },
      );
  }
  /** A beam whose ends rise by `rise`; `fork` draws its ends out to points. */
  function swept(slot, F, u0, u1, y, rise, h, half, c, fork = false) {
    const n = q.level === 0 ? 2 : q.level === 1 ? 4 : 8,
      out = outOf(F),
      a = [F.along[0], 0, F.along[1]],
      minus = (v) => v.map((e) => -e);
    const at = (k) => {
      const v = (2 * k) / n - 1,
        e = v * v * v * v;
      return [u0 + ((u1 - u0) * k) / n, y + rise * e, fork ? h * (1 - 0.85 * e) : h];
    };
    for (let k = 0; k < n; k++) {
      const [p, yp, hp] = at(k),
        [r, yr, hr] = at(k + 1);
      const P = (u, yy, d) => V(F, u, yy, d);
      poly(
        slot,
        [P(p, yp, half), P(r, yr, half), P(r, yr + hr, half), P(p, yp + hp, half)],
        c,
        out,
      );
      poly(
        slot,
        [P(p, yp, -half), P(r, yr, -half), P(r, yr + hr, -half), P(p, yp + hp, -half)],
        c,
        minus(out),
      );
      poly(
        slot,
        [P(p, yp + hp, half), P(r, yr + hr, half), P(r, yr + hr, -half), P(p, yp + hp, -half)],
        shade(c, 1.04),
        [0, 1, 0],
      );
      poly(
        slot,
        [P(p, yp, half), P(r, yr, half), P(r, yr, -half), P(p, yp, -half)],
        shade(c, 0.8),
        [0, -1, 0],
      );
      if (!k)
        poly(
          slot,
          [P(p, yp, half), P(p, yp, -half), P(p, yp + hp, -half), P(p, yp + hp, half)],
          c,
          minus(a),
        );
      if (k === n - 1)
        poly(
          slot,
          [P(r, yr, half), P(r, yr, -half), P(r, yr + hr, -half), P(r, yr + hr, half)],
          c,
          a,
        );
    }
  }
  function leanTo(F, u0, u1, y, rise, d, f) {
    const c = tone(f.roofColor, 'roof'),
      t = tone(f.trim, 'trim'),
      n = outOf(F);
    if (f.flat) return block('roof', F, u0, u1, y, y + 0.22, -0.05, d, c, 'b');
    poly(
      'roof',
      [V(F, u0, y, d), V(F, u1, y, d), V(F, u1, y + rise + 0.15, 0), V(F, u0, y + rise + 0.15, 0)],
      c,
      [n[0] * rise, d, n[2] * rise],
    );
    poly(
      'trim',
      [V(F, u0, y - 0.14, d), V(F, u1, y - 0.14, d), V(F, u1, y, d), V(F, u0, y, d)],
      t,
      n,
    );
    poly(
      'trim',
      [V(F, u0, y - 0.14, d), V(F, u1, y - 0.14, d), V(F, u1, y + rise, 0), V(F, u0, y + rise, 0)],
      shade(t, 0.8),
      [-n[0] * rise, -d, -n[2] * rise],
    );
    for (const [u, s] of [
      [u0, -1],
      [u1, 1],
    ])
      poly(
        'trim',
        [V(F, u, y - 0.14, d), V(F, u, y, d), V(F, u, y + rise + 0.15, 0), V(F, u, y + rise, 0)],
        t,
        [F.along[0] * s, 0, F.along[1] * s],
      );
  }
  function balustrade(F, u0, u1, y, d, c, kind = 1, back) {
    const h = kind === 'stone' ? 0.95 : 1;
    const slot = kind === 'stone' ? 'trim' : sleek,
      L = u1 - u0;
    block(slot, F, u0, u1, y + h - 0.12, y + h, d - 0.09, d + 0.09, c, '');
    if (q.orn >= 2) {
      const step = (kind === 'stone' ? 0.42 : 0.28) * (q.orn >= 5 ? 1 : q.orn >= 4 ? 1.6 : 3),
        n = max(1, round(L / step)),
        w = kind === 'stone' ? 0.09 : 0.025,
        round6 = q.small && kind === 'stone';
      if (round6)
        for (let i = 0; i <= n; i++) {
          const p = F.P(u0 + (L * i) / n, 0, d);
          turned(
            slot,
            p[0],
            p[2],
            [
              [y + 0.14, 0.09],
              [y + 0.22, 0.062],
              [y + 0.38, 0.105],
              [y + h - 0.26, 0.05],
              [y + h - 0.12, 0.09],
            ],
            c,
            6,
            { capTop: false },
          );
        }
      for (let i = 0; i <= n && !round6; i++)
        block(
          slot,
          F,
          u0 + (L * i) / n - w,
          u0 + (L * i) / n + w,
          y,
          y + h - 0.12,
          d - w,
          d + w,
          c,
          'ut',
        );
      if (kind === 'stone') block(slot, F, u0, u1, y, y + 0.14, d - 0.1, d + 0.1, c, 'u');
    } else if (q.orn >= 1)
      block(slot, F, u0, u1, y, y + h - 0.12, d - 0.03, d + 0.03, shade(c, 0.95), 'ut');
    if (back !== undefined)
      for (const u of [u0, u1]) {
        const p = F.P(u, 0, back),
          r = F.P(u, 0, d),
          G = wallFace([p[0], p[2]], [r[0], r[2]]);
        block(slot, G, 0, G.length, y + h - 0.12, y + h, -0.05, 0.05, c, '');
        if (q.orn >= 2)
          for (let i = 1; i < 4; i++)
            block(
              slot,
              G,
              (G.length * i) / 4 - 0.025,
              (G.length * i) / 4 + 0.025,
              y,
              y + h - 0.12,
              -0.025,
              0.025,
              c,
              'ut',
            );
      }
  }
  for (const part of design.parts ?? []) {
    const f =
      part.slot === 'glass' && opening(part.color) === 'dark' ? { ...part, slot: 'dark' } : part;
    if ((f.near ?? 0) > q.level || (f.far ?? 9) < q.level) continue;
    const draws = PARTS[f.t] ?? fail(`unknown part ${f.t}`);
    if (f.at?.length === 3 && typeof f.at[0] === 'number' && !LIFTED.has(f.t))
      fail(`${f.t} takes at: [x, z] and y`);
    if (f.at && ON_WALL.has(f.t) && !free(f))
      fail(`${f.t} stands on a wall: give mass, edge and x`);
    seat = undefined;
    bury = sunk;
    if (ground && !SEATED.has(f.t)) {
      if (f.at && f.mass === undefined) {
        const [x, z] = f.at.length > 2 ? [f.at[0], f.at[2]] : f.at;
        sit(x, z, (f.w ?? (f.r ?? 0.5) * 2) / 2);
      } else if (f.of) {
        const ring = outline(f.of).outer;
        sit(
          ring.reduce((t, p) => t + p[0] / ring.length, 0),
          ring.reduce((t, p) => t + p[1] / ring.length, 0),
          1,
        );
      } else sitOn(volumes[f.mass ?? 0] ?? fail(`missing volume ${f.mass}`));
      if (volumes[f.mass ?? 0]?.slab && !f.at && !f.of) continue;
    }
    draws(f);
  }
  settle();
  return { faces, count };
}

export { planArea };
