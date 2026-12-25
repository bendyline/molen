/**
 * Wat Pho (Wat Phra Chetuphon) in Bangkok: the ordination hall in its double cloister with four prayer
 * halls on the axes, the four great porcelain chedis in their walled court, the Phra Mondop library, the
 * hall of the reclining Buddha with its dark telescoped roof, the preaching hall, and the many small
 * chedis and marble prangs between them.
 *
 * Frame (footprint.json): +X runs along the ridge of the ordination hall to the east, where it faces, and
 * -Z to the north, to the Grand Palace. Plans are the mapped ones. The heights of the two great halls come
 * from photographs whose cameras were solved against the plan; the chedis are 42 m by publication. One
 * recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup. The parts are in thai.mjs and
 * temple.mjs.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { GOLD, GROUND, MARBLE, PLANS, WHITE, abox, at, chedi, facade, fbox, gallery, gate, prang, quad4, rgb, sala, smallChedi, stack, temple, tri } from './temple.mjs';
import { flight, roofLength } from './thai.mjs';

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  porcelain: { slot: 'wall', graph: 'tile_mosaic', roughness: 0.6 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.55 },
  gold: { slot: 'trim', graph: 'metal_painted', roughness: 0.42, metallic: 0.35 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.85 },
  stone: { slot: 'foundation', graph: 'stone_marble', roughness: 0.85 },
};

const CRIMSON = rgb('9c2338'),
  PAVE = rgb('b79a8c');
const base = {
  trim: rgb('ebe8df'),
  trimSlot: 'plaster',
  eave: CRIMSON,
  soffit: rgb('7d2430'),
  barge: rgb('c99a35'),
  bargeSlot: 'gold',
  pediment: rgb('8b8a72'),
  relief: rgb('cdb173'),
  pedimentSlot: 'gold',
  wall: rgb('ebe8df'),
  shade: rgb('cbc7bd'),
  shutter: rgb('4a3626'),
  frame: rgb('a8803c'),
  frameSlot: 'gold',
  base: rgb('d9d6cc'),
};
const flat = ([x, , z]) => [x, z];
const roof = (field, border, distant, more) => ({ ...base, field, border, flat: distant, ...more });
const ORANGE = rgb('c8702c'),
  GREEN = rgb('3f6a4a');
const L = {
  ubosot: roof(rgb('a65a34'), rgb('43564a'), rgb('96583a')),
  phranorn: roof(rgb('3c4147'), rgb('9c3f30'), rgb('4b3f3c'), { line: rgb('cf7430'), pediment: rgb('55584f'), relief: rgb('6d6e60'), flower: rgb('d9d2c6') }),
  viharn: roof(rgb('d2902f'), rgb('8b4a2a'), rgb('bf812f')),
  green: roof(rgb('3f6f4d'), rgb('c4682e'), rgb('5e6d45')),
  cloister: roof(rgb('41664b'), rgb('c0692f'), rgb('5f6644')),
  sala: roof(ORANGE, GREEN, rgb('a96a34'), { pedimentSlot: 'porcelain', pediment: rgb('a9b3a0'), relief: rgb('7f9a86'), barge: rgb('5f7a5c'), bargeSlot: 'porcelain' }),
  mondop: roof(rgb('b9b27e'), rgb('dcd8bf'), rgb('c9c39a'), { pedimentSlot: 'porcelain', pediment: rgb('cfc79c'), relief: rgb('93a886'), barge: rgb('d8cf9e'), bargeSlot: 'porcelain', eave: rgb('cfc9a8'), soffit: rgb('b9b596'), frameSlot: 'porcelain', frame: rgb('b7b184') }),
};
const porcelain = (white, red, tile, edge, bell, ring, spire) => ({ white, red, tile, edge, bell, ring, spire });
const P = {
  // Rama I green, Rama II white, Rama III yellow, Rama IV blue.
  green: porcelain(rgb('b08c60'), rgb('7a3b2c'), rgb('9a9266'), rgb('ab6f45'), rgb('7d9a82'), rgb('5f624c'), rgb('a48c58')),
  white: porcelain(rgb('cfc8b0'), rgb('8b6a4a'), rgb('b9b38f'), rgb('d3cdb2'), rgb('c6c09c'), rgb('8b8768'), rgb('c6bf9f')),
  yellow: porcelain(rgb('c4a874'), rgb('84452f'), rgb('b8975a'), rgb('8a9468'), rgb('c4a55f'), rgb('866c40'), rgb('bf9f5c')),
  blue: porcelain(rgb('9a9c92'), rgb('5c4a44'), rgb('6f7b84'), rgb('a39a72'), rgb('56697c'), rgb('545d64'), rgb('8c9290')),
  gate: porcelain(rgb('b7a67c'), rgb('7f5140'), rgb('8f9a80'), rgb('b99f62'), rgb('7f9a82'), rgb('8f8a70'), rgb('c7c1a4')),
  small: porcelain(rgb('dcd9cd'), rgb('8a5a44'), rgb('b3ad8e'), rgb('8ea08a'), rgb('bdb692'), rgb('8f8a70'), rgb('c7c1a4')),
};

// ---------------------------------------------------------------------------------- the ordination hall and its cloister

const UBOSOT = [34.1, -6.65];
function ubosot(out, d) {
  const F = at(...UBOSOT);
  temple(
    out,
    F,
    {
      half: 24.35,
      base: 2.1,
      sections: [
        [10.3, [[0, 33.9, 6.6, 23.2], [6.3, 22.6, 9.7, 18.8], [9.4, 18.2, 12.6, 15.4]]],
        [13.8, [[0, 31.8, 6.3, 21.5], [6, 20.9, 9.2, 17.3], [8.9, 16.8, 12.3, 14.9]]],
        [17.7, [[0, 30.8, 6.1, 20.6], [5.8, 20, 9.2, 16.4]]],
      ],
      lower: [12, 14.6, 15.75, 12.3],
      skirt: { y: 17.6, tiers: 3, under: true },
      recess: 2,
      wall: [18, 10.2],
      windows: 7,
      doors: 2,
      head: 6,
      sill: 2.2,
      wide: 1.6,
      peak: 5.4,
      columns: { a: 22.6, b: 14.3, n: d === 3 ? 14 : 10, m: d === 3 ? 8 : 6, r: 0.62, simple: true },
      colonnade: true,
      chofa: 3.6,
    },
    d,
    L.ubosot,
  );
  if (d === 0) return;
  // The marble terrace wall with its eight boundary shrines, and the paving of the court.
  quad4(out, 'stone', [-7.4, 0.15, 26], [75, 0.15, 26], [75, 0.15, -38.8], [-7.4, 0.15, -38.8], PAVE);
  const [a, b] = [29.6, 21];
  if (d > 1)
    for (const [o, along, w] of [[[-a, b], [1, 0], 2 * a], [[a, b], [0, -1], 2 * b], [[a, -b], [-1, 0], 2 * a], [[-a, -b], [0, 1], 2 * b]]) {
      const W = facade([UBOSOT[0] + o[0], UBOSOT[1] + o[1]], along);
      for (const [u, U] of [[0, w / 2 - 1.8], [w / 2 + 1.8, w]]) {
        fbox(out, 'stone', W, u, U, GROUND, 1.25, -0.5, 0, MARBLE);
        if (d > 2) fbox(out, 'plaster', W, u - (u ? 0 : 0.1), U + (u ? 0.1 : 0), 1.15, 1.45, -0.6, 0.1, WHITE, { bottom: true });
      }
    }
  if (d > 1)
    for (const [x, z] of [[-a, b], [0, b + 2], [a, b], [a + 2, 0], [a, -b], [0, -b - 2], [-a, -b], [-a - 2, 0]].map(([x, z]) => [x + UBOSOT[0], z + UBOSOT[1]])) {
      const S = rgb('9c8b7a');
      stack(out, 'stone', [x, z], d === 3 ? PLANS.pillar : PLANS.plain, d === 3 ? [[GROUND, 1.35, S], [0.5, 1.3, S], [0.6, 1.05, S], [1.8, 1, S], [2, 1.2, S], [2.2, 1.2, S], [2.3, 0.95, S], [4, 0.85, S], [4.2, 1.1, S], [4.45, 1.1, S]] : [[GROUND, 1.2, S], [2, 1.15, S], [4.45, 1, S]]);
      stack(out, 'gold', [x, z], d === 3 ? PLANS.pillar : PLANS.plain, d === 3 ? [[4.45, 0.95, GOLD], [4.8, 0.8, GOLD], [5, 0.68, GOLD], [5.3, 0.52, GOLD], [5.5, 0.48, GOLD], [6.1, 0.2, GOLD], [8, 0, GOLD]] : [[4.45, 0.95, GOLD], [5.6, 0.4, GOLD], [8, 0, GOLD]], { cap: false });
      if (d === 3)
        for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const W = facade([x + i * 0.95, z + j * 0.95], [j, -i]);
          quad4(out, 'wood', W.P(-0.32, 2.45, 0.04), W.P(0.32, 2.45, 0.04), W.P(0.3, 3.7, 0.02), W.P(-0.3, 3.7, 0.02), rgb('3c342c'));
        }
    }
  if (d < 2) return;
  for (const s of [1, -1])
    for (const v of [-4.8, 4.8]) flight(out, 'stone', facade([UBOSOT[0] + s * 23.6, UBOSOT[1] + v], [0, -s]), 1.3, { foot: 3.2, head: 0, y: 0.1, Y: 2.1, step: 0.28, tread: MARBLE, cheek: WHITE, d });
}

const INNER = [[0, 8.9, 2.4, 6.5], [2.2, 6.1, 3.7, 5.1], [3.5, 4.8, 4.9, 4.1]],
  OUTER = [[0, 5.2, 1, 4], [0.9, 3.7, 1.9, 3]],
  KOD = [[0, 8, 2.1, 5.9], [1.9, 5.5, 3.3, 4.5], [3.1, 4.3, 4.3, 3.6]];
/** Corners of the galleries in the model frame: from hall to hall round the court, then the outer ring. */
const GALLERIES = [
  [[28, -42.95], [-12.2, -42.95], [-12.2, -13]],
  [[39.4, -42.6], [80, -42.6], [80, -13]],
  [[-12.2, -1.2], [-12.2, 29.8], [28.3, 29.8]],
  [[80.4, -1], [80.4, 29.9], [40.2, 29.9]],
];
const THIN = [
  [[-29.3, -13.2], [-29.6, -33.2], [-17.4, -33.2]],
  [[-29.3, -1.4], [-29.2, 20], [-17, 20]],
  [[-2.8, -47.4], [-2.5, -59.2], [27.8, -58.8]],
  [[70.2, -47.2], [70.6, -59], [39.8, -58.6]],
  [[96.4, -12.8], [97.2, -32.8], [84.8, -32.8]],
  [[97, -1], [97.6, 20], [85.7, 20]],
  [[-2, 34.4], [-2.2, 46.9], [28, 47.2]],
  [[70.6, 34.4], [70.2, 47], [40.2, 46.8]],
];
const KODS = [
  [[109.9, 33], [109.4, 61.4], [82.8, 60.9]],
  [[-46.2, 42], [-46.2, 67.4], [-18.5, 67.2]],
  [[-48.2, -45.2], [-49.6, -73.8], [-24.6, -75.1]],
  [[123.8, -50.4], [125.4, -75.7], [99, -76.1]],
];
function cloister(out, d) {
  const cream = rgb('e6dfd0');
  for (const line of d === 0 ? [...GALLERIES, ...KODS] : GALLERIES) {
    if (d === 0) {
      // From afar each side is one plain roof.
      const kod = KODS.includes(line),
        [top, V, Y] = kod ? [8, 4.3, 3.6] : [8.9, 4.9, 4.1];
      for (let i = 0; i < 2; i++) {
        const [a, b] = [line[i], line[i + 1]],
          along = Math.abs(a[0] - b[0]) > 1;
        const [x, X, z, Z] = along ? [Math.min(a[0], b[0]), Math.max(a[0], b[0]), (a[1] + b[1]) / 2, (a[1] + b[1]) / 2] : [(a[0] + b[0]) / 2, (a[0] + b[0]) / 2, Math.min(a[1], b[1]), Math.max(a[1], b[1])];
        const F = at((x + X) / 2, (z + Z) / 2, along ? [1, 0] : [0, 1]),
          l = (along ? X - x : Z - z) / 2;
        roofLength(out, F, -l, l, [[0, top, V, Y]], kod ? L.viharn : L.cloister, 0);
        for (const s of [1, -1]) quad4(out, 'plaster', F.P(-l * s, GROUND, s * (V - 0.5)), F.P(l * s, GROUND, s * (V - 0.5)), F.P(l * s, Y + 0.3, s * (V - 0.5)), F.P(-l * s, Y + 0.3, s * (V - 0.5)), WHITE);
      }
      continue;
    }
    gallery(out, line, INNER, { paint: cream, images: true, gap: 4 }, d, L.cloister);
  }
  if (d === 0) return;
  // Raised gables where the galleries turn.
  for (const [x, z] of [[-13.6, -44.1], [80.7, -44], [-13, 31.2], [81.8, 31]])
    for (const along of d > 1 ? [[1, 0], [0, 1]] : [[1, 0]]) {
      const F = at(x, z, along);
      roofLength(out, F, -6.1, 6.1, d === 1 ? [[0, 11, 5.4, 4.6]] : [[0, 11, 2.9, 7.6], [2.7, 7.2, 5.4, 4.7]], L.cloister, d - 1, { chofa: 1.5 });
    }
  for (const line of THIN) gallery(out, line, OUTER, { wall: 0, posts: d > 2 ? [1, -1] : [], gap: 4.2 }, d, L.cloister);
  for (const line of KODS) gallery(out, line, KOD, { paint: cream, gap: 4.2, images: false }, d, L.viharn);
}

