/** Meter-scale portrait of the preserved Art Deco station in Praça do Trabalhador. */

import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, prism } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.91 },
  dado: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.9 },
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.86 },
  deck: { slot: 'roof', graph: 'membrane', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.1, roughness: 0.34 },
  iron: { slot: 'trim', graph: 'metal_painted', metallic: 0.3, roughness: 0.69 },
  clock: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.79 },
};

const cream = rgb('eadfc6');
const warm = rgb('e2d0a6');
const canopy = rgb('f1e8cf');
const white = rgb('f2efe6');
const brown = rgb('54433a');
const concrete = rgb('a8a294');
const flat = rgb('b9b3a4');
const terra = rgb('b0664a');
const dark = rgb('46403a');
const pane = rgb('9fb0ad');
const paneDark = rgb('5d6d71');
const door = rgb('66757a');
const dial = rgb('e8ebe8');

const FOOT = -5.32;
const FLOOR = 0.45;
const front = 9.88;
/** Mapped roof outline: main range, open platform roof and locomotive shelter. */
export const profile = [
  [-35.72, -4.24],
  [35.02, -4.24],
  [34.81, front],
  [-36.53, front],
];
export const platformRoof = [
  [-35.42, -9.7],
  [35.08, -10.1],
  [35.02, -4.3],
  [-35.72, -4.3],
];
export const locomotiveShelter = [
  [23.25, -14.72],
  [36.36, -14.59],
  [36.5, -5.7],
  [35.04, -4.65],
  [23.25, -4.65],
];
export const platformPosts = [-34.85, -26.1, -17.4, -8.7, 0, 8.7, 17.4, 26.1, 34.85].map((x) => [
  x,
  -9.38,
]);
export const shelterPosts = [
  [23.54, -12.2],
  [23.54, -5.12],
  [36.04, -12.2],
  [35.93, -6.02],
];

// The tower stands on the middle of the mapped front. Section widths are shares of the front, read along one
// photograph taken from the plaza; the terrain falls to the east, so the base runs deep there.
const C = -0.86;
const END = 34.1;
const UPPER = 25.5;
const HALL = 9.3;
const WALL = 6.2;
const HALL_WALL = 6.75;
const BACK = -4.1;
const TOP = 10.4;
const SHELTER = 5.1;

