import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  shaft: { slot: 'wall', graph: 'stone_granite', roughness: 0.9 },
  terrace: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
  relief: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.91 },
  cap: { slot: 'trim', graph: 'stone_granite', roughness: 0.91 },
  band: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.8 },
};
const light = ['c6c3be', 'cbc9c4', 'bcbab7', 'bebebf'].map(rgb);
const steps = ['999998', 'a7a6a3', '9c9b98'].map(rgb);
const dark = ['909084', '969080', 'a99e8e', '8f8677'].map(rgb);
const flag = ['a07062', '896459', '985e51', 'ae7666'].map(rgb);
function rectangular(y, w, d, z) {
  return [
    [-w, y, z + d],
    [w, y, z + d],
    [w, y, z - d],
    [-w, y, z - d],
  ];
}
function masonry(out, slot, profiles, colors) {
  const rings = profiles.map((p) => rectangular(...p));
  for (let row = 0; row + 1 < rings.length; row++) {
    const a = rings[row],
      b = rings[row + 1];
    for (let side = 0; side < 4; side++) {
      const next = (side + 1) % 4;
      quad4(out, slot, a[side], a[next], b[next], b[side], colors[(side + row) % colors.length]);
    }
  }
  quad4(out, slot, ...rings.at(-1), colors[1]);
}
function wallRelief(out, side, detail) {
  const z = -1.1;
  const sign = side > 0 ? 1 : -1;
  const x0 = sign * 6.2,
    x1 = sign * 14.3;
  const inner = Math.min(x0, x1),
    outer = Math.max(x0, x1);
  abox(out, 'terrace', [inner, 2.25, -12.8], [outer, 7.75, z], steps[0]);
  abox(out, 'shaft', [inner - 0.13, 7.74, -13.0], [outer + 0.13, 8.1, z + 0.17], light[0]);
  for (let i = 0; i < 4; i++) {
    const x = inner + 0.28 + i * 1.9;
    abox(out, 'relief', [x, 3.15, z - 0.04], [x + 1.78, 6.77, z + 0.11], dark[(i + 1) % 4]);
    if (detail === 'skyline') continue;
    for (let j = 0; j < (detail === 'master' ? 11 : 5); j++) {
      const left = x + 0.1 + (j * 1.52) / (detail === 'master' ? 11 : 5),
        w = 0.12;
      const y = 3.37 + (j % 4) * 0.34;
      const height = 1.3 + 0.93 * Math.abs(Math.sin(j * 0.81 + i));
      tri(
        out,
        'relief',
        [left - w, y, z + 0.115],
        [left + w, y + 0.38, z + 0.131],
        [left + 0.07, y + height, z + 0.21],
        dark[(i + j) % 4],
      );
    }
  }
}
function crown(out, detail) {
  const z = 1.5;
  const back = -1.35;
  const arc = [
    [-3.76, 41.3],
    [-2.4, 44.1],
    [-2.9, 49.2],
    [-1.35, 51.9],
    [0.5, 53.6],
    [1.92, 53.15],
    [4.7, 53.6],
    [7.7, 51.35],
    [9.55, 49.04],
    [8.75, 46.08],
    [5.99, 47.68],
    [3.04, 49.1],
    [0.74, 46.2],
  ];
  const c = [2.1, 49.11, z + 0.11],
    b = [2.1, 49.11, back - 0.15];
  for (let i = 0; i < arc.length; i++) {
    const [x, y] = arc[i],
      [xx, yy] = arc[(i + 1) % arc.length];
    const a = [x, y, z + 0.2 * Math.sin(i)],
      d = [xx, yy, z + 0.2 * Math.sin(i + 1)];
    const A = [x, y, back],
      D = [xx, yy, back];
    tri(out, 'cap', c, d, a, flag[(i + 1) % 4]);
    tri(out, 'cap', b, A, D, flag[i % 4]);
    quad4(out, 'cap', a, d, D, A, flag[(i + 2) % 4]);
  }
  masonry(
    out,
    'shaft',
    [
      [43.3, 3.35, 3.0, 0],
      [47.75, 2.1, 2.42, 0],
      [48.9, 1.72, 1.77, 0],
    ],
    light,
  );
  if (detail !== 'skyline') {
    const center = [4.0, 50.9, z + 0.37];
    for (let i = 0; i < 5; i++) {
      const a = (i * 2 * Math.PI) / 5 + Math.PI / 2;
      const p = (k, r) => [center[0] + r * Math.cos(k), center[1] + r * Math.sin(k), center[2]];
      tri(out, 'band', center, p(a - 0.6, 0.4), p(a, 0.93), rgb('a28853'));
      tri(out, 'band', center, p(a, 0.93), p(a + 0.6, 0.4), rgb('a28853'));
    }
    beam(out, 'band', [-2.86, 43.0, -1], [-2.19, 49.8, -0.8], 0.22, 0.24, flag[2]);
  }
}
function make(out, detail) {
  abox(out, 'terrace', [-23, 0, -21], [23, 2.25, 13.7], steps[0]);
  const n = detail === 'master' ? 16 : detail === 'district' ? 9 : 5;
  for (let i = 0; i < n; i++) {
    const y = (2.25 * (i + 1)) / n,
      z = 23 - (9 * i) / n;
    abox(out, 'terrace', [-19.2, 0, z - 9 / n - 0.08], [19.2, y, z], steps[i % 3]);
  }
  masonry(
    out,
    'shaft',
    [
      [2.25, 6.3, 7.1, 0],
      [7.66, 6.3, 7.1, 0],
      [8.15, 5.45, 6.16, 0],
      [11.98, 4.9, 5.4, 0],
      [14.58, 4.15, 4.5, 0],
      [36.4, 3.53, 3.71, 0],
      [42.46, 3.27, 3.29, 0],
      [44.0, 3.13, 3.15, 0],
    ],
    light,
  );
  for (const sign of [-1, 1]) wallRelief(out, sign, detail);
  crown(out, detail);
  if (detail !== 'skyline') {
    // Hand-drawn straight strokes for 八一南昌起义纪念塔. The open
    // square view by Liuxingy establishes the order and the gold color.
    const lettering = [
      '32 25 08,51 65 88',
      '04 84',
      '01 81,40 43,18 13 73 78 68,24 35,64 55,25 65,26 66,45 48',
      '30 60 63 23 20 30,21 61,14 74 78 18 14,16 76',
      '01 31,10 14,03 33,05 08,24 27,25 35,07 28 88,41 71 74 44 47 77 86',
      '30 52,70 65 47 08,11 25 47 88',
      '20 02 22,32 04 34,06 36,41 71 74 44 47 77 86',
      '03 40 83,32 42,23 63 55,16 08,26 28 68 67,45 56,76 88',
      '02 22,10 17,08 26,31 81,40 42,70 72,33 52 83,44 74,35 75 78 38 35',
    ];
    for (const [row, lines] of lettering.entries()) {
      const project = (pt) => {
        const y = 38.2 - row * 2.52 - (Number(pt[1]) - 4) * 0.21;
        const z = y > 36.4 ? 3.71 - (y - 36.4) * 0.069 : 4.5 - (y - 14.58) * 0.036;
        return [(Number(pt[0]) - 4) * 0.21, y, z + 0.11];
      };
      for (const line of lines.split(',')) {
        const points = line.split(' ').map(project);
        for (let k = 1; k < points.length; k++)
          beam(out, 'band', points[k - 1], points[k], 0.12, 0.12, rgb('ad8443'));
      }
    }
  }
  if (detail === 'master') {
    for (const x of [-2.15, 2.15]) {
      beam(out, 'relief', [x, 16.2, 4.4], [x * 0.84, 43.1, 3.34], 0.13, 0.14, dark[2]);
    }
  }
}
export const buildMaster = (out) => make(out, 'master');
export const buildDistrict = (out) => make(out, 'district');
export const buildSkyline = (out) => make(out, 'skyline');
