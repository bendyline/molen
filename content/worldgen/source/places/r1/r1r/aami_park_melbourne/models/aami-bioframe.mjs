/** Twenty triangulated roof shells surrounding an open rectangular pitch. */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  aluminum: { slot: 'roof', graph: 'metal_painted', roughness: 0.73, metallic: 0.19 },
  glaze: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4, metallic: 0.1 },
  track: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.64, metallic: 0.13 },
  playing: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.96, metallic: 0 },
};

const whites = ['d8d9d1', 'daded5', 'cdd1c9', 'd1d5ce', 'e2e2d8'].map(rgb);
const seams = rgb('aab4ad');
const glass = ['697d78', '758a82', '81928a'].map(rgb);
const concrete = rgb('a9a99a');
const dark = rgb('56645b');
const seats = ['59776b', '72887b', '5f7668'].map(rgb);
const turf = ['668953', '759756'].map(rgb);
const line = rgb('e4e0cb');

const levels = {
  skyline: { shellU: 4, shellV: 4, rows: 2, gates: 0, rails: false },
  district: { shellU: 6, shellV: 6, rows: 4, gates: 1, rails: false },
  street: { shellU: 12, shellV: 10, rows: 9, gates: 2, rails: true },
  closeup: { shellU: 18, shellV: 16, rows: 15, gates: 3, rails: true },
};

function roof(out, options, flank, sign, cell) {
  const total = flank ? 6 : 4;
  const exterior = flank ? 68 : 92;
  const interior = flank ? 41 : 66;
  const top = flank ? [26.4, 28.9, 30, 30, 28.9, 26.4][cell] : [24.45, 26.2, 26.2, 24.45][cell];
  const point = (column, row) => {
    const u = column / options.shellU;
    const v = row / options.shellV;
    const wave = Math.sin(Math.PI * u);
    const half = flank ? 92 - 26 * v : 68 - 27 * v;
    const a = half * ((2 * (cell + u)) / total - 1);
    const edge = exterior + (interior - exterior) * v + 3.03 * wave * Math.cos(Math.PI * v);
    const baseY = 9.5 + 11.4 * v;
    const y = baseY + (top - baseY) * wave * Math.sin(Math.PI * v);
    return flank ? [sign * edge, y, a] : [a, y, sign * edge];
  };
  const invert = flank ? sign > 0 : sign < 0;
  for (let u = 0; u < options.shellU; u++) {
    for (let v = 0; v < options.shellV; v++) {
      const A = point(u, v);
      const B = point(u + 1, v);
      const C = point(u + 1, v + 1);
      const D = point(u, v + 1);
      const rev = (triVerts) => (invert ? triVerts.reverse() : triVerts);
      const tint = (u * 2 + v + cell * 3) % whites.length;
      const glassPanel = v < options.shellV / 3 && (u + v * 2 + cell) % 9 === 0;
      if ((u + v) % 2 === 0) {
        tri(
          out,
          glassPanel ? 'glaze' : 'aluminum',
          ...rev([A, B, C]),
          glassPanel ? glass[cell % 3] : whites[tint],
        );
        tri(out, 'aluminum', ...rev([A, C, D]), whites[(tint + 1) % 5]);
      } else {
        tri(out, 'aluminum', ...rev([A, B, D]), whites[tint]);
        tri(
          out,
          glassPanel ? 'glaze' : 'aluminum',
          ...rev([B, C, D]),
          glassPanel ? glass[cell % 3] : whites[(tint + 1) % 5],
        );
      }
      if (options.rails && (v === 0 || v === options.shellV - 1)) {
        const [a, b] = v === 0 ? [A, B] : [D, C];
        beam(out, 'trim', a, b, 0.16, 0.135, seams);
      }
    }
  }
  for (let i = 0; i < options.gates; i++) {
    const a = point((options.shellU * (i + 1)) / (options.gates + 1), 0);
    const b = [a[0] - (flank ? 0 : 1.05), 0.52, a[2] - (flank ? 1.05 : 0)];
    beam(out, 'track', b, a, 0.4, 0.45, concrete);
  }
}

function upSlope(out, flank, sign, rows) {
  for (let i = 0; i < rows; i++) {
    const t = (i + 1) / rows;
    const a = (flank ? 38.8 : 65.7) + (i * (flank ? 26 : 17)) / rows;
    const b = (flank ? 38.8 : 65.7) + t * (flank ? 26 : 17);
    const y = 1.04 + t * (flank ? 17.6 : 12.25);
    const point = (u, v, dy = 0) => {
      const run = flank ? 65.7 + ((v - 38.8) * 17) / 26 : 38.8 + ((v - 65.7) * 26) / 17;
      return flank ? [v * sign, y + dy, u * run] : [u * run, y + dy, v * sign];
    };
    const top = [point(-1, a), point(1, a), point(1, b), point(-1, b)];
    if (flank ? sign < 0 : sign > 0) top.reverse();
    quad4(out, 'playing', ...top, seats[i % 3]);
    const height = (flank ? 17.6 : 12.25) / rows;
    const front = [point(-1, a, -height), point(1, a, -height), point(1, a), point(-1, a)];
    if (flank ? sign > 0 : sign < 0) front.reverse();
    quad4(out, 'track', ...front, concrete);
  }
}

function enclosure(out, options) {
  abox(out, 'track', [-73.5, 0, -97.2], [73.5, 0.34, 96.8], concrete);
  for (const s of [-1, 1]) {
    abox(out, 'glaze', [s * 65.5 - 1.55, 0.31, -81.2], [s * 65.5 + 1.55, 9.52, 81.2], glass[0]);
    abox(out, 'glaze', [-55.3, 0.31, s * 87.2 - 1.65], [55.3, 9.37, s * 87.2 + 1.65], glass[1]);
    abox(out, 'track', [s * 65.5 - 1.57, 3.56, -81.14], [s * 65.5 + 1.57, 4.17, 81.14], dark);
    abox(out, 'track', [-55.24, 3.56, s * 87.2 - 1.72], [55.24, 4.17, s * 87.2 + 1.72], dark);
    for (const x of [-57.6, 57.6]) {
      abox(out, 'track', [x - 5.3, 0.3, s * 82 - 5.2], [x + 5.3, 9.61, s * 82 + 5.2], concrete);
    }
    for (const flank of [true, false]) {
      upSlope(out, flank, s, options.rows);
      for (let k = 0; k < (flank ? 6 : 4); k++) roof(out, options, flank, s, k);
    }
  }
}

function pitch(out, detailed) {
  for (let i = 0; i < 10; i++) {
    const z = -65 + 13 * i;
    quad4(
      out,
      'playing',
      [-38, 0.42, z + 13],
      [38, 0.42, z + 13],
      [38, 0.42, z],
      [-38, 0.42, z],
      turf[i % 2],
    );
  }
  if (!detailed) return;
  for (const x of [-34, 34]) {
    abox(out, 'playing', [x - 0.105, 0.422, -52.5], [x + 0.105, 0.433, 52.5], line);
  }
  for (const z of [-52.5, 0, 52.5]) {
    abox(out, 'playing', [-34, 0.422, z - 0.11], [34, 0.433, z + 0.11], line);
  }
}

function build(out, options) {
  enclosure(out, options);
  pitch(out, options.rails);
}

export const buildSkyline = outward((out) => build(out, levels.skyline), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, levels.district));
export const buildStreet = outward((out) => build(out, levels.street));
export const buildCloseup = outward((out) => build(out, levels.closeup));
