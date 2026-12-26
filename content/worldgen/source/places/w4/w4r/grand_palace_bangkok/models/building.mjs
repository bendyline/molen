/**
 * The Grand Palace in Bangkok: the crenellated city wall with its forts and white gates, the Temple of
 * the Emerald Buddha in its painted cloister (Ubosot, golden chedi, Phra Mondop, Prasat Phra Thep Bidon,
 * Viharn Yod, library and mausoleum, eight prangs), and the halls of the outer and middle courts: the
 * European front of Chakri Maha Prasat under three Thai spires, Dusit Maha Prasat, the Maha Monthien
 * group, Boromphiman, Siwalai and Suthaisawan.
 *
 * Frame (footprint.json): +X runs east by north along the ordination hall, +Z to the south; visitors
 * come from -Z. Plans are the mapped ones. Heights are measured in one photograph whose camera was
 * solved against the plan (see reference-observations.json). One recipe draws four levels: 0 skyline,
 * 1 district, 2 street, 3 closeup. The parts are in thai.mjs and palace.mjs.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { FLOOR, GOLD, GROUND, OLD, WHITE, abox, at, block, cross, crown, extrude, facade, fbox, fort, galleries, gate, hall, lathe, prang, quad4, rgb, roofAt, scrollGate, tri, trident, wallRun } from './palace.mjs';
import { PLANS, flight, peristyle, roofLength, skirt, stack } from './thai.mjs';

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  porcelain: { slot: 'wall', graph: 'tile_mosaic', roughness: 0.6 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.55 },
  gold: { slot: 'trim', graph: 'metal_painted', roughness: 0.42, metallic: 0.35 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.85 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.92 },
};

const GREEN = rgb('3f7350'),
  ORANGE = rgb('c9622b'),
  RED = rgb('b2472c'),
  PAVE = rgb('aba598'),
  SPIRE = [rgb('b89a56'), rgb('7a6034'), rgb('cba24a')],
  Z = [0, 1];
const base = {
  trim: rgb('ebe8df'),
  trimSlot: 'plaster',
  soffit: rgb('8a3a2a'),
  barge: rgb('c1933c'),
  bargeSlot: 'gold',
  pediment: rgb('96682a'),
  relief: rgb('cfa34a'),
  pedimentSlot: 'gold',
  wall: rgb('ebe8df'),
  shutter: rgb('3b3226'),
  frame: rgb('bd9243'),
  frameSlot: 'gold',
  base: rgb('d9d5ca'),
};
/** Roof colours: field, border and the tone they make from afar. */
const roof = (field, border, distant, more) => ({ ...base, field, border, flat: distant ?? field, ...more });
const L = {
  ubosot: roof(rgb('27324f'), rgb('c26a2b'), rgb('4d4147'), { wall: rgb('a98a4c'), shutter: rgb('4a2d1c') }),
  thep: roof(RED, GREEN, rgb('8f5236'), { wall: rgb('7f86a3'), shutter: rgb('5d4a2c') }),
  nak: roof(rgb('9c3a2a'), rgb('45704f'), rgb('8a4632')),
  library: roof(rgb('d48c2a'), rgb('9a3d28'), rgb('bd7429')),
  yod: roof(rgb('8d9489'), rgb('b9b7a8'), rgb('9aa096'), { wall: rgb('c9cac0'), barge: rgb('a8a897'), bargeSlot: 'porcelain', pediment: rgb('9b9a86') }),
  cloister: roof(rgb('b04c2e'), rgb('43674d'), rgb('9d4f33')),
  sala: roof(rgb('2f3a55'), rgb('b4482e'), rgb('8b4338')),
  chakri: roof(rgb('cc5c28'), rgb('4b7a52'), rgb('b85c30')),
  dusit: roof(rgb('36704c'), rgb('bd4c2d'), rgb('5a6843')),
  monthien: roof(rgb('2f7450'), rgb('c8682f'), rgb('56704a')),
  red: roof(rgb('b85236'), rgb('dcd7ca'), rgb('b05a41')),
  siwalai: roof(rgb('ad4a2f'), GREEN, rgb('8d5439')),
  blue: roof(rgb('2f3c5c'), rgb('c8682f'), rgb('54444a')),
  garden: roof(rgb('c8642c'), rgb('3a4668'), rgb('a65f38')),
  aphorn: roof(rgb('cdbf9d'), rgb('b99a55'), rgb('c4b28c'), { wall: rgb('b98f45') }),
  slate: roof(rgb('767a7d'), rgb('8a8d8f'), rgb('7b7f82')),
};
const EURO = { wall: rgb('ddd8ca'), shutter: rgb('4c5a66'), frame: rgb('efece3') };
const RUSTIC = rgb('8c7564');

// ---------------------------------------------------------------------------------- walls, forts, gates

const N1 = [-172.2, -182.7],
  N2 = [-68.1, -180.4],
  N3 = [83.4, -176.1];
// [points of a run, gap between merlons at the closest level]
const RUNS = [
  [[[-249.5, -184], N1, N2, [-46.9, -180]], 1.85],
  [[[-31.2, -179.3], N3, [164.6, -173.9]], 1.85],
  [[[170.4, -168.6], [176.3, -107.2], [183.5, -36.5]], 1.85],
  [[[185.4, -21.85], [195.1, 74.3]], 1.85],
  [[[196.3, 89.4], [199.1, 118.5], [200, 127.7]], 1.85],
  [[[205.9, 183.9], [206.7, 194.1], [215, 291.6]], 2.4],
  [[[214.5, 304.2], [218.2, 343], [53.6, 384.1]], 2.4],
  [[[38.2, 387.8], [-133.7, 432.2], [-139.6, 420.4], [-182.6, 334], [-191.2, 313.6], [-215.9, 181.2], [-228.8, 111.5]], 2.4],
  [[[-233.4, 78.1], [-237.6, 26.7]], 1.85],
  [[[-237.6, 26.7], [-246.3, -89.6]], 1.85],
  [[[-248.5, -128], [-252.3, -177.7], [-249.5, -184]], 1.85],
];
const RUNS_FAR = [[[-251, -184], [170, -173.5]], [[176, -173], [206.5, 190]], [[206.5, 190], [218.2, 343]], [[218.2, 343], [-133.7, 432.2]], [[-133.7, 432.2], [-190, 316]], [[-190, 316], [-229, 105]], [[-229, 105], [-251, -184]]];
const FORTS = [
  [[[-31.2, -179.2], [-46.9, -180], [-46.3, -184.6], [-42.7, -187.3], [-35.7, -187.2], [-31.6, -182.9]], [1, 2, 3, 4, 5]],
  [[[170.4, -168.6], [164.5, -173.8], [166.4, -181], [172.8, -182.4], [178.9, -176.6], [177.4, -170.2]], [0, 1, 2, 3, 4, 5]],
  [[[183.5, -36.3], [190, -33.7], [191.1, -26.1], [185.3, -21.7]], [0, 1, 2]],
  [[[195.1, 74.3], [199.2, 74], [203.9, 77.7], [204.7, 84.7], [201, 88.6], [196.3, 89.5]], [0, 1, 2, 3, 4]],
  [[[215, 291.85], [223.1, 293.1], [225.4, 299.8], [220.4, 305.4], [214.5, 304.2]], [0, 1, 2, 3]],
  [[[53.6, 384.1], [55.1, 389.4], [39.7, 393.5], [38.2, 387.8]], [0, 1, 2]],
  [[[-229.5, 108.1], [-234.5, 109], [-236.8, 96.7], [-231.2, 96.1]], [0, 1, 2]],
  [[[-231.8, 90.6], [-237.6, 90.9], [-239, 78.6], [-233.5, 78]], [0, 1, 2]],
  [[[-240, -91], [-252.2, -89.3], [-255.4, -127.1], [-242.6, -127.9]], [0, 1, 2]],
];
const GATES = [
  [N2, [-104.1, -2.3]],
  [N3, [-81, -2.2]],
  [[176.3, -107.2], [-6.5, -60]],
  [[199.1, 118.5], [-2, -20]],
  [[206.7, 194.1], [-4, -50]],
];
const SCROLLS = [
  [N1, [-104, -2.3]],
  [[-231.5, 93.2], [0.6, 5.5]],
  [[-237.6, 26.7], [6, 80]],
];
const isGate = ([x, z]) => [...GATES, ...SCROLLS].some(([p]) => Math.hypot(p[0] - x, p[1] - z) < 0.1);
/** A run of the wall stops inside the piers of the gate it meets. */
const short = (a, b) => {
  if (!isGate(a)) return a;
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return a.map((c, i) => c + ((b[i] - c) * 2.7) / l);
};
function enclosure(out, d) {
  if (d === 0) {
    for (const [a, b] of RUNS_FAR) wallRun(out, a, b, 0);
  } else
    for (const [points, gap] of RUNS)
      for (let i = 0; i + 1 < points.length; i++) wallRun(out, short(points[i], points[i + 1]), short(points[i + 1], points[i]), d, d === 2 ? (gap > 2 ? 0 : 4.4) : gap);
  for (const [ring, edges] of FORTS) fort(out, ring, edges, d);
  for (const [p, along] of GATES) gate(out, facade(p, along), d);
  for (const [p, along] of SCROLLS) scrollGate(out, facade(p, along), d);
}

