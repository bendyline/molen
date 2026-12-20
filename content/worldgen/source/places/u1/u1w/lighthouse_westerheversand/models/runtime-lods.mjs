/**
 * Westerheversand's four browser levels. Simplifying the master ran the red and white bands into
 * each other, so every level draws them as rings of their own: near ones with the master's parts in
 * fewer segments, far ones from the same dimensions (lighthouse-lattice-models.mjs).
 */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { hipRoof } from '../../../../../../../../packages/worldgen/scripts/lighthouse-expansion-models.mjs';
import {
  keeperHouse,
  westerheverTower,
} from '../../../../../../../../packages/worldgen/scripts/lighthouse-lattice-models.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  band,
  box,
  face,
} from '../../../../../../../../packages/worldgen/scripts/stadium-level-kit.mjs';

export const surfaces = {
  granite: { slot: 'trim', graph: 'stone_granite', roughness: 0.88, metallic: 0 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94, metallic: 0 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.86, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24, metallic: 0.14 },
  tiles: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.85, metallic: 0 },
};

const pale = [0.84, 0.83, 0.78],
  red = [0.6, 0.105, 0.07],
  dark = [0.085, 0.105, 0.11],
  wall = [0.81, 0.82, 0.77],
  roof = [0.54, 0.21, 0.13],
  pane = [0.2, 0.27, 0.29];
const circle = (r, y) => (s) => [r * Math.sin(s * Math.PI * 2), y, r * Math.cos(s * Math.PI * 2)];
const radiusAt = (y) => 4.45 - ((y - 1.5) * 2.15) / 31.5;

function farTower(out, level) {
  const round = level ? 32 : 14;
  const ring = (slot, [y0, r0], [y1, r1], color, facing = 'out') =>
    band(out, slot, round, circle(r0, y0), circle(r1, y1), color, facing);
  ring('plaster', [0, 5.06], [1.2, 5.06], pale);
  ring('plaster', [1.2, 5.06], [1.5, 4.45], pale, 'up');
  const bands = [1.5, 9, 15, 21, 27, 33];
  for (let i = 1; i < bands.length; i++) {
    const [lo, hi] = [bands[i - 1], bands[i]];
    ring('metal', [lo, radiusAt(lo)], [hi, radiusAt(hi)], i % 2 ? red : pale);
  }
  // Gallery on its flared bracket, watch room, lantern and cap.
  ring('metal', [33, 2.3], [33.8, 3.15], dark);
  ring('metal', [33.8, 2.05], [33.8, 3.15], dark, 'up');
  ring('metal', [33.8, 2.05], [35.4, 2.05], dark);
  ring('glass', [35.4, 1.92], [37.9, 1.92], [0.27, 0.39, 0.42]);
  ring('metal', [37.9, 2.26], [38.2, 1.9], dark);
  ring('metal', [38.2, 1.9], [39.3, 0.07], dark);
  ring('metal', [37.9, 1.92], [37.9, 2.26], dark, 'down');
  box(out, 'metal', [-0.05, 39.2, -0.05], [0.05, 40, 0.05], dark);
  // The railing reads as two dark lines from afar, seen from both sides.
  for (const [lo, hi] of level
    ? [
        [34.3, 34.42],
        [34.8, 34.95],
      ]
    : [[34.6, 34.95]])
    for (const facing of ['out', 'in']) ring('metal', [lo, 3.05], [hi, 3.05], dark, facing);
  if (!level) return;
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8;
    const bar = (r, half, y0, y1) =>
      box(
        out,
        'metal',
        [Math.sin(a) * r - half, y0, Math.cos(a) * r - half],
        [Math.sin(a) * r + half, y1, Math.cos(a) * r + half],
        dark,
      );
    bar(3.05, 0.04, 33.8, 34.9);
    if (i % 2) bar(1.95, 0.05, 35.4, 37.9);
  }
}