const VIHARNS = [
  [[33.7, -51.9], [0, 1], 17.4, 'green'],
  [[34.3, 37.6], [0, 1], 17.4, 'green'],
  [[-20.2, -7.25], [1, 0], 17.5, 'viharn'],
  [[89.2, -6.9], [1, 0], 17.5, 'viharn'],
];
function viharns(out, d) {
  for (const [p, along, half, look] of VIHARNS)
    temple(
      out,
      at(...p, along),
      {
        half,
        base: 1.1,
        sections: [
          [10.6, [[0, 17, 3, 11.7], [2.8, 11.2, 4.6, 9.2]]],
          [14, [[0, 15.8, 2.9, 10.7], [2.7, 10.2, 4.5, 8.4]]],
        ],
        lower: [4.3, 8.2, 6.2, 6.7],
        skirt: { y: 9, tiers: 1 },
        wall: [13.6, 4.4],
        windows: 5,
        doors: 1,
        head: 3.9,
        wide: 1.2,
        peak: 4.6,
        columns: { a: 16.4, b: 5.5, n: d === 3 ? 9 : 6, m: d === 3 ? 4 : 2, r: 0.36, simple: true },
        chofa: 2.3,
      },
      d,
      L[look],
    );
}

// ---------------------------------------------------------------------------------- chedis, prangs, library

