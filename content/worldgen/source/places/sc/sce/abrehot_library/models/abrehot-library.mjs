/** Library in Arada, Addis Ababa: a folded concrete frame over a colonnade, an ochre block, dark glass and a finned stone box. */
import { normalFor, sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { transformed } from '../../../../../../../../packages/worldgen/scripts/lighthouse-models.mjs';
import { box, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.89, metallic: 0 },
  concrete: { graph: 'concrete_plain', slot: 'wall', roughness: 0.88, metallic: 0 },
  stone: { graph: 'stone_ashlar', slot: 'wall', roughness: 0.86, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.54, metallic: 0.12 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.84, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.34, metallic: 0.13 },
};

const slab = [0.27, 0.285, 0.265];
const wallGrey = [0.44, 0.47, 0.465];
const pale = [0.56, 0.575, 0.56];
const stoneGrey = [0.43, 0.445, 0.44];
const ochre = [0.74, 0.39, 0.095];
const paving = [0.55, 0.51, 0.42];
const wallStone = [0.52, 0.54, 0.46];
const soil = [0.17, 0.2, 0.09];
const metal = [0.3, 0.32, 0.32];
const glass = [0.05, 0.085, 0.1];
const sky = [0.36, 0.42, 0.45];
const tint = (c, s) => c.map((v) => v * s);

// Heights count from the entrance platform, which lies 5.5 m above the foot of the west wall.
const platform = 5.5;
const [halfX, halfZ] = [33.3, 32.3];
const [top, soffit] = [23.24, 19.83];
// The frame leans in: its lower and inner edges lie 1.31 m behind the outer ones.
const [inX, inZ, endX, endZ] = [-31.99, 30.99, 26, -25];
const [recess, front] = [-24.4, 19.6];
const under = -5.95;
// Foot of the stair, as mapped: the edge of the plaza along the street, from west to east.
const foot = [
  [-38.9, 16.4],
  [-39.1, 22.3],
  [-40.8, 34.9],
  [-44.7, 52.4],
];
const [run, rise] = [5.6, 2.55];

/** A flat polygon that looks the way of `toward`. */
function face(out, slot, points, toward, color) {
  const n = normalFor(...points.slice(0, 3));
  const p = n[0] * toward[0] + n[1] * toward[1] + n[2] * toward[2] < 0 ? [...points].reverse() : points;
  const flat = Math.abs(toward[1]) > 0.7,
    along = Math.abs(toward[0]) > 0.7 ? 2 : 0;
  out.addConvexPolygon(
    slot,
    'palette:#ffffff',
    p,
    normalFor(...p.slice(0, 3)),
    (v) => (flat ? [v[0], v[2]] : [v[along], v[1]]),
    color,
  );
}
/** Upright rectangles: across at one z, along at one x. */
const across = (out, slot, z, x0, x1, y0, y1, way, color) =>
  face(out, slot, [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], [0, 0, way], color);
