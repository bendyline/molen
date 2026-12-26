/** Little Island: tulip pots, planted hills, amphitheater and the two foot bridges, after open photographs and the mapped plan. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const plain = (slot, name) => ({
  slot,
  localRef: 'palette:#ffffff',
  name,
  roughness: 0.95,
  metallic: 0,
});
export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.94, metallic: 0 },
  paving: { slot: 'trim', graph: 'concrete_plain', roughness: 0.96, metallic: 0 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.96, metallic: 0 },
  rail: { slot: 'trim', graph: 'metal_painted', roughness: 0.78, metallic: 0.13 },
  lawn: plain('roof', 'Planted ground'),
  leaf: plain('trim', 'Leaves and shrubs'),
};
const ref = 'palette:#ffffff';
const tones = {
  pearl: rgb('d3d1ca'),
  wet: rgb('8d8c84'),
  seam: rgb('8f8e88'),
  deck: rgb('8b857a'),
  girder: rgb('6b6961'),
  paving: rgb('bfb39c'),
  rock: rgb('9b9488'),
  lawn: rgb('7c9a4f'),
  scrub: [rgb('617a42'), rgb('687f47'), rgb('5b743f'), rgb('6e8349')],
  woods: rgb('4e673a'),
  seat: rgb('b99a80'),
  riser: rgb('a0826a'),
  stage: rgb('a98f76'),
  rust: rgb('6e4430'),
  dark: rgb('2f2a27'),
  kiosk: rgb('8a8378'),
  trunk: rgb('5b4a39'),
  conifer: [rgb('34503a'), rgb('3e5b3c'), rgb('2f4a3a')],
  broadleaf: [rgb('5f8143'), rgb('6f8f4a'), rgb('54763f'), rgb('7f9a52')],
  fringe: [rgb('66803f'), rgb('7f8f4c'), rgb('86864f'), rgb('56713c'), rgb('857850')],
};
const { PI, cos, sin, abs, hypot, max, min, floor, ceil, round } = Math;
const plan = (text) => text.split(' ').map((p) => p.split(',').map(Number));
const smooth = (v) => {
  const t = min(1, max(0, v));
  return t * t * (3 - 2 * t);
};
/** Repeatable pseudo-random number from two integers. */
const chance = (a, b, c = 0) => {
  let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

/* Paths, steps and planted areas of the park. © OpenStreetMap contributors, ODbL 1.0. */
const paths = [
  '6.4,18.6 12,22.2 14.7,25.3 18,30.8 21,34 23.6,34.9 26.3,34.7 32.9,31.1 35.9,27.6 36.8,22.7 32.5,-2',
  '-32.5,15.4 -32.3,18.2',
  '-19.5,16.5 -19.6,19.7 -18.9,21.4 -16.1,24.2',
  '-45.7,19.3 -42.7,19.5 -39.3,17.6 -37.2,17.2 -31.6,18.5 -17.3,27.2',
  '-36.8,19.4 -37.2,17.2',
  '-46.6,-42.4 -42.4,-44.7 -40.7,-44.9 -39.4,-44.5 -36.9,-41.8 -37.4,-38.9 -42.6,-31.5 -43.4,-27.9 -41.4,-25.1 -36,-23.2 -34.5,-23.3 -30,-25.5 -29.4,-26.3 -29,-28.3 -30.7,-38.5 -28.5,-42.5 -23.8,-43.8 -21,-42.8 -19.6,-41.3 -17.4,-36.8 -17.2,-31.7 -24.8,-18.8 -27.6,-15.4 -31.1,-13 -39.9,-9.2 -42.8,-6.5 -43.5,-4.9 -43.3,-3.2 -42.5,-1.3 -40.2,1.6 -35.1,1.9 -26.8,-0.9 -23.3,-2.5 -22,-3.8 -16.2,-15 -6.6,-27.5 -6,-29.3 -6.6,-33.2 -9.9,-39.1 -9.2,-41.6 -6.6,-42.5 -5.4,-42.3 -0.6,-30.8 1.5,-27.3 7,-21 12.8,-18 17.6,-17.3 24.4,-19 29.7,-22.1 33.3,-26.4 35.5,-30.8 36.8,-31.7',
  '-32.6,1.3 -32,3.8',
  '-23.8,-4.9 -22,-3.8',
  '-31.1,-13 -33.3,-17.4 -30.3,-19.1',
  '-36,-23.2 -36.8,-21.5 -38.1,-21',
  '4,-43.9 2,-43.8 1.9,-34.2 3.7,-28.5 1.5,-27.3 -0.9,-23.7 -3.2,-12.8 -3.2,-8.7 -2.2,-6.9 -0.1,-5 1.1,-4.6 12.4,-6.2 14.1,-5.3 15.8,-2.4 15.8,-0.8 14,1.5 9.4,4 7.8,5.7 6.9,8.2 7.6,16.6 6.4,18.6 -2.5,23.2 -3.4,24.2 -3.9,26.3 -2.5,28.3 -1.2,28.7 5.3,26.1 7,26.7 9.2,28.9 14.6,36.8 16.2,41.1 16,42.7 14.2,45 11.8,45.3 10.4,44.7 8.6,40.9 8.4,36.3 7.5,34.2 6.7,33.6 5.5,33.5 3.2,34.8 2.6,36.1 4.4,43.1 3.7,44.3 1.3,45.6 -0.8,44.5 -1.2,37.2 -1.6,36.1 -3.5,34.9 -4.9,35.1 -6.7,37.1 -5.4,42.3 -5.6,43.7 -6.3,44.9 -8.6,45.9 -18.2,46.3 -22.6,45.3 -26.1,41.3 -26.7,39.6 -26.4,38.4',
  '12.3,-23.2 10.8,-19',
  '20.5,-28.5 14.2,-28.6',
  '30.7,-44.1 32.6,-44.1 32.2,-31.6 30.7,-27.8 29.1,-26 22.9,-22.3',
  '43.1,-41.9 44.8,-44.4 46.9,-43.5 43,-32.6 43,-30.3 43.9,-27.7 43.8,-23.7 40.1,-20.1 36.8,-14.7 34.3,-14.1 32.5,-16 31.7,-18.4 33.6,-20.7 37.2,-23.4 38.7,-25.5 38.7,-26.8 35.8,-35.8 36.8,-36.9',
  '40.3,-5.5 40,-2.5 38.6,-0.2 33.4,2.9',
  '27,-14.7 25.5,-16.5',
  '24.4,-19 22.2,-23.5',
  '47.5,8.4 38.4,8.7 10.2,15.2 -0.8,16.3 -6.3,17.5 -12.6,20.7 -14.9,22.5 -17.3,27.2 -17.5,33',
  '-32.5,15.4 -32.1,7.7',
  '13.4,35.1 11.8,36 8.4,36.3',
  '4.8,19.4 5,21.7 2,25.1 2.8,26.7',
  '-19.5,16.5 -18.4,11 -20.9,10.3 -21.7,13.6 -25.7,12.4 -25,10 -31.4,6.3 -32,3.8',
  '-36.8,19.4 -34.8,23.1 -28.7,26.7 -27.3,32.4 -25.4,35.5 -26.4,38.4',
  '-29.2,-43.2 -31.3,-45.2 -33.8,-46.1 -36.7,-43.7',
  '-42.2,-9.2 -44.4,-11.8 -40.8,-15.1 -43.8,-19.2 -38.1,-21',
  '-23.8,-4.9 -26.8,-7.1 -30.8,-6.2 -31.2,-11.7',
  '-16.2,-15 -16.7,-17.8 -18.3,-20.6 -19.9,-20.7 -20.8,-19.1 -23,-21.6',
  '36.8,-36.9 36.9,-41.9 41,-39.2 43.1,-41.9',
  '32.5,-2 32,-5.3 28.8,-8.2 27.9,-14.2 27,-14.7 28.3,-17.5 30.7,-18.3',
].map(plan);
const lawns = [
  '-37.6,-8.9 -32.3,-11.3 -31.9,-5.5 -27.2,-5.8 -24.2,-4.1 -25.6,-2.9 -37.7,1 -40.2,0 -42,-3.6 -41.6,-6.7',
  '-19.7,-4 -14.4,-15.4 -9.9,-11.5 -4.7,-12.3 -4.3,-7.3 -0.2,-3.7 4.8,-3.5 10.7,-5 14.2,-3.3 14.4,-0.6 6.8,4.4 4.2,11 -5.9,12.2 -15.4,17.1 -14.9,15 -16.7,9.5 -20,8.3 -20.9,6.2 -20.5,1.1 -21.5,-1.5',
  '28.9,-3.4 30.1,1.1 21.6,2.7 11.4,10.4 9.3,10.8 8,9.4 8.4,6.8 15.3,2 17,-3 14.9,-6.3 12,-7.3 3.4,-6.1 -0.6,-6.8 -2.3,-10.3 -0.9,-18.5 3.9,-14.1 20.2,-11.2 25.9,-7.9',
].map(plan);
const woods = [
  '-48.1,22.7 -42.3,23.1 -37,21.5 -36.3,23.7 -34,23.5 -28.7,26.7 -25.4,35.5 -26.4,38.4 -24.9,43 -26.2,44.2 -25.7,46.2 -26.9,49.5 -29.9,48.3 -33.8,49.7 -48.8,49.2 -49.2,37.3 -47.7,31 -49,26.8',
].map(plan);
const shrubs = [
  '-41.9,-26.9 -42.2,-29.3 -35.8,-39.8 -36,-43 -32.8,-45.1 -31.4,-44.5 -30.2,-42.7 -31.9,-40.2 -30.4,-26.8 -35.3,-24.3 -40,-25.4',
  '-47.6,-37.7 -47.3,-40 -45.8,-39.7 -40.6,-43.4 -38.8,-42.8 -38.1,-39.8 -43.8,-31.3 -45.1,-26.7 -41.2,-23.4 -37.8,-22.2 -43.6,-19.3 -45.3,-20.4 -42.1,-15.2 -45.9,-12.1 -42.8,-8.4 -44.1,-6.6 -44,-1.2 -42,1.5 -38.7,3.3 -33,2.8 -32.5,6.1 -26.3,10.4 -26.6,13.5 -20.4,15 -21.6,20.8 -30.1,17.5 -31.5,15.9 -37.9,15.5 -42,11.9 -46.2,13.1 -47.5,16.9 -49,16.5 -47.9,13.8 -49.5,10.3 -48.5,5.1 -49.7,2.1 -47.8,-3.3 -49.3,-14.1 -47.2,-21.1 -48.8,-25.4 -48.6,-34.9',
  '-41.1,-9 -43.4,-11.9 -40.2,-14.9 -42,-18.6 -28.6,-25.2 -27.7,-30.6 -29.5,-39.7 -27.8,-41.1 -23,-42.8 -21.1,-41.2 -18.2,-34.5 -18.3,-31.9 -28.3,-16.3 -30.9,-14.4 -32.5,-16.9 -29.1,-18.7 -30.1,-21 -34,-19.1 -32.4,-13.8 -34.6,-13.1',
  '-8.9,-26 -14.9,-18.8 -17.7,-21.4 -20.9,-21.7 -16.6,-29.2 -15.3,-34 -17.4,-40.6 -20.8,-44.5 -23,-45.1 -28.5,-43.3 -31.9,-46.3 -35,-45.9 -36.7,-44.2 -40.7,-45.4 -45.7,-44.2 -47.2,-42.6 -46.6,-41.1 -40.5,-44.2 -38,-42.5 -38.7,-41.3 -39.7,-42.1 -42,-41.6 -47.6,-37.7 -49,-42.1 -48.8,-47.9 -45.6,-48.6 -39,-47.4 -34.3,-48.4 -30.6,-47.6 -27.7,-48.9 -21.9,-46.9 -17.9,-48.6 -13.3,-48.1 -10.2,-49.5 -4.9,-47.5 0,-50.2 3.5,-49.6 4.2,-47.4 2.5,-44.9 1.1,-44.6 1,-32.5 2.5,-28.9 1.8,-28.7 -3.9,-42.9 -5.3,-44 -8,-43.7 -11.3,-40.4 -7.4,-29.9',
  '26.6,-16.5 25.9,-18.2 30.1,-20.3 37,-28 37.6,-25.2 31.8,-19.7 28.1,-17.9 27.1,-16.1',
  '44.3,-41 42,-30.7 42.9,-24.8 39.2,-20.7 36.9,-16 35.2,-15.4 33.2,-17.1 33.5,-18.5 39.4,-22.8 39.8,-24.4 39.6,-32.8 37.4,-33.9 37.1,-35.8 38.1,-39.2 41.6,-37.5',
  '44.5,-48.6 45.8,-48.6 41.2,-40.6 36.1,-43.2 36,-37.5 34,-29.7 30.9,-24.6 25.1,-20.6 24.7,-21.2 31.3,-26.2 33.9,-31.4 33.9,-41.2 35.6,-41.4 35.4,-43.1 35.1,-44.2 31.9,-44.8 30.7,-49.3 35.3,-50 38,-48.4 41.5,-49.5',
  '47.3,-39.8 48.6,-39.3 49.7,-36.5 47.8,-31.4 49.7,-26.2 48.7,-21.8 49.5,-18.9 47.5,-13.6 49.3,-8.9 48.5,-4.3 49.3,-2.5 47.8,3.8 40,6 37.9,5.1 37.8,2 41.3,-1.9 41.7,-5.5 38.8,-5.5 37,-0.9 34,0.3 33.1,-5.2 29.8,-8.8 28.4,-15.5 30.1,-17.2 33.5,-12.9 37.7,-13.1 45.8,-24.3 44.6,-32.9',
  '12.2,35.2 9.7,35.9 8.9,33.5 6,31.9 2.4,33.9 1.8,36.1 3.4,42.7 1.9,44.3 0.2,43.1 0.9,39.6 0,35.2 -2.8,33.4 -7.3,35.9 -6.6,43.3 -8.9,44.8 -16.7,45.2 -20.7,42.2 -22.6,43.3 -25.4,39.2 -24.1,35.9 -26.3,31.9 -27.3,26.8 -34,22.7 -35.6,18.4 -26.2,24.6 -26.2,28.4 -17.5,33 -8.6,28.4 -8.2,25 -0.1,19.5 1.2,20.4 -4,23.7 -4.7,26.7 -4,28.4 -0.3,30 4.9,27.6 9.5,30.8',
  '1.1,25.1 1.7,26 -1.1,27.6 -2.3,26.7 -1.4,24.6 2.5,22.3 2.7,23.7',
  '5.9,25.3 3.7,25.5 3.5,24.6 5.8,22.7 8.4,24.2 14.8,30.7 21,42.3 25.1,43.7 28,43.3 37,39.9 38.7,36.1 43.8,29.8 44.1,21.8 38.3,17 37.7,13.2 40.3,11.3 48.8,13.1 49.6,15.5 47.5,21 49.6,25.8 48.4,29.8 49.5,35.1 48.1,35.9 47.8,38.9 49.5,43.1 48.9,48.9 45.3,49.5 39.2,47.8 34.9,49.3 30.5,48.4 28,50 21.9,47.7 17.8,49.7 13.2,48.4 10.8,49.7 4.7,47.9 0.3,49.8 -4,48.5 -6.3,50 -9.9,49.2 -15.9,50.9 -21.5,50.4 -21.4,49.3 -19.1,49.6 -17.7,47.6 -8.5,47.4 -3.3,45.1 -2.9,43 -3.8,42.8 -5.3,37.3 -4,36.4 -2.1,37.4 -1.6,44.9 1.8,46.9 4.6,45.9 5.9,43.1 4.5,37.2 5.2,34.7 6.7,34.7 7.7,42.6 9.7,45.7 13.8,46.7 17.1,44.7 18,40.6 13.5,32.5 7.9,26',
  '-25.7,1.1 -21.5,-1.5 -20.4,7.5 -17.5,8.5 -14.9,15 -15.4,17.1 -17.3,18.2 -18.4,15.4 -17.3,10.7 -21.2,9.2 -22.1,12.3 -24,11.8 -23.5,8.9 -30.9,5.2 -31.3,3.1',
  '-1.9,-25.1 -4.7,-12.3 -9.9,-11.5 -14.4,-15.4 -5.4,-27.6 -4.8,-31.3 -8.9,-39.7 -5.8,-41.1 -0.9,-27.5',
  '2.7,-14.8 -0.9,-18.5 0.9,-25.2 7.5,-18.7 12.6,-16.6 18.7,-15.8 23.8,-17.3 25.2,-14.3 27.2,-13.5 27.9,-8 29.5,-5.5 31.1,-5.4 32.1,0.6 30.1,1.1 28.9,-3.4 24,-9.5 20.2,-11.2 3.9,-14.1',
  '-18.3,-18.2 -16.9,-16.2 -23.1,-5.5 -26.7,-8.2 -29.8,-7.2 -30.5,-12.3 -27.7,-13.8 -22.2,-19.7 -21.4,-17.3',
  '9.9,37.3 12.9,36.6 15.1,41.9 14.4,43.6 12.5,44.3 10.7,42.5',
].map(plan);
const rocks = [
  '2.7,23.7 2.5,22.3 5.8,22.7 3.7,25.5 1.7,26 1.1,25.1',
  '-22.2,-19.7 -20.9,-21.7 -17.7,-21.4 -14.9,-18.8 -16.9,-16.2 -18.3,-18.2 -21.4,-17.3 -22.4,-18.3',
  '12.2,35.2 12.9,36.6 9.9,37.3 9.7,35.9',
].map(plan);

const inside = (ring, x, z) => {
  let odd = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = [ring[i], ring[j]];
    if (a[1] > z !== b[1] > z && x < a[0] + ((z - a[1]) / (b[1] - a[1])) * (b[0] - a[0])) odd = !odd;
  }
  return odd;
};
const nearLine = (line, x, z) => {
  let best = Infinity;
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
    const t = min(1, max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)));
    best = min(best, hypot(x - a[0] - t * dx, z - a[1] - t * dz));
  }
  return best;
};