const GREATS = [
  [[-67, -21.5], 'white'],
  [[-87.7, -0.8], 'blue'],
  [[-66.3, -0.8], 'green'],
  [[-65.3, 20], 'yellow'],
];
const PRANGS = [[-4.5, -33.7], [-3.2, 21.7], [68.9, -33.1], [70.8, 21.7]];
/** Five chedis on one cross-shaped base: the middle, then the turn of the cross. */
const FIVES = [[-32.6, -57.3], [-29.6, 51.2], [95.2, 46.4], [103, -58]];
const SMALL = [
  [-36.3, -38.9], [-35.8, -32.2], [-35.4, -19.4], [-35.4, 7.7], [-35.3, 14.3], [-35.3, 21.4], [-29, -39.3], [-29, 27.9], [-22.7, -44.7], [-22.4, -51.3], [-21.9, -39], [-21.9, 33.6], [-21.5, 40.2], [-17.2, -52.3], [-13.8, 39.5], [-12, 47.2], [-10.8, -52.1],
  [-10.1, -58.1], [-9.9, -65.2], [-8.2, 40.2], [-4.4, 55.7], [2.8, 55.5], [5, -64.3], [8.3, 55.5], [12.2, -64], [18.3, -63.5], [21, 54.3], [28.8, 58], [40.8, 58.2], [47, 52.6], [47.8, -64.5], [55.1, 53.2], [55.6, -64.4], [62.6, -64.4], [63.7, 53.6],
  [70.1, -65], [71.6, 53.9], [76.4, 41], [76.7, 48.6], [76.9, -64.1], [77.5, -57.5], [83.6, 40.9], [83.7, -51.5], [89.2, -51.3], [89.8, -39.2], [90.2, 27.3], [90.3, 34.6], [90.8, -45.3], [96.2, 27.4], [96.8, -39.1], [101.5, -19], [101.5, 3.9], [101.6, -25.2],
  [101.8, 27.1], [102, 9], [102.4, 14.4], [103.4, -31.5], [103.4, 21.3], [103.7, -38], [108.8, 0.5], [109.3, -10],
];
const COURT = [[-58.2, 33.3], [-70.6, 33.9], [-79, 26.4], [-79.2, 18.2], [-99.5, 19.5], [-102.8, -16.1], [-82.6, -18], [-83.4, -28.7], [-75.4, -37], [-60.3, -37.3]];
function chedis(out, d) {
  for (const [p, tint] of GREATS) chedi(out, p, 42, P[tint], d);
  for (const p of PRANGS) prang(out, p, 14.6, d);
  if (d === 0) {
    for (const [x, z] of FIVES) stack(out, 'porcelain', [x, z], PLANS.plain, [[GROUND, 3.2, WHITE], [5.6, 1.3, P.white.tile], [16.2, 0, P.white.ring]], { cap: false });
    return;
  }
  gallery(out, COURT, [[0, 5.6, 1.4, 4], [1.3, 3.8, 2.5, 3]], { wall: 0, posts: d > 2 ? [1, -1] : [], gap: 4.4 }, d, L.sala);
  if (d > 1) {
    // The white wall that closes the court to the east, with its porcelain gates.
    const run = (a, b) => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        F = facade(a, [b[0] - a[0], b[1] - a[1]]);
      fbox(out, 'plaster', F, 0, l, GROUND, 1.9, -0.45, 0, WHITE);
      if (d < 3) return;
      fbox(out, 'plaster', F, 0, l, 1.8, 2.1, -0.6, 0.15, WHITE, { bottom: true });
      const n = Math.round(l / 2);
      for (let i = 0; i < n; i++) {
        const [u, U] = [(l * (i + 0.2)) / n, (l * (i + 0.8)) / n];
        for (const D of [0.05, -0.5]) quad4(out, 'porcelain', ...((q) => (D > 0 ? q : q.reverse()))([F.P(u, 0.6, D), F.P(U, 0.6, D), F.P(U, 1.45, D), F.P(u, 1.45, D)]), rgb('5f8f7c'));
      }
    };
    run([-55.6, 30.8], [-55.8, 26]);
    run([-56.2, 12.6], [-56.6, 1.2]);
    run([-56.7, -2.8], [-57.3, -16.4]);
    run([-58.8, -29.6], [-59.2, -35]);
    gate(out, facade([-55.9, -0.8], [0, -1]), d, P.white, { half: 1.9, body: 4, tip: 9.4 });
  }
  for (const [x, z] of FIVES) {
    if (d > 1)
      for (const [a, b] of [[7.9, 2.5], [2.5, 7.9]]) {
        const [X, Z] = [Math.min(a, 7.7), Math.min(b, 7.7)];
        abox(out, 'plaster', [x - X, GROUND, z - Z], [x + X, a > b ? 1.32 : 1.3, z + Z], WHITE, { bottom: false });
      }
    const h = d > 1 ? 1.2 : 0;
    smallChedi(out, [x, z], 15 + h, P.white, d);
    for (const [a, b] of [[5.4, 0], [-5.4, 0], [0, 5.3], [0, -5.3]]) smallChedi(out, [x + a, z + b], 10 + h, P.small, d);
  }
  for (const p of SMALL) smallChedi(out, p, 8.6, P.small, d === 2 ? 2 : d);
}