// ---------------------------------------------------------------------------------- the temple

// Corners of the cloister, counterclockwise from the south west: outer edge and the edge to the court.
const RING = [
  [[31.2, -12.8], [34.6, -19.2]],
  [[141.9, -18.1], [134.2, -23.4]],
  [[135.8, -82], [128.1, -87.6]],
  [[154.5, -84.3], [146.8, -89.8]],
  [[149.3, -126], [143.6, -119.4]],
  [[130, -124.5], [124, -117.7]],
  [[127.1, -162], [121.3, -156.1]],
  [[21.6, -160.1], [27, -155.7]],
  [[21.3, -125.5], [26.8, -117.7]],
  [[13.1, -125.3], [19.4, -118]],
  [[14.5, -77], [20.5, -84.8]],
  [[23.3, -76.3], [28.5, -84.4]],
  [[25.9, -28.3], [29.8, -35.5]],
  [[30.8, -28.4], [34.4, -35.6]],
];
const DECK = 2.8;
function cloister(out, d) {
  const O = RING.map(([o]) => o),
    I = RING.map(([, i]) => i);
  galleries(out, O, I, { eave: 3.9, ridge: 6.3, wall: rgb('9a7f58') }, d, L.cloister);
  if (d === 0) {
    for (const [x, z, X, Z1] of [[25, -157.5, 124.5, -121.5], [17, -121.5, 147, -86], [28.5, -86, 131.5, -20]]) quad4(out, 'stone', [x, FLOOR, Z1], [X, FLOOR, Z1], [X, FLOOR, z], [x, FLOOR, z], PAVE);
    return;
  }
  extrude(out, 'stone', RING.map(([o, i]) => o.map((c, k) => c + (i[k] - c) * 0.3)), GROUND, FLOOR, PAVE);
  // Gate halls set across the galleries: the western porch, then the smaller ones.
  const porch = { base: 0.5, eave: 4.6, steps: 1, stepIn: 1.6, stepDown: 0.7, doors: 1, head: 3.6, porch: 0.6, chofa: 1.5, wide: 2 };
  cross(out, at(24.6, -103.6, Z), { ...porch, plain: true, arms: [[6.8, 2.6, [[0, 10.2, 2.2, 7], [2, 6.7, 3.8, 5.2]]], [4.6, 2.2, [[0, 10.4, 2.2, 7.2], [2, 6.9, 3.6, 5.3]]]] }, d, L.cloister);
  if (d > 1) for (const [x, z, along] of [[124.2, -159, Z], [134, -121.6, Z], [150.3, -105, [1, 0]], [136.5, -52.5, [1, 0]], [84, -18.5, Z], [27.2, -56, [1, 0]]])
    hall(out, at(x, z, along), { ...porch, length: 9.6, wallHalf: 2.3, slabs: [[0, 9.2, 2.1, 6.2], [1.9, 5.9, 3.5, 4.7]], plain: true, steps: d > 2 ? 1 : 0 }, d, L.cloister);
  if (d < 3) return;
  // Demon guardians in pairs inside the gates.
  const skins = ['5d8a5f', 'c9c5b6', '8a3f35', '4f6f93', '7d8f5a', 'b58a4a'].map(rgb);
  [[31.5, -99.5], [31.5, -108], [38.5, -22], [48, -22], [126.2, -52], [126.2, -46], [80, -26 - 6], [118, -152], [126, -112], [126, -97]].forEach(([x, z], i) => giant(out, x, z, skins[i % 6], d));
}
function giant(out, x, z, skin, d) {
  const y = 1.2,
    n = d === 3 ? 6 : 4;
  abox(out, 'stone', [x - 0.9, 0, z - 0.9], [x + 0.9, y, z + 0.9], OLD, { bottom: false });
  lathe(out, 'porcelain', [x, z], [[y, 0.75, 0.75], [y + 1.7, 0.85, 0.85], [y + 2.3, 0.6, 0.6], [y + 3.5, 0.85, 0.7], [y + 4, 0.32, 0.32], [y + 4.7, 0.42, 0.42]], n, skin, { capTop: false });
  lathe(out, 'gold', [x, z], [[y + 4.7, 0.5, 0.5], [y + 5.1, 0.3, 0.3], [y + 6, 0, 0]], n, GOLD, { capTop: false });
}

function ubosot(out, d) {
  hall(
    out,
    at(80.25, -51.1),
    {
      length: 60.6,
      base: 1.9,
      eave: 9.6,
      slabs: [[0, 24.6, 5.2, 17.4], [5, 17, 8.2, 13.6], [8, 13.2, 10.9, 10.9], [10.7, 10.5, 13.9, 8.6]],
      steps: 2,
      stepIn: 5.2,
      stepDown: 1.1,
      windows: 7,
      doors: 3,
      wallHalf: 7.4,
      head: 5.4,
      sill: 1.4,
      wide: 1.7,
      porch: 8.5,
      chofa: 3,
      columns: { a: 28.3, b: 12, n: d === 3 ? 13 : 9, m: 6, r: 0.5, end: 7.5, look: { ...L.ubosot, wall: rgb('b39a63') }, simple: true },
      colonnade: true,
      skirts: { out: 6.2, y: 13, fall: 6, tiers: 3 },
    },
    d,
    L.ubosot,
  );
  if (d < 1) return;
  // The gilded wall of the hall and the twelve small salas round it.
  const S = [[47.8, -72.2, 0], [67.2, -71.9, 0], [90.2, -71.5, 0], [108.8, -72, 0], [108.6, -30.4, 0], [89.8, -29.8, 0], [67.4, -29.8, 0], [49.1, -29.6, 0], [44.4, -57.2, 1], [44.4, -44.1, 1], [119.9, -42.2, 1], [37.4, -42.5, 1], [37.7, -59.2, 1], [119.9, -59.4, 1]];
  for (const [x, z, k] of S) {
    const F = at(x, z, k ? Z : [1, 0]);
    if (d > 2) abox(out, 'stone', [x - (k ? 1.9 : 3.5), 0, z - (k ? 3.5 : 1.9)], [x + (k ? 1.9 : 3.5), 0.9, z + (k ? 3.5 : 1.9)], base.base, { bottom: false });
    if (d < 3) abox(out, 'plaster', [x - (k ? 1.3 : 2.8), 0, z - (k ? 2.8 : 1.3)], [x + (k ? 1.3 : 2.8), 4.2, z + (k ? 2.8 : 1.3)], OLD, { bottom: false });
    else peristyle(out, F, 2.9, 1.4, 3, 2, 0.9, 4.2, 0.18, base, 2);
    roofLength(out, F, -4.1, 4.1, d === 3 ? [[0, 6.9, 1.4, 5], [1.3, 4.8, 2.4, 3.9]] : [[0, 6.9, 2.3, 4]], L.sala, d - 1, { chofa: 1.3 });
  }
}