/* Ground heights above the river: x, z, metres. The rims along the river, the shore and the north
   side are read from photographs, lowest and highest keep to the published range of the pots, 15 to 62 feet. */
const levels = [
  // river side
  [49, -48, 12.6], [42, -48, 13], [34, -48, 10.6], [26, -48, 5.6], [17, -48, 4.6], [8, -48, 4.7], [-0.7, -48, 8.4],
  [-9, -48, 9], [-17.6, -48, 13.2], [-26, -48, 15.4], [-35, -48, 17], [-42, -48, 18], [-49, -49, 18.5],
  // south side
  [-49, -36, 17.4], [-49, -24, 14.6], [-49, -10, 11.4], [-49, 4, 9.5], [-49, 16, 8.6], [-49, 28, 9.6], [-49, 40, 11.2], [-49, 49, 11.9],
  // shore side
  [-36, 49, 12.3], [-24, 49, 12.2], [-10, 49, 12.2], [0, 49, 11.2], [9, 49, 9.9], [17, 49, 8.5], [26, 49, 7.2], [35, 49, 7.8], [49, 49, 10.2],
  // north side
  [49, 36, 8.6], [49, 24, 7.4], [49, 15, 7.6], [49, 1, 8.8], [49, -9, 9.6], [49, -20, 10.6], [49, -35, 11.8],
  // hills, lawn and plaza
  [-36, -36, 16], [-28, -27, 13.4], [-36, -18, 12.8], [-22, -14, 10.2], [-14, -30, 9.8], [-8, -40, 8.4], [-10, -18, 8.8],
  [-12, 0, 7.4], [4, 2, 6.6], [20, 0, 6.8], [30, -10, 8.2], [36, -20, 9.6], [38, -34, 11.2], [32, -24, 9.6],
  [17, -19, 9.1], [2, -28, 9], [-17, 30, 5.5], [-10, 22, 5.8], [0, 28, 6.2], [12, 30, 6], [24, 22, 6], [30, 30, 6.2],
  [36, 10, 5.5], [24, 12, 5.8], [-30, 20, 6.4], [-40, 15, 6.4], [-36, 30, 8.4], [-34, 42, 11], [-6, 40, 9.8], [8, 40, 8.4], [22, 40, 7.2],
];
function land(x, z) {
  let [sum, weight] = [0, 0];
  for (const [px, pz, y] of levels) {
    const d = (x - px) * (x - px) + (z - pz) * (z - pz) + 7;
    const w = 1 / (d * d);
    sum += w * y;
    weight += w;
  }
  return sum / weight;
}

