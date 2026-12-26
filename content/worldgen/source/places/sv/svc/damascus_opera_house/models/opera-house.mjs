/**
 * Damascus Opera House (Dar al-Assad for Culture and Arts) with the Higher Institute of Dramatic Arts
 * that shares its mapped outline.
 *
 * Meters. The plan is written in building axes (p, q): p runs along the north wall to the east, q along
 * the west wall to the south, both from the northwest corner of the outline of OpenStreetMap way
 * 1110634325. `at` turns them into the model frame: +Z is the north side toward the avenue, +X west
 * toward Umayyad Square, y = 0 the forecourt at that corner. Volumes behind the outline and all heights
 * come from two open photographs taken from the mountainside, scaled by the outline.
 */
import {
  extrude,
  facade,
  fbox,
  lathe,
  opening,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  stone: { graph: 'stone_limestone', slot: 'wall', roughness: 0.88, metallic: 0 },
  trim: { graph: 'stone_limestone', slot: 'trim', roughness: 0.82, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.9, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.6, metallic: 0.1 },
  base: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.9, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.4, metallic: 0 },
};

const C = {
  stone: rgb('ddd3c3'),
  tower: rgb('d3c9ba'),
  trim: rgb('ebe3d5'),
  roof: rgb('e4e0d8'),
  pale: rgb('e8e2d6'),
  glass: rgb('2f2a28'),
  dark: rgb('38383a'),
  plant: rgb('4a4b52'),
  wood: rgb('6a5747'),
  tile: rgb('b5654c'),
  mast: rgb('bdb8ad'),
};

const FOOT = -5;
const at = (p, q) => [41.8 - p, 30.4 - q];
const ringOf = (points) => points.map(([p, q]) => at(p, q));
const box = (p0, p1, q0, q1) => [[p0, q0], [p1, q0], [p1, q1], [p0, q1]];

/** A ring moved inward by d (mitred corners). */
function inset(ring, d) {
  const n = ring.length;
  const area = ring.reduce((s, a, i) => {
    const b = ring[(i + 1) % n];
    return s + a[0] * b[1] - b[0] * a[1];
  }, 0);
  const side = area > 0 ? 1 : -1;
  const line = (a, b) => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
    return { o: [a[0] - u[1] * d * side, a[1] + u[0] * d * side], u };
  };
  return ring.map((b, i) => {
    const s = line(ring[(i + n - 1) % n], b),
      t = line(b, ring[(i + 1) % n]);
    const den = s.u[0] * t.u[1] - s.u[1] * t.u[0];
    if (Math.abs(den) < 1e-3) return s.o.map((v, k) => (v + t.o[k]) / 2);
    const k = ((t.o[0] - s.o[0]) * t.u[1] - (t.o[1] - s.o[1]) * t.u[0]) / den;
    return [s.o[0] + s.u[0] * k, s.o[1] + s.u[1] * k];
  });
}

/** A stone volume: walls to the parapet, a sunken pale roof and a light coping. */
function volume(out, points, y0, y1, level, color = C.stone) {
  const ring = ringOf(points);
  if (level > 1) {
    extrude(out, 'stone', ring, y0, y1, color, { topSlot: 'roof', topColor: C.roof });
    return;
  }
  const inner = inset(ring, 0.4);
  extrude(out, 'stone', ring, y0, y1 - 0.18, color, { holes: [inner] });
  extrude(out, 'trim', inset(ring, level ? 0 : -0.08), y1 - 0.18, y1, C.trim, { holes: [inner], bottom: !level });
  extrude(out, 'roof', inner, y1 - 1.1, y1 - 0.62, C.roof);
}

/** The wall between two plan points, the first on the left as seen from outside. */
const wall = (a, b) => {
  const [o, e] = [at(...a), at(...b)];
  return { ...facade(o, [e[0] - o[0], e[1] - o[1]]), length: Math.hypot(e[0] - o[0], e[1] - o[1]) };
};
function hole(out, F, u, y, w, h, level, head = 'flat') {
  if (level > 1) return;
  opening(out, F, u, y, w, h, {
    head,
    glassSlot: 'glass',
    glass: C.glass,
    frameSlot: 'trim',
    frame: C.trim,
    frameWidth: level ? 0 : 0.14,
    frameDepth: 0.1,
    sill: false,
    d: 0.04,
  });
}

// The foyer block stands at 45 degrees. m runs to the southeast, n to the northeast.
const turn = (m, n) => [0.686 * m + 0.727 * n, 0.727 * m - 0.686 * n];
const turned = (m0, m1, n0, n1) => [turn(m0, n0), turn(m1, n0), turn(m1, n1), turn(m0, n1)];