function upperTerrace(out, d) {
  // The raised terrace of the chedi, the Mondop and the Prasat, with the bump of the model of Angkor.
  const T = [[31.5, -118.5], [37.5, -118.5], [37.5, -122], [62, -122], [62, -130.2], [80.5, -130.2], [80.5, -125.5], [121.3, -125.5], [121.3, -116.5], [123.2, -116.5], [123.2, -84], [37.5, -84], [37.5, -87.5], [31.5, -87.5]];
  if (d) extrude(out, 'stone', T, 0, DECK, rgb('cfcbbf'), { topColor: PAVE });
  else abox(out, 'stone', [33, 0, -124], [122.3, DECK, -84], PAVE, { bottom: false });
  // The golden chedi.
  const c = [48.4, -101.85],
    n = [6, 8, 12, 24][d];
  const r = (y, w) => [y, w, w];
  if (d < 2) lathe(out, 'gold', c, d ? [r(DECK, 7.8), r(8.4, 5.6), r(15, 4.7), r(17.6, 3.2), r(19.7, 3.6), r(21, 2.7), r(33.8, 0.7), r(40.9, 0)] : [r(0, 7.6), r(9, 5.4), r(16, 4.4), r(21, 2.9), r(40.9, 0)], n, GOLD, { capTop: false });
  else {
    const steps = d === 3 ? [r(DECK, 7.9), r(3.9, 7.9), r(4.1, 7.2), r(5.6, 7.1), r(5.8, 6.6), r(7.1, 6.4), r(7.3, 5.9), r(8.4, 5.7), r(8.7, 5.1), r(10.2, 4.75), r(14, 4.55), r(16.2, 4.15), r(17.2, 3.5), r(17.7, 2.6)] : [r(DECK, 7.8), r(4, 7.6), r(8.4, 5.6), r(10, 4.8), r(15, 4.5), r(17.6, 2.8)];
    lathe(out, 'gold', c, steps, n, GOLD, { capTop: false });
    stack(out, 'gold', c, PLANS.plain, [[17.4, 2.9, GOLD], [17.9, 3.15, GOLD], [18.1, 2.9, GOLD], [19.2, 2.9, GOLD], [19.75, 3.3, GOLD]]);
    const rings = [r(19.7, 2.2), r(20.9, 2.2)],
      k = d === 3 ? 10 : 4;
    for (let i = 0; i < k; i++) {
      const w = 3.1 - (2.4 * i) / k,
        y = 21 + (12.8 * i) / k,
        h = 12.8 / k;
      rings.push(r(y + h * 0.25, w), r(y + h * 0.95, w * 0.82));
    }
    rings.push(r(34, 0.62), r(40, 0.14), r(40.4, 0.3), r(41, 0));
    lathe(out, 'gold', c, rings, d === 3 ? 12 : 8, GOLD, { capTop: false });
    // Four small porches at the feet of the bell.
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const F = facade([c[0] + a * 7.4, c[1] + b * 7.4], [b, -a]);
      fbox(out, 'gold', F, -1.4, 1.4, DECK, 7.4, -2, 0.5, GOLD);
      roofLength(out, facade([c[0] + a * 6, c[1] + b * 6], [a, b]), -1.5, 2.6, [[0, 10, 2, 7.2]], { ...L.cloister, field: null, border: GOLD, trim: GOLD, trimSlot: 'gold', barge: GOLD }, 1);
      if (d === 3) quad4(out, 'wood', F.P(-0.6, DECK, 0.58), F.P(0.6, DECK, 0.58), F.P(0.6, 5.8, 0.58), F.P(-0.6, 5.8, 0.58), rgb('5d3f1c'));
    }
  }
  // Phra Mondop: twenty pillars under a pyramid of seven storeys.
  const M = [69.55, -100.65],
    tones = [rgb('70764f'), rgb('4b4c36'), rgb('b18f45')];
  if (d === 0) stack(out, 'gold', M, PLANS.plain, [[0, 6.2, rgb('8c7a4a')], [13.2, 6.2, rgb('8c7a4a')], [13.3, 7.3, tones[1]], [20.3, 3.2, tones[0]], [29.7, 1.1, tones[0]], [41.7, 0, tones[2]]], { cap: false });
  else {
    abox(out, 'stone', [M[0] - 7.2, DECK - 0.1, M[1] - 7.2], [M[0] + 7.2, 4.9, M[1] + 7.2], rgb('d8d4c8'), { bottom: false });
    abox(out, 'gold', [M[0] - 4.6, 4.8, M[1] - 4.6], [M[0] + 4.6, 13.4, M[1] + 4.6], rgb('8a7740'), { bottom: false });
    peristyle(out, at(...M), 6.4, 6.4, d === 1 ? 2 : 6, d === 1 ? 2 : 6, 4.9, 13.3, 0.42, { ...base, wall: rgb('a89560') }, d === 3 ? 2 : d);
    crown(out, 'gold', M, [13.2, 29.7, 41.7], [7.3, 1.15], tones, d, { n: 7, waist: 1.85 });
    if (d > 1) quad4(out, 'gold', ...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [M[0] + a * 6.27, 13.2, M[1] + b * 6.27]), tones[1]);
    if (d === 3)
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const F = facade([M[0] + a * 4.66, M[1] + b * 4.66], [b, -a]);
        quad4(out, 'wood', F.P(-1, 5, 0.05), F.P(1, 5, 0.05), F.P(1, 9.2, 0.05), F.P(-1, 9.2, 0.05), rgb('33302a'));
        tri(out, 'gold', F.P(-1.7, 9.2, 0.15), F.P(1.7, 9.2, 0.15), F.P(0, 12.6, 0.1), GOLD);
        flight(out, 'stone', facade([M[0] + a * 7.2, M[1] + b * 7.2], [b, -a]), 1.6, { foot: 2.6, head: 0, y: DECK, Y: 4.9, step: 0.3, tread: OLD, cheek: WHITE, d: 2 });
      }
  }
  thepBidon(out, d);
  // The gilded pair, the model of Angkor Wat and the porcelain chedis.
  for (const p of [[117.7, -87.3], [116.2, -120.1]]) {
    if (d < 2) stack(out, 'gold', p, PLANS.plain, [[0, 4.1, GOLD], [12.6, 1.5, GOLD], [25, 0, GOLD]], { cap: false });
    else {
      const rows = [[DECK, 4.3, GOLD], [4, 4.3, rgb('a87f2b')]],
        k = d === 3 ? 5 : 3;
      for (let i = 0; i < k; i++) {
        const w = 3.9 - (2.2 * i) / k,
          y = 4 + (8.6 * i) / k,
          h = 8.6 / k;
        rows.push([y + h * 0.65, w * 0.95, GOLD], [y + h, w * 1.04, rgb('dcae48')]);
      }
      rows.push([13.2, 1.45, GOLD], [15.4, 1.0, GOLD], [15.8, 1.25, GOLD]);
      for (let i = 0; i < (d === 3 ? 4 : 1); i++) rows.push([16.4 + i, 0.62 - i * 0.08, GOLD], [16.7 + i, 0.85 - i * 0.1, GOLD]);
      rows.push([20.4, 0.24, GOLD], [25.2, 0, GOLD]);
      stack(out, 'gold', p, d === 3 ? PLANS.square : PLANS.octagon, rows, { cap: false });
    }
  }
  if (d < 2) return;
  for (const p of [[35.2, -109.5], [41.3, -114.7], [35.3, -94.5], [41.2, -88.6]]) stack(out, 'porcelain', p, d > 1 ? PLANS.octagon : PLANS.plain, [[DECK, 1.7, WHITE], [4.2, 1.5, OLD], [6.6, 0.7, WHITE], [11, 0, OLD]], { cap: false });
  const A = [71.3, -122.4];
  for (const [w, h] of [[6.4, 0.7], [4.6, 1.3], [2.6, 2.1]]) abox(out, 'stone', [A[0] - w, DECK - 0.1, A[1] - w], [A[0] + w, DECK + h, A[1] + w], rgb('8d8a80'), { bottom: false });
  for (const [a, b, h] of [[0, 0, 4.4], [2, 2, 3.3], [-2, 2, 3.3], [2, -2, 3.3], [-2, -2, 3.3]]) stack(out, 'stone', [A[0] + a, A[1] + b], PLANS.pillar, [[DECK + 2, 0.7, rgb('8d8a80')], [DECK + h * 0.7, 0.62, rgb('8d8a80')], [DECK + h, 0, rgb('9a968b')]], { cap: false });
  for (const [x, z, a, h] of [[31.5, -103, [0, -1], 2.4], [69.5, -84, [1, 0], 2.4], [94.3, -84, [1, 0], 2.6], [123.2, -101.5, [0, -1], 2.4]]) flight(out, 'stone', facade([x, z], a), h, { foot: 4, head: 0, y: FLOOR, Y: DECK, step: 0.35, tread: OLD, cheek: WHITE, d });
}

