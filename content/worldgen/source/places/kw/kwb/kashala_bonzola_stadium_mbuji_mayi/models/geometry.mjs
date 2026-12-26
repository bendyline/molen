/**
 * Stade Kashala Bonzola, Mbuji-Mayi: a low single-tier oval round a wide synthetic field, with one
 * deeper roofed stand on a long side. The outlines come from OpenStreetMap; seat colors, turf and
 * the sheet roof of the central stand from published text. No openly licensed photograph is known,
 * so heights, walls and gates are generic. Local -X is the central stand.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { abox, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  band,
  face,
  pitch,
  seats,
  steps,
  strut,
} from '../../../../../../../../packages/worldgen/scripts/stadium-level-kit.mjs';

export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.86 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.1, roughness: 0.62 },
  roof: { slot: 'roof', graph: 'metal_corrugated', metallic: 0.1, roughness: 0.7 },
  turf: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.96 },
  seat: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.8 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.32 },
};
const pale = rgb('cdc8bb');
const gray = rgb('a8a498');
const earth = rgb('a9917a');
const deep = rgb('4c4f4e');
const steel = rgb('b6bbb9');
const sheet = rgb('aab0ae');
const pane = ['42535a', '4d5e64'].map(rgb);
// The national colors: blue with a red and a yellow block in turn.
const tones = ['5b8fb5', '6496bb', 'b5534c', '5b8fb5', '6496bb', 'cfb45a'].map(rgb);

const FOOT = -3.8;
const RIM = 6.6;
// Two straight sides and two half ellipses: [half width, half length of the straight, end depth].
const INNER = [50.4, 52, 31.6];
const OUTER = [62.7, 55.6, 39.4];
const STAND = { x0: -77.6, x1: -61.6, z0: -18.9, z1: 24.2 };
const CELLS = 56;
const ring = ([hx, hz, end], y) => (s) => {
  const m = (((s % 1) + 1) % 1) * CELLS;
  if (m < 10) return [hx, y, hz - (2 * hz * m) / 10];
  if (m < 28) {
    const a = ((m - 10) / 18) * Math.PI;
    return [hx * Math.cos(a), y, -hz - end * Math.sin(a)];
  }
  if (m < 38) return [-hx, y, -hz + (2 * hz * (m - 28)) / 10];
  const a = ((m - 38) / 18) * Math.PI;
  return [-hx * Math.cos(a), y, hz + end * Math.sin(a)];
};
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const BACK = [61.6, 55.4, 38.4];
const rake = (t) => ring(mix(INNER, BACK, t), 1.4 + (RIM - 1 - 1.4) * t);
/** The central stand takes the place of the ring here (cells 31 to 35). */
const central = (m) => m > 31 && m < 35;

function bowl(out, n) {
  const every = [2, 1, 1][n];
  const cuts = [];
  for (let i = 0; i < CELLS; i += every) {
    cuts.push(i / CELLS);
    if (n === 2) cuts.push((i + 0.1) / CELLS);
  }
  cuts.push(1);
  const round = n === 2 ? steps(CELLS) : cuts;
  seats(out, {
    cuts,
    rows: [1, 2, 10][n],
    rake,
    slot: 'seat',
    stepped: n === 2,
    floor: gray,
    aisle: (i) => (n === 2 && i % 2 === 0 ? pale : undefined),
    color: (i, row, s) => tones[Math.floor((s * CELLS) / 2) % tones.length],
  });
  band(out, 'concrete', round, ring(INNER, 0.05), ring(INNER, n === 2 ? 2.3 : 1.4), pale, 'in');
  if (n === 2)
    band(out, 'concrete', round, ring(INNER, 2.3), ring(mix(INNER, OUTER, 0.018), 2.3), pale, 'up');
  if (n > 0) band(out, 'wall', round, ring(BACK, RIM - 1.1), ring(BACK, RIM), pale, 'in');
  band(out, 'wall', round, ring(BACK, n ? RIM : RIM - 1), ring(OUTER, RIM), pale, 'up');
  band(out, 'wall', round, ring(OUTER, FOOT), ring(OUTER, RIM), n === 2 ? gray : pale, 'out');
  if (n === 0) return;
  const proud = (d) => [OUTER[0] + d, OUTER[1], OUTER[2] + d];
  for (let i = 0; i < CELLS; i++) {
    if (central(i + 0.5) || central(i) || central(i + 1)) continue;
    const at = (a, b) => [(i + a) / CELLS, (i + b) / CELLS];
    if (i % 7 === 5)
      band(out, 'glass', at(0.25, 0.75), ring(proud(0.06), -0.3), ring(proud(0.06), 3), deep, 'out');
    if (n < 2) continue;
    const [a, b] = at(-0.05, 0.05);
    const [p, q] = [ring(proud(0.4), FOOT), ring(proud(0.4), RIM - 0.5)];
    const [u, v] = [ring(OUTER, FOOT), ring(OUTER, RIM - 0.5)];
    band(out, 'wall', [a, b], p, q, pale, 'out');
    band(out, 'wall', [a, b], v, q, pale, 'up');
    for (const [s, other] of [
      [a, b],
      [b, a],
    ])
      face(out, 'wall', [u(s), p(s), q(s), v(s)], pale, p(s).map((value, k) => value - p(other)[k]));
  }
}