function theatre(out, level) {
  // Three-story office wing along the avenue, west wing toward the square and their corner.
  volume(out, box(12.7, 50, -2.4, 20), FOOT, 9, level);
  volume(out, box(4.6, 14, 4.6, 20), FOOT, 8.96, level);
  volume(out, box(-0.9, 12, 16.5, 47.5), FOOT, 8.6, level);
  // Second tier round the stage and the stage tower itself.
  volume(out, [[5.5, 11.8], [9.7, 11.8], [9.7, 8.8], [36.2, 9.4], [36.2, 40], [30, 40], [30, 56], [5.5, 56]], FOOT, 11.9, level);
  const tower = box(9, 29.4, 10.6, 37.5);
  volume(out, tower, 6, 30.4, level, C.tower);
  // Auditorium and the hall behind it.
  volume(out, [[28.8, 26.6], [33.6, 26.6], [37.9, 23.4], [58.5, 23.4], [61.5, 28.2], [61.5, 53], [28.8, 53]], 6, 19.6, level);
  volume(out, box(28.8, 61.5, 53, 69), FOOT, 20.1, level);
  // The foyer at 45 degrees, its terraces on the northeast and the pavilion corner.
  volume(out, turned(35.6, 82.8, 17, 38.3), FOOT, 13.5, level);
  volume(out, turned(35.4, 44, 38.2, 53.9), FOOT, 9, level);
  volume(out, turned(41, 52, 38.2, 53.4), FOOT, 11.3, level);
  volume(out, turned(50, 82.7, 38.2, 54), FOOT, 13, level);
  volume(out, [[73.5, -0.7], [85, -0.6], [84.6, 11], [80, 12], [70, 3]], FOOT, 6.5, level);
  // Service blocks on the south side.
  volume(out, [[61, 60], [84.5, 60], [84.5, 95.2], [73.1, 106.3], [64.9, 98], [61, 97.9]], FOOT, 13.4, level);
  volume(out, [[27.2, 68], [62, 68], [62, 98.1], [27.2, 97.7], [16.6, 86], [16.6, 68]], FOOT, 9.4, level);
  volume(out, [[-1.3, 54.1], [12, 54.6], [17.5, 55], [17.5, 86], [-5.9, 84.2]], FOOT, 7.4, level);
  volume(out, box(3.4, 13.6, 57, 68), 4, 16.2, level);
  // Low roofs in the corners between the blocks.
  volume(out, [[57, 26], [73, 46], [86, 58], [86, 61], [60.5, 61]], FOOT, 8.8, level);
  volume(out, box(16, 30, 54.5, 69), FOOT, 9.2, level);
  volume(out, box(35, 50, 19, 24.5), FOOT, 8.94, level);
  volume(out, [[-5.9, 84.2], [-22, 68.7], [-18.6, 65.4], [-2, 79.6]], FOOT, 9.6, level);

  // Loggia at the corner toward the square: two floors of arches under a terrace with a pergola.
  volume(out, box(0, 12.8, 0, 16.6), FOOT, 6.4, level);
  const north = wall([12.8, 0], [0, 0]),
    west = wall([0, 0], [0, 16.6]);
  for (const u of [2.6, 6.5, 10.4])
    for (const [y, h] of [[0.1, 2.7], [3.3, 2.1]]) hole(out, north, u, y, 1.9, h, level, 'round');
  for (const u of [2.4, 6.4, 10.4, 14.2])
    for (const [y, h] of [[0.1, 2.7], [3.3, 2.1]]) hole(out, west, u, y, 1.8, h, level, 'round');
  const upper = wall([12.7, 4.6], [4.6, 4.6]);
  for (const u of [1.6, 4.1, 6.6]) hole(out, upper, u, 5.95, 1.5, 2.2, level, 'round');
  if (level < 2) {
    for (let i = 0; i <= (level ? 3 : 7); i++) {
      const p = 0.7 + (i / (level ? 3 : 7)) * 11.6;
      const [x, z] = at(p, 0.7);
      lathe(out, 'metal', [x, z], [[5.7, 0.09, 0.09], [8.5, 0.09, 0.09]], 5, C.wood);
    }
    for (let i = 0; i <= (level ? 2 : 5); i++) {
      const [x, z] = at(0.7, 2.6 + (i / (level ? 2 : 5)) * 13);
      lathe(out, 'metal', [x, z], [[5.7, 0.09, 0.09], [8.5, 0.09, 0.09]], 5, C.wood);
    }
    const N = facade(at(12.6, 0.5), [1, 0]),
      W = facade(at(0.5, 0.5), [0, -1]);
    for (const d of level ? [0] : [0, -1.3, -2.6, -3.9]) {
      fbox(out, 'metal', N, 0, 12.2, 8.5, 8.66, d - 0.12, d, C.wood, { bottom: true });
      fbox(out, 'metal', W, 0, 16, 8.34, 8.5, d - 0.12, d, C.wood, { bottom: true });
    }
  }

  // Paired windows over single ones along the avenue, then the same rhythm on the west wing.
  const avenue = wall([50, -2.4], [12.7, -2.4]);
  for (let i = 0; i < 9; i++) {
    const u = avenue.length - 1.9 - i * 3.78;
    if (u < 2) break;
    if (level) hole(out, avenue, u, 6.6, 2.1, 1.45, level);
    else for (const s of [-0.62, 0.62]) hole(out, avenue, u + s, 6.6, 0.82, 1.45, level);
    hole(out, avenue, u, 3.75, 1.2, 1.3, level);
    hole(out, avenue, u, 0.3, 1.4, 1.7, level);
  }
  const square = wall([-0.9, 16.5], [-0.9, 47.5]);
  for (let i = 0; i < 7; i++) {
    const u = 3 + i * 4.2;
    if (level) hole(out, square, u, 6.2, 2.1, 1.45, level);
    else for (const s of [-0.62, 0.62]) hole(out, square, u + s, 6.2, 0.82, 1.45, level);
    hole(out, square, u, 3.4, 1.1, 1.4, level);
    if (i < 6) hole(out, square, u, 0.3, 1.3, 1.7, level);
  }

  // Arched foyer windows: tall ones between small ones, as on the two visible sides.
  const front = wall(turn(35.6, 38.3), turn(35.6, 17));
  for (const [u, y, w, h] of [
    [1.2, 9.7, 1.2, 1.8], [5.1, 8.2, 2.4, 4], [9.2, 9.4, 1.7, 3], [12.9, 9.8, 1.7, 3], [16.4, 10.9, 1.7, 1.8], [12.9, 7, 1.7, 1.6], [20, 7.4, 1.7, 1.8], [5.1, 3.4, 2, 3], [9.2, 3.4, 2, 3], [12.9, 3.4, 2, 3],
  ])
    hole(out, front, u, y, w, h, level, 'round');
  const side = wall(turn(41, 53.9), turn(35.4, 53.9));
  hole(out, side, 2.8, 5, 1.6, 2.4, level, 'round');
  const pavilion = wall(turn(35.4, 53.9), turn(35.4, 38.3));
  for (const u of [2.4, 6, 9.6, 13.2]) hole(out, pavilion, u, 5.4, 1.5, 2.4, level, 'round');
  for (const u of [2.4, 6, 9.6, 13.2]) hole(out, pavilion, u, 1, 1.5, 2.6, level, 'round');
  const terrace = wall(turn(41, 53.4), turn(41, 38.3));
  for (const u of [3, 5.4, 9.6, 12]) hole(out, terrace, u, 9.4, 1, 1.3, level, 'round');
  const northeast = wall(turn(82.7, 54), turn(52, 54));
  for (let u = 3; u < 29; u += 3.6) {
    hole(out, northeast, u, 8.8, 1.4, 2.8, level, 'round');
    hole(out, northeast, u, 3.6, 1.4, 2.4, level, 'round');
  }
  const southeast = wall(turn(82.8, 17), turn(82.8, 54));
  for (let u = 3; u < 35; u += 3.8) hole(out, southeast, u, 7.6, 1.5, 2.8, level, 'round');

  // Canopied drive on the southwest: a flat roof on walls, open and dark toward the forecourt.
  const canopy = [[-1.3, 54.1], [-28.4, 52.6], [-30.1, 60.8], [-5.9, 84.2]];
  extrude(out, 'stone', ringOf(canopy), 4.6, 5.9, C.stone, { bottom: true, topSlot: 'roof', topColor: C.roof });
  volume(out, [[-5, 56], [-26, 55], [-27, 60.5], [-6.4, 80.5]], FOOT, 4.61, 2, C.dark);
  for (const p of [-28, -21.5, -4.5]) {
    const q = 54 - (p + 1.3) * -0.055;
    volume(out, box(p - 0.4, p + 0.4, q - 1, q + 0.2), FOOT, 4.7, 2);
  }
  if (level > 1) return;
  // Red-tiled lean-to at the end of the west wing, plant on the roofs, vent mast.
  const y = 7.4;
  const [a, b, c, d] = [at(-1.6, 47.5), at(-1.6, 55), at(5.5, 55), at(5.5, 47.5)];
  volume(out, box(-1.3, 5.6, 47.4, 54.6), FOOT, y - 0.5, 2);
  const r = at(2.4, 51.2);
  for (const [s, e] of [[a, b], [b, c], [c, d], [d, a]]) tri(out, 'metal', [s[0], y - 0.5, s[1]], [e[0], y - 0.5, e[1]], [r[0], y + 1.7, r[1]], C.tile);
  volume(out, box(44, 51, 16.5, 19.5), 12.5, 15.2, 2, C.plant);
  volume(out, box(66, 72, 27, 31), 12.5, 15, 2, C.plant);
  volume(out, box(6.4, 8.6, 38.5, 44), 11, 13.2, 2, C.plant);
  volume(out, box(38, 40.2, 34, 37), 18.8, 20.6, 2, C.plant);
  volume(out, box(47, 50, 27.5, 29.5), 18.8, 20.4, 2, C.plant);
  volume(out, box(9.6, 14, 11.2, 21), 29.7, 29.95, 2, C.dark);
  extrude(out, 'trim', ringOf(box(7.4, 8.5, 56, 57.1)), 6, 33.7, C.mast);
  if (level) return;
  for (let k = 0; k < 26; k++) extrude(out, 'trim', ringOf(box(7.25, 8.65, 55.85, 57.25)), 12 + k * 0.83, 12.2 + k * 0.83, C.mast, { bottom: true });
  // Stone courses of the stage tower, faint in the photograph.
  for (const h of [14.2, 18.2, 22.3, 26.4]) {
    const grown = inset(ringOf(tower), -0.05);
    extrude(out, 'stone', grown, h, h + 0.1, C.stone, { bottom: true });
  }
}