function thepBidon(out, d) {
  // Four telescoped arms on tall fluted columns, and the green prang over the crossing.
  const c = [94.8, -101.9],
    slabs = [[0, 23, 3.9, 17.9], [3.7, 17.5, 6.3, 15.2], [6.1, 14.8, 8.9, 13.3]];
  cross(
    out,
    at(...c),
    {
      base: 4.1,
      foot: DECK - 0.1,
      eave: 10.4,
      steps: 2,
      stepIn: 3.4,
      stepDown: 1.2,
      doors: 1,
      head: 5,
      wide: 1.9,
      porch: 3.4,
      chofa: 2.2,
      both: true,
      arms: [
        [16.9, 4.4, slabs, 2, { columns: { a: 15.6, b: 6.4, n: 7, m: 4, r: 0.42, look: { ...L.thep, wall: rgb('b8ad8d') }, simple: true } }],
        [16.1, 6, slabs, 0, { columns: { a: 14.8, b: 8, n: 6, m: 4, r: 0.42, look: { ...L.thep, wall: rgb('b8ad8d') }, simple: true } }],
      ],
    },
    d,
    L.thep,
  );
  const G = rgb('5f7f55'),
    P = rgb('c3bf9c'),
    Q = rgb('8d9b72');
  if (d === 0) stack(out, 'porcelain', c, PLANS.plain, [[15, 2.4, P], [28, 2, G], [37, 1, Q], [40.9, 0, GOLD]], { cap: false });
  else {
    const rows = [[14, 2.5, rgb('9a5a3a')], [20.4, 2.45, rgb('9a5a3a')], [21.2, 2.9, P]];
    const k = d === 3 ? 4 : d;
    for (let i = 0; i < k; i++) {
      const y = 21.2 + (5.2 * i) / k,
        w = 2.75 - (0.5 * i) / k;
      rows.push([y + (3.4 / k), w * 0.92, i % 2 ? Q : G], [y + 5.2 / k, w * 1.03, P]);
    }
    const m = d === 3 ? 6 : d === 2 ? 3 : 1;
    for (let i = 0; i < m; i++) {
      const y = 26.6 + (9.2 * i) / m,
        w = 2.05 - 0.75 * Math.pow((i + 1) / m, 1.5);
      if (d === 1) rows.push([y + 9.2, w, G]);
      else rows.push([y + (9.2 / m) * 0.72, w * 1.02, i % 2 ? Q : G], [y + 9.2 / m, w * 1.1, P]);
    }
    rows.push([37.3, 0.8, Q], [38.2, 0.12, P]);
    stack(out, 'porcelain', c, d === 3 ? PLANS.square : PLANS.octagon, rows, { cap: false });
    trident(out, c, 37.9, 41, d);
    if (d === 3)
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const F = facade([c[0] + a * 2.7, c[1] + b * 2.7], [b, -a]);
        fbox(out, 'gold', F, -0.9, 0.9, 21.4, 24.4, -0.6, 0.3, rgb('b99a4c'));
        tri(out, 'gold', F.P(-1.2, 24.4, 0.36), F.P(1.2, 24.4, 0.36), F.P(0, 27, 0.1), GOLD);
      }
  }
}