/** Upright quad facing the plaza (`side` 1) or the platform (`side` -1). */
function sheet(out, slot, x0, x1, y0, y1, z, color, side = 1) {
  const [a, b] = side > 0 ? [x0, x1] : [x1, x0];
  quad4(out, slot, [a, y0, z], [b, y0, z], [b, y1, z], [a, y1, z], color);
}
/** Steel window or door: frame, panes and a grid of bars. */
function grille(out, x, w, y0, y1, z, tier, { cols = 5, rows = 4, side = 1, glass = door } = {}) {
  const [l, r] = [x - w / 2, x + w / 2];
  sheet(out, 'iron', l - 0.08, r + 0.08, y0 - 0.06, y1 + 0.08, z, dark, side);
  sheet(out, 'glass', l + 0.04, r - 0.04, y0 + 0.04, y1 - 0.04, z + side * 0.04, glass, side);
  const [nc, nr] = [
    [0, 0],
    [Math.ceil(cols / 2), Math.ceil(rows / 2)],
    [Math.ceil(cols * 0.7), Math.ceil(rows * 0.75)],
    [cols, rows],
  ][tier];
  const t = tier === 1 ? 0.05 : 0.035;
  for (let i = 1; i < nc; i++) {
    const at = l + (w * i) / nc;
    sheet(out, 'iron', at - t, at + t, y0, y1, z + side * 0.08, dark, side);
  }
  for (let i = 1; i < nr; i++) {
    const at = y0 + ((y1 - y0) * i) / nr;
    sheet(out, 'iron', l, r, at - t, at + t, z + side * 0.115, dark, side);
  }
}
/** Tall white-framed panel of glass blocks beside the tower. */
function glassBlocks(out, x, w, y0, y1, tier) {
  const z = HALL_WALL;
  const [l, r] = [x - w / 2, x + w / 2];
  for (const [a, b, c, d] of [
    [l - 0.28, l, y0, y1],
    [r, r + 0.28, y0, y1],
    [l - 0.28, r + 0.28, y1, y1 + 0.28],
  ])
    box(out, 'clock', [a, c, z - 0.05], [b, d, z + 0.42], white);
  sheet(out, 'glass', l, r, y0, y1, z + 0.05, pane);
  const [nc, nr] = [
    [3, 4],
    [5, 7],
    [8, 12],
    [8, 12],
  ][tier];
  const t = [0.12, 0.09, 0.055, 0.055][tier];
  for (let i = 1; i < nc; i++) {
    const at = l + (w * i) / nc;
    sheet(out, 'clock', at - t, at + t, y0, y1, z + 0.1, white);
  }
  for (let i = 1; i < nr; i++) {
    const at = y0 + ((y1 - y0) * i) / nr;
    sheet(out, 'clock', l, r, at - t, at + t, z + 0.14, white);
  }
}
function hippedRoof(out, x0, x1, z0, z1, y, rise) {
  const mid = (z0 + z1) / 2;
  const inset = Math.min((z1 - z0) / 2, (x1 - x0) * 0.28);
  const a = [x0, y, z0];
  const b = [x1, y, z0];
  const c = [x1, y, z1];
  const d = [x0, y, z1];
  const p = [x0 + inset, y + rise, mid];
  const q = [x1 - inset, y + rise, mid];
  quad4(out, 'roof', d, c, q, p, terra);
  quad4(out, 'roof', b, a, p, q, terra);
  tri(out, 'roof', a, d, p, terra);
  tri(out, 'roof', c, b, q, terra);
}
/** Vertical plate with a side profile given as [z, y] points, counterclockwise seen from +X. */
function plate(out, slot, points, x0, x1, color) {
  const n = points.length;
  for (let i = 0; i < n; i++) {
    const [z, y] = points[i];
    const [Z, Y] = points[(i + 1) % n];
    quad4(out, slot, [x0, y, z], [x1, y, z], [x1, Y, Z], [x0, Y, Z], color);
  }
  for (let i = 1; i + 1 < n; i++) {
    const [a, b, c] = [points[0], points[i], points[i + 1]];
    tri(out, slot, [x1, a[1], a[0]], [x1, c[1], c[0]], [x1, b[1], b[0]], color);
    tri(out, slot, [x0, a[1], a[0]], [x0, b[1], b[0]], [x0, c[1], c[0]], color);
  }
}

/** Streamlined clock tower: ribbed shaft, deep fin that falls away behind it, and a sharp point over the clock. */
function tower(out, tier) {
  const foot = 4.4;
  const fin = [
    [7.9, foot],
    [7.9, 22.7],
    [5.2, 21.9],
    [2.4, 21],
    [2.4, 19.2],
    [1.7, 17.4],
    [1.2, 11],
    [1.2, foot],
  ];
  plate(out, 'wall', fin, C - 1.6, C + 1.6, cream);
  // The point: four narrow faces that sweep down to the back.
  const apex = [C, 25, 8.2];
  const ring = [
    [C - 1, 22.55, 8.35],
    [C + 1, 22.55, 8.35],
    [C + 0.7, 22, 5.6],
    [C - 0.7, 22, 5.6],
  ];
  const mid = [
    [C - 0.6, 23.6, 8.3],
    [C + 0.6, 23.6, 8.3],
    [C + 0.4, 23.05, 6.9],
    [C - 0.4, 23.05, 6.9],
  ];
  for (let i = 0; i < 4; i++) {
    const k = (i + 1) % 4;
    tri(out, 'wall', ring[i], ring[k], mid[k], cream);
    tri(out, 'wall', ring[i], mid[k], mid[i], cream);
    tri(out, 'wall', mid[i], mid[k], apex, cream);
  }
  for (const [half, top, face, back, w] of [
    [2.1, 21.9, 8.1, 5.6, 0.55],
    [2.5, 19.7, 7.75, 4.9, 0.45],
    [2.9, 18.5, 7.4, 4.2, 0.45],
  ])
    for (const side of [-1, 1]) {
      const [a, b] = side < 0 ? [C - half, C - half + w] : [C + half - w, C + half];
      box(out, 'wall', [a, foot, back], [b, top, face], cream);
    }
  const ribs = tier ? [-1.15, 0, 1.15] : [0];
  for (const x of ribs)
    box(out, 'wall', [C + x - (tier ? 0.38 : 1.4), foot, 7.85], [C + x + (tier ? 0.38 : 1.4), 18.3, 8.45], cream);
  // Square clock on a stepped bracket.
  const [y, z] = [20.35, 8.95];
  box(out, 'wall', [C - 1.75, 18.2, 8.0], [C + 1.75, 18.75, 8.7], cream);
  box(out, 'clock', [C - 1.8, y - 1.6, 8.0], [C + 1.8, y + 1.75, z], white);
  sheet(out, 'clock', C - 1.55, C + 1.55, y - 1.4, y + 1.5, z + 0.04, dial);
  const middle = y + 0.05;
  const marks = [0, 4, 12, 12][tier];
  for (let i = 0; i < marks; i++) {
    const a = (Math.PI * 2 * i) / marks;
    const at = (r) => [C + r * Math.sin(a), middle + r * Math.cos(a), z + 0.09];
    beam(out, 'iron', at(1.02), at(1.3), 0.11, 0.03, dark);
  }
  beam(out, 'iron', [C, middle, z + 0.1], [C + 0.12, middle + 1.12, z + 0.1], 0.1, 0.03, dark);
  beam(out, 'iron', [C, middle, z + 0.14], [C + 0.55, middle - 0.55, z + 0.14], 0.14, 0.03, dark);
}