/** Phra Mondop: four gabled porches in porcelain round a square body, under a tiered crown. */
function mondop(out, d) {
  const c = [-116.1, 3.6],
    T = P.white,
    M = L.mondop;
  if (d === 0) return stack(out, 'porcelain', c, PLANS.plain, [[GROUND, 5, M.wall], [7.4, 5, M.wall], [15.4, 2.2, T.tile], [25, 0, T.bell]], { cap: false });
  if (d > 1) stack(out, 'plaster', c, PLANS.octagon, [[GROUND, 7.8, WHITE], [0.55, 7.8, WHITE], [0.6, 7.2, WHITE], [1.2, 7.1, WHITE]]);
  abox(out, 'plaster', [c[0] - 4.2, GROUND, c[1] - 4.2], [c[0] + 4.2, 10.4, c[1] + 4.2], M.wall, { bottom: false });
  for (const [i, j] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
    const F = facade(c, [i, j]);
    if (d === 1) fbox(out, 'plaster', facade([c[0] + i * 7 - j * -2.2, c[1] + j * 7 - i * 2.2], [j, -i]), 0, 4.4, GROUND, 6.9, -3, 0, M.wall);
    roofLength(out, F, 0, 7.3, d === 3 ? [[0, 11, 1.7, 8.4], [1.6, 8.2, 3, 7]] : [[0, 11, 3, 7]], M, d, { ends: [false, true], chofa: 1.5, eave: 0.45 });
    roofLength(out, F, 0, 5.2, [[0, 14.4, 3.4, 10.1]], M, d, { ends: [false, true], chofa: 1.5, eave: 0.4 });
    if (d < 2) continue;
    // Square columns in pairs under each porch, a door between.
    for (const s of [-1, 1])
      for (const [u, v] of d === 3 ? [[6.7, 2.5], [6.7, 1.35], [5, 2.5]] : [[6.7, 2.3]]) {
        const p = F.P(u, 0, s * v);
        abox(out, 'plaster', [p[0] - 0.32, 1, p[2] - 0.32], [p[0] + 0.32, 7, p[2] + 0.32], WHITE, { bottom: false });
      }
    const W = facade([c[0] + i * 4.2, c[1] + j * 4.2], [j, -i]);
    quad4(out, 'wood', W.P(-0.8, 1.2, 0.08), W.P(0.8, 1.2, 0.08), W.P(0.8, 4.6, 0.08), W.P(-0.8, 4.6, 0.08), rgb('5a2f26'));
    if (d > 2) tri(out, 'porcelain', W.P(-1.3, 4.6, 0.16), W.P(1.3, 4.6, 0.16), W.P(0, 6.8, 0.1), T.tile);
  }
  const rows = [[10.4, 4.3, T.tile]];
  if (d === 1) rows.push([15.2, 2.4, T.tile], [16.8, 2.1, T.edge], [19.8, 0.9, T.tile], [25, 0, T.bell]);
  else
    rows.push(
      [13.9, 3.1, T.tile], [14.3, 3.3, T.edge], [14.9, 2.4, T.red], [15.4, 2.6, T.tile], [15.8, 2.75, T.edge], [16.3, 1.95, T.red], [16.8, 2.15, T.tile], [17.1, 2.25, T.edge], [17.6, 1.55, T.red],
      [18.1, 1.65, T.tile], [18.4, 1.72, T.edge], [18.9, 1.05, T.red], [19.8, 1.12, T.bell], [20.6, 0.62, T.tile], [21, 0.72, T.edge], [21.5, 0.4, T.tile], [22.6, 0.26, T.ring], [22.9, 0.34, T.edge], [25, 0, T.bell],
    );
  stack(out, 'porcelain', c, d === 3 ? PLANS.simple : d === 2 ? PLANS.octagon : PLANS.plain, rows, { cap: false });
  if (d > 1) {
    gate(out, facade([-128.4, 18.6], [0.74, 0.67]), d, P.gate, { half: 1.5, body: 3.7, tip: 8.4, niches: true });
    // White panelled walls close the two salas beside the gate toward the outside, up to their eaves.
    for (const [[p, along, half, width], side] of [[SALAS[4], 1], [SALAS[5], 1]]) {
      const F = facade(p, along),
        [u, v] = [half - 0.55, width - 0.5],
        end = p[1] < 10 ? 1 : -1;
      const long = facade(flat(F.P(-u, 0, side * v)), along),
        short = facade(flat(F.P(end * u, 0, end * v)), [-F.normal[0] * end, -F.normal[1] * end]);
      for (const [W, l] of [[long, 2 * u], [short, 2 * v]]) {
        fbox(out, 'plaster', W, 0, l, GROUND, 2.75, -0.4, 0, WHITE);
        if (d < 3) continue;
        fbox(out, 'plaster', W, 0, l, GROUND, 0.7, 0, 0.18, WHITE);
        const n = Math.round(l / 3.4);
        for (let i = 0; i < n; i++) quad4(out, 'stone', W.P((l * (i + 0.12)) / n, 1.1, 0.03), W.P((l * (i + 0.88)) / n, 1.1, 0.03), W.P((l * (i + 0.88)) / n, 2.1, 0.03), W.P((l * (i + 0.12)) / n, 2.1, 0.03), rgb('a9aca0'));
      }
    }
  }
}