function centralStand(out, n) {
  const { x0, x1, z0, z1 } = STAND;
  const top = 10.6;
  const front = 7;
  // A second flight of rows rises behind the ring to the back wall.
  abox(out, 'wall', [x0, FOOT, z0], [x0 + 1, top, z1], pale, { bottom: false });
  const rows = [1, 2, 7][n];
  const depth = x1 + 0.2 - (x0 + 1);
  for (let i = 0; i < rows; i++) {
    const [a, b] = [i / rows, (i + 1) / rows].map((t) => x1 + 0.2 - depth * t);
    const y = front + ((top - 1 - front) * (i + 1)) / rows;
    const low = i ? front + ((top - 1 - front) * i) / rows : RIM - 0.4;
    face(out, 'concrete', [[a, low, z0 + 0.5], [a, low, z1 - 0.5], [a, y, z1 - 0.5], [a, y, z0 + 0.5]], gray, [1, 0, 0]);
    const blocks = [1, 3, 6][n];
    for (let k = 0; k < blocks; k++) {
      const [p, q] = [k / blocks, (k + 1) / blocks].map((t) => z0 + 0.5 + (z1 - z0 - 1) * t);
      face(out, 'seat', [[a, y, p], [a, y, q], [b, y, q], [b, y, p]], tones[k % 2], [0, 1, 0]);
    }
  }
  for (const side of [-1, 1]) {
    const z = side < 0 ? z0 : z1;
    abox(out, 'wall', [x0 + 1, FOOT, Math.min(z, z - side * 0.5)], [x1 + 0.3, top - 0.4, Math.max(z, z - side * 0.5)], pale, { bottom: false });
  }
  // Doors and windows of the rooms below, on the street side.
  if (n > 0)
    for (let i = 0; i < 7; i++) {
      const z = z0 + 3.2 + i * 6.1;
      const [y0, y1] = i === 3 ? [-0.3, 3.2] : [1.2, 3];
      const pick = i === 3 ? deep : pane[i % 2];
      face(out, 'glass', [[x0 - 0.05, y0, z - 1.6], [x0 - 0.05, y0, z + 1.6], [x0 - 0.05, y1, z + 1.6], [x0 - 0.05, y1, z - 1.6]], pick, [-1, 0, 0]);
    }
  // A plain sheet roof on posts over the central stand.
  const corner = (x, z) => [x, 13.6 + (x - x0) * 0.06, z];
  const plan = [
    [x0 - 1, z0 - 1],
    [x0 - 1, z1 + 1],
    [x1 + 6, z1 + 1],
    [x1 + 6, z0 - 1],
  ].map(([x, z]) => corner(x, z));
  const drop = (p) => [p[0], p[1] - 0.4, p[2]];
  face(out, 'roof', plan, sheet, [0, 1, 0]);
  face(out, 'roof', plan.map(drop), sheet, [0, -1, 0]);
  for (let k = 0; k < 4; k++) {
    const [a, b] = [plan[k], plan[(k + 1) % 4]];
    face(out, 'metal', [a, b, drop(b), drop(a)], steel, [[-1, 0, 0], [0, 0, 1], [1, 0, 0], [0, 0, -1]][k]);
  }
  const posts = [3, 4, 6][n];
  for (let i = 0; i < posts; i++) {
    const z = z0 + 0.6 + ((z1 - z0 - 1.2) * i) / (posts - 1);
    for (const [x, y] of [
      [x0 + 0.6, top - 0.2],
      [x1 + 1.2, RIM - 1.4],
    ])
      strut(out, 'metal', [x, y, z], [x, corner(x, z)[1] - 0.3, z], 0.35, 0.35, steel);
  }
}

function ground(out, n) {
  // Bare ground between the turf and the front wall.
  const round = [28, 56, 56][n];
  const cuts = steps(round);
  const flat = ring(INNER, 0.3);
  for (let i = 1; i < cuts.length; i++) {
    const [a, b] = [flat(cuts[i - 1]), flat(cuts[i])];
    if (Math.abs(a[2] + b[2]) < 2 * INNER[1]) continue;
    const foot = (p) => [p[0], 0.3, Math.sign(a[2] + b[2]) * (INNER[1] - 0.2)];
    face(out, 'turf', [foot(a), foot(b), b, a], earth, [0, 1, 0]);
  }
  const [x, z] = [INNER[0], INNER[1] - 0.2];
  face(out, 'turf', [[-x, 0.3, -z], [x, 0.3, -z], [x, 0.3, z], [-x, 0.3, z]], earth, [0, 1, 0]);
  pitch(out, n, {
    y: 0.42,
    half: [34, 50.4],
    apron: [40.2, 53],
    grass: [rgb('5f8247'), rgb('678b4d')],
    surround: rgb('5a7b44'),
    depth: 0.14,
    marks: 'metal',
    frames: 'metal',
  });
}

function build(out, n) {
  ground(out, n);
  bowl(out, n);
  centralStand(out, n);
}
export const buildSkyline = layered((out) => build(out, 0));
export const buildDistrict = layered((out) => build(out, 1));
export const buildMaster = layered((out) => build(out, 2));