const PRANGS = [
  [[134.6, -151.4], 'e6e4da'],
  [[136.3, -131.8], 'a9b9c6'],
  [[136.2, -113.8], 'd8bfb9'],
  [[138.5, -94.2], 'a8bca2'],
  [[141.5, -77], 'a9aaa9'],
  [[143.2, -58.9], 'a3bfc6'],
  [[145.6, -44.6], 'c39a8f'],
  [[147.5, -25.9], 'd6c793'],
];
function northHalls(out, d) {
  hall(out, at(42.6, -146.4), { length: 26, base: 1.4, eave: 7.4, slabs: [[0, 18.6, 3.7, 12.6], [3.5, 12.2, 5.6, 9.7], [5.4, 9.4, 7.3, 7.9]], steps: 1, stepIn: 3.6, stepDown: 1, windows: 5, wallHalf: 5, chofa: 2.2, head: 4.4, sill: 1.3, wide: 1.4 }, d, L.nak);
  hall(out, at(103.4, -143.7, [33, -1.45]), { length: 34.4, base: 1.4, eave: 7.9, slabs: [[0, 17.4, 4.3, 12.2], [4.1, 11.8, 6.7, 9.9], [6.4, 9.6, 9.3, 8.1]], steps: 1, stepIn: 4.4, stepDown: 1, windows: 5, wallHalf: 5.6, porch: 4, chofa: 2.2, head: 4.4, sill: 1.3, wide: 1.4, columns: { a: 15.4, b: 7.9, n: 8, m: 5, r: 0.36, simple: true } }, d, L.library);
  // Viharn Yod, all porcelain, with its thorny crown.
  const c = [72.5, -139.9],
    grey = [rgb('a4a897'), rgb('6f7568'), rgb('b9b59a')];
  cross(out, at(...c, Z), { base: 1.4, eave: 6.3, steps: 1, stepIn: 2.4, stepDown: 0.9, chofa: 1.6, head: 3.8, wide: 1.4, arms: [[10.2, 3.9, [[0, 13.4, 3, 9.4], [2.8, 9.1, 5.3, 6.9]], 3], [6.6, 3.3, [[0, 13.4, 3, 9.4], [2.8, 9.1, 4.9, 7.1]]]] }, d, L.yod);
  crown(out, 'porcelain', c, [12, 18.4, 25.2], [3.4, 0.95], grey, d, { n: 6 });
  PRANGS.forEach(([p, tint]) => prang(out, p, 4.75, 16.8, rgb(tint), d));
  if (d < 1) return;
  // The Gandhara chapel with its prang, and the belfry.
  const k = [127.3, -29.6];
  cross(out, at(...k), { base: 0.9, eave: 5.2, steps: 0, chofa: 1.4, head: 3.4, wide: 1.3, porch: 0.9, plain: true, arms: [[5.6, 3.2, [[0, 10.4, 2.1, 7.2], [1.9, 6.9, 4.4, 5.4]], 2], [9, 1.7, [[0, 9.8, 1.9, 6.9], [1.7, 6.6, 3, 5.4]]]] }, d, L.blue);
  crown(out, 'porcelain', k, [9.4, 14.2, 17.6], [2, 1], [rgb('7a8a86'), rgb('b8ad8d'), GOLD], d, { n: 4, bell: 0.4, plan: d === 3 ? PLANS.pillar : undefined });
  const b = [80.6, -26.5];
  stack(out, 'porcelain', b, d === 3 ? PLANS.octagon : PLANS.plain, [[GROUND, 3, WHITE], [1.2, 3, WHITE], [1.3, 2.4, rgb('9fb0b5')], [4.6, 1.9, rgb('9fb0b5')], [4.9, 2.2, WHITE]]);
  if (d > 1) for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) abox(out, 'porcelain', [b[0] + x * 1.35 - 0.3, 4.8, b[1] + z * 1.35 - 0.3], [b[0] + x * 1.35 + 0.3, 8.4, b[1] + z * 1.35 + 0.3], rgb('b9c0bb'), { bottom: false });
  else abox(out, 'porcelain', [b[0] - 1.6, 4.8, b[1] - 1.85], [b[0] + 1.6, 8.4, b[1] + 1.85], rgb('b9c0bb'), { bottom: false });
  crown(out, 'porcelain', b, [8.3, 11.8, 16.4], [2.2, 0.6], [rgb('b8b48f'), rgb('7f8b78'), GOLD], d, { n: 4, plan: d === 3 ? PLANS.pillar : undefined });
  if (d > 1) quad4(out, 'porcelain', [b[0] - 1.9, 8.32, b[1] - 1.9], [b[0] + 1.9, 8.32, b[1] - 1.9], [b[0] + 1.9, 8.32, b[1] + 1.9], [b[0] - 1.9, 8.32, b[1] + 1.9], OLD);
}

// ---------------------------------------------------------------------------------- Chakri Maha Prasat

/**
 * A plain range over a mapped rectangle: walls with windows and one telescoped roof along its length. An
 * end without a gable runs `reach` metres on, into the slope of the roof it meets.
 */
function range(out, [x0, z0, x1, z1], Y, ridge, look, d, { rows = [], wall = base.wall, steps = 0, foot = GROUND, faces = [1, 1, 1, 1], ends = [true, true], reach = [0, 0], along } = {}) {
  const lies = along ? along === 'x' : x1 - x0 >= z1 - z0,
    [w, l] = lies ? [z1 - z0, x1 - x0] : [x1 - x0, z1 - z0];
  const F = at((x0 + x1) / 2, (z0 + z1) / 2, lies ? [1, 0] : Z),
    V = w / 2 + 1,
    h = ridge - Y;
  const slabs = d < 2 ? [[0, ridge, V, Y - 0.4]] : [[0, ridge, V * 0.52, Y + h * 0.36], [V * 0.5, Y + h * 0.32, V, Y - 0.4]];
  const low = (d < 3 ? 0 : steps) * 0.8;
  block(out, at(x0, z1), x1 - x0, z1 - z0, foot, roofAt(slabs, w / 2) - low, rows, { wall, shutter: rgb('4a463c'), frame: WHITE }, d, { faces });
  const e = d === 3 ? 2 : Math.min(d, 1),
    n = d < 3 ? 0 : steps,
    in_ = 2.6;
  const over = 0.5;
  // The gable walls between the eaves and the pediments.
  if (d > 1)
    for (const [i, s] of [[0, -1], [1, 1]]) {
      const [, , v0, y0] = slabs[0],
        top = roofAt(slabs, w / 2) - low;
      if (ends[i]) quad4(out, 'plaster', F.P((s * l) / 2, top, (s * w) / 2), F.P((s * l) / 2, top, (-s * w) / 2), F.P((s * l) / 2, y0 - low, -s * v0), F.P((s * l) / 2, y0 - low, s * v0), wall);
    }
  for (let i = 0; i < n; i++) {
    const a = l / 2 + over - (n - i) * in_,
      o = F.P(-a, 0, w / 2),
      up = roofAt(slabs, w / 2);
    fbox(out, 'plaster', facade([o[0], o[2]], F.along), 0, 2 * a, up - (i + 1) * 0.8, up - i * 0.8, -w, 0, wall);
  }
  roofLength(out, F, -l / 2 - over + n * in_ - reach[0], l / 2 + over - n * in_ + reach[1], slabs, look, e, { ends, chofa: 1.8 });
  for (let i = 1; i <= n; i++) {
    const b = l / 2 + over - (n - i) * in_,
      a = b - in_;
    for (const s of [1, -1]) roofLength(out, F, s > 0 ? a - 0.3 : -b, s > 0 ? b : -a + 0.3, slabs, look, e, { ends: [s < 0 && ends[0], s > 0 && ends[1]], drop: i * 0.8, chofa: 1.8 });
  }
}