// ---------------------------------------------------------------------------------- the western halls

function reclining(out, d) {
  // Gilded doors and windows between tall square pillars; three ridges under one dark roof.
  temple(
    out,
    facade([-132.3, -51.5], [63.8, -5.8]),
    {
      half: 32,
      base: 2.2,
      sections: [
        [18, [[0, 33.1, 6.9, 22.7], [6.6, 22, 9, 19.4], [8.7, 18.7, 11.9, 15.6]]],
        [21.8, [[0, 30.9, 6.6, 21], [6.3, 20.3, 8.9, 17.8], [8.6, 17.2, 11.8, 15.1]]],
        [26.7, [[0, 28.7, 6.4, 19.3], [6.1, 18.6, 8.8, 16.5]]],
      ],
      lower: [11.4, 14.8, 14, 12],
      skirt: { y: 17.7, tiers: 3, under: true },
      recess: 2.3,
      wall: [27.4, 9.4],
      windows: 9,
      doors: 2,
      head: 5.6,
      sill: 1.9,
      wide: 1.5,
      peak: 4.6,
      columns: { a: 30.8, b: 12.9, n: d === 3 ? 17 : 11, m: d === 3 ? 7 : 5, r: 0.55, simple: true },
      colonnade: true,
      chofa: 4.6,
    },
    d,
    L.phranorn,
  );
}
/** Smaller halls at their mapped places: middle, direction, half length, half width, ridge, eave, walled. */
const SALAS = [
  [[-109.7, 59.3], [48.7, -4.6], 24.2, 11.2, 18, 7, 1],
  [[-55.2, -23], [0.8, 12], 6, 2.8, 7, 2.9, 0],
  [[-52.4, 19.3], [1, 11.9], 6, 2.8, 7, 2.9, 0],
  [[-119.4, -13.7], [21.9, -2.6], 11, 4.1, 8.4, 3.1, 0],
  [[-133.4, 5.4], [2.4, 21.2], 10.8, 5, 8.8, 3.1, 0],
  [[-116, 21.2], [18.5, -2.5], 9.4, 4, 8.4, 3.1, 0],
  [[11.6, -78.3], [22.2, -0.6], 11.1, 4.5, 8.8, 3.4, 1],
  [[58.2, -79.5], [17.9, -0.1], 9, 2.9, 7.2, 3, 0],
  [[57.1, 71.9], [19.2, -0.6], 9.6, 3.8, 8, 3.2, 0],
  [[16.1, 75.4], [19, -0.6], 9.5, 3.8, 8, 3.2, 0],
  [[121.3, 11.8], [2.4, -19.4], 9.8, 3.6, 8, 3.2, 0],
  [[125.3, -22.4], [2.4, -19.3], 9.7, 3.7, 8, 3.2, 0],
  [[-163.3, -74.6], [18.5, -0.1], 9.3, 3.5, 7.8, 3, 0],
  [[-125, -73.9], [18.1, 0], 9.1, 3.4, 7.8, 3, 0],
  [[-103.4, -28.2], [0.9, 11.5], 6.8, 4.2, 8, 3.2, 0],
  [[118.1, 53.3], [3.1, -22.7], 11.2, 2.3, 6.4, 2.9, 0],
];
function salas(out, d) {
  SALAS.forEach(([p, along, half, width, ridge, eave, walled], i) => {
    if (i) return sala(out, p, along, half, width, { ridge, eave, wide: walled }, d, L.sala);
    // The old preaching hall is the third largest roof of the temple.
    temple(
      out,
      facade(p, along),
      {
        half,
        base: 1.2,
        sections: [
          [15.6, [[0, ridge, 5, 12.4], [4.7, 11.9, 8.2, 9.6]]],
          [20.6, [[0, ridge - 1.2, 4.9, 11.5], [4.6, 11, 8, 9.3]]],
        ],
        lower: [7.8, 9.2, width, eave],
        skirt: { y: 9.6, tiers: 1 },
        wall: [21, 8.4],
        windows: 7,
        doors: 2,
        head: 3.6,
        wide: 1.3,
        columns: { a: half - 1.1, b: width - 1.1, n: d === 3 ? 13 : 8, m: d === 3 ? 6 : 4, r: 0.4, simple: true },
        chofa: 2.2,
      },
      d,
      L.sala,
    );
  });
}

function draw(out, d) {
  ubosot(out, d);
  cloister(out, d);
  viharns(out, d);
  chedis(out, d);
  mondop(out, d);
  reclining(out, d);
  salas(out, d);
}

const over = ['stone', 'plaster', 'porcelain', 'wood', 'tile', 'gold'];
export const buildSkyline = layered(outward((out) => draw(out, 0), { maxTriangles: 1000 }), { over });
export const buildDistrict = layered(outward((out) => draw(out, 1), { maxTriangles: 3990 }), { over });
export const buildStreet = layered(outward((out) => draw(out, 2), { maxTriangles: 15900 }), { over });
export const buildCloseup = layered(outward((out) => draw(out, 3), { maxTriangles: 63900 }), { over });
