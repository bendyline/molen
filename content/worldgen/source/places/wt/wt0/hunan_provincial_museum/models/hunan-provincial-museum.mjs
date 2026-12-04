import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.81 },
  eave: { slot: 'trim', graph: 'concrete_boardformed', roughness: 0.88 },
  step: { slot: 'foundation', graph: 'stone_granite', roughness: 0.93 },
  garden: { slot: 'roof', graph: 'concrete_plain', roughness: 0.94 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.81 },
};
const limestone = ['b6ad99', 'beb39e', 'bdb4a4', 'b7ad9c'].map(rgb);
const slate = ['91938a', '8d928b', 'a09f96', '969991'].map(rgb);
const glass = ['6d7b7a', '647776', '667875', '71807e'].map(rgb);
const planted = ['858c70', '848a71', '8c926f', '888e71'].map(rgb);
const stone = rgb('a9a697'),
  beamColor = rgb('9da197');
const brim = [
  [-66, 32],
  [12, 39],
  [58, 18],
  [70, -14],
  [30, -52],
  [-44, -46],
];
const slit = [
  [-18, 3],
  [7, 8],
  [22, 1],
  [24, -11],
  [10, -25],
  [-19, -22],
];
function roofPoint(i, t, offset) {
  const [x, z] = brim[i],
    [q, p] = slit[i];
  const y = 34.2 + [-0.2, 2.75, 0.1, 1.39, -0.58, 2.07][i] * (1 - t) - 6.7 * t;
  return [x + (q - x) * t, y + offset, z + (p - z) * t];
}
function roofRing(out, detail) {
  const n = detail === 'master' ? 10 : detail === 'district' ? 6 : 3;
  const m = detail === 'master' ? 6 : detail === 'district' ? 4 : 2;
  const at = (k, f, t, h = 0) => {
    const a = roofPoint(k, t, h),
      b = roofPoint((k + 1) % 6, t, h);
    return a.map((v, j) => v + (b[j] - v) * f);
  };
  for (let side = 0; side < 6; side++)
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        const u = i / n,
          U = (i + 1) / n,
          t = j / m,
          T = (j + 1) / m;
        const a = at(side, u, t),
          b = at(side, U, t),
          c = at(side, U, T),
          d = at(side, u, T);
        const A = at(side, u, t, -2.38),
          B = at(side, U, t, -2.38),
          C = at(side, U, T, -2.38),
          D = at(side, u, T, -2.38);
        const tint = slate[(side + (i % 4)) % 4],
          over = limestone[0];
        tri(out, 'roof', a, b, c, tint);
        tri(out, 'roof', a, c, d, tint);
        tri(out, 'eave', A, C, B, over);
        tri(out, 'eave', A, D, C, over);
        if (j === 0) quad4(out, 'eave', b, a, A, B, over);
        if (j === m - 1) quad4(out, 'trim', c, d, D, C, beamColor);
      }
  const center = [4, 26.45, -7.8];
  for (let i = 0; i < 6; i++) {
    const a = roofPoint(i, 1, -0.7),
      b = roofPoint((i + 1) % 6, 1, -0.7);
    tri(out, 'glass', a, b, center, glass[i % 4]);
    if (detail !== 'skyline') beam(out, 'trim', a, center, 0.21, 0.21, beamColor);
  }
}
function entryHall(out, detail) {
  const outline = [
    [-45, 24],
    [42, 25],
    [58, -6],
    [53, -33],
    [-42, -35],
    [-55, -9],
  ];
  const bays = detail === 'master' ? 14 : detail === 'district' ? 8 : 4;
  for (let k = 0; k < outline.length; k++) {
    const a = outline[k],
      b = outline[(k + 1) % outline.length];
    const from = k < 3 ? 4.51 : 3.3,
      top = k === 0 ? 31.8 : 31.4;
    const at = (i, y) => [a[0] + ((b[0] - a[0]) * i) / bays, y, a[1] + ((b[1] - a[1]) * i) / bays];
    for (let j = 0; j < bays; j++) {
      const p = at(j, from),
        q = at(j + 1, from),
        r = at(j + 1, top),
        s = at(j, top);
      quad4(out, 'glass', p, q, r, s, glass[(j + k) % 4]);
      if (detail === 'skyline') continue;
      beam(out, 'trim', p, s, 0.22, 0.24, beamColor);
      if (detail === 'master')
        for (const y of [10.2, 16.5, 22.4, 28.02])
          beam(out, 'trim', at(j, y), at(j + 1, y), 0.15, 0.18, beamColor);
    }
  }
}
function sideWing(out, sign, detail) {
  const a = sign < 0 ? -73 : 48,
    b = sign < 0 ? -42 : 78;
  abox(out, 'wall', [a, 2.2, -43], [b, 13.37, 22], limestone[1]);
  abox(out, 'wall', [a + 1.2, 13.36, -42], [b - 1.2, 16.17, 11.5], limestone[2]);
  abox(out, 'garden', [a + 1.1, 16.17, -41.9], [b - 1.1, 16.41, 11.64], planted[sign < 0 ? 0 : 2]);
  abox(out, 'wall', [a + 1.78, 16.4, -41.38], [b - 1.78, 17.15, 6.7], limestone[2]);
  abox(out, 'garden', [a + 1.75, 17.15, -41.36], [b - 1.75, 17.25, 6.74], planted[3]);
  if (detail === 'master')
    for (let i = 0; i < 6; i++) {
      const x = a + 1 + ((b - a - 2) * i) / 6;
      beam(out, 'eave', [x, 5.1, 22.022], [x, 13.3, 22.022], 0.13, 0.15, limestone[0]);
    }
}
function make(out, detail) {
  abox(out, 'step', [-76, 0, -44], [79, 2.21, 25], stone);
  abox(out, 'step', [-48, 2.2, -26], [46, 4.51, 28], stone);
  const n = detail === 'master' ? 22 : detail === 'district' ? 12 : 7;
  for (let i = 0; i < n; i++) {
    const z = 44.6 - (i * 16.7) / n;
    abox(out, 'step', [-39.2, 0, z - 16.7 / n - 0.1], [39.2, (4.45 * (i + 1)) / n, z], stone);
  }
  for (const sign of [-1, 1]) sideWing(out, sign, detail);
  entryHall(out, detail);
  roofRing(out, detail);
  if (detail !== 'skyline') {
    for (const x of [-33, -22, -11, 0, 11, 22, 33])
      beam(out, 'trim', [x, 4.48, 24.6], [x, 30.3, 24.6], 0.28, 0.3, beamColor);
  }
}
export const buildMaster = (out) => make(out, 'master');
export const buildDistrict = (out) => make(out, 'district');
export const buildSkyline = (out) => make(out, 'skyline');