function masses(out) {
  prism(out, 'base', profile, FOOT, FLOOR, concrete);
  box(out, 'wall', [C - END, FLOOR, BACK], [C + END, 5.4, WALL], warm);
  for (const side of [-1, 1]) {
    const [a, b] = side < 0 ? [C - UPPER, C - HALL] : [C + HALL, C + UPPER];
    box(out, 'wall', [a, 5.4, BACK], [b, 8.7, WALL], cream);
    quad4(
      out,
      'deck',
      [a + 0.35, 8.74, WALL - 0.35],
      [b - 0.35, 8.74, WALL - 0.35],
      [b - 0.35, 8.74, BACK + 0.35],
      [a + 0.35, 8.74, BACK + 0.35],
      flat,
    );
    // Tiled hip behind the low parapet of each end pavilion.
    const [p, q] = side < 0 ? [C - END + 0.4, C - UPPER - 0.4] : [C + UPPER + 0.4, C + END - 0.4];
    hippedRoof(out, p, q, BACK + 0.4, WALL - 0.4, 5.44, 1.75);
  }
  box(out, 'wall', [C - HALL, FLOOR, BACK - 0.12], [C + HALL, TOP, HALL_WALL], cream);
  quad4(
    out,
    'deck',
    [C - HALL + 0.35, TOP + 0.04, HALL_WALL - 0.35],
    [C + HALL - 0.35, TOP + 0.04, HALL_WALL - 0.35],
    [C + HALL - 0.35, TOP + 0.04, BACK + 0.35],
    [C - HALL + 0.35, TOP + 0.04, BACK + 0.35],
    flat,
  );
  // Raised roof room behind the tower, rounded at its far end.
  plate(
    out,
    'wall',
    [
      [1.5, TOP - 0.05],
      [1.5, 12.7],
      [BACK + 1.4, 12.7],
      [BACK + 0.65, 12.4],
      [BACK + 0.35, 11.7],
      [BACK + 0.35, TOP - 0.05],
    ],
    C - 3.1,
    C + 3.1,
    cream,
  );
  // One thin canopy follows the front and both ends; a thicker one stands over the main doors.
  box(out, 'wall', [-36.2, 3.8, BACK], [34.5, 4.16, 9.1], canopy);
  box(out, 'wall', [C - 15.4, 3.92, WALL], [C + 15.4, 4.42, 10.5], canopy);
}

/** Two tapering arms that carry the thick canopy over the main doors. */
function canopyArms(out) {
  const arm = [
    [HALL_WALL - 0.05, 3.95],
    [HALL_WALL - 0.05, 3.1],
    [10.2, 3.75],
    [10.2, 3.95],
  ];
  for (const side of [-1, 1]) plate(out, 'wall', arm, C + side * 2.95 - 0.3, C + side * 2.95 + 0.3, canopy);
}