const along = (out, slot, x, z0, z1, y0, y1, way, color) =>
  face(out, slot, [[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], [way, 0, 0], color);
const level = (out, slot, y, x0, x1, z0, z1, way, color) =>
  face(out, slot, [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], [0, way, 0], color);

/** Roof slab and the two end walls: one band that folds down at the west and the north end. */
function frame(out) {
  const [w, d, h, s] = [halfX, halfZ, top, soffit];
  face(out, 'concrete', [[-w, h, d], [-w, h, -d], [inX, s, endZ], [inX, s, inZ]], [-1, -0.4, 0], slab);
  face(out, 'concrete', [[-w, h, d], [w, h, d], [endX, s, inZ], [inX, s, inZ]], [0, -0.4, 1], slab);
  face(out, 'concrete', [[-w, h, -d], [-w, 0, -d], [inX, 0, endZ], [inX, s, endZ]], [-1, 0, 0.2], wallGrey);
  face(out, 'concrete', [[w, h, d], [w, 0, d], [endX, 0, inZ], [endX, s, inZ]], [-0.2, 0, 1], wallGrey);
  across(out, 'concrete', -d, -w, w, 0, h, -1, wallGrey);
  along(out, 'concrete', w, -d, d, 0, h, 1, wallGrey);
  across(out, 'concrete', endZ, inX, recess, 0, s, 1, tint(wallGrey, 0.86));
  along(out, 'concrete', endX, front, inZ, 0, s, -1, tint(wallGrey, 0.86));
  level(out, 'concrete', s, inX, endX, front, inZ, -1, tint(slab, 0.9));
  level(out, 'concrete', s, inX, recess, endZ, front, -1, tint(slab, 0.9));
  const [a, b, y] = [w - 0.6, d - 0.6, h - 0.7];
  for (const sign of [-1, 1]) {
    level(out, 'concrete', h, -w, w, sign * d, sign * b, 1, tint(slab, 1.15));
    level(out, 'concrete', h, sign * w, sign * a, -b, b, 1, tint(slab, 1.15));
    across(out, 'concrete', sign * b, -a, a, y, h, -sign, slab);
    along(out, 'concrete', sign * a, -b, b, y, h, -sign, slab);
  }
  level(out, 'roof', y, -a, a, -b, b, 1, tint(wallGrey, 0.95));
}

/** Letter-like signs of several scripts as strokes in a unit square. They stand for the carved panels, not for words. */
const SIGNS = [
  [[0, 0, 0.5, 1], [0.5, 1, 1, 0], [0.22, 0.4, 0.78, 0.4]],
  [[0.05, 0, 0.05, 1], [0, 1, 1, 1], [0.95, 1, 0.95, 0]],
  [[0.5, 0, 0.5, 1], [0, 1, 1, 1], [0.04, 1, 0.04, 0.5], [0.96, 1, 0.96, 0.5]],
  [[0, 1, 1, 1], [0.75, 1, 0.75, 0], [0.2, 0.6, 0.75, 0.6], [0.2, 0.6, 0.3, 0.2]],
  [[0.5, 1, 0.5, 0.78], [0, 0.75, 1, 0.75], [0.75, 0.75, 0.1, 0], [0.25, 0.75, 0.9, 0]],
  [[1, 1, 0, 1], [0, 1, 0.6, 0.5], [0.6, 0.5, 0, 0], [0, 0, 1, 0]],
  [[0, 0.55, 0.2, 0.2], [0.2, 0.2, 0.8, 0.2], [0.8, 0.2, 1, 0.65], [0.42, 0.75, 0.58, 0.75]],
  [[0.5, 0, 0.5, 1], [0, 1, 1, 0], [0, 0, 1, 1]],
];

/** One sign on each side of every block of a column, changing from block to block and from side to side. */
function signs(out, x, z, r, blocks) {
  const column = Math.round(x);
  for (let side = 0; side < 4; side++) {
    const angle = (side * Math.PI) / 2,
      [c, s] = [Math.round(Math.cos(angle)), Math.round(Math.sin(angle))];
    const at = (u, y) => [x + c * u + s * (r + 0.02), y, z - s * u + c * (r + 0.02)];
    blocks.forEach(([y0, y1], block) => {
      const pick = Math.abs(column * 3 + block * 5 + side * 2 + ((block * side) % 3)) % SIGNS.length;
      const tall = Math.min(1.25, y1 - y0 - 0.4),
        wide = 0.76,
        low = (y0 + y1 - tall) / 2,
        half = 0.045;
      for (const [a, b, d, e] of SIGNS[pick]) {
        const p = [(a - 0.5) * wide, low + b * tall],
          q = [(d - 0.5) * wide, low + e * tall],
          l = Math.hypot(q[0] - p[0], q[1] - p[1]),
          n = [(-(q[1] - p[1]) / l) * half, ((q[0] - p[0]) / l) * half];
        face(
          out,
          'stone',
          [
            at(p[0] - n[0], p[1] - n[1]),
            at(q[0] - n[0], q[1] - n[1]),
            at(q[0] + n[0], q[1] + n[1]),
            at(p[0] + n[0], p[1] + n[1]),
          ],
          [s, 0, c],
          tint(pale, 0.7),
        );
      }
    });
  }
}

/** Seven square columns of tall and short blocks in turn, with thin ochre joints and an ochre head. */
function colonnade(out, tier) {
  const [r, z] = [0.66, 30.19];
  const joints = [0.47, 2.7, 3.87, 6.18, 7.2, 9.5, 10.6, 12.8, 13.87, 16.2, 17.35, 19.3];
  for (let i = 0; i < 7; i++) {
    const x = -28.46 + 8.165 * i;
    box(out, 'concrete', [x - r, 0, z - r], [x + r, 19.3, z + r], pale);
    box(out, 'concrete', [x - r + 0.06, 19.3, z - r + 0.06], [x + r - 0.06, soffit, z + r - 0.06], ochre);
    if (tier === 'skyline') continue;
    for (const y of joints.slice(0, -1))
      box(
        out,
        'concrete',
        [x - r - 0.015, y - 0.045, z - r - 0.015],
        [x + r + 0.015, y + 0.045, z + r + 0.015],
        tint(ochre, 0.85),
      );
    if (tier === 'master') signs(out, x, z, r, joints.slice(1).map((y, k) => [joints[k], y]));
  }
}

/** Small windows of the ochre block as seen from the street: from, to, foot, head. */
const EAST = [
  [-23.43, -21.76, 17.15, 18.05],
  [-22.74, -20.89, 13.16, 14.05],
  [-23.42, -22.52, 9.34, 10.46],
  [-21.74, -21, 9.12, 10.74],
  [-16.41, -15.43, 17.8, 18.72],
  [-14.55, -13.94, 17.19, 18.77],
  [-16.68, -15.67, 13.18, 14.21],
  [-17.59, -17.12, 9.53, 10.47],
  [-16.17, -15.5, 9.35, 10.92],
  [-14.83, -14.34, 9.43, 9.98],
  [-23.91, -20.95, 0.02, 3.32],
  [-17.14, -13.57, 0.02, 3.4],
];
const SOUTH = [
  [15.15, 15.82, 16.87, 18.65],
  [16.27, 18.05, 16.83, 17.68],
  [14.47, 15.14, 13.14, 13.9],
  [16.25, 17.97, 12.8, 13.58],
  [17.57, 18.12, 10.63, 11.28],
  [16.09, 17.17, 9.22, 10.44],
  [14.8, 15.45, 1.62, 3.48],
  [15.93, 17.24, 1.6, 2.07],
];

function ochreBlock(out, tier) {
  const [x0, x1, z0, z1] = [recess, -13, 12.3, 20.5];
  box(out, 'concrete', [x0, 0, z0], [x1, soffit, z1], ochre);
  if (tier === 'skyline') return;
  for (const [a, b, y0, y1] of EAST) {
    across(out, 'glass', z1 + 0.04, a, b, y0, y1, 1, glass);
    if (y0 < 1 && tier === 'master')
      for (let i = 0; i < 5; i++) {
        const x = a + ((b - a) * i) / 4;
        box(out, 'metal', [x - 0.05, y0, z1], [x + 0.05, y1, z1 + 0.1], metal);
      }
  }
  for (const [a, b, y0, y1] of SOUTH) along(out, 'glass', x0 - 0.04, a, b, y0, y1, -1, glass);
}

/** Tall dark glazing between the ochre block and the north wing. */
function glassFront(out, tier) {
  const [x0, x1] = [-13, endX];
  const count = tier === 'master' ? 18 : tier === 'district' ? 9 : 3;
  const floor = soffit / 4;
  for (let i = 0; i < count; i++) {
    const a = x0 + ((x1 - x0) * i) / count,
      b = x0 + ((x1 - x0) * (i + 1)) / count;
    for (let f = 0; f < (tier === 'skyline' ? 1 : 4); f++)
      across(
        out,
        'glass',
        front,
        a,
        b,
        f * floor,
        tier === 'skyline' ? soffit : (f + 1) * floor,
        1,
        tint(glass, 0.8 + ((i * 5 + f * 3) % 7) * 0.09),
      );
    if (tier !== 'skyline' && i)
      box(out, 'metal', [a - 0.05, 0, front - 0.05], [a + 0.05, soffit, front + 0.1], tint(metal, 0.5));
  }
  if (tier === 'skyline') return;
  for (let i = 1; i < 12; i++) {
    if (tier === 'district' && i % 3) continue;
    const [y, h] = [(soffit * i) / 12, i % 3 ? 0.035 : 0.16];
    box(out, 'metal', [x0, y - h, front - 0.04], [x1, y + h, front + 0.07], tint(metal, 0.5));
  }
}

/** South side of the north wing: a grid of concrete frames above a plain foot, and a low block beside it. */
function northWing(out, tier) {
  box(out, 'concrete', [22, 0, front], [endX, 7.1, 24], tint(wallGrey, 0.9));
  if (tier === 'skyline') return;
  const [z0, z1, y0, y1] = [24, 30, 5.9, 15.3];
  along(out, 'glass', endX - 0.04, z0, z1, y0, y1, -1, glass);
  for (let i = 0; i <= 4; i++) {
    const z = z0 + ((z1 - z0) * i) / 4;
    box(out, 'concrete', [endX - 0.3, y0, z - 0.22], [endX, y1, z + 0.22], pale);
  }
  for (let i = 0; i <= 5; i++) {
    const y = y0 + ((y1 - y0) * i) / 5;
    box(out, 'concrete', [endX - 0.28, y - 0.16, z0], [endX, y + 0.16, z1], pale);
  }
}

/** The stone box of the south side with fourteen tall slits, standing on round columns before a recessed ground floor. */
function finnedBox(out, tier) {
  const [x, z0, z1, y0, y1] = [-30, endZ, 13.07, 6.7, 17.2];
  const inner = x + 0.5;
  along(out, 'concrete', recess, endZ, -12.4, 0, soffit, -1, tint(wallGrey, 0.62));
  const panes = tier === 'master' ? 10 : tier === 'district' ? 5 : 1;
  for (let i = 0; i < panes; i++) {
    const a = -12.4 + (24.7 * i) / panes,
      b = -12.4 + (24.7 * (i + 1)) / panes;
    along(out, 'glass', recess, a, b, 0, soffit, -1, tint(glass, 0.9 + (i % 3) * 0.12));
    if (i) box(out, 'metal', [recess - 0.1, 0, a - 0.05], [recess, soffit, a + 0.05], tint(metal, 0.5));
  }
  box(out, 'stone', [tier === 'skyline' ? x : inner, y0, z0], [recess, y1, z1], stoneGrey);
  box(out, 'glass', [x + 0.4, y1, -13.7], [x + 0.7, 18.85, 13.9], sky);
  box(out, 'concrete', [-27.5, y1, z0], [recess, soffit, -13.7], tint(wallGrey, 0.6));
  for (let i = 0; i < 6; i++) {
    const c = [-28.25, -22.6 + 7.06 * i];
    if (tier === 'skyline') box(out, 'concrete', [c[0] - 0.5, 0, c[1] - 0.5], [c[0] + 0.5, y0, c[1] + 0.5], pale);
    else tube(out, 'concrete', [c[0], 0, c[1]], [c[0], y0, c[1]], 0.62, pale, tier === 'master' ? 14 : 7);
  }
  if (tier === 'skyline') {
    along(out, 'glass', x - 0.04, -23.5, 11.8, 8.25, 15.7, -1, tint(stoneGrey, 0.5));
    return;
  }
  const slits = Array.from({ length: 14 }, (_, i) => -22.5 + 2.575 * i);
  const [low, high, half] = [8.25, 15.7, 0.55];
  for (const [i, z] of slits.entries()) {
    const free = i > 2 && i < 10;
    along(
      out,
      'glass',
      inner - 0.03,
      z - (free ? 0.75 : half),
      z + (free ? 0.75 : half),
      free ? y0 + 0.5 : low,
      free ? y1 : high,
      -1,
      tint(glass, 0.9 + (i % 4) * 0.12),
    );
  }
  // Closed frame at both ends, single fins that stand out above and below in the middle.
  for (const [a, b, from, to] of [
    [z0, -15.9, 0, 3],
    [2.0, z1, 10, 14],
  ]) {
    box(out, 'stone', [x, y0, a], [inner, low, b], stoneGrey);
    box(out, 'stone', [x, high, a], [inner, y1, b], stoneGrey);
    const edges = [a, ...slits.slice(from, to).flatMap((z) => [z - half, z + half]), b];
    for (let i = 0; i < edges.length; i += 2)
      box(out, 'stone', [x, low, edges[i]], [inner, high, edges[i + 1]], stoneGrey);
  }
  for (let i = 3; i < 9; i++) {
    const z = (slits[i] + slits[i + 1]) / 2;
    box(out, 'stone', [x - 0.12, y0 - 0.25, z - 0.52], [inner, y1 + 0.3, z + 0.52], stoneGrey);
  }
  across(out, 'glass', z1 + 0.04, -28.1, -26.9, 8.3, 15.65, 1, glass);
}

/** Plain rows of windows on the two sides that no source shows. */
function farSides(out, tier) {
  if (tier === 'skyline') return;
  for (let f = 0; f < 4; f++) {
    const y = (f * soffit) / 4 + 1.3;
    for (let i = 0; i < 12; i++) {
      const c = -27.5 + 5 * i;
      across(out, 'glass', -halfZ - 0.04, c - 0.9, c + 0.9, y, y + 2.3, -1, tint(glass, 1 + (i % 3) * 0.1));
      if (i < 10)
        along(out, 'glass', halfX + 0.04, c - 0.9, c + 0.9, y, y + 2.3, 1, tint(glass, 1 + (i % 3) * 0.1));
    }
  }
}

/** Platform, the stair that follows the bend of the street, and the garden wall toward the park. */
function plaza(out, tier) {
  box(out, 'base', [-halfX, under, -halfZ], [halfX, 0, halfZ], wallStone);
  const [east, north] = [52.4, 36.8];
  level(out, 'base', 0, -halfX, north, halfZ, east, 1, paving);
  along(out, 'base', north, halfZ, east, under, 0, 1, wallStone);
  across(out, 'base', halfZ, halfX, north, under, 0, -1, wallStone);
  across(out, 'base', east, foot[3][0] + run, north, under, 0, 1, wallStone);
  box(out, 'base', [-34.6, under, east], [12, -0.62, east + 1.7], wallStone);
  level(out, 'base', -0.58, -34.3, 11.7, east, east + 1.4, 1, soil);
  const steps = tier === 'master' ? 17 : tier === 'district' ? 8 : 3;
  for (let k = 0; k < 3; k++) {
    const [a, b] = [foot[k], foot[k + 1]];
    const line = (i, y) => [
      [a[0] + run * (1 - i / steps), y, a[1]],
      [b[0] + run * (1 - i / steps), y, b[1]],
    ];
    const edge = line(0, 0);
    const inside = [
      [-halfX, 0, b[1]],
      [-halfX, 0, a[1]],
    ].slice(0, k ? 2 : 1);
    // The platform before the building ends at the line of the south wall. This fills the wedge up to the stair.
    face(out, 'base', [...edge, ...inside], [0, 1, 0], paving);
    for (let i = 0; i < steps; i++) {
      const [y0, y1] = [(-rise * i) / steps, (-rise * (i + 1)) / steps];
      face(out, 'base', [...line(i, y0), ...line(i, y1).reverse()], [-1, 0, 0], tint(paving, 0.8));
      face(out, 'base', [...line(i, y1), ...line(i + 1, y1).reverse()], [0, 1, 0], paving);
      if (k === 2) {
        const [p, q] = [line(i, y1)[1], line(i + 1, y1)[1]];
        across(out, 'base', b[1], q[0], p[0], under, y1, 1, wallStone);
      }
    }
    face(out, 'base', [...line(steps, -rise), ...line(steps, under).reverse()], [-1, 0, 0], paving);
  }
  // Sloping side wall of the stair where it meets the building.
  const cheek = (z) => [
    [-halfX, under, z],
    [-halfX, 0.35, z],
    [foot[0][0], 0.35 - rise, z],
    [foot[0][0], under, z],
  ];
  const [back, face0] = [cheek(16.1), cheek(16.45)];
  face(out, 'base', back, [0, 0, -1], wallStone);
  face(out, 'base', face0, [0, 0, 1], wallStone);
  face(out, 'base', [back[1], back[2], face0[2], face0[1]], [-0.4, 1, 0], tint(wallStone, 1.15));
  face(out, 'base', [back[2], back[3], face0[3], face0[2]], [-1, 0, 0], wallStone);
  if (tier === 'skyline') return;
  box(out, 'base', [-26.7, 0, 39.2], [-17.2, 0.5, 42], tint(wallGrey, 0.6));
  level(out, 'base', 0.54, -26.4, -17.5, 39.5, 41.7, 1, soil);
  if (tier !== 'master') return;
  tube(out, 'stone', [-27.5, 0, 24], [-27.5, 1.6, 24], 0.95, tint(stoneGrey, 0.7), 10);
  tube(out, 'metal', [-27.5, 1.6, 24], [-27.5, 2.8, 24], 0.22, [0.2, 0.13, 0.05], 8);
  sphere(out, 'metal', [-27.5, 3.4, 24], [0.72, 0.72, 0.72], [0.36, 0.22, 0.06], 16, 8);
  for (let i = 0; i <= 16; i++) {
    const z = -32 + 3 * i;
    box(out, 'metal', [-33.17, 0, z - 0.03], [-33.11, 1.05, z + 0.03], pale);
  }
  for (const y of [0.35, 0.7, 1.05])
    box(out, 'metal', [-33.17, y - 0.03, -32], [-33.11, y + 0.03, 16], pale);
}

function library(out, tier) {
  const raised = transformed(out, 0, [0, platform, 0]);
  frame(raised);
  colonnade(raised, tier);
  ochreBlock(raised, tier);
  glassFront(raised, tier);
  northWing(raised, tier);
  finnedBox(raised, tier);
  farSides(raised, tier);
  plaza(raised, tier);
}
export const buildMaster = (out) => library(out, 'master');
export const buildDistrict = (out) => library(out, 'district');
export const buildSkyline = (out) => library(out, 'skyline');