/* Amphitheater: a horseshoe of benches round a stage at the water's edge. */
const amph = { x: 17.3, z: -41, front: -46.6, rows: 9, stage: 4.7, rise: 0.47 };
const reach = (k) => [5 + k * 0.95, 6.5 + k * 1.25];
function bench(x, z) {
  if (z < amph.front) return Infinity;
  const [dx, dz] = [abs(x - amph.x), max(0, z - amph.z)];
  let [lo, hi] = [0, 14];
  const out = (k) => {
    const [a, b] = reach(k);
    return (dx / a) * (dx / a) + (dz / b) * (dz / b) > 1;
  };
  if (!out(0)) return 0;
  if (out(hi)) return Infinity;
  for (let i = 0; i < 18; i++) {
    const mid = (lo + hi) / 2;
    if (out(mid)) lo = mid;
    else hi = mid;
  }
  return lo;
}

/* The two entrances cut level paths into the higher ground. */
const gates = [
  { from: [-17.3, 54], to: [-17.4, 31], y: [4.42, 5.3], half: 3.7 },
  { from: [54, 8.35], to: [36, 8.8], y: [4.98, 5.4], half: 3.5 },
];
function height(x, z) {
  let y = land(x, z);
  const k = bench(x, z);
  if (k < amph.rows) return amph.stage + k * amph.rise - 0.62;
  if (k < amph.rows + 2.5)
    y += (1 - smooth((k - amph.rows) / 2.5)) * (amph.stage + amph.rows * amph.rise - 0.12 - y);
  for (const { from, to, y: ends, half } of gates) {
    const [dx, dz] = [to[0] - from[0], to[1] - from[1]];
    const t = min(1, max(0, ((x - from[0]) * dx + (z - from[1]) * dz) / (dx * dx + dz * dz)));
    const d = hypot(x - from[0] - t * dx, z - from[1] - t * dz);
    y += (1 - smooth((d - half) / 3)) * (ends[0] + (ends[1] - ends[0]) * t - y);
  }
  return y;
}

