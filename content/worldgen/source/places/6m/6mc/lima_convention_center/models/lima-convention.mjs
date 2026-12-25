/** Board-formed concrete halls, a civic passage and the glazed plenary room. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  foundation: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.87, metallic: 0 },
  wall: { graph: 'concrete_plain', slot: 'wall', roughness: 0.9, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.85, metallic: 0 },
  rail: { graph: 'metal_painted', slot: 'trim', roughness: 0.48, metallic: 0.14 },
  terrace: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.89, metallic: 0 },
  glass: { localRef: 'palette:#e1ece7', slot: 'window', roughness: 0.36, metallic: 0.13 },
  clear: {
    localRef: 'palette:#c9d8d2',
    slot: 'window',
    roughness: 0.32,
    metallic: 0.14,
    alphaMode: 'BLEND',
    baseColorFactor: [0.93, 0.98, 0.96, 0.75],
    doubleSided: true,
  },
  grass: { localRef: 'palette:#516141', slot: 'roof', roughness: 0.9, metallic: 0 },
};

const concrete = rgb('8f8c88');
const pale = rgb('9d9994');
const paving = rgb('aaa7a0');
const roof = rgb('626961');
const window = rgb('94a5a1');
const steel = rgb('a5aeaa');
const leaves = rgb('56684d');
const chevron = rgb('879e93');
const frit = rgb('a3b8aa');
const lobbyGlass = rgb('4d5759');
const opening = rgb('39434a');
const louvre = rgb('b9c1bf');
const plant = rgb('8f8f8c');
const plantGreen = rgb('2f5a50');
const railSign = rgb('f1f2e9');
/** Top of the glazed hall, the published 47 m; only roof equipment stands above it. */
export const ROOF = 47;
const tint = (c, s) => c.map((v) => v * s);

function wallPanel(out, points, slot, color) {
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), color);
}

function glazing(out, x0, x1, z0, z1, y0, y1, tier, upper) {
  const sizes = [
    [x0, z1],
    [x1, z1],
    [x1, z0],
    [x0, z0],
  ];
  const glass = upper ? 'clear' : 'glass';
  const points = ([x, z], y) => [x, y, z];
  for (let k = 0; k < sizes.length; k++) {
    const a = sizes[k],
      b = sizes[(k + 1) % sizes.length];
    const span = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const count = Math.max(
      1,
      Math.round(span / (tier === 'master' ? 2.8 : tier === 'district' ? 14 : 100)),
    );
    const between = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    for (let i = 0; i < count; i++) {
      const p = between(i / count),
        q = between((i + 1) / count);
      wallPanel(
        out,
        [points(p, y0), points(q, y0), points(q, y1), points(p, y1)],
        glass,
        tint(upper ? window : lobbyGlass, 0.95 + (i % 7) * 0.024),
      );
      if (tier === 'skyline') continue;
      box(out, 'rail', [p[0] - 0.08, y0, p[1] - 0.08], [p[0] + 0.08, y1, p[1] + 0.08], steel);
    }
  }
  if (tier === 'skyline') return;
  const rails = tier === 'master' ? 3 : 2;
  for (let i = 1; i < rails; i++) {
    const y = y0 + (i * (y1 - y0)) / rails;
    for (const z of [z0, z1])
      box(out, 'rail', [x0, y, z - 0.075], [x1, y + 0.09, z + 0.075], steel);
    for (const x of [x0, x1])
      box(out, 'rail', [x - 0.075, y, z0], [x + 0.075, y + 0.09, z1], steel);
  }
}

function hall(out, [x0, y0, z0, x1, y1, z1], tier, color) {
  box(out, 'wall', [x0, y0, z0], [x1, y1, z1], color);
  if (tier === 'skyline') return;
  const strips = tier === 'master' ? 2 : 1;
  for (let i = 1; i <= strips; i++) {
    const y = y0 + (y1 - y0) * (i / (strips + 1));
    for (const z of [z0, z1])
      box(
        out,
        'wall',
        [x0 + 0.11, y - 0.059, z - 0.014],
        [x1 - 0.11, y + 0.059, z + 0.014],
        tint(color, 0.913),
      );
  }
}