/** The institute east of the opera: a low ring round a court, stepped terraces and its own stage. */
function institute(out, level) {
  volume(out, [[84, 95.6], [84, 57.8], [85.3, 51.7], [97.1, 64.4], [107.7, 55.1], [118.9, 66.6], [134, 67], [134, 89.3], [123.7, 99.1], [115.6, 99.3], [109.8, 94.8], [99.5, 92.8], [91.8, 101.4]], FOOT, 8.6, level);
  volume(out, [[118.9, 66.6], [138.5, 47.3], [143.4, 48.2], [161.5, 45.8], [161.8, 60.7], [158.3, 63.7], [157.5, 78.8], [154.6, 90.9], [134, 89.3], [126, 74]], FOOT, 9.4, level);
  volume(out, box(110.8, 126.3, 67.5, 82), 4, 15, level);
  // Terraces that step back in plan and height, corner by corner along the mapped edge.
  const steps = [
    [150.6, 4, 7.1], [145.1, 7.1, 10.6], [140.2, 10.6, 15.4], [136.4, 15.4, 19.8], [131.9, 19.8, 23.5],
    [126.3, 23.5, 31], [130.2, 31, 34], [134.1, 34, 37], [137.3, 37, 40.2], [143.5, 40.2, 47.5],
  ];
  const plain = level > 1 ? 2 : level;
  steps.forEach(([p, q0, q1], i) => {
    if (level > 1 && i % 2 && i !== 5) return;
    volume(out, box(p, 158.8, q0, level > 1 ? Math.max(q1, steps[Math.min(i + 1, 9)][2]) : q1 + 0.4), FOOT, 4.6 + i * 0.03, plain);
  });
  for (const [i, [p, q0, q1]] of [[150.5, 12, 16.5], [146.2, 16.5, 21.5], [141.4, 21.5, 27], [136.3, 27, 34.5], [147, 34.5, 47.5]].entries())
    if (level < 2 || i === 2 || i === 4) volume(out, box(p, 158.7, level > 1 ? 12 + i * 5 : q0, q1 + 0.4), 2, 8.4 + i * 0.04, plain);
  if (level > 1) return;
  const F = wall([126.3, 23.5], [126.3, 31.4]);
  for (let u = 2; u < 7; u += 3.6) hole(out, F, u, 1, 1.4, 2.2, level, 'round');
  const E = wall([158.75, 5], [158.75, 44]);
  for (let u = 11; u < 38; u += 4) hole(out, E, u, 5.6, 1.5, 1.5, level);
  for (let u = 3; u < 38; u += 4) hole(out, E, u, 1.6, 1.5, 1.6, level);
}

function opera(out, level) {
  theatre(out, level);
  institute(out, level);
  if (level < 2) {
    // Paved apron and steps in front of the corner loggia.
    const step = (d, y) => extrude(out, 'base', ringOf(box(-d, 12.7 + d, -d - 1.2, 6)), FOOT, y, C.pale);
    step(1.2, 0.15);
  }
}

const over = ['base', 'stone', 'roof', 'trim', 'metal', 'glass'];
const finish = (build) => layered(outward(build), { over, grade: 0 });
export const buildMaster = finish((out) => opera(out, 0));
export const buildStreet = buildMaster;
export const buildDistrict = finish((out) => opera(out, 1));
export const buildSkyline = finish((out) => opera(out, 3));