function chakri(out, d) {
  const F = facade([-26.2, 60.1], [-1, 0]);
  const spires = [[-32.7, 66.4], [-69.95, 66.4], [-106.6, 66.4]];
  if (d === 0) {
    abox(out, 'plaster', [-113.1, GROUND, 60.1], [-26.2, 17.4, 72.9], EURO.wall, { bottom: false });
    roofLength(out, at(-69.6, 66.5), -43, 43, [[0, 22.4, 7.4, 17.2]], L.chakri, 0);
    spires.forEach((p, i) => {
      const m = i === 1;
      stack(out, 'gold', p, PLANS.plain, [[17, m ? 8 : 6.6, L.chakri.flat], [m ? 29 : 25, m ? 4.4 : 3, SPIRE[0]], [m ? 38.6 : 33.4, 1.4, SPIRE[0]], [m ? 51.7 : 43.2, 0, SPIRE[2]]], { cap: false });
    });
    return;
  }
  // The European front: rusticated basement, main floor with pediments, arched upper floor.
  const rows = [...(d === 3 ? [[0.5, 3.6, 0.62, 3.05, false]] : []), [6.3, 9.9, 0.68, 3.05, false], [12.9, 15.2, 0.95, 3.05, true]],
    side = [...(d === 3 ? [[0.5, 3.6, 0.62, 4.2, false]] : []), [6.3, 9.9, 0.68, 4.2, false], [12.9, 15.8, 0.75, 4.2, true]];
  const piece = (u0, u1, proud, Y, r) => {
    const o = F.P(u0, 0, proud);
    const G = facade([o[0], o[2]], F.along),
      deep = 12.8 + proud * 2;
    // The rusticated ground floor is brown under the pale upper floors.
    if (d >= 2) block(out, G, u1 - u0, deep, GROUND, 4.6, r.filter(([y]) => y < 4.6), { ...EURO, wall: RUSTIC }, d, { faces: [2, 1, 1, 1] });
    block(out, G, u1 - u0, deep, d >= 2 ? 4.6 : GROUND, Y, r.filter(([y]) => y > 4.6), EURO, d, { faces: [2, 1, 1, 1] });
    if (d < 2) return;
    for (const [y, h, p] of d === 3 ? [[4.6, 0.55, 0.3], [11.2, 0.9, 0.55], [Y - 0.8, 0.8, 0.4]] : [[11.2, 0.9, 0.45]]) fbox(out, 'plaster', F, u0 - (proud > 0.5 ? p : 0), u1 + (proud > 0.5 ? p : 0), y, y + h, proud - 0.1, proud + p, EURO.frame, { bottom: true });
    if (d < 3 || proud < 0.5) return;
    // Paired pilasters at the corners of the pavilions.
    for (const u of [u0 + 0.6, u1 - 0.6]) fbox(out, 'plaster', F, u - 0.45, u + 0.45, 5.1, Y - 0.8, proud - 0.1, proud + 0.22, EURO.frame);
  };
  piece(0, 13.2, 0.7, 18.8, side);
  piece(13.2, 34.4, 0, 17.2, rows);
  piece(34.4, 53, 0.9, 22.8, side);
  piece(53, 73.8, 0, 17.2, rows);
  piece(73.8, 86.9, 0.7, 18.8, side);
  const roofs = (u0, u1) => {
    const p = F.P((u0 + u1) / 2, 0, -6.4);
    roofLength(out, at(p[0], p[2]), -(u1 - u0) / 2 - 0.6, (u1 - u0) / 2 + 0.6, d === 1 ? [[0, 22.6, 7.8, 17]] : [[0, 22.6, 4.6, 18.9], [4.4, 18.6, 7.9, 17]], L.chakri, d, { ends: [false, false], pediment: false });
  };
  roofs(13.2, 34.4);
  roofs(53, 73.8);
  // The three pavilions under cross gables and spires.
  spires.forEach((p, i) => {
    const m = i === 1,
      top = m ? 30 : 25.6,
      e = m ? 22.8 : 18.8;
    const slabs = d === 1 ? [[0, top, 7.6, e]] : [[0, top, 4.2, top - 5.2], [4, top - 5.5, 7.8, e - 0.2]];
    for (const [along, half] of [[[1, 0], m ? 10.8 : 8], [Z, m ? 8.6 : 8.2]]) {
      const G = at(p[0], p[1], along);
      if (d < 3) roofLength(out, G, -half, half, slabs, L.chakri, d, { chofa: 2 });
      else {
        roofLength(out, G, -half + 2.3, half - 2.3, slabs, L.chakri, 3, { chofa: 2 });
        for (const s of [1, -1]) roofLength(out, G, s > 0 ? half - 2.6 : -half, s > 0 ? half : 2.6 - half, slabs, L.chakri, 3, { ends: [s < 0, s > 0], drop: 0.95, chofa: 2 });
      }
    }
    crown(out, 'gold', p, m ? [27.6, 38.7, 51.7] : [23.6, 33.4, 43.2], m ? [4.7, 1.55] : [3.4, 1.15], SPIRE, d, { n: m ? 7 : 6, plan: d === 3 && !m ? PLANS.octagon : undefined });
  });
  // The porch and its balcony with the throne pavilion over it, and the double stair.
  const P = facade([-63.9, 54.3], [-1, 0]);
  block(out, P, 12.1, 6, GROUND, 11.6, d > 1 ? [[5.2, 9.4, 1.1, 4, true], [0.4, 3.4, 0.7, 4, false]] : [], EURO, d, { faces: [1, 1, 0, 1] });
  if (d > 1) {
    fbox(out, 'plaster', P, -0.4, 12.5, 11.2, 12.7, -0.2, 0.4, EURO.frame, { bottom: true });
    for (const u of [2.6, 9.5]) for (const v of [-0.9, -5.4]) fbox(out, 'gold', P, u - 0.22, u + 0.22, 11.6, 16.4, v - 0.22, v + 0.22, GOLD);
  }
  roofLength(out, at(-69.95, 58, Z), -4.6, 4, [[0, 20.2, 4.2, 16.2]], L.chakri, Math.min(d, 2), { ends: [true, false], chofa: 1.8 });
  if (d > 1)
    for (const s of [-1, 1]) {
      // Flights running along the front, up to the porch's main floor.
      const G = facade([-69.95 + s * 6.05, 55.7], [0, -s]);
      flight(out, 'plaster', G, 1.4, { foot: 8, head: 0, y: 0, Y: 4.9, step: 0.35, tread: OLD, cheek: EURO.wall, d });
    }
}

function chakriRear(out, d) {
  const rows = d === 3 ? [[7.4, 9.8, 0.55, 3.4, false], [11.6, 13.8, 0.55, 3.4, false]] : d === 2 ? [[8, 13, 0.6, 7.5, false]] : [];
  const look = L.chakri;
  if (d === 0) {
    for (const [r, Y, h] of [[[-79.2, 73, -60.6, 113], 15, 24], [[-113.9, 82, -26.3, 97], 13.4, 21], [[-51.8, 106.6, -41, 168], 14.8, 25.6], [[-100.5, 107.8, -89.5, 168.8], 14.8, 25.6], [[-76.6, 113, -64.7, 164.2], 17.6, 30.6], [[-95, 124, -46.4, 140], 14.8, 25]]) range(out, r, Y, h, look, 0);
    return;
  }
  range(out, [-79.2, 73, -60.6, 113], 15.4, 24.5, look, d, { rows, steps: 0, faces: [0, 1, 0, 1], ends: [true, false], reach: [0, 5.2] });
  range(out, [-113.9, 82, -79.1, 97], 13.6, 21.4, look, d, { rows, steps: 0, ends: [true, false], reach: [0, 6.6] });
  range(out, [-60.6, 81.6, -26.3, 96.7], 13.6, 21.4, look, d, { rows, steps: 0, ends: [false, true], reach: [6.6, 0] });
  if (d > 1) for (const x of [-101.6, -43.6]) abox(out, 'plaster', [x, GROUND, 72.7], [x + 4, 11, 82.1], base.wall, { bottom: false });
  // Borom Ratchasathit: two long ranges, two between them and the high middle.
  range(out, [-51.8, 106.6, -41, 168], 14.8, 25.6, look, d, { rows, steps: 1 });
  range(out, [-100.5, 107.8, -89.5, 168.8], 14.8, 25.6, look, d, { rows, steps: 1 });
  range(out, [-89.9, 113, -51.4, 123.8], 14.8, 25.2, look, d, { rows, ends: [false, false], reach: [4.4, 4.4], faces: [1, 0, 1, 0] });
  range(out, [-89.9, 136.4, -51.4, 151.4], 14.8, 25.2, look, d, { rows, ends: [false, false], reach: [4.4, 4.4], faces: [1, 0, 1, 0] });
  range(out, [-76.6, 123.4, -64.7, 164.2], 17.6, 30.6, look, d, { rows, steps: d > 2 ? 1 : 0 });
  if (d > 1) for (const [x, s] of [[-41, 1], [-100.5, -1]]) for (const z of [122, 137.5, 153]) roofLength(out, at(x, z), s > 0 ? -4 : -1.6, s > 0 ? 1.6 : 4, [[0, 24, 4.2, 17]], look, d === 3 ? 2 : 1, { ends: [s < 0, s > 0], chofa: 1.8 });
}

// ---------------------------------------------------------------------------------- Dusit, Maha Monthien and the gardens