// Registered path centerlines and 2022 NYC photogrammetric bridge deck points.
export const northAccess = [
  [41, height(41, 8.35) + 0.16, 8.5],
  [47.472, 4.983, 8.35],
  [73.091, 4.48, 8.459],
  [73.236, 3.237, 48.146],
  [72.626, 2.508, 81.778],
];
export const southAccess = [
  [-17.35, height(-17.35, 41) + 0.16, 41],
  [-17.284, 4.37, 50.678],
  [-16.96, 3.309, 76.857],
  [-17.591, 2.47, 107.387],
];
export const accessWidth = { north: 7.468, south: 8.433 };

function face(out, surface, points, color, toward) {
  let p = points;
  let n = normalFor(...p.slice(0, 3));
  if (toward && n[0] * toward[0] + n[1] * toward[1] + n[2] * toward[2] < 0) {
    p = [...p].reverse();
    n = n.map((v) => -v);
  }
  // a twisted quad is drawn as two flat triangles
  if (p.length === 4) {
    const [a, b, c] = [1, 2, 3].map((i) => p[i].map((v, k) => v - p[0][k]));
    const off = c[0] * n[0] + c[1] * n[1] + c[2] * n[2];
    if (abs(off) > 1e-4) {
      const area = (u, v) =>
        hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]);
      if (area(a, b) > 1e-6) face(out, surface, [p[0], p[1], p[2]], color);
      if (area(b, c) > 1e-6) face(out, surface, [p[0], p[2], p[3]], color);
      return;
    }
  }
  const uv = p.map(([x, y, z]) =>
    abs(n[1]) > 0.7 ? [x, z] : abs(n[2]) >= abs(n[0]) ? [x, y] : [z, y],
  );
  if (p.length === 3) out.addTriangle(surface, ref, p, n, uv, color);
  else out.addQuad(surface, ref, p, n, uv, color);
}
/** Box between two corners, without its underside. */
function box(out, surface, [x0, y0, z0], [x1, y1, z1], color) {
  const at = (i, j, k) => [i ? x1 : x0, j ? y1 : y0, k ? z1 : z0];
  face(out, surface, [at(0, 1, 0), at(1, 1, 0), at(1, 1, 1), at(0, 1, 1)], color, [0, 1, 0]);
  for (const s of [0, 1]) {
    face(out, surface, [at(s, 0, 0), at(s, 0, 1), at(s, 1, 1), at(s, 1, 0)], color, [s ? 1 : -1, 0, 0]);
    face(out, surface, [at(0, 0, s), at(1, 0, s), at(1, 1, s), at(0, 1, s)], color, [0, 0, s ? 1 : -1]);
  }
}
/** Quads between rings of points round a vertical axis at x, z. */
function shell(out, surface, x, z, a, b, color, inward = false) {
  for (let i = 0; i < a.length; i++) {
    const j = (i + 1) % a.length;
    const mid = [(a[i][0] + a[j][0] + b[i][0] + b[j][0]) / 4 - x, (a[i][2] + a[j][2] + b[i][2] + b[j][2]) / 4 - z];
    const s = inward ? -1 : 1;
    face(out, surface, [a[i], a[j], b[j], b[i]], color, [mid[0] * s, 0, mid[1] * s]);
  }
}
const mound = (out, surface, center, ring, color) => {
  for (let i = 0; i < ring.length; i++)
    face(out, surface, [center, ring[i], ring[(i + 1) % ring.length]], color, [0, 1, 0]);
};

