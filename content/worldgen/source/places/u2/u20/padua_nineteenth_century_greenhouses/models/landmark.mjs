/** Restored Padua glasshouse range and its roofed north-east return. */
import { readFileSync } from 'node:fs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  abox,
  extrude,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const { outline, gradeGrid, gradeOrigin } = JSON.parse(
  readFileSync(new URL('../site-controls.json', import.meta.url)),
);
const pale = rgb('e2d7bf');
const stone = rgb('c6bbab');
const terracotta = rgb('a5674e');
const warmTile = rgb('b27254');
const flashing = rgb('666e68');
const evergreen = rgb('3d6053');
const door = rgb('304a41');
const paving = rgb('aa847a');
const glass = ['a5bbc1', '8fa8aa', 'b0c4c6'].map(rgb);
const leaves = ['55724c', '6b8051', '405f45', '738357'].map(rgb);
const soil = rgb('796853');

export const surfaces = {
  plaster: { slot: 'wall', graph: 'stucco', roughness: 0.89 },
  stone: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.91 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.96 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0.14 },
  pavement: { slot: 'foundation', graph: 'tile_flat', roughness: 0.93 },
  dirt: { slot: 'foundation', graph: 'gravel', roughness: 0.97 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'historic-greenhouse-glass',
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.31],
    doubleSided: true,
    roughness: 0.3,
    metallic: 0.07,
  },
  leaves: {
    slot: 'door',
    localRef: 'palette:#ffffff',
    name: 'greenhouse-plant-leaves',
    doubleSided: true,
    roughness: 0.94,
  },
};

const west = outline[0][0];
const turn = outline[2][0];
const back = -9.013;
const farEnd = outline[17][0];
const roomRanges = [
  [west, -13.9],
  [-11.9, 1.1],
  [3.0, 15.25],
];
const dividers = [
  [-13.9, -11.9],
  [1.1, 3.0],
  [15.25, turn],
];
const glassFront = -0.04;
const glassTop = 2.68;
const ridgeZ = -3.35;
const ridgeY = 4.3;
const baseTop = 0.26;
const returnRing = outline.slice(2, 14);
const sideShed = [outline[2], ...outline.slice(13, 19), [turn, -0.001]];

function grade(x, z) {
  const i = Math.floor(x - gradeOrigin[0]),
    j = Math.floor(z - gradeOrigin[1]);
  const u = x - gradeOrigin[0] - i,
    v = z - gradeOrigin[1] - j;
  return (
    (gradeGrid[j][i] * (1 - u) + gradeGrid[j][i + 1] * u) * (1 - v) +
    (gradeGrid[j + 1][i] * (1 - u) + gradeGrid[j + 1][i + 1] * u) * v
  );
}

function strip(out, slot, from, to, ya, za, yb, zb, color) {
  quad4(out, slot, [from, ya, za], [to, ya, za], [to, yb, zb], [from, yb, zb], color);
}