function stair(out, tier, x0, x1, z0, z1, y0, y1, count) {
  const steps =
    tier === 'master' ? count : tier === 'district' ? Math.min(count, 6) : Math.min(count, 2);
  for (let i = 0; i < steps; i++) {
    const a = x0 + ((x1 - x0) * i) / steps,
      b = x0 + ((x1 - x0) * (i + 1)) / steps;
    const y = y0 + ((y1 - y0) * (i + 1)) / steps;
    box(
      out,
      'terrace',
      [Math.min(a, b), Math.min(y0, y1) - 0.32, z0],
      [Math.max(a, b), y, z1],
      paving,
    );
  }
  if (tier === 'skyline') return;
  for (const z of [z0 + 0.13, z1 - 0.13]) {
    beam(out, 'rail', [x0, y0 + 1.02, z], [x1, y1 + 1.02, z], 0.072, 0.073, steel);
    for (const t of tier === 'master' ? [0.1, 0.44, 0.8, 0.97] : [0.1, 0.97]) {
      const x = x0 + (x1 - x0) * t,
        y = y0 + (y1 - y0) * t;
      beam(out, 'rail', [x, y + 0.16, z], [x, y + 1.05, z], 0.055, 0.055, steel);
    }
  }
}

function staircaseAndTerraces(out, tier) {
  const plazas = [
    [-65.8, -31.3, -52.4, -18.1, 16.1],
    [-55.7, -32.0, -44.0, -17.5, 21.9],
    [-44.0, -30.7, -33.7, -17.3, 27.5],
    [-33.75, -31.8, -22.3, -17.25, 33.2],
  ];
  for (const [a, c, b, d, y] of plazas) {
    box(out, 'wall', [a, y - 2.0, c], [b, y, d], concrete);
    if (tier !== 'skyline') {
      box(out, 'foundation', [a + 0.7, y, d - 2.15], [b - 0.8, y + 0.4, d - 0.65], concrete);
      box(out, 'grass', [a + 0.83, y + 0.4, d - 2.02], [b - 0.93, y + 0.43, d - 0.78], leaves);
    }
  }
  stair(out, tier, -64.0, -46.4, -34.8, -31.9, 16.12, 22.0, 32);
  stair(out, tier, -51.2, -34.0, -30.7, -27.5, 21.91, 27.5, 32);
  stair(out, tier, -39.2, -22.5, -23.3, -19.85, 27.5, 33.2, 32);
  box(out, 'terrace', [-67.6, 0.15, -42.0], [-62.9, 0.28, -34.5], paving);
  stair(out, tier, -65.1, -49.0, -39.7, -36.85, -0.85, 5.25, 31);
  stair(out, tier, -20.2, -7.1, -37.2, -33.75, 0.01, 4.35, 25);
  stair(out, tier, 11.0, 26.0, -33.9, -29.6, 15.7, 22.2, 35);
}

function entryWindows(out, tier) {
  const y0 = 0.57,
    y1 = 8.32;
  for (const [a, b] of [
    [-36.6, -23.9],
    [23.8, 36.6],
  ]) {
    wallPanel(
      out,
      [
        [50.05, y0, a],
        [50.05, y0, b],
        [50.05, y1, b],
        [50.05, y1, a],
      ].reverse(),
      'glass',
      window,
    );
    if (tier === 'skyline') continue;
    const n = tier === 'master' ? 5 : 2;
    for (let i = 0; i < n; i++) {
      const z = a + ((b - a) * i) / n,
        w = ((b - a) / n) * 0.55;
      const x = 50.078;
      const q = (dz, y) => [x, y, z + dz];
      wallPanel(out, [q(0, y1), q(w, y1), q(w * 1.65, 4.4), q(w * 0.7, 4.4)], 'glass', frit);
      wallPanel(out, [q(w * 0.7, 4.4), q(w * 1.65, 4.4), q(w, y0), q(0, y0)], 'glass', chevron);
    }
    const mullions = tier === 'master' ? 9 : 4;
    for (let i = 0; i <= mullions; i++) {
      const z = a + ((b - a) * i) / mullions;
      beam(out, 'rail', [50.088, y0, z], [50.088, y1, z], 0.047, 0.047, steel);
    }
  }
  for (const [a, b] of [
    [-34, -23],
    [23, 34],
  ]) {
    wallPanel(
      out,
      [
        [41, 0.58, a],
        [41, 8.22, a],
        [41, 8.22, b],
        [41, 0.58, b],
      ],
      'glass',
      lobbyGlass,
    );
    if (tier === 'skyline') continue;
    const center = (a + b) / 2;
    for (const z of [center - 2.05, center, center + 2.05, a, b]) {
      beam(out, 'rail', [41.03, 0.59, z], [41.03, 8.22, z], 0.105, 0.11, steel);
    }
    beam(out, 'rail', [41.03, 2.78, center - 2.05], [41.03, 2.78, center + 2.05], 0.1, 0.11, steel);
    if (tier === 'master') {
      for (const z of [center - 0.19, center + 0.19])
        beam(out, 'rail', [41.08, 1.67, z], [41.08, 2.02, z], 0.045, 0.045, steel);
    }
  }
}