/* Pots along the edge. Their places come from the scallops of the mapped outline: x, z, half width. */
const corners = [
  [-44.2, -44, 5],
  [44.1, -44, 5],
  [44.3, 44, 5],
  [-44.2, 44.4, 5],
];
const edge = [
  ...[-35.4, -26.6, -17.7, -9, 0.3, 16.7, 25.4, 34.3].map((z) => [44.8, z, 4.6]),
  ...[34.9, 26.2, 17.6, 9, 0.4, -8.5, -26, -34.6].map((x) => [x, 44.9, 4.6]),
  ...[-33.6, -25.1, -16.5, -7.7, 0.9, 9.5, 18.3, 26.9, 35.5].map((z) => [-44.6, z, 4.6]),
  ...[34.5, 26.3, 17.3, 8, -0.7, -9.1, -17.6, -26.2, -34.9].map((x) => [x, -45.2, 4.65]),
];
/* The other 94 carry the middle of the park, out of sight under the plants. */
const middle = Array.from({ length: 9 }, (_, row) => {
  const count = row % 2 ? 11 : 10;
  const step = row % 2 ? 7.3 : 8;
  return Array.from({ length: count }, (_, i) => [(i - (count - 1) / 2) * step, (row - 4) * 8.7, 4.6]);
}).flat();

const clamp = (v, limit) => min(limit, max(-limit, v));
function potShape([x, z, half], soil, low) {
  const over = low ? height : land;
  return {
    x,
    z,
    half,
    soil,
    low,
    y: over(x, z) - (low ? 0.5 : 0),
    gx: clamp((over(x + 3, z) - over(x - 3, z)) / 6, 0.3),
    gz: clamp((over(x, z + 3) - over(x, z - 3)) / 6, 0.3),
  };
}
const PROFILE = [
  [0, 0.15],
  [0.12, 0.18],
  [0.26, 0.28],
  [0.39, 0.47],
  [0.53, 0.76],
  [0.69, 0.955],
  [1, 1],
];
const STREET = PROFILE.filter((_, i) => i !== 1);
const COARSE = [PROFILE[0], [0.5, 0.64], PROFILE[6]];
const FAR = [PROFILE[0], PROFILE[6]];
/** Ring of a pot: round at the neck, a rounded square at the rim, tilted with the ground. */
function potRing({ x, z, half, soil, low, y, gx, gz }, t, r, sides, lift = 0) {
  const depth = min(5.4, (y + 0.7) * 0.64);
  const power = 2 + 3 * t;
  return Array.from({ length: sides }, (_, i) => {
    const a = ((i + (sides % 8 ? 0.5 : 0)) / sides) * 2 * PI;
    const [c, s] = [cos(a), sin(a)];
    const q = (abs(c) ** power + abs(s) ** power) ** (-1 / power);
    const [dx, dz] = [c * q * r * half, s * q * r * half];
    const [px, pz] = [x + dx, z + dz];
    let py = y - depth * (1 - t) + (gx * dx + gz * dz) * t;
    // toward the park the rim ends under the soil, except where it holds back an entrance cut
    if (t > 0.7 && max(abs(px), abs(pz)) < 45.6) {
      const top = soil(px, pz) - 0.45 - (1 - t) * 1.2;
      if (low || top > py - 1.1 || bench(px, pz) < 10.5) py = min(py, max(top, y - depth + 0.3));
    }
    return [px, py + lift, pz];
  });
}
function pot(out, shape, level, visible) {
  const sides = visible ? [4, 8, 8, 16][level] : [4, 4, 5, 6][level];
  const profile = visible ? [FAR, COARSE, STREET, PROFILE][level] : level > 2 ? COARSE : FAR;
  const rings = profile.map(([t, r]) => potRing(shape, t, r, sides));
  const foot = rings[0].map(([x, , z]) => [x, visible ? -5.8 : -4, z]);
  const { x, z } = shape;
  if (visible && level > 1) {
    const tide = rings[0].map(([px, , pz]) => [px, 0.45, pz]);
    shell(out, 'concrete', x, z, foot, tide, tones.wet);
    shell(out, 'concrete', x, z, tide, rings[0], tones.pearl);
  } else shell(out, 'concrete', x, z, foot, rings[0], tones.pearl);
  for (let k = 1; k < rings.length; k++)
    shell(out, 'concrete', x, z, rings[k - 1], rings[k], tones.pearl);
  if (!visible) return;
  const inner = potRing(shape, 1, level > 1 ? 0.94 : 0.99, sides);
  if (level > 1) {
    for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides;
      face(out, 'concrete', [rings.at(-1)[i], rings.at(-1)[j], inner[j], inner[i]], tones.pearl, [0, 1, 0]);
    }
    const bed = potRing(shape, 1, 0.94, sides, -0.3);
    shell(out, 'concrete', x, z, inner, bed, tones.seam, true);
    mound(out, 'lawn', [x, shape.y - 0.28, z], bed, tones.scrub[round(abs(x + z)) % 4]);
  } else mound(out, 'lawn', [x, shape.y - 0.05, z], inner, tones.scrub[round(abs(x + z)) % 4]);
  if (level < 3) return;
  // joints between the cast petals, and round the neck
  for (let i = 1; i < sides; i += 3) {
    const line = PROFILE.map(([t, r]) => potRing(shape, t, r * 1.004 + 0.007, sides)[i]);
    for (let k = 1; k < line.length; k++) {
      const [a, b] = [line[k - 1], line[k]];
      const [nx, nz] = [a[0] + b[0] - 2 * x, a[2] + b[2] - 2 * z];
      const l = hypot(nx, nz) / 0.035;
      const [sx, sz] = [-nz / l, nx / l];
      face(
        out,
        'concrete',
        [
          [a[0] - sx, a[1], a[2] - sz],
          [a[0] + sx, a[1], a[2] + sz],
          [b[0] + sx, b[1], b[2] + sz],
          [b[0] - sx, b[1], b[2] - sz],
        ],
        tones.seam,
        [nx, -0.4, nz],
      );
    }
  }
  const neck = [0.05, -0.05].map((d) => potRing(shape, 0, 0.157, sides, d));
  shell(out, 'concrete', x, z, neck[1], neck[0], tones.seam);
}

