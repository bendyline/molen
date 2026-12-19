import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  extrude,
  facade,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  slats: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.68, metallic: 0.22 },
  strut: { slot: 'trim', graph: 'metal_painted', roughness: 0.68, metallic: 0.17 },
  plinth: { slot: 'foundation', graph: 'stone_granite', roughness: 0.92 },
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.89 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25, metallic: 0.2 },
};
const white = ['d1d4ca', 'ccd1c8', 'c1c8c1', 'd9dad0'].map(rgb);
const pale = rgb('b4b8ad');
const metal = rgb('9eaaa5');
const stone = rgb('aaa696');
const glass = rgb('607985');
// Local East and South coordinates from the retained venue envelope and upper hall parts.
export const venueOutline = [
  [-6.1021, 80.7256],
  [-21.2432, 77.9727],
  [-37.4854, 79.6245],
  [-53.4523, 77.9727],
  [-74.9251, 70.8151],
  [-87.0379, 62.5564],
  [-94.7461, 52.6459],
  [-101.6284, 37.2296],
  [-103.5554, 21.8132],
  [-103.0048, 6.9475],
  [-85.3861, -34.8969],
  [-75.4756, -48.6615],
  [-60.6099, -57.4708],
  [-22.6196, -63.5272],
  [-6.6527, -67.3813],
  [4.9095, -75.0895],
  [22.5282, -96.0116],
  [30.787, -100.4163],
  [41.7986, -102.6186],
  [75.3842, -91.607],
  [84.7441, -83.8988],
  [89.6994, -72.8871],
  [87.2217, -27.1887],
  [87.497, -10.1206],
  [91.3511, 3.644],
  [102.9134, 37.2296],
  [104.2898, 48.7918],
  [102.3628, 60.3541],
  [88.0476, 87.8832],
  [77.036, 97.7937],
  [58.3161, 103.8501],
  [41.248, 101.6478],
];
const roofCenter = [8.2944, 6.28];
export const hallCenters = [
  [-38.028, 6.3024],
  [53.4476, 48.9266],
  [47.7704, -50.5848],
];
const hills = [
  [...hallCenters[0], 50.75],
  [...hallCenters[1], 43.2],
  [...hallCenters[2], 38.5],
];

function roofBoundary(direction) {
  let nearest = Infinity;
  for (let i = 0; i < venueOutline.length; i++) {
    const [x, z] = venueOutline[i];
    const [nextX, nextZ] = venueOutline[(i + 1) % venueOutline.length];
    const segment = [nextX - x, nextZ - z];
    const start = [x - roofCenter[0], z - roofCenter[1]];
    const determinant = direction[0] * segment[1] - direction[1] * segment[0];
    if (Math.abs(determinant) < 1e-8) continue;
    const distance = (start[0] * segment[1] - start[1] * segment[0]) / determinant;
    const edgeFraction = (start[0] * direction[1] - start[1] * direction[0]) / determinant;
    if (distance > 0 && edgeFraction >= 0 && edgeFraction <= 1)
      nearest = Math.min(nearest, distance);
  }
  return nearest;
}

function hall(out, detail, shape) {
  const [x, z, rx, rz, top] = shape;
  const n = detail === 'master' ? 28 : detail === 'district' ? 16 : 8;
  lathe(
    out,
    'wall',
    [x, z],
    [
      [3.45, rx, rz],
      [13.0, rx * 0.98, rz * 0.98],
      [top - 2.5, rx * 0.79, rz * 0.84],
    ],
    n,
    pale,
  );
  lathe(
    out,
    'glass',
    [x, z],
    [
      [4.5, rx * 1.007, rz * 1.009],
      [13.6, rx * 0.982, rz * 0.981],
    ],
    n,
    glass,
    { capTop: false },
  );
  lathe(
    out,
    'strut',
    [x, z],
    [
      [13.55, rx * 0.982, rz * 0.981],
      [14.1, rx * 0.997, rz * 0.994],
    ],
    n,
    metal,
    { capTop: false },
  );
}
function frame(out, detail) {
  const n = detail === 'master' ? 58 : detail === 'district' ? 34 : 14;
  const layers = detail === 'master' ? 22 : detail === 'district' ? 11 : 5;
  function map(u, v) {
    const angle = u * 2 * Math.PI;
    const direction = [Math.cos(angle), Math.sin(angle)];
    const distance = roofBoundary(direction) * v;
    const x = roofCenter[0] + distance * direction[0];
    const z = roofCenter[1] + distance * direction[1];
    const hill = (cx, cz, top) =>
      Math.max(0, top - ((x - cx) * (x - cx) + (z - cz) * (z - cz)) * 0.0088);
    const y = Math.max(22.4, hill(...hills[0]), hill(...hills[1]), hill(...hills[2]));
    return [x, y, z];
  }
  for (let i = 0; i < n; i++) {
    const a = i / n,
      b = (i + 0.66) / n;
    for (let j = 1; j < layers; j++) {
      const bot = Math.max(0.135, j / layers),
        top = (j + 1) / layers;
      if (top <= bot) continue;
      const p = map(a, bot),
        q = map(b, bot),
        r = map(b, top),
        s = map(a, top);
      tri(out, 'slats', p, q, r, white[i % white.length]);
      tri(out, 'slats', p, r, s, white[i % white.length]);
      if (detail !== 'skyline') {
        const under = ([x, y, z]) => [x, y - 0.22, z];
        tri(out, 'slats', under(p), under(r), under(q), pale);
        tri(out, 'slats', under(p), under(s), under(r), pale);
      }
    }
    if (detail !== 'skyline' && i % 2 === 0) {
      const edge = map(a, 0.94);
      const p = [
        roofCenter[0] + (edge[0] - roofCenter[0]) * 0.95,
        3.43,
        roofCenter[1] + (edge[2] - roofCenter[1]) * 0.95,
      ];
      beam(out, 'strut', p, edge, 0.46, 0.42, metal);
    }
  }
  // The operatic crown reaches the published absolute building height above the local plinth.
  const [x, z, y] = hills[0];
  const rim = [
    [x - 11, y - 0.96, z],
    [x, y - 0.85, z - 10],
    [x + 11, y - 0.92, z],
    [x, y - 0.81, z + 10],
  ];
  for (let i = 0; i < rim.length; i++)
    tri(out, 'slats', [x, y, z], rim[(i + 1) % 4], rim[i], white[0]);
}
export const stairOrigin = venueOutline[5];
export const stairAlong = venueOutline[3].map(
  (coordinate, index) => coordinate - stairOrigin[index],
);
export const stairWidth = Math.hypot(...stairAlong);
export const stairDepth = 19;