function grounds(out, tier) {
  box(out, 'foundation', [-68.2, -1.55, -36.48], [49.97, 0.57, 36.58], paving);
  box(out, 'terrace', [49.9, -0.98, -42.9], [61.7, -0.13, 41.45], paving);
  box(out, 'terrace', [-68.3, -1.53, -42.5], [49.9, -0.06, -36.55], paving);
  box(out, 'terrace', [-65, -1.23, 36.57], [49.82, -0.03, 40.4], paving);
  stair(out, tier, 55.1, 49.88, -22.4, 22.7, -0.13, 0.57, 5);
  const ramp = [
    [55.1, -0.13, 23.05],
    [55.1, -0.13, 24.96],
    [49.88, 0.57, 24.96],
    [49.88, 0.57, 23.05],
  ];
  wallPanel(out, ramp.reverse(), 'terrace', paving);
  box(out, 'wall', [42.6, 0.54, -19.8], [49.99, 8.77, 20.1], pale);
  if (tier !== 'skyline') {
    for (const z of [-31.2, -16.1, 4, 20.0, 33.8]) {
      box(out, 'foundation', [56.2, -0.13, z - 1.14], [58.5, 0.4, z + 1.14], concrete);
      box(out, 'grass', [56.31, 0.4, z - 0.99], [58.37, 0.44, z + 0.99], leaves);
    }
  }
  entryWindows(out, tier);
}

/** The two louvred openings of the east front, each over a column of window bands. */
function louvres(out, tier) {
  for (const [a, b] of [
    [-45.7, -28.3],
    [0.3, 20.7],
  ]) {
    const [y0, y1, z] = [37.9, 44.2, 36.73];
    wallPanel(
      out,
      [
        [a, y0, z],
        [b, y0, z],
        [b, y1, z],
        [a, y1, z],
      ],
      'glass',
      opening,
    );
    const bars = tier === 'master' ? 19 : tier === 'district' ? 5 : 0;
    for (let i = 0; i < bars; i++) {
      const x = a + ((b - a) * (i + 0.5)) / bars,
        half = tier === 'master' ? 0.22 : 0.7;
      box(out, 'rail', [x - half, y0, z], [x + half, y1, z + 0.22], louvre);
    }
  }
}

/** Air-handling units and three green boxes that show above the east roof edge. */
function roofPlant(out, tier) {
  const units = [
    [-26, 18, -15, 27, 2.6, plant],
    [-13.5, 20, -1, 27, 3.1, plant],
    [2.6, 23, 4.6, 25, 2.6, plantGreen],
    [6.8, 23, 8.8, 25, 2.6, plantGreen],
    [10.8, 22, 14, 25, 3.6, plantGreen],
    [22, 17, 33, 26, 2.5, plant],
    [34.5, 16, 44, 27, 3.3, plant],
  ];
  for (const [x0, z0, x1, z1, height, color] of units) {
    if (tier !== 'master' && color === plantGreen && x0 < 10) continue;
    box(out, 'rail', [x0, ROOF - 0.1, z0], [x1, ROOF + height, z1], color);
  }
}