const SPAN = 46.2;
const cells = [7, 13, 25, 46];
/** Height of the ground as drawn, on the triangles of a level. */
function ground(level) {
  const n = cells[level];
  const size = (2 * SPAN) / n;
  const y = Array.from({ length: n + 1 }, (_, i) =>
    Array.from({ length: n + 1 }, (_, j) => height(i * size - SPAN, j * size - SPAN)),
  );
  const at = (x, z) => {
    const [u, v] = [(x + SPAN) / size, (z + SPAN) / size];
    const [i, j] = [min(n - 1, max(0, floor(u))), min(n - 1, max(0, floor(v)))];
    const [a, b] = [u - i, v - j];
    const p = y[i];
    const q = y[i + 1];
    return a > b
      ? p[j] + (q[j] - p[j]) * a + (q[j + 1] - q[j]) * b
      : p[j] + (q[j + 1] - p[j + 1]) * a + (p[j + 1] - p[j]) * b;
  };
  return { n, size, y, at };
}
const wild = (x, z) => shrubs.some((r) => inside(r, x, z));
/** The open floor between the two entrances. */
const plaza = plan(
  '-17,33 -13,20 6,12 10,11 22,3 33,1 40,6 37,14 37.5,16.5 43,21 43.5,28 38,36 36,41 24,43 19,38 12,28 4,27 -4,30 -12,31',
);
function cover(x, z, i, j) {
  if (max(abs(x), abs(z)) > 43.5) return ['lawn', tones.scrub[floor(chance(i, j) * 4)]];
  if (lawns.some((r) => inside(r, x, z))) return ['lawn', tones.lawn];
  if (woods.some((r) => inside(r, x, z))) return ['lawn', tones.woods];
  if (wild(x, z)) return ['lawn', tones.scrub[floor(chance(i, j) * 4)]];
  if (rocks.some((r) => inside(r, x, z))) return ['paving', tones.rock];
  if (inside(plaza, x, z)) return ['paving', tones.paving];
  return ['lawn', tones.scrub[floor(chance(i, j) * 4)]];
}
function terrain(out, level, { n, size, y }) {
  const p = (i, j) => [i * size - SPAN, y[i][j], j * size - SPAN];
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++)
      for (const t of [
        [p(i, j), p(i + 1, j), p(i + 1, j + 1)],
        [p(i, j), p(i + 1, j + 1), p(i, j + 1)],
      ]) {
        const [x, z] = [0, 2].map((k) => (t[0][k] + t[1][k] + t[2][k]) / 3);
        const [surface, color] = level ? cover(x, z, i, j) : ['lawn', wild(x, z) ? tones.scrub[0] : tones.lawn];
        face(out, surface, t, color, [0, 1, 0]);
      }
  for (let i = 0; i < n; i++)
    for (const s of [0, n])
      for (const flip of [false, true]) {
        const [a, b] = flip ? [p(s, i), p(s, i + 1)] : [p(i, s), p(i + 1, s)];
        const under = ([x, h, z]) => [x, h - (level > 1 ? 0.8 : 1.8), z];
        const d = s ? 1 : -1;
        face(out, 'lawn', [a, b, under(b), under(a)], tones.scrub[2], flip ? [d, 0, 0] : [0, 0, d]);
      }
}
/** A ribbon laid on the ground along a mapped path. */
function trail(out, line, width, pace, at) {
  const points = [];
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    const steps = max(1, ceil(hypot(b[0] - a[0], b[1] - a[1]) / pace));
    for (let k = i > 1 ? 1 : 0; k <= steps; k++)
      points.push([a[0] + ((b[0] - a[0]) * k) / steps, a[1] + ((b[1] - a[1]) * k) / steps]);
  }
  const sides = points.map((p, i) => {
    const [a, b] = [points[max(0, i - 1)], points[min(points.length - 1, i + 1)]];
    const l = hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [-1, 0, 1].map((s) => {
      const [x, z] = [
        p[0] - ((b[1] - a[1]) / l) * s * (width / 2),
        p[1] + ((b[0] - a[0]) / l) * s * (width / 2),
      ];
      return [x, at(x, z) + 0.13, z];
    });
  });
  for (let i = 1; i < sides.length; i++)
    for (const s of [0, 1]) {
      const quad = [sides[i - 1][s], sides[i][s], sides[i][s + 1], sides[i - 1][s + 1]];
      const mid = [0, 2].map((k) => (quad[0][k] + quad[2][k]) / 2);
      if (max(abs(mid[0]), abs(mid[1])) > 45) continue;
      face(out, 'paving', [quad[0], quad[1], quad[2]], tones.paving, [0, 1, 0]);
      face(out, 'paving', [quad[0], quad[2], quad[3]], tones.paving, [0, 1, 0]);
    }
}

function amphitheater(out, level) {
  const parts = [3, 6, 10, 18][level];
  const rows = level > 1 ? amph.rows : 3;
  const line = (row, y) => {
    const [a, b] = reach((row * amph.rows) / rows);
    const arc = Array.from({ length: parts + 1 }, (_, i) => {
      const t = (i / parts) * PI;
      return [amph.x + cos(t) * a, y, amph.z + sin(t) * b];
    });
    return [[amph.x + a, y, amph.front], ...arc, [amph.x - a, y, amph.front]];
  };
  const stage = line(0, amph.stage);
  for (let i = 1; i + 1 < stage.length; i++)
    face(out, 'wood', [stage[0], stage[i], stage[i + 1]], tones.stage, [0, 1, 0]);
  for (let row = 0; row < rows; row++) {
    const y = amph.stage + ((row + 1) * amph.rows * amph.rise) / rows;
    const before = amph.stage + (row * amph.rows * amph.rise) / rows;
    const [foot, a, b] = [line(row, before), line(row, y), line(row + 1, y)];
    for (let i = 0; i + 1 < a.length; i++) {
      const [mx, mz] = [(a[i][0] + a[i + 1][0]) / 2 - amph.x, (a[i][2] + a[i + 1][2]) / 2 - amph.z];
      face(out, 'wood', [foot[i], foot[i + 1], a[i + 1], a[i]], tones.riser, [-mx, 0, -max(0, mz)]);
      face(out, 'wood', [a[i], a[i + 1], b[i + 1], b[i]], tones.seat, [0, 1, 0]);
    }
    for (const i of [0, a.length - 1]) {
      const [p, q] = [a[i], b[i]];
      face(out, 'rail', [[p[0], 3.4, p[2]], [q[0], 3.4, q[2]], q, p], tones.rust, [0, 0, -1]);
    }
  }
  if (level < 2) return;
  // back wall with its fence, and the control room behind the last row
  const top = amph.stage + amph.rows * amph.rise;
  const [base, back] = [line(rows, top - 1.2), line(rows, top + 0.95)];
  for (let i = 0; i + 1 < back.length; i++) {
    const [mx, mz] = [(back[i][0] + back[i + 1][0]) / 2 - amph.x, (back[i][2] + back[i + 1][2]) / 2 - amph.z];
    const quad = [base[i], base[i + 1], back[i + 1], back[i]];
    face(out, 'rail', quad, tones.rust, [mx, 0, max(0, mz)]);
    face(out, 'rail', quad.map(([x, y, z]) => [x - mx * 0.004, y, z - max(0, mz) * 0.004]), tones.rust, [-mx, 0, -max(0, mz)]);
  }
}
function huts(out) {
  box(out, 'rail', [13.4, 8, -22.7], [21.2, 12, -19.2], tones.rust);
  face(out, 'rail', [[14.1, 9.7, -22.75], [20.5, 9.7, -22.75], [20.5, 11.5, -22.75], [14.1, 11.5, -22.75]], tones.dark, [0, 0, -1]);
  for (const [x, z, a, b] of [
    [29.7, 41, 2.3, 1.3],
    [36.9, 36, 1.7, 1.7],
    [42.2, 25, 1.3, 2.5],
  ]) {
    const y = land(x, z);
    box(out, 'wood', [x - a, y - 0.6, z - b], [x + a, y + 2.7, z + b], tones.kiosk);
  }
}