function greenhouse(out, tier) {
  abox(out, 'plaster', [west, -0.18, back], [turn, 3.5, back + 0.25], pale);
  for (const [index, [from, to]] of roomRanges.entries()) {
    const span = to - from,
      floor = grade((from + to) / 2, 0) + 0.19,
      sill = Math.max(0.49, floor + 0.46);
    abox(out, 'pavement', [from, floor - 0.14, back + 0.25], [to, floor, -0.23], paving);
    abox(
      out,
      'plaster',
      [from, Math.min(baseTop, floor) - 0.15, -0.3],
      [to, sill, glassFront],
      pale,
    );
    abox(out, 'stone', [from, sill - 0.09, -0.38], [to, sill, glassFront + 0.05], stone);
    const bays = tier === 0 ? 3 : tier === 1 ? 6 : tier === 2 ? 9 : Math.ceil(span / 0.82);
    for (let i = 0; i < bays; i++) {
      const a = from + (span * i) / bays,
        b = from + (span * (i + 1)) / bays;
      const tint = glass[(i + 2 * index) % glass.length];
      strip(out, 'glass', a, b, sill, glassFront, glassTop, glassFront, tint);
      strip(out, 'glass', a, b, glassTop, glassFront, ridgeY, ridgeZ, tint);
      const w = tier === 0 ? 0.12 : tier === 1 ? 0.077 : 0.048;
      beam(
        out,
        'metal',
        [a, sill, glassFront + 0.02],
        [a, glassTop, glassFront + 0.02],
        w,
        w,
        evergreen,
      );
      beam(
        out,
        'metal',
        [a, glassTop + 0.02, glassFront],
        [a, ridgeY + 0.02, ridgeZ],
        w,
        w,
        evergreen,
      );
    }
    for (const y of tier < 2 ? [glassTop] : [1.42, 2.07, glassTop]) {
      abox(
        out,
        'metal',
        [from, y - 0.034, glassFront - 0.04],
        [to, y + 0.034, glassFront + 0.045],
        evergreen,
      );
    }
    beam(
      out,
      'metal',
      [from, ridgeY + 0.045, ridgeZ],
      [to, ridgeY + 0.045, ridgeZ],
      0.105,
      0.105,
      evergreen,
    );
    strip(out, 'tile', from, to, ridgeY, ridgeZ, 3.51, back, index === 1 ? flashing : terracotta);
    if (tier >= 1) planting(out, from, to, floor, index, tier);
  }
  for (const [a, b] of dividers) {
    const threshold = grade((a + b) / 2, 0.06) + 0.058;
    abox(
      out,
      'plaster',
      [a, Math.min(baseTop, threshold) - 0.12, -0.32],
      [b, 2.82, glassFront + 0.025],
      pale,
    );
    abox(
      out,
      'metal',
      [a + 0.16, threshold, glassFront + 0.023],
      [b - 0.16, 2.53, glassFront + 0.047],
      door,
    );
    abox(
      out,
      'stone',
      [a + 0.09, threshold - 0.09, glassFront],
      [b - 0.09, threshold, glassFront + 0.2],
      stone,
    );
    if (tier >= 1) {
      strip(
        out,
        'glass',
        a + 0.23,
        b - 0.23,
        1.08,
        glassFront + 0.054,
        2.45,
        glassFront + 0.054,
        glass[1],
      );
      beam(
        out,
        'metal',
        [(a + b) / 2, 1.03, glassFront + 0.08],
        [(a + b) / 2, 2.53, glassFront + 0.08],
        0.055,
        0.064,
        evergreen,
      );
    }
    strip(out, 'tile', a, b, 2.84, glassFront, ridgeY, ridgeZ, flashing);
    strip(out, 'tile', a, b, ridgeY, ridgeZ, 3.51, back, terracotta);
  }
  abox(out, 'metal', [turn - 0.11, 2.95, back - 0.05], [turn + 0.16, 3.04, -0.023], flashing);
  const end = outwardRing([outline[0], outline[1], [west + 0.3, back], [west + 0.34, 0]]);
  extrude(out, 'plaster', end, baseTop, 3.48, pale, { top: false });
  tri(out, 'plaster', [west, 2.71, 0], [west, ridgeY, ridgeZ], [west, 3.48, back], pale);
  // Continuous gutter and sill retain the low garden-facing profile at skyline distance.
  beam(
    out,
    'metal',
    [west, glassTop + 0.03, 0.07],
    [turn, glassTop + 0.03, 0.07],
    0.145,
    0.13,
    evergreen,
  );
  if (tier >= 2) {
    for (const x of [west + 0.26, -13.86, 1.11, 15.43]) {
      beam(out, 'metal', [x, 0.6, 0.13], [x, glassTop, 0.11], 0.073, 0.073, evergreen);
    }
  }
}

function planting(out, from, to, floor, index, tier) {
  const start = from + 0.59,
    end = to - 0.59;
  const bedY = floor + 0.56,
    inner = -1.17,
    outer = -0.46;
  abox(out, 'plaster', [start, floor, inner], [end, bedY, outer], pale);
  abox(
    out,
    'dirt',
    [start + 0.05, bedY - 0.04, inner + 0.04],
    [end - 0.05, bedY + 0.011, outer - 0.04],
    soil,
  );
  abox(out, 'plaster', [start, floor, -7.72], [end, bedY, -6.42], pale);
  abox(out, 'dirt', [start + 0.045, bedY - 0.04, -7.65], [end - 0.045, bedY + 0.011, -6.5], soil);
  for (const z of [-0.82, -7.06]) {
    const count = tier === 1 ? 4 : tier === 2 ? 7 : 11;
    for (let i = 0; i < count; i++) {
      const x = start + ((end - start) * (i + 0.5)) / count;
      const p = (i + 3 * index) % 5;
      const r = 0.12 + 0.022 * p;
      if (tier === 3)
        lathe(
          out,
          'tile',
          [x, z],
          [
            [bedY, r * 0.72, r * 0.72],
            [bedY + 0.23, r, r],
          ],
          6,
          i % 2 === 0 ? terracotta : warmTile,
        );
      const y = bedY + (tier === 3 ? 0.22 : 0.02);
      for (let k = 0; k < (tier === 1 ? 3 : 6); k++) {
        const angle = i * 0.73 + (k * Math.PI) / 3;
        const dx = Math.cos(angle),
          dz = Math.sin(angle),
          h = 0.23 + 0.11 * ((3 * i + 2 * k + index) % 6);
        tri(
          out,
          'leaves',
          [x + dz * 0.1, y + 0.09, z - dx * 0.1],
          [x - dz * 0.1, y + 0.09, z + dx * 0.1],
          [x + dx * h * 0.62, y + h, z + dz * h * 0.62],
          leaves[(i + k + index) % leaves.length],
        );
      }
    }
  }
  if (tier >= 2)
    for (const x of [from + 0.32, to - 0.32]) {
      abox(out, 'stone', [x - 0.21, floor, -3.86], [x + 0.21, floor + 0.82, -3.44], stone);
      beam(out, 'metal', [x, floor + 0.82, -3.65], [x, ridgeY - 0.05, ridgeZ], 0.1, 0.1, evergreen);
    }
}