function upperHall(out, tier) {
  const y = 34.75;
  box(out, 'wall', [-50, 33.1, -36.62], [50, y, 36.62], concrete);
  box(out, 'roof', [-50, 46.14, -36.64], [50, ROOF, 36.64], roof);
  glazing(out, -49.96, 49.96, -36.61, 36.61, y, 46.15, tier, true);
  for (const z of [-35.57, 35.57]) {
    const count = tier === 'skyline' ? 4 : 8;
    for (let i = 0; i < count; i++) {
      const span = 94.96 / count,
        a = -47.5 + i * span,
        b = a + span;
      const [ya, yb] = i % 2 === 0 ? [y + 0.25, 45.75] : [45.75, y + 0.25];
      tube(out, 'rail', [a, ya, z], [b, yb, z], 0.3, steel, 4);
    }
  }
  for (const x of [-49, 49]) {
    const count = tier === 'skyline' ? 3 : 6;
    for (let i = 0; i < count; i++) {
      const span = 68.04 / count,
        a = -34 + i * span,
        b = a + span;
      const [ya, yb] = i % 2 === 0 ? [y + 0.25, 45.75] : [45.75, y + 0.25];
      tube(out, 'rail', [x, ya, a], [x, yb, b], 0.29, steel, 4);
    }
  }
  louvres(out, tier);
  roofPlant(out, tier);
  if (tier === 'skyline') return;
  const outlines = [
    [
      [0, 1],
      [0, 0],
      [0.67, 0],
    ],
    [
      [0.76, 0.82],
      [0.6, 1],
      [0.3, 1],
      [0.08, 0.78],
      [0, 0.51],
      [0.09, 0.21],
      [0.3, 0],
      [0.6, 0],
      [0.76, 0.18],
    ],
    [
      [0.76, 0.82],
      [0.6, 1],
      [0.3, 1],
      [0.08, 0.78],
      [0, 0.51],
      [0.09, 0.21],
      [0.3, 0],
      [0.6, 0],
      [0.76, 0.18],
    ],
  ];
  for (let i = 0; i < outlines.length; i++) {
    const points = outlines[i].map(([u, v]) => [
      47.25 - i * 6.0 - u * 5.3,
      37.1 + v * 7.04,
      -36.67,
    ]);
    for (let j = 1; j < points.length; j++)
      beam(out, 'rail', points[j - 1], points[j], 0.43, 0.25, railSign);
  }
}

function convention(out, tier) {
  grounds(out, tier);
  for (const [x, z] of [
    [-65, -31],
    [-41, -30],
    [21, -30],
    [45, -35],
    [-54, 28],
    [-13, 28],
    [33, 29],
    [44, 32],
  ]) {
    box(out, 'wall', [x - 1.0, 0.57, z - 0.88], [x + 1.0, 8.68, z + 0.88], concrete);
  }
  glazing(out, -64, 35, 25.9, 36.1, 0.58, 8.65, tier, false);
  glazing(out, 29, 45, -35.74, -26.1, 0.57, 8.6, tier, false);
  glazing(out, -67, -25, -36.1, -26.0, 0.57, 8.63, tier, false);
  for (const [b, color] of [
    [[-68.1, 8.65, -36.64, 50, 15.45, 36.64], concrete],
    [[-69.0, 15.46, 1.9, -65.4, 32.85, 36.6], concrete],
    [[-65.4, 15.46, 1.9, -50.03, 40.3, 36.64], concrete],
    [[-54.6, 15.46, -36.65, -24.0, 31.5, -15.7], pale],
    [[28.65, 15.46, -36.65, 50.0, 28.1, -14], concrete],
    [[-51.4, 15.46, 10.0, 39.5, 33.1, 36.6], pale],
    [[36.8, 15.46, -14.0, 50.0, 21.24, 21.14], pale],
    [[46.0, 15.46, 28.0, 50.0, 26.0, 36.64], concrete],
    [[-50, 29.23, -36.62, 50, 33.1, 36.64], concrete],
  ])
    hall(out, b, tier, color);
  box(out, 'terrace', [-24.0, 15.42, -36.55], [28.65, 15.74, -10.5], paving);
  box(out, 'wall', [-24, 15.75, -12.7], [28.66, 23.14, -10.5], concrete);
  glazing(out, -17.8, 19.8, -12.73, -10.7, 15.79, 20.68, tier, false);
  box(out, 'grass', [-19.5, 15.745, -31.1], [-1.8, 15.81, -14.77], leaves);
  box(out, 'terrace', [40.4, 21.24, -15.0], [49.25, 21.45, 26.0], paving);
  box(out, 'grass', [41, 21.45, 14.73], [48.8, 21.51, 23.6], leaves);
  for (const [a, b] of [
    [-68.6, -65.9],
    [-46.4, -27.2],
    [-0.4, 20],
  ]) {
    for (const y of [13.5, 17.7, 21.9, 26.1, 30.3]) {
      wallPanel(
        out,
        [
          [a, y, 36.69],
          [b, y, 36.69],
          [b, y + 2.45, 36.69],
          [a, y + 2.45, 36.69],
        ],
        'glass',
        lobbyGlass,
      );
    }
  }
  wallPanel(
    out,
    [
      [-24, 30.58, -36.665],
      [-24, 32.81, -36.665],
      [28.66, 32.81, -36.665],
      [28.66, 30.58, -36.665],
    ],
    'glass',
    lobbyGlass,
  );
  staircaseAndTerraces(out, tier);
  upperHall(out, tier);
}

export const buildMaster = (out) => convention(out, 'master');
export const buildDistrict = (out) => convention(out, 'district');
export const buildSkyline = (out) => convention(out, 'skyline');