const blob = (x, y, z, r, sides, turn) =>
  Array.from({ length: sides }, (_, i) => {
    const a = turn + (i / sides) * 2 * PI;
    const q = r * (0.86 + 0.28 * chance(i, round(x * 10), round(z * 10)));
    return [x + cos(a) * q, y, z + sin(a) * q];
  });
function crown(out, x, z, rings, tip, color, floorY) {
  for (let k = 1; k < rings.length; k++) shell(out, 'leaf', x, z, rings[k - 1], rings[k], color);
  mound(out, 'leaf', [x, tip, z], rings.at(-1), color);
  if (floorY !== undefined)
    for (let i = 0; i < rings[0].length; i++)
      face(out, 'leaf', [[x, floorY, z], rings[0][i], rings[0][(i + 1) % rings[0].length]], color, [0, -1, 0]);
}
/** Trees stand in the planted beds, clear of the paths. */
const trees = (() => {
  const list = [];
  for (let i = -9; i <= 9; i++)
    for (let j = -9; j <= 9; j++) {
      const x = i * 5.2 + (chance(i, j, 1) - 0.5) * 3.8;
      const z = j * 5.2 + (chance(i, j, 2) - 0.5) * 3.8;
      const wood = woods.some((r) => inside(r, x, z));
      if (max(abs(x), abs(z)) > 45.5 || !(wood || wild(x, z))) continue;
      if (paths.some((line) => nearLine(line, x, z) < 1.9) || bench(x, z) < 10.6) continue;
      if (gates.some(({ from, to }) => nearLine([from, to], x, z) < 5.5)) continue;
      const kind = chance(i, j, 3);
      if (!wood && kind > 0.82) continue;
      const tall = 4.4 + chance(i, j, 4) * 4.8 + (wood ? 1 : 0);
      list.push({ x, z, tall, conifer: kind < 0.44, tone: floor(chance(i, j, 5) * 12), rank: chance(i, j, 6) });
    }
  return list.sort((a, b) => b.tall - a.tall);
})();
function tree(out, { x, z, tall, conifer, tone }, level, at) {
  const y = at(x, z) - 0.2;
  const sides = [3, 4, 5, 8][level];
  const color = conifer ? tones.conifer[tone % 3] : tones.broadleaf[tone % 4];
  if (level > 1) {
    const r = 0.13;
    const stem = [y, y + tall * (conifer ? 0.2 : 0.42)].map((h) => blob(x, h, z, r, 4, 0.4));
    shell(out, 'wood', x, z, stem[0], stem[1], tones.trunk);
  }
  if (conifer) {
    const tiers = level > 2 ? 3 : 1;
    for (let k = 0; k < tiers; k++) {
      const low = y + tall * ((level > 1 ? 0.12 : 0) + 0.24 * k);
      const high = tiers === 1 ? y + tall : y + tall * [0.56, 0.8, 1][k];
      const r = tall * 0.25 * [1, 0.78, 0.52][k];
      crown(out, x, z, [blob(x, low, z, r, sides, tone + k)], high, color, level > 1 ? low + 0.25 : undefined);
    }
    return;
  }
  const r = tall * 0.31;
  const at2 = (f, g) => blob(x, y + tall * f, z, r * g, sides, tone + f);
  const rings = level > 2 ? [at2(0.3, 0.55), at2(0.48, 1), at2(0.72, 0.92), at2(0.9, 0.5)] : level > 1 ? [at2(0.32, 0.6), at2(0.62, 1)] : level ? [at2(0, 0.4), at2(0.55, 1)] : [at2(0.05, 1)];
  crown(out, x, z, rings, y + tall, color, level > 1 ? y + tall * 0.27 : undefined);
}
/** Shrubs and grasses that hang over the rims, and the rusty fence behind them. */
function fringe(out, shape, level) {
  const { x, z } = shape;
  const count = level > 2 ? 24 : 8;
  const ring = potRing(shape, 1, 0.9, count);
  const outer = ([px, , pz]) => max(abs(px), abs(pz)) > 45.9;
  for (let i = 0; i < count; i++) {
    const p = ring[i];
    if (!outer(p)) continue;
    const pick = chance(i, round(x), round(z));
    const next = ring[(i + 1) % count];
    if (outer(next)) {
      const rails = level > 2 ? 3 : 0;
      const [dx, dz] = [next[0] - p[0], next[2] - p[2]];
      const l = hypot(dx, dz);
      const [nx, nz] = [p[0] + next[0] - 2 * x, p[2] + next[2] - 2 * z];
      for (let k = 0; k < rails; k++) {
        const t = (k + 0.5) / rails;
        const [cx, cy, cz] = [p[0] + dx * t, p[1] + (next[1] - p[1]) * t, p[2] + dz * t];
        const [ux, uz] = [(dx / l) * 0.045, (dz / l) * 0.045];
        for (const s of [1, -1]) {
          const [ox, oz] = [(nx / 9) * 0.02 * s, (nz / 9) * 0.02 * s];
          face(
            out,
            'rail',
            [
              [cx - ux + ox, cy - 0.3, cz - uz + oz],
              [cx + ux + ox, cy - 0.3, cz + uz + oz],
              [cx + ux + ox, cy + 1.05, cz + uz + oz],
              [cx - ux + ox, cy + 1.05, cz - uz + oz],
            ],
            tones.rust,
            [nx * s, 0, nz * s],
          );
        }
      }
      for (const s of [1, -1]) {
        const [ox, oz] = [(nx / 9) * 0.03 * s, (nz / 9) * 0.03 * s];
        face(
          out,
          'rail',
          [
            [p[0] + ox, p[1] + 0.98, p[2] + oz],
            [next[0] + ox, next[1] + 0.98, next[2] + oz],
            [next[0] + ox, next[1] + 1.12, next[2] + oz],
            [p[0] + ox, p[1] + 1.12, p[2] + oz],
          ],
          tones.rust,
          [nx * s, 0, nz * s],
        );
      }
    }
    if (pick > (level > 2 ? 0.66 : 0.62)) continue;
    const r = 0.65 + 0.75 * chance(i, round(z), 3);
    const [sx, sz] = [p[0] + (p[0] - x) * 0.05, p[2] + (p[2] - z) * 0.05];
    const color = tones.fringe[floor(chance(i, round(x), 4) * 5)];
    const sides = level > 2 ? 5 : 4;
    crown(out, sx, sz, [blob(sx, p[1] - 0.45, sz, r * 0.75, sides, i), blob(sx, p[1] + r * 0.45, sz, r, sides, i)], p[1] + r * 1.05, color);
  }
}

