import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  gfcr: { slot: 'wall', graph: 'concrete_panel', roughness: 0.91 },
  face: { slot: 'trim', graph: 'concrete_plain', roughness: 0.87 },
  roof: { slot: 'roof', graph: 'concrete_panel', roughness: 0.84 },
  plinth: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.86 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.22 },
};
const shell = ['c5c7be', 'c7c7bc', 'c7cbc2', 'c3c5bd', 'c8c8be'].map(rgb);
const membrane = ['d0d3ca', 'd3d5cc', 'd1d4cd', 'ced0c7'].map(rgb);
const glass = ['657677', '687977', '627271', '6b7c7b', '657578'].map(rgb),
  sill = rgb('a6a99f');

const venues = [
  [
    [82.4, -44],
    [74.4, -53.6],
    [62.5, -58.8],
    [51.3, -56.8],
    [46.1, -51.6],
    [42.1, -42.4],
    [42.9, -30.4],
    [47.7, -21.7],
    [44.9, -12.9],
    [42.1, -7.3],
    [38.1, -2.5],
    [37.3, 7],
    [33.7, 13],
    [23.8, 25],
    [12.6, 34.6],
    [3.4, 46.1],
    [-4.6, 61.3],
    [-5.7, 76.8],
    [-0.2, 86.8],
    [7.8, 92.4],
    [20.6, 94.4],
    [32.8, 93.3],
    [45.7, 89.9],
    [57, 85.4],
    [64.6, 81],
    [69.9, 75.2],
    [74.3, 72.3],
    [79.6, 71.8],
    [84.3, 73.9],
    [89.3, 74.4],
    [94.6, 73.9],
    [98.8, 71.5],
    [105.4, 72.3],
    [111.4, 73.9],
    [113.8, 78.9],
    [119.6, 84.4],
    [126.4, 87.8],
    [132.5, 90.2],
    [139.9, 90.2],
    [145.9, 87.8],
    [149.3, 82.8],
    [152, 76],
    [152.8, 67.6],
    [150, 57.4],
    [143.1, 46.8],
    [136.4, 39.3],
    [134.8, 31],
    [135.5, 26.1],
    [137.2, 19.2],
    [141.7, 13.4],
    [152.8, 7.1],
    [160.9, 2.4],
    [166.2, -2.7],
    [169.2, -9.8],
    [171.5, -18.5],
    [170.1, -27.5],
    [165.9, -34.8],
    [159.4, -39],
    [152.9, -40.7],
    [145.4, -40.8],
    [137.9, -39.5],
    [129.6, -34.2],
    [124, -30.4],
    [116.8, -27.1],
    [109.8, -25.7],
    [103.9, -25.3],
    [97.4, -27.1],
    [91.7, -30.1],
    [86.9, -35.5],
  ],
  [
    [-75.9, 79.4],
    [-74.9, 88.6],
    [-75.5, 99.9],
    [-80.5, 112.1],
    [-86.6, 122.5],
    [-94, 130.9],
    [-105, 137.4],
    [-120.4, 142],
    [-137.7, 143.4],
    [-155.3, 141.6],
    [-169.8, 137.6],
    [-179.8, 130.1],
    [-180.2, 123.5],
    [-177.4, 114.5],
    [-172, 106.9],
    [-164.8, 98.6],
    [-156, 89],
    [-146.9, 81.6],
    [-138.3, 74.6],
    [-131.1, 67],
    [-125.1, 60.5],
    [-121.6, 55.5],
    [-123.5, 52.1],
    [-129.3, 50.3],
    [-135.7, 52.3],
    [-145.5, 56.5],
    [-155.3, 61.5],
    [-164, 67.4],
    [-171.6, 72.8],
    [-175.8, 72],
    [-168.6, 61.1],
    [-159.8, 50.7],
    [-150.9, 43.9],
    [-141.7, 38.9],
    [-129.1, 35.1],
    [-117.4, 34.9],
    [-104, 37.3],
    [-92.8, 43.9],
    [-84.1, 56.1],
    [-78.9, 67.2],
  ],
  [
    [-18.2, -7.2],
    [-10.6, -2.4],
    [-1.9, 0.2],
    [11.8, 3.6],
    [19.2, 3.9],
    [24.7, 1.8],
    [27.6, -2.7],
    [30.5, -8.2],
    [31, -14.3],
    [31.3, -21.6],
    [28.4, -29.3],
    [23.1, -37.9],
    [12.7, -47.4],
    [2.6, -54],
    [-5.7, -57.4],
    [-18.6, -60.3],
    [-27.7, -62.3],
    [-36.6, -65.3],
    [-44.1, -71.2],
    [-52.4, -79.5],
    [-57.7, -85.1],
    [-65, -91.6],
    [-72, -95.9],
    [-81.2, -102],
    [-91.2, -106.3],
    [-100.8, -109.2],
    [-107.4, -110.3],
    [-113.1, -109.5],
    [-117, -106.7],
    [-120.6, -102.3],
    [-122.8, -97],
    [-124, -90.5],
    [-124.6, -85],
    [-123.8, -78.6],
    [-121.2, -73.3],
    [-116.5, -66.6],
    [-110.6, -60.2],
    [-102.9, -53.8],
    [-95, -49.1],
    [-87.4, -46.1],
    [-79.5, -44.5],
    [-78.5, -42.4],
    [-81.3, -40],
    [-85, -39],
    [-94.9, -39.4],
    [-101.9, -39.2],
    [-106.9, -36.6],
    [-110.7, -32.1],
    [-112.5, -26.1],
    [-111.6, -20],
    [-109, -13.1],
    [-102.8, -5.7],
    [-94.1, 2.5],
    [-87.3, 8.5],
    [-76.6, 17.2],
    [-63.2, 24],
    [-47.8, 27.3],
    [-36.8, 27.3],
    [-29, 23.1],
    [-25.3, 16.2],
    [-25.3, 7.2],
    [-28.2, -3.3],
    [-30.6, -10.4],
    [-35.7, -18.6],
    [-37, -23.6],
    [-35.7, -26.2],
    [-32.5, -27.1],
    [-28.3, -24.4],
    [-24.8, -16.5],
  ],
];
const crests = [
  [85, 24, 44, 62],
  [-112, 96, 27, 46],
  [-67, -41, 38, 55],
];
const midpoint = ([x, z], [X, Z]) => [(x + X) / 2, (z + Z) / 2];
function make(out, detail) {
  for (const [index, path] of venues.entries()) {
    const [X, Z, H, R] = crests[index],
      plan = detail === 'skyline' ? path.filter((_, i) => i % 2 === 0) : path;
    const subdivisions = detail === 'master' ? 2 : 0;
    function height([x, z]) {
      const r = ((x - X) ** 2 + (z - Z) ** 2) / (R * R);
      return H * (0.32 + 0.68 / (1 + r));
    }
    function edge(p, q, n) {
      if (n > 0) {
        const m = midpoint(p, q);
        edge(p, m, n - 1);
        edge(m, q, n - 1);
        return;
      }
      function levels(pt) {
        const [x, z] = pt,
          h = height(pt),
          f = 0.5 + 0.5 * Math.sin((x + z) / 27);
        const at = (y, k = 1) => [X + (x - X) * k, y, Z + (z - Z) * k];
        if (detail === 'skyline') return [at(-5, 0.94), at(3, 0.94), at(h * 0.68, 0.95), at(h)];
        return [
          at(-5, 0.94),
          at(3, 0.94),
          at(h * (0.45 + f * 0.08), 0.94),
          at(h * (0.47 + f * 0.08), 0.96),
          at(h * (0.6 + f * 0.05), 0.99),
          at(h * 0.7, 0.99),
          at(h * 0.78, 1.01),
          at(h),
        ];
      }
      const u = levels(p),
        v = levels(q);
      const i = Math.abs(Math.round((p[0] + p[1]) / 7));
      for (let j = 1; j < u.length; j++) {
        const k = detail === 'skyline' && j === 3 ? 7 : j;
        const [material, color] =
          k === 1
            ? ['plinth', sill]
            : k === 2 || k === 5
              ? ['glass', glass[i % 5]]
              : k === 3
                ? ['face', membrane[3]]
                : ['gfcr', shell[i % 5]];
        quad4(out, material, u[j - 1], u[j], v[j], v[j - 1], color);
      }
    }
    for (let j = 0; j < plan.length; j++) edge(plan[j], plan[(j + 1) % plan.length], subdivisions);
    function roof(a, b, c, n) {
      if (n > 0) {
        const p = midpoint(a, b),
          q = midpoint(b, c),
          r = midpoint(c, a);
        roof(a, p, r, n - 1);
        roof(p, b, q, n - 1);
        roof(q, c, r, n - 1);
        roof(p, q, r, n - 1);
        return;
      }
      const peak = (p) => [p[0], height(p), p[1]];
      tri(out, 'roof', peak(a), peak(b), peak(c), membrane[index]);
    }
    const indices = earcut(plan.flat());
    for (let j = 0; j < indices.length; j += 3) {
      const [a, b, c] = indices.slice(j, j + 3).map((k) => plan[k]);
      roof(a, b, c, subdivisions);
      const low = ([x, z]) => [X + (x - X) * 0.94, -5, Z + (z - Z) * 0.94];
      tri(out, 'plinth', low(c), low(b), low(a), sill);
    }
  }
}
export const buildMaster = outward((out) => make(out, 'master'));
export const buildDistrict = outward((out) => make(out, 'district'), { maxTriangles: 4000 });
export const buildSkyline = outward((out) => make(out, 'skyline'), { maxTriangles: 1000 });