/** A keeper's house as its block, hipped roof, dormer, chimney, rear wing and porch. */
function farHouse(out, x, level) {
  const at = ([a, b, c]) => [a + x, b, c - 0.25];
  const block = (slot, lo, hi, color) => box(out, slot, at(lo), at(hi), color);
  block('plaster', [-5.45, 0, -5.06], [5.45, 4.88, 5.06], wall);
  block('plaster', [-4, 0, -8.15], [4, 3.3, -5], wall);
  block('plaster', [-1.8, 0, 5], [1.8, 3.1, 7], wall);
  block('granite', [-1.94, 3.1, 5], [1.94, 3.24, 7.12], [0.57, 0.59, 0.57]);
  block('plaster', [-0.5, 8.6, -0.66], [0.5, 11.3, 0.44], wall);
  hipRoof(
    {
      addQuad: (slot, ref, points, ...rest) => out.addQuad(slot, ref, points.map(at), ...rest),
      addTriangle: (slot, ref, points, ...rest) =>
        out.addTriangle(slot, ref, points.map(at), ...rest),
      addConvexPolygon: (slot, ref, points, ...rest) =>
        out.addConvexPolygon(slot, ref, points.map(at), ...rest),
    },
    0,
    0,
    5.72,
    5.37,
    4.88,
    5.06,
    roof,
    'tiles',
  );
  face(
    out,
    'tiles',
    [
      [-4.2, 5.1, -4.8],
      [4.2, 5.1, -4.8],
      [4.2, 3.45, -8.3],
      [-4.2, 3.45, -8.3],
    ].map(at),
    roof,
    [0, 1, 0],
  );
  if (!level) return;
  // Dormer with its gable, then the window openings the master cuts into the walls.
  block('plaster', [-1.08, 4.9, 2.4], [1.08, 7, 5.34], wall);
  out.addTriangle(
    'plaster',
    'palette:#ffffff',
    [
      [-1.2, 7, 5.36],
      [1.2, 7, 5.36],
      [0, 8.38, 5.36],
    ].map(at),
    [0, 0, 1],
    [
      [0, 0],
      [0, 0],
      [0, 0],
    ],
    wall,
  );
  for (const side of [-1, 1])
    face(
      out,
      'tiles',
      [
        [0, 8.4, 2.2],
        [side * 1.28, 6.98, 2.2],
        [side * 1.28, 6.98, 5.5],
        [0, 8.4, 5.5],
      ].map(at),
      roof,
      [side, 1, 0],
    );
  const opening = (points, normal) => face(out, 'glass', points.map(at), pane, normal);
  const front = (cx, y0, y1, w, z, side) =>
    opening(
      [
        [cx - w / 2, y0, z],
        [cx + w / 2, y0, z],
        [cx + w / 2, y1, z],
        [cx - w / 2, y1, z],
      ],
      [0, 0, side],
    );
  for (const cx of [-3.3, 3.3]) front(cx, 1.5, 3.81, 1.15, 5.11, 1);
  for (const cx of [-2.2, 2.2]) front(cx, 1.2, 2.8, 1, -8.2, -1);
  front(0, 5.08, 6.58, 0.92, 5.39, 1);
  front(0, 0.3, 2.8, 1.2, 7.05, 1);
  front(0, 0.3, 2.7, 1.15, -8.2, -1);
  for (const side of [-1, 1])
    for (const z of [-2.2, 1.98])
      opening(
        [
          [side * 5.5, 1.5, z - 0.6],
          [side * 5.5, 1.5, z + 0.6],
          [side * 5.5, 3.75, z + 0.6],
          [side * 5.5, 3.75, z - 0.6],
        ],
        [side, 0, 0],
      );
}

function far(out, level) {
  farTower(out, level);
  for (const x of [-17, 16.95]) farHouse(out, x, level);
}
function near(out, tower) {
  westerheverTower(out, tower);
  for (const x of [-17, 16.95]) keeperHouse(out, x);
}

export const buildSkyline = outward((out) => far(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => far(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward(
  (out) => near(out, { round: 48, smooth: 40, fastenings: null, rails: 32 }),
  { maxTriangles: 16000 },
);
export const buildCloseup = outward(
  (out) => near(out, { round: 80, smooth: 64, fastenings: [24, 6, 3], rails: 48 }),
  { maxTriangles: 64000 },
);
