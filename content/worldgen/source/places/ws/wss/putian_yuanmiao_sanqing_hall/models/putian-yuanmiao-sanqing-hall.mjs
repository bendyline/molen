import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
  base: { slot: 'trim', graph: 'stone_limestone', roughness: 0.93 },
  timber: { slot: 'trim', graph: 'wood_painted_lap', roughness: 0.89 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.87 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};
const timber = ['846c5c', '906e5d', '927262', '8f6a58'].map(rgb);
const slate = ['9c6647', '936449', 'a17453', '966248'].map(rgb);
const base = rgb('a8a496'),
  pale = rgb('b8af9d'),
  walls = rgb('8d8275');
const dark = rgb('696358'),
  glaze = rgb('6f695d');
function roofPoint(eave, run, rise, side, u, v, offset = 0) {
  const w = eave * (1 - 0.24 * v),
    d = run * (1 - 0.961 * v);
  const ring = [
    [-w, d],
    [w, d],
    [w, -d],
    [-w, -d],
  ];
  const a = ring[side],
    b = ring[(side + 1) % 4];
  const lift = 1.08 * Math.pow(Math.abs(2 * u - 1), 4.12) * Math.pow(1 - v, 1.8);
  return [
    a[0] + (b[0] - a[0]) * u,
    9.17 + rise * Math.pow(v, 1.5) + lift + offset,
    a[1] + (b[1] - a[1]) * u,
  ];
}
function hallRoof(out, detail) {
  const dimensions = [18.7, 13.1, 6.12];
  const n = detail === 'master' ? 17 : detail === 'district' ? 10 : 5,
    m = detail === 'master' ? 8 : detail === 'district' ? 5 : 3;
  for (let side = 0; side < 4; side++)
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        const u = i / n,
          U = (i + 1) / n,
          v = j / m,
          V = (j + 1) / m;
        const at = (u, v, y = 0) => roofPoint(...dimensions, side, u, v, y);
        const a = at(u, v),
          b = at(U, v),
          c = at(U, V),
          d = at(u, V);
        const A = at(u, v, -0.48),
          B = at(U, v, -0.48),
          C = at(U, V, -0.48),
          D = at(u, V, -0.48);
        const color = slate[(side + i) % 4];
        tri(out, 'roof', a, b, c, color);
        tri(out, 'roof', a, c, d, color);
        tri(out, 'timber', A, C, B, dark);
        tri(out, 'timber', A, D, C, dark);
        if (j === 0) quad4(out, 'roof', b, a, A, B, slate[2]);
        if (detail === 'master' && side % 2 === 0 && j === 0)
          beam(
            out,
            'timber',
            at(u, 0.07, -0.51),
            at(U, 0.21, -0.51),
            0.16,
            0.17,
            timber[(i + 1) % 4],
          );
      }
  abox(out, 'roof', [-14.62, 14.72, -0.72], [14.62, 15.72, 0.72], slate[2]);
  if (detail !== 'skyline') {
    for (const sign of [-1, 1]) {
      beam(out, 'roof', [sign * 14.31, 15.62, 0], [sign * 15.47, 16.41, 0], 0.27, 0.34, slate[0]);
      beam(out, 'roof', [sign * 15.47, 16.41, 0], [sign * 15.84, 16.61, 0.03], 0.18, 0.2, slate[0]);
    }
  }
}
function portico(out, detail) {
  const z = 9.93,
    spans = [-15.2, -10.08, -5.04, 0, 5.04, 10.08, 15.2];
  for (const [i, x] of spans.entries()) {
    const n = detail === 'master' ? 12 : detail === 'district' ? 8 : 5;
    lathe(
      out,
      'base',
      [x, z],
      [
        [1.5, 0.73, 0.73],
        [1.63, 0.77, 0.77],
        [1.93, 0.48, 0.48],
        [2.12, 0.43, 0.43],
      ],
      n,
      pale,
    );
    beam(
      out,
      'timber',
      [x, 2.08, z],
      [x, 9.55 + 0.52 * Math.pow(Math.abs(x) / 15.2, 4), z],
      0.5,
      0.51,
      timber[i % 4],
    );
    if (detail !== 'skyline') {
      abox(out, 'timber', [x - 0.43, 8.12, z - 0.43], [x + 0.43, 8.56, z + 0.43], timber[2]);
      for (const sign of [-1, 1])
        beam(
          out,
          'timber',
          [x, 8.16, z],
          [x + 0.84 * sign, 8.87, z - 0.32],
          0.18,
          0.25,
          timber[(i + 2) % 4],
        );
    }
  }
  for (const y of [8.45, 8.86]) {
    beam(out, 'timber', [-17.1, y, z], [17.1, y, z], 0.37, 0.44, timber[2]);
  }
}
function mainRoom(out, detail) {
  const z = 5.14;
  abox(out, 'wall', [-14.45, 1.49, -10.29], [14.45, 9.23, z], walls);
  const count = detail === 'master' ? 12 : detail === 'district' ? 8 : 4;
  for (let i = 0; i < count; i++) {
    const x = -12.31 + (i * 24.62) / count,
      X = x + 24.62 / count;
    quad4(
      out,
      'glass',
      [x + 0.06, 2.14, z + 0.046],
      [X - 0.06, 2.14, z + 0.046],
      [X - 0.06, 7.59, z + 0.046],
      [x + 0.06, 7.59, z + 0.046],
      glaze,
    );
    if (detail !== 'skyline')
      beam(out, 'timber', [x, 2.16, z + 0.1], [x, 7.56, z + 0.1], 0.17, 0.17, timber[i % 4]);
  }
}
function make(out, detail) {
  abox(out, 'stone', [-16.4, -2, -11.3], [16.4, 1.51, 12.7], base);
  for (let i = 0; i < 8; i++) {
    const z = 16 - i * 0.47;
    abox(out, 'stone', [-5.7, -2, z - 0.56], [5.7, ((i + 1) * 1.51) / 8, z], base);
  }
  mainRoom(out, detail);
  portico(out, detail);
  hallRoof(out, detail);
}
export const buildMaster = outward((out) => make(out, 'master'));
export const buildDistrict = outward((out) => make(out, 'district'));
export const buildSkyline = outward((out) => make(out, 'skyline'));
