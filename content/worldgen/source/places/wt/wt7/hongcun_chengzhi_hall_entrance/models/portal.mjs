import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { readFileSync } from 'node:fs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  palette,
  face,
  ring,
  floorSampler,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url))),
  ground = floorSampler(site.groundGrid);
const C = palette({
  plaster: 'd1cec1',
  stone: '898b85',
  brick: '7d827c',
  roof: '545953',
  wood: '3b332b',
  gold: 'ad9a61',
  dark: '444941',
});
export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.92 },
  brick: { slot: 'trim', graph: 'brick', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.9 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.88 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.62 },
};
const b = (o, s, x, y, z, X, Y, Z, c) => box(o, s, [x, y, z], [X, Y, Z], c);
function coping(o, x0, x1, y, z, lod, upturn = 0) {
  const n = lod === 0 ? 4 : lod === 1 ? 12 : Math.ceil((x1 - x0) / 0.13);
  for (let i = 0; i < n; i++) {
    const a = x0 + ((x1 - x0) * i) / n,
      A = x0 + ((x1 - x0) * (i + 1)) / n,
      height = (x) => y + upturn * Math.pow((Math.abs(x - (x0 + x1) / 2) / (x1 - x0)) * 2, 4),
      Y = height(a),
      YY = height(A);
    face(
      o,
      'roof',
      [
        [a, Y, z - 0.25],
        [A, YY, z - 0.25],
        [A, YY + 0.14, z],
        [a, Y + 0.14, z],
      ],
      [0, 1, -0.5],
      C.roof,
    );
    face(
      o,
      'roof',
      [
        [a, Y + 0.14, z],
        [A, YY + 0.14, z],
        [A, YY, z + 0.29],
        [a, Y, z + 0.29],
      ],
      [0, 1, 0.5],
      C.roof,
    );
    if (lod > 1) {
      beam(o, 'roof', [a, Y + 0.025, z - 0.23], [a, Y + 0.16, z], 0.07, 0.06, C.roof);
      beam(o, 'roof', [a, Y + 0.16, z], [a, Y + 0.025, z + 0.29], 0.07, 0.06, C.roof);
    }
  }
}
function build(o, lod) {
  // The model is a bounded fragment on the hall's west perimeter; no entire residence is inferred.
  for (const [a, A] of [
    [-2.8, -0.69],
    [0.69, 2.8],
  ]) {
    b(o, 'plaster', a, -0.5, -0.46, A, 7.45, -0.06, C.plaster);
    b(o, 'stone', a, Math.min(ground([a, 0]), ground([A, 0])) - 0.2, -0.48, A, 0.15, 0.0, C.stone);
  }
  b(o, 'plaster', -0.69, 2.78, -0.46, 0.69, 7.45, -0.06, C.plaster);
  // A genuinely open doorway with inward-folded timber leaves, seated stone threshold and lintel.
  b(o, 'stone', -0.89, -0.15, -0.51, -0.68, 3.08, 0.09, C.stone);
  b(o, 'stone', 0.68, -0.15, -0.51, 0.89, 3.08, 0.09, C.stone);
  b(o, 'stone', -0.9, 2.78, -0.51, 0.9, 3.13, 0.09, C.stone);
  b(o, 'stone', -0.72, -0.16, -0.65, 0.72, 0.065, 0.3, C.stone);
  for (const side of [-1, 1])
    b(
      o,
      'wood',
      side < 0 ? -0.68 : 0.61,
      0.08,
      -1.03,
      side < 0 ? -0.61 : 0.68,
      2.73,
      -0.14,
      C.wood,
    );
  // The photographed Hui-style brick hood is taller and wider than the stone door itself.
  b(o, 'stone', -1.42, 3.1, -0.08, 1.42, 4.65, 0.13, C.brick);
  for (const x of [-1.42, 1.23]) b(o, 'stone', x, 2.98, 0.11, x + 0.19, 4.95, 0.27, C.stone);
  for (const [y, x, z, h] of [
    [4.58, 1.58, 0.29, 0.14],
    [4.86, 1.68, 0.36, 0.15],
    [5.12, 1.8, 0.46, 0.16],
    [5.38, 1.92, 0.58, 0.18],
  ])
    b(o, 'stone', -x, y, -0.13, x, y + h, z, C.stone);
  coping(o, -2.04, 2.04, 5.57, 0.29, lod, 0.35);
  coping(o, -2.8, 2.8, 7.46, -0.24, lod, 0);
  // Low wall returns and moldings remain pale rather than becoming a newly invented roofed hall.
  if (lod > 0) {
    for (const [y, x] of [
      [3.72, 1.15],
      [4.35, 1.15],
    ])
      b(o, 'stone', -x, y, 0.14, x, y + 0.085, 0.22, C.stone);
    b(o, 'stone', -0.63, 3.9, 0.14, 0.63, 4.18, 0.22, C.stone);
    for (const x of [-1.02, -0.77, 0.77, 1.02])
      b(o, 'stone', x - 0.055, 3.91, 0.19, x + 0.055, 4.16, 0.26, C.stone);
    for (let i = 0; i < 9; i++)
      b(o, 'stone', -1.52 + i * 0.36, 4.98, 0.37, -1.36 + i * 0.36, 5.11, 0.46, C.stone);
    for (const side of [-1, 1]) {
      beam(o, 'stone', [side * 1.4, 3.32, 0.13], [side * 1.57, 3.52, 0.29], 0.12, 0.13, C.stone);
      beam(o, 'stone', [side * 1.73, 5.56, 0.3], [side * 2.03, 5.95, 0.3], 0.13, 0.13, C.stone);
    }
    // Modern identification plaque is represented as its muted brass slab, with no invented glyphs.
    b(o, 'metal', 1.05, 1.45, 0.02, 1.7, 2.05, 0.095, C.gold);
  }
  if (lod > 1) {
    for (const x of [-0.77, 0.77])
      for (const y of [0.75, 1.48, 2.21])
        beam(o, 'stone', [x - 0.1, y, 0.098], [x + 0.1, y, 0.098], 0.012, 0.016, C.dark);
    for (let i = 0; i < 11; i++)
      for (const side of [-1, 1]) {
        const y = 0.22 + i * 0.22;
        beam(o, 'wood', [side * 0.615, y, -1.01], [side * 0.615, y, -0.16], 0.018, 0.018, C.dark);
      }
    for (let i = 0; i < 10; i++) {
      const x = -1.35 + i * 0.3;
      beam(o, 'stone', [x, 4.72, 0.32], [x + 0.12, 4.8, 0.32], 0.035, 0.045, C.brick);
      beam(o, 'stone', [x + 0.12, 4.8, 0.32], [x + 0.24, 4.72, 0.32], 0.035, 0.045, C.brick);
    }
    for (const x of [-1.01, 1.01])
      ring(
        o,
        'stone',
        [x, 0.18],
        [
          [3.35, 0.105],
          [3.42, 0.12],
          [3.49, 0.105],
        ],
        8,
        C.stone,
      );
  }
}
export const buildSkyline = (o) => build(o, 0),
  buildDistrict = (o) => build(o, 1),
  buildStreet = (o) => build(o, 2),
  buildCloseup = (o) => build(o, 3),
  buildMaster = buildCloseup;