function operaStairs(out, detail) {
  const { P } = facade(stairOrigin, stairAlong);
  const start = 2.3;
  const end = stairWidth - 2.3;
  const count = detail === 'master' ? 28 : detail === 'district' ? 15 : 6;
  const westToe = -2.27;
  const eastToe = -2.15;
  const deck = 3.43;
  const height = (toe, index) => toe + ((deck - toe) * index) / count;
  for (let i = 0; i < count; i++) {
    const front = stairDepth * (1 - i / count);
    const back = stairDepth * (1 - (i + 1) / count);
    const west = height(westToe, i);
    const east = height(eastToe, i);
    const nextWest = height(westToe, i + 1);
    const nextEast = height(eastToe, i + 1);
    quad4(
      out,
      'plinth',
      P(start, west, front),
      P(end, east, front),
      P(end, east, back),
      P(start, west, back),
      stone,
    );
    quad4(
      out,
      'plinth',
      P(start, west, back),
      P(end, east, back),
      P(end, nextEast, back),
      P(start, nextWest, back),
      stone,
    );
    quad4(
      out,
      'plinth',
      P(start, west, back),
      P(start, -6.0, back),
      P(start, -6.0, front),
      P(start, west, front),
      stone,
    );
    quad4(
      out,
      'plinth',
      P(end, east, front),
      P(end, -6.0, front),
      P(end, -6.0, back),
      P(end, east, back),
      stone,
    );
  }
  quad4(
    out,
    'plinth',
    P(start, -6.0, stairDepth),
    P(end, -6.0, stairDepth),
    P(end, eastToe, stairDepth),
    P(start, westToe, stairDepth),
    stone,
  );
}

function podium(out) {
  const base = -6.0;
  const deck = 3.43;
  extrude(out, 'plinth', venueOutline, base, deck, stone, { top: false });
  const indices = earcut(venueOutline.flat());
  const flatPoint = ([x, z], y) => [x, y, z];
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = indices.slice(i, i + 3).map((index) => venueOutline[index]);
    const positive = (b[1] - a[1]) * (c[0] - a[0]) > (b[0] - a[0]) * (c[1] - a[1]);
    const oriented = positive ? [a, b, c] : [a, c, b];
    const upper = oriented.map((point) => flatPoint(point, deck));
    const lower = oriented.map((point) => flatPoint(point, base)).reverse();
    tri(out, 'plinth', ...upper, stone);
    tri(out, 'plinth', ...lower, stone);
  }
}

function build(out, detail) {
  podium(out);
  operaStairs(out, detail);
  for (const h of [
    [...hallCenters[0], 46.2, 50.1, 36.5],
    [...hallCenters[1], 31.4, 35.4, 35],
    [...hallCenters[2], 24.9, 26.5, 31],
  ])
    hall(out, detail, h);
  frame(out, detail);
}
export const buildMaster = outward((out) => build(out, 'master'), { grade: -5 });
export const buildDistrict = outward((out) => build(out, 'district'), { grade: -5 });
export const buildSkyline = outward((out) => build(out, 'skyline'), { grade: -5 });
