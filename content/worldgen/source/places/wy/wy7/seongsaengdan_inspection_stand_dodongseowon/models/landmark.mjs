import { readFileSync } from 'node:fs';
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const { axis, front } = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url)));
export const surfaces = {
  head: { slot: 'trim', graph: 'stone_granite', roughness: 0.96 },
  support: { slot: 'foundation', graph: 'stone_granite', roughness: 0.98 },
};

const head = ['525a65', '535b66', '545c67', '545c66', '515963'].map(rgb);
const top = rgb('616974');
const stem = ['8c8173', '8d8274', '8d8376', '8b8072', '8c8275'].map(rgb);
const foot = ['8a8173', '8b8274', '8c8375', '8a8173', '8b8274'].map(rgb);
const P = ([u, y, v]) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];

function noise(index) {
  const cell = Math.imul(index + 29, 92837111);
  const stirred = Math.imul(cell ^ (cell >>> 11), 515729);
  return ((stirred ^ (stirred >>> 13)) >>> 0) / 4294967295 - 0.5;
}

function ring([halfWidth, halfDepth, height, clipping], count, row, wear, shift, levelTop) {
  const corners = [
    [-halfWidth + clipping, halfDepth],
    [halfWidth - clipping, halfDepth],
    [halfWidth, halfDepth - clipping],
    [halfWidth, -halfDepth + clipping],
    [halfWidth - clipping, -halfDepth],
    [-halfWidth + clipping, -halfDepth],
    [-halfWidth, -halfDepth + clipping],
    [-halfWidth, halfDepth - clipping],
  ];
  return corners.flatMap(([u, v], edge) => {
    const [nu, nv] = corners[(edge + 1) % corners.length];
    const steps = edge % 2 === 0 ? count : 1;
    return Array.from({ length: steps }, (_, index) => {
      const t = index / steps;
      const j = edge * 271 + index * 47 + shift;
      const amount = index === 0 ? wear * 0.76 : wear;
      return [
        u + (nu - u) * t + noise(j + row * 521) * amount,
        height + (levelTop ? 0 : noise(j + 91 + row * 361) * amount * 0.54),
        v + (nv - v) * t + noise(j + 13 + row * 273) * amount,
      ];
    });
  });
}

function stone(out, slot, profiles, count, sides, upper, wear, shift) {
  const points = profiles.map((profile, index) =>
    ring(profile, count, index, wear, shift, index === profiles.length - 1).map(P),
  );
  for (let row = 1; row < points.length; row++) {
    const lower = points[row - 1];
    const higher = points[row];
    for (let i = 0; i < lower.length; i++) {
      const next = (i + 1) % lower.length;
      quad4(
        out,
        slot,
        lower[i],
        lower[next],
        higher[next],
        higher[i],
        sides[(i * 7 + row * 2) % sides.length],
      );
    }
  }
  const low = points[0];
  const high = points.at(-1);
  const base = P([0, profiles[0][2], 0]);
  const crest = P([0, profiles.at(-1)[2], 0]);
  const faceCount = high.length;
  for (let i = 0; i < faceCount; i++) {
    const next = (i + 1) % faceCount;
    tri(out, slot, base, low[next], low[i], sides[0]);
    tri(out, slot, crest, high[i], high[next], upper);
  }
}

function build(out, level) {
  const coarse = level === 0;
  const detail = [1, 3, 5, 8][level];
  const wear = [0.003, 0.007, 0.011, 0.015][level];
  stone(
    out,
    'support',
    [
      [0.208, 0.189, -0.155, 0.039],
      [0.218, 0.199, -0.013, 0.047],
      [0.195, 0.181, 0.026, 0.038],
      [0.167, 0.153, 0.039, 0.03],
    ],
    detail,
    foot,
    foot[2],
    wear,
    127,
  );
  stone(
    out,
    'support',
    [
      [0.147, 0.139, 0.032, 0.02],
      [0.149, 0.14, 0.095, 0.022],
      [0.143, 0.135, 0.347, 0.014],
      [0.15, 0.143, 0.419, 0.023],
    ],
    detail,
    stem,
    stem[2],
    wear * 0.61,
    953,
  );
  const profile = coarse
    ? [
        [0.321, 0.287, 0.405, 0.026],
        [0.353, 0.318, 0.448, 0.036],
        [0.352, 0.319, 0.61, 0.033],
        [0.321, 0.292, 0.64, 0.027],
      ]
    : [
        [0.306, 0.277, 0.405, 0.034],
        [0.336, 0.302, 0.423, 0.038],
        [0.352, 0.319, 0.45, 0.041],
        [0.352, 0.318, 0.522, 0.041],
        [0.35, 0.318, 0.61, 0.039],
        [0.331, 0.299, 0.64, 0.031],
      ];
  stone(out, 'head', profile, detail, head, top, wear, 389);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