// Section the irregular tiled return through every original footprint corner.
function returnRoof(out, tier) {
  const eave = 3.25;
  const stations = [...new Set(returnRing.map((p) => p[1]))].sort((a, b) => a - b);
  const crossAt = (z) => {
    const xs = [];
    for (let i = 0; i < returnRing.length; i++) {
      const [a, b] = [returnRing[i], returnRing[(i + 1) % returnRing.length]];
      if (z < Math.min(a[1], b[1]) || z > Math.max(a[1], b[1]) || a[1] === b[1]) continue;
      xs.push(a[0] + ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]));
    }
    return [Math.min(...xs), Math.max(...xs)];
  };
  for (let i = 1; i < stations.length; i++) {
    const [a, b] = [stations[i - 1], stations[i]];
    // Sample just inside each band so a re-entrant corner starts a separate roof edge.
    const [w0, e0] = crossAt(a + 0.0001),
      [w1, e1] = crossAt(b - 0.0001);
    if ([w0, e0, w1, e1].some((x) => !Number.isFinite(x))) continue;
    const m0 = (w0 + e0) / 2,
      m1 = (w1 + e1) / 2;
    const h0 = eave + 0.28 * (e0 - w0),
      h1 = eave + 0.28 * (e1 - w1);
    if (e0 - w0 < 0.005) {
      tri(out, 'tile', [w1, eave, b], [m1, h1, b], [m0, eave, a], terracotta);
      tri(out, 'tile', [m1, h1, b], [e1, eave, b], [m0, eave, a], warmTile);
    } else if (e1 - w1 < 0.005) {
      tri(out, 'tile', [w0, eave, a], [w1, eave, b], [m0, h0, a], terracotta);
      tri(out, 'tile', [m0, h0, a], [w1, eave, b], [e0, eave, a], warmTile);
    } else {
      const wA = [w0, eave, a],
        wB = [w1, eave, b],
        eA = [e0, eave, a],
        eB = [e1, eave, b];
      const rA = [m0, h0, a],
        rB = [m1, h1, b];
      tri(out, 'tile', wA, wB, rB, terracotta);
      tri(out, 'tile', wA, rB, rA, terracotta);
      tri(out, 'tile', rA, rB, eB, warmTile);
      tri(out, 'tile', rA, eB, eA, warmTile);
      if (tier >= 2) beam(out, 'tile', rA, rB, 0.12, 0.12, warmTile);
    }
  }
  extrude(out, 'plaster', returnRing, baseTop, eave, pale, {
    top: true,
    topSlot: 'tile',
    topColor: terracotta,
  });
  const ring = outwardRing(returnRing);
  for (let i = 0; i < ring.length; i++) {
    const face = wallFace(ring[i], ring[(i + 1) % ring.length]);
    if (face.length < 5.5) continue;
    const count = Math.max(1, Math.floor(face.length / 3.9));
    for (let j = 0; j < count; j++) {
      const u = (face.length * (j + 0.5)) / count;
      fbox(out, 'metal', face, u - 0.4, u + 0.4, 1.38, 2.5, 0.015, 0.058, door);
      if (tier >= 1) fbox(out, 'stone', face, u - 0.49, u + 0.49, 1.29, 1.4, 0.01, 0.12, stone);
      if (tier >= 2)
        fbox(out, 'metal', face, u - 0.032, u + 0.032, 1.45, 2.43, 0.06, 0.098, evergreen);
    }
  }
  for (const [x, z] of [
    [20, -19],
    [19, -30],
  ]) {
    abox(out, 'plaster', [x - 0.32, 4.32, z - 0.25], [x + 0.32, 5.59, z + 0.25], pale);
    abox(out, 'tile', [x - 0.41, 5.55, z - 0.34], [x + 0.41, 5.7, z + 0.34], terracotta);
  }
}

function build(sink, tier) {
  const out = withFootprintCaps(sink);
  const floor = Math.min(-0.35, ...outline.map((p) => grade(...p) - 0.2));
  extrude(out, 'stone', outline, floor, baseTop, stone, { top: false });
  greenhouse(out, tier);
  returnRoof(out, tier);
  extrude(out, 'plaster', sideShed, baseTop, 2.98, pale, { topSlot: 'tile', topColor: flashing });
  const entrance = wallFace([farEnd - 3.5, 0], [farEnd, 0]);
  const threshold = grade(farEnd - 1.9, 0) + 0.049;
  fbox(out, 'metal', entrance, 0.72, 2.37, threshold, threshold + 2.28, 0.015, 0.065, door);
  if (tier >= 2)
    fbox(out, 'stone', entrance, 0.63, 2.45, threshold - 0.18, threshold, -0.02, 0.24, stone);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