function openings(out, tier) {
  const step = tier ? 0.12 : 0.1;
  // Brown stone up to window sill height, with cream wall above it.
  sheet(out, 'dado', C - END, C + END, FLOOR, 2.45, WALL + 0.05, brown);
  sheet(out, 'dado', C - HALL, C + HALL, FLOOR, 2.45, HALL_WALL + 0.05, brown);
  for (const side of [-1, 1]) {
    const x = side < 0 ? C - END - 0.05 : C + END + 0.05;
    const [a, b] = side < 0 ? [BACK, WALL] : [WALL, BACK];
    quad4(out, 'dado', [x, FLOOR, a], [x, FLOOR, b], [x, 2.45, b], [x, 2.45, a], brown);
    if (tier)
      for (const z of [-1.4, 3.2]) {
        const [p, q] = side < 0 ? [z - 0.8, z + 0.8] : [z + 0.8, z - 0.8];
        const X = x + side * 0.05;
        quad4(out, 'glass', [X, 1.2, p], [X, 1.2, q], [X, 3.3, q], [X, 3.3, p], paneDark);
      }
  }
  for (const [x, w] of [
    [0, 4.1],
    [-5.9, 4.1],
    [5.9, 4.1],
  ])
    grille(out, C + x, w, FLOOR + 0.05, 3.7, HALL_WALL + step, tier, { cols: 6, rows: 4 });
  for (const side of [-1, 1]) {
    grille(out, C + side * 11.9, 3.7, FLOOR + 0.05, 3.7, WALL + step, tier, { cols: 5, rows: 4 });
    grille(out, C + side * 16.6, 1.5, FLOOR + 0.05, 3.2, WALL + step, tier, { cols: 2, rows: 4 });
    grille(out, C + side * 20.5, 2.4, 1.5, 3.3, WALL + step, tier, { cols: 4, rows: 4 });
    grille(out, C + side * 24.7, 2.6, 1.5, 3.3, WALL + step, tier, { cols: 4, rows: 4 });
    grille(out, C + side * 28.4, 2.5, FLOOR + 0.05, 3.3, WALL + step, tier, { cols: 4, rows: 5 });
    for (const x of [14.3, 18.9, 23.2])
      grille(out, C + side * x, 3.3, 5.75, 7.55, WALL + 0.06, tier, {
        cols: 5,
        rows: 3,
        glass: paneDark,
      });
    glassBlocks(out, C + side * 5.55, 3.7, 4.75, 9.3, tier);
  }
  if (!tier) return;
  for (const side of [-1, 1])
    for (const z of [-2.1, -0.1]) {
      const X = C + side * 3.15;
      const [p, q] = side < 0 ? [z - 0.6, z + 0.6] : [z + 0.6, z - 0.6];
      quad4(out, 'glass', [X, 11.1, p], [X, 11.1, q], [X, 12.05, q], [X, 12.05, p], paneDark);
    }
  for (let i = 0; i < 8; i++)
    grille(out, C - 29.75 + i * 8.5, 3.2, 1.2, 3.6, BACK - 0.17, tier, { side: -1 });
  for (const side of [-1, 1])
    for (const x of [14.3, 20.4])
      grille(out, C + side * x, 3.3, 5.95, 7.55, BACK - 0.06, tier, {
        rows: 3,
        side: -1,
        glass: paneDark,
      });
}

function platform(out, tier) {
  prism(out, 'wall', platformRoof, 4.48, 4.76, canopy);
  for (const [x, z] of platformPosts)
    box(out, 'iron', [x - 0.13, FOOT, z - 0.13], [x + 0.13, 4.5, z + 0.13], dark);
  // The shelter roof clears a steam locomotive standing on the old track, just above the platform roof.
  prism(out, 'glass', locomotiveShelter, SHELTER - 0.06, SHELTER + 0.06, pane);
  for (const [x, z] of shelterPosts)
    box(out, 'iron', [x - 0.085, FOOT, z - 0.085], [x + 0.085, SHELTER - 0.05, z + 0.085], dark);
  if (!tier) return;
  for (let i = 0; i < locomotiveShelter.length; i++) {
    const a = locomotiveShelter[i];
    const b = locomotiveShelter[(i + 1) % locomotiveShelter.length];
    beam(out, 'iron', [a[0], SHELTER, a[1]], [b[0], SHELTER, b[1]], 0.15, 0.17, dark);
  }
}

function build(out, tier) {
  masses(out);
  openings(out, tier);
  tower(out, tier);
  if (tier) canopyArms(out);
  platform(out, tier);
  // Two broad steps before the main doors.
  box(out, 'base', [C - 9, -1.6, front - 0.1], [C + 9, 0.22, front + 0.75], concrete);
  box(out, 'base', [C - 9, -1.6, front + 0.7], [C + 9, 0.02, front + 1.4], concrete);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildMaster = (out) => build(out, 3);