function dusit(out, d) {
  const turn = [Math.cos(0.089), -Math.sin(0.089)],
    c = [-152, 50.2],
    F = at(...c, turn);
  const slabs = [[0, 22.6, 3.6, 17.2], [3.4, 16.8, 5.1, 14.9], [4.9, 14.5, 7, 13]];
  cross(out, F, { base: 1.6, eave: 12.2, steps: 2, stepIn: 3.6, stepDown: 1.5, doors: 1, head: 5.4, sill: 1.5, wide: 1.4, porch: 1.2, chofa: 2.4, both: true, arms: [[18.6, 5.7, slabs, 6], [19.4, 4.7, slabs, 6]] }, d, L.dusit);
  crown(out, 'gold', c, [19.2, 28, 43.5], [3.5, 1.7], SPIRE, d, { n: 6 });
  if (d < 1) return;
  // The audience porch on the north arm.
  const G = facade(c, F.normal);
  const o = G.P(-20.6, 0, 0);
  hall(out, facade([o[0], o[2]], G.along), { length: 6.4, base: 2.6, eave: 8.4, slabs: [[0, 13, 2.2, 10.2], [2, 9.9, 3.6, 8.8]], steps: 0, wallHalf: 2.2, open: d > 1, chofa: 1.6, columns: { a: 2.6, b: 2.4, n: 2, m: 2, r: 0.26, look: { ...base, wall: GOLD } } }, d, L.dusit);
  // The queen's hall behind and the gallery between them.
  const m = [-147.9, 100.3];
  hall(out, at(...m, [0.087, 1]), { length: 42.5, base: 1.6, eave: 7.6, slabs: [[0, 17.6, 4.4, 12.4], [4.2, 12, 7.4, 9.8], [7.2, 9.4, 10.4, 7.9]], steps: 1, stepIn: 4.4, stepDown: 1.1, windows: 9, wallHalf: 8.4, chofa: 2, head: 4, wide: 1.3, plain: true }, d, L.dusit);
  range(out, [-155, 66, -145.4, 80.5], 7.6, 13.2, L.dusit, d, { along: 'z', ends: [false, false], faces: [0, 1, 0, 1] });
  if (d > 1) range(out, [-145, 73.4, -131, 76.6], 4, 5.6, L.red, d, { along: 'x' });
  if (d > 1) hall(out, at(-179.75, 50.9, [0.09, 1]), { length: 8.2, base: 0.8, eave: 4.8, slabs: [[0, 9, 1.4, 6.6], [1.2, 6.3, 2.9, 5]], steps: 0, windows: 2, doors: 1, wallHalf: 1.9, porch: 0.7, head: 3, sill: 0.9, wide: 0.9, chofa: 1.2, plain: true }, d, L.red);
  // Aphorn Phimok, the disrobing pavilion, on its high base, and the pavilion of the royal secretaries.
  const a = [-127.3, 37.1];
  cross(out, at(...a, [0.06, 1]), { base: 2.4, eave: 5.6, steps: d === 3 ? 1 : 0, stepIn: 1.7, stepDown: 0.55, chofa: 1.2, open: d > 1, porch: 0.6, plain: true, arms: [[7.6, 1.8, [[0, 9.8, 1.7, 7.4], [1.5, 7.2, 2.9, 6]], 0, { columns: { a: 6.4, b: 1.7, n: 4, m: 2, r: 0.17, simple: true } }], [4.4, 1.7, [[0, 9.8, 1.7, 7.4], [1.5, 7.2, 2.8, 6]], 0, { columns: { a: 3.5, b: 1.6, n: 2, m: 2, r: 0.17, simple: true } }]] }, d, L.aphorn);
  crown(out, 'gold', a, [8.9, 12.2, 16.2], [1.5, 0.45], [rgb('b8a06a'), rgb('8a6a35'), GOLD], d, { n: 5, plan: d === 3 ? PLANS.pillar : undefined });
  hall(out, at(-126.2, 67.7, [0.07, 1]), { length: 15.4, base: 0.8, eave: 4.2, slabs: [[0, 9.6, 2.6, 6.6], [2.4, 6.3, 5.6, 4.6]], steps: 1, stepIn: 2, wallHalf: 4.4, windows: 4, head: 2.8, sill: 0.9, plain: true }, d, L.red);
}

function monthien(out, d) {
  const g = L.monthien;
  const p = { plain: true, head: 3.6, sill: 1.1, wide: 1.2, chofa: 2 };
  hall(out, at(11.7, 32, [-0.04, 1]), { ...p, length: 32.4, base: 1.3, eave: 6.6, slabs: [[0, 17.4, 4.3, 12.6], [4.1, 12.2, 8.2, 9.6], [8, 9.3, 12.6, 7]], steps: 2, stepIn: 3.4, stepDown: 0.9, windows: 6, doors: 3, wallHalf: 10.4, porch: 3 }, d, g);
  hall(out, at(11, 59.8, [1, 0.04]), { ...p, length: 38.4, base: 1.3, eave: 6.4, slabs: [[0, 16.4, 4.4, 12], [4.2, 11.6, 8.6, 9.2], [8.4, 8.9, 13.4, 6.8]], steps: 2, stepIn: 3.8, stepDown: 0.9, windows: 0, wallHalf: 11.6 }, d, g);
  hall(out, at(9.2, 95.9, [1, 0.037]), { ...p, length: 44, base: 1.3, eave: 8, slabs: [[0, 21.4, 5, 15.4], [4.8, 15, 8.4, 11.85], [8.2, 11.2, 12.2, 8.4]], steps: 2, stepIn: 4, stepDown: 1, windows: 9, wallHalf: 10.4 }, d, g);
  if (d === 0) return;
  range(out, [1.3, 71, 19.2, 86], 9, 14.6, g, d, { along: 'z', ends: [false, false], reach: [9, 5], faces: [0, 1, 0, 1] });
  range(out, [-13, 115.8, 30.4, 130.8], 7, 14.2, L.red, d, { steps: 1, rows: d > 1 ? [[1.6, 4.4, 0.6, 5, false]] : [] });
  range(out, [1, 106, 16, 139], 7, 14.2, L.red, d, { along: 'z', ends: [false, true], reach: [4.8, 0] });
  // The small halls along the enclosure and its wall.
  const small = { ...p, base: 1, eave: 4.6, steps: 1, stepIn: 1.7, windows: 3, head: 2.8, sill: 0.9, wide: 0.9, chofa: 1.4 };
  for (const [x, z, l, w, look, h] of [[34.9, 44.1, 12.8, 6.8, L.blue, 9.4], [36, 23.7, 13.6, 8.2, L.blue, 11], [-11.7, 22.9, 11.4, 6.4, L.red, 10], [-12.9, 67.5, 13, 6, L.red, 9.6], [34.7, 69.9, 13, 6, L.blue, 10]]) hall(out, at(x, z, Z), { ...small, length: l, wallHalf: w / 2 - 0.5, slabs: [[0, h, w * 0.32, h - 3], [w * 0.3, h - 3.2, w / 2 + 0.6, 4.9]], steps: d > 2 ? 1 : 0 }, d, look);
  if (d < 2) return;
  const W = [[12, 12.2], [-6.7, 12.1], [-15.2, 17.5], [-16.3, 73.6], [-16.8, 138.6], [35.6, 139.3], [37.7, 76], [40.7, 30.4], [40.9, 12.8]];
  W.forEach((a, i) => {
    const b = W[(i + 1) % W.length],
      F = facade(a, [b[0] - a[0], b[1] - a[1]]),
      l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    fbox(out, 'plaster', F, -0.3, l + 0.3, GROUND, 3.2, -0.3, 0.3, WHITE);
    // A tiled coping.
    quad4(out, 'tile', F.P(-0.3, 3.1, 0.6), F.P(l + 0.3, 3.1, 0.6), F.P(l + 0.3, 3.8, 0), F.P(-0.3, 3.8, 0), L.red.field);
    quad4(out, 'tile', F.P(l + 0.3, 3.1, -0.6), F.P(-0.3, 3.1, -0.6), F.P(-0.3, 3.8, 0), F.P(l + 0.3, 3.8, 0), L.red.field);
  });
}