function sideOffsets(points, width) {
  const sides = points.slice(1).map((p, i) => {
    const [x, , z] = points[i];
    const [dx, dz] = [p[0] - x, p[2] - z];
    const length = hypot(dx, dz);
    return [dz / length, -dx / length];
  });
  return points.map((_, i) => {
    const a = sides[max(0, i - 1)];
    const b = sides[min(i, sides.length - 1)];
    const scale = width / (2 * (1 + a[0] * b[0] + a[1] * b[1]));
    return [(a[0] + b[0]) * scale, (a[1] + b[1]) * scale];
  });
}
function bridge(out, points, width, pilePairs, level) {
  const offsets = sideOffsets(points, width);
  const rim = (i, s, lift = 0, inset = 1) => [
    points[i][0] + s * inset * offsets[i][0],
    points[i][1] + lift,
    points[i][2] + s * inset * offsets[i][1],
  ];
  for (let i = 1; i < points.length; i++) {
    face(out, 'paving', [rim(i - 1, -1), rim(i, -1), rim(i, 1), rim(i - 1, 1)], tones.deck, [0, 1, 0]);
    if (!level) continue;
    face(out, 'concrete', [rim(i - 1, -1, -0.5), rim(i, -1, -0.5), rim(i, 1, -0.5), rim(i - 1, 1, -0.5)], tones.girder, [0, -1, 0]);
    for (const side of [-1, 1]) {
      const n = [offsets[i][0] * side, 0, offsets[i][1] * side];
      face(out, 'concrete', [rim(i - 1, side, -0.5), rim(i, side, -0.5), rim(i, side), rim(i - 1, side)], tones.girder, n);
      if (level < 2) continue;
      for (const [lift, h] of level > 2 ? [[1.02, 0.09], [0.7, 0.04], [0.45, 0.04], [0.2, 0.04]] : [[1.02, 0.09], [0.45, 0.06]])
        for (const s of [1, -1]) {
          const inset = 0.975 + s * 0.004;
          face(out, 'rail', [rim(i - 1, side, lift, inset), rim(i, side, lift, inset), rim(i, side, lift + h, inset), rim(i - 1, side, lift + h, inset)], tones.dark, n.map((v) => v * s));
        }
      const [a, b] = [rim(i - 1, side, 0, 0.975), rim(i, side, 0, 0.975)];
      const posts = ceil(hypot(b[0] - a[0], b[2] - a[2]) / (level > 2 ? 2.4 : 6));
      for (let k = 0; k < posts; k++) {
        const [x, y, z] = a.map((v, axis) => v + ((b[axis] - v) * k) / posts);
        box(out, 'rail', [x - 0.04, y, z - 0.04], [x + 0.04, y + 1.06, z + 0.04], tones.dark);
      }
    }
  }
  if (!level) return;
  const runs = points.slice(1).map((p, i) => hypot(p[0] - points[i][0], p[2] - points[i][2]));
  const length = runs.reduce((sum, run) => sum + run, 0);
  for (let index = 0; index < pilePairs; index += level > 1 ? 1 : 2) {
    let d = (length * (index + 0.56)) / (pilePairs + 0.2);
    let i = 0;
    while (d > runs[i] && i < runs.length - 1) d -= runs[i++];
    const [a, b] = [points[i], points[i + 1]];
    const [x, y, z] = a.map((v, axis) => v + ((b[axis] - v) * d) / runs[i]);
    const across = (width * 0.33) / runs[i];
    const [dx, dz] = [(b[2] - a[2]) * across, (a[0] - b[0]) * across];
    for (const s of [-1, 1])
      box(out, 'concrete', [x + dx * s - 0.36, -4.5, z + dz * s - 0.36], [x + dx * s + 0.36, y - 0.5, z + dz * s + 0.36], tones.girder);
    if (level > 2) {
      const [hx, hz] = [abs(dx) * 1.35 + 0.42, abs(dz) * 1.35 + 0.42];
      box(out, 'concrete', [x - hx, y - 1.1, z - hz], [x + hx, y - 0.48, z + hz], tones.girder);
    }
  }
}

function build(out, level) {
  const soil = ground(level);
  for (const p of [...corners, ...edge]) {
    const shape = potShape(p, soil.at);
    pot(out, shape, level, true);
    if (level > 1) fringe(out, shape, level);
  }
  for (const [i, p] of middle.entries())
    if (level > 1 || (level && i % 4 === 0)) pot(out, potShape(p, soil.at, true), level, false);
  terrain(out, level, soil);
  if (level > 1) {
    for (const line of paths) trail(out, line, 2.6, level > 2 ? 1.6 : 3.4, soil.at);
    huts(out);
  }
  if (level) amphitheater(out, level);
  bridge(out, southAccess, accessWidth.south, 10, level);
  bridge(out, northAccess, accessWidth.north, 13, level);
  for (const t of trees.slice(0, [20, 32, 52, 200][level])) tree(out, t, level, soil.at);
}
const ground2 = { ground: ['lawn', 'leaf'] };
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000, ...ground2 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000, ...ground2 });
export const buildStreet = outward((out) => build(out, 2), { maxTriangles: 16000, ...ground2 });
export const buildMaster = outward((out) => build(out, 3), ground2);