function boromphiman(out, d) {
  const cream = rgb('d9c3b0'),
    rows = d === 1 ? [] : [[1.4, 4, 0.6, 3.6, d === 3], [6.4, 8.6, 0.6, 3.6, false]];
  const blocks = d === 0 ? [[85, 20, 152.5, 41]] : d === 1 ? [[85.6, 19.6, 133, 42], [74, 28, 86.4, 38.8], [131.9, 19.4, 153, 67], [115.9, 6, 127.2, 20]] : [[85.6, 19.6, 133, 42], [74, 28, 86.4, 38.8], [131.9, 19.4, 153, 67], [115.9, 6, 127.2, 20], [86.2, 41, 95, 46.1], [152, 32.6, 155.6, 43.5]];
  for (const [x0, z0, x1, z1] of blocks) {
    const small = Math.min(x1 - x0, z1 - z0) < 12;
    block(out, at(x0, z1), x1 - x0, z1 - z0, GROUND, small ? 10 : 10.6, rows, { wall: cream, shutter: rgb('5c6257'), frame: WHITE }, d);
    const F = at((x0 + x1) / 2, (z0 + z1) / 2),
      [a, b] = [(x1 - x0) / 2, (z1 - z0) / 2],
      m = Math.min(a, b);
    if (d > 2) fbox(out, 'plaster', at(x0 - 0.35, z1 + 0.35), 0, x1 - x0 + 0.7, small ? 9.4 : 10, small ? 10 : 10.6, -(z1 - z0) - 0.7, 0, rgb('e3d5c5'), { bottom: true });
    const Y = small ? 10 : 10.6,
      up = Math.min(m * 0.42, 4.6);
    skirt(out, F, [a - m + 0.03, b - m + 0.03, Y + up], [a + 0.6, b + 0.6, Y - 0.05], { ...L.slate, field: null }, Math.min(d, 1));
  }
  // The square dome over the middle.
  const p = [121.5, 29.5],
    s = rgb('63676b');
  stack(out, 'tile', p, PLANS.plain, d < 2 ? [[13, 6.4, s], [17.6, 5.6, s], [20.6, 2.6, s]] : [[12.6, 6.8, cream], [14.6, 6.8, cream], [15, 7.1, cream], [17.4, 6.5, s], [19.4, 5.2, s], [20.6, 3.3, s], [20.9, 3.5, rgb('3c4042')], [21.6, 3.3, rgb('3c4042')]]);
}

function eastHalls(out, d) {
  // Siwalai, raised on its high base, with one great spire and four small ones.
  const s = [139, 187.1],
    F = at(...s, [1, -0.02]);
  const slabs = [[0, 22.2, 3.6, 17.4], [3.4, 17, 5.2, 15], [5, 14.7, 7.4, 13.4]];
  cross(out, F, { base: 5.4, eave: 12.6, steps: 2, stepIn: 3.4, stepDown: 1.1, doors: 1, head: 4.6, sill: 1.2, wide: 1.4, porch: 2.4, chofa: 2, plain: true, arms: [[23.4, 5.6, slabs, 7], [8.8, 4, slabs, 0, { steps: 0, porch: 1 }]] }, d, L.siwalai);
  crown(out, 'gold', s, [18.6, 26, 35], [3.3, 1.2], [rgb('7d8a4a'), rgb('4c5a34'), rgb('b99a45')], d, { n: 6, plan: d === 3 ? PLANS.octagon : undefined });
  if (d > 1) flight(out, 'stone', facade([162, 186.6], [0, -1]), 5, { foot: 9, head: 0, y: 0, Y: 5.4, step: 0.4, tread: OLD, cheek: WHITE, d });
  // Suthaisawan on the city wall.
  const t = [197.45, 156.2],
    G = at(...t, [0.102, 1]);
  const roofs = [[0, 15.6, 3.2, 11.8], [3, 11.5, 6.4, 9.2]];
  cross(out, G, { base: 5.4, eave: 8.6, steps: 1, stepIn: 9, stepDown: 0.9, doors: 1, head: 3.2, sill: 0.8, wide: 1.5, porch: 0.9, chofa: 1.8, plain: true, arms: [[29, 5, roofs, d === 3 ? 13 : 7], [7.4, 3.4, roofs, 0, { steps: 0 }]] }, d, L.siwalai);
  crown(out, 'gold', t, [13.6, 18.6, 24], [2.5, 0.8], [rgb('7d6a4a'), rgb('4a3d2c'), rgb('a98a4a')], d, { n: 5, plan: d === 3 ? PLANS.octagon : undefined });
  if (d === 0) return;
  // Rattanasathan in the garden, Mahisorn Prasat, and the kiosk on the eastern wall.
  hall(out, at(94.7, 103.8), { length: 22, base: 2.4, eave: 7.2, slabs: [[0, 16.4, 3.4, 12], [3.2, 11.7, 5.2, 9.8], [5, 9.5, 7.2, 7.9]], steps: 1, stepIn: 2.8, stepDown: 1, windows: 5, wallHalf: 4, porch: 3, chofa: 1.8, columns: { a: 9.6, b: 5.6, n: 7, m: 4, r: 0.28, simple: true }, plain: true }, d, L.garden);
  const m = [47.7, 102.3];
  cross(out, at(...m, [-0.04, 1]), { base: 1.4, eave: 5.6, steps: d > 2 ? 1 : 0, stepIn: 2, stepDown: 0.7, chofa: 1.4, head: 3, sill: 0.9, wide: 1, plain: true, porch: 0.9, arms: [[8.6, 2.9, [[0, 11.2, 2, 8.2], [1.8, 7.9, 3.7, 6.2]], 3], [4.6, 2.2, [[0, 11.2, 2, 8.2], [1.8, 7.9, 3.2, 6.4]]]] }, d, L.monthien);
  crown(out, 'gold', m, [10.2, 14.6, 20], [1.8, 0.6], [rgb('8d7a4c'), rgb('54452c'), GOLD], d, { n: 5, plan: d === 3 ? PLANS.pillar : undefined });
  hall(out, at(178.4, -57.3, [0.1, 1]), { length: 9.4, base: 4.4, eave: 7.2, slabs: [[0, 11.4, 1.8, 9], [1.6, 8.8, 3.4, 7.4]], steps: d > 2 ? 1 : 0, stepIn: 1.6, wallHalf: 2.2, open: d > 1, columns: { a: 3.6, b: 2.1, n: 4, m: 2, r: 0.2, simple: true }, chofa: 1.4 }, d, L.siwalai);
}

function draw(out, d) {
  enclosure(out, d);
  cloister(out, d);
  ubosot(out, d);
  upperTerrace(out, d);
  northHalls(out, d);
  chakri(out, d);
  chakriRear(out, d);
  dusit(out, d);
  monthien(out, d);
  boromphiman(out, d);
  eastHalls(out, d);
}
export const raw = { skyline: (out) => draw(out, 0), district: (out) => draw(out, 1), street: (out) => draw(out, 2), closeup: (out) => draw(out, 3) };
const over = ['stone', 'plaster', 'porcelain', 'wood', 'tile', 'gold'];
const wrap = (build, maxTriangles) => layered(outward(build, { maxTriangles }), { over });
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 3990);
export const buildStreet = wrap(raw.street, 15900);
export const buildCloseup = wrap(raw.closeup, 63900);

export const parts = { enclosure, cloister, ubosot, upperTerrace, northHalls, chakri, chakriRear, dusit, monthien, boromphiman, eastHalls };
