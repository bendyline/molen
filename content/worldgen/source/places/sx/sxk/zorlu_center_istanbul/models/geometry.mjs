import { ShapeUtils, Vector2 } from 'three';
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.86 },
  tile: { slot: 'roof', graph: 'membrane', roughness: 0.86 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0.22 },
  planted: { slot: 'roof', localRef: 'palette:#ffffff', name: 'Planted podium', roughness: 0.96 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Tower glazing',
    roughness: 0.54,
    metallic: 0.15,
  },
  water: {
    slot: 'roof',
    localRef: 'palette:#edf5fa',
    name: 'Terrace pool',
    roughness: 0.38,
    metallic: 0.15,
  },
  pavilion: {
    slot: 'window',
    localRef: 'palette:#c0d1d8',
    name: 'Plaza pavilion glazing',
    roughness: 0.37,
    metallic: 0.1,
    alphaMode: 'BLEND',
    baseColorFactor: [0.93, 0.97, 1, 0.42],
    doubleSided: true,
  },
};
const shellGrass = rgb('718553');
const glazing = ['627b86', '6b8590', '687f8a', '58717f'].map(rgb);
const ivory = rgb('d7d2c0');
const pale = rgb('c6c2b1');
const sand = rgb('aaa699');
const soffit = rgb('858074');
const shop = rgb('505c61');
const pool = rgb('759db1');
const grayRoof = rgb('92958d');
const roofWalk = rgb('c8c0ac');
const roofBeds = [rgb('687a52'), rgb('768762')];
const poolStone = rgb('778984');
const planterGreen = rgb('5e7457');
const pavilionGlass = rgb('99adb5');
// Local-metre outlines from the exact named podium and its four tower ways.
const plot = [
  [
    [-84.99, -135.78],
    [-74.5, -147.26],
    [-23.11, -84.35],
    [-4.54, -57.33],
    [2.16, 10.91],
    [-1.44, 18.7],
    [-0.82, 37.16],
    [2.41, 80.36],
    [41, 116.22],
    [52.78, 110.97],
    [67.46, 95.28],
    [63.99, 37.12],
    [51.84, 18.7],
    [26.04, -20.59],
    [5.15, -64.07],
    [-3.73, -86.79],
    [2.38, -92.93],
    [15.94, -71.84],
    [34.02, -93.48],
    [75.46, -73.12],
    [128.44, -46.34],
    [151.44, 8.96],
    [135.05, 42.26],
    [139.91, 72.61],
    [143.51, 113.54],
    [91.14, 166.91],
    [83.43, 167.66],
    [65.36, 186.66],
    [64.46, 196.89],
    [17.01, 195.43],
    [-10.99, 171.17],
    [-11.09, 161.05],
    [-75.12, 99.22],
    [-74.68, 81.15],
    [-68.68, 56.48],
    [-66.59, 35.9],
    [-65.61, -5.74],
    [-64.32, -17.02],
    [-63.87, -19.26],
    [-63.75, -19.21],
    [-62.25, -25.86],
    [-62.52, -25.95],
    [-53.2, -72.43],
  ],
  [
    [-42.53, 3.27],
    [-40.27, 36.74],
    [-36.59, 61.86],
    [-22.87, 62.25],
    [-26.55, 13.26],
    [-27.99, 13.92],
    [-40.54, 1.12],
  ],
];
const towerRings = [
  [
    [-29.82, -40.29],
    [-19.72, -29.4],
    [-13.42, -24.36],
    [-7.55, -19.11],
    [-2.43, -12.75],
    [-5.06, -9.58],
    [-9.45, -5.34],
    [-13.65, -2.1],
    [-20.6, 5.47],
    [-27.15, 12.98],
    [-27.97, 13.92],
    [-40.43, 1.06],
    [-55.79, -14.8],
    [-43.07, -27.3],
    [-36.22, -33.7],
    [-34.46, -35.52],
  ],
  [
    [-58.47, 62.07],
    [-58.35, 70.21],
    [-58.41, 78.69],
    [-59.13, 90.37],
    [-57.95, 98.64],
    [-17.78, 100.23],
    [-18.98, 84.76],
    [-19.61, 78.32],
    [-19.51, 70.45],
    [-19.05, 62.41],
    [-22.86, 62.27],
    [-36.67, 61.9],
    [-40.85, 62.02],
  ],
  [
    [7.69, 133.76],
    [8.09, 142.83],
    [7.98, 153.07],
    [7.68, 161.81],
    [8.31, 170.44],
    [33.87, 171.34],
    [49.2, 171.68],
    [48.58, 160.34],
    [47.4, 151.96],
    [48.07, 144.25],
    [48.41, 139.28],
    [47.91, 134.14],
    [32.3, 133.55],
    [24.77, 134.44],
    [20.61, 134.33],
    [18.39, 134.03],
  ],
  [
    [81.37, 34.89],
    [82.02, 44.51],
    [81.69, 51.88],
    [80.86, 63.66],
    [80.42, 68.74],
    [81.74, 77.34],
    [109.44, 77.9],
    [128.4, 77.77],
    [126.63, 58.6],
    [125.93, 53.98],
    [127.04, 46.73],
    [127.53, 41.74],
    [126.97, 34.56],
    [103.48, 35.56],
    [95.42, 34.83],
  ],
];
const ref = 'palette:#ffffff';

function polyFace(out, slot, points, color, up = false) {
  let normal = normalFor(...points);
  if (up && normal[1] < 0) {
    points = points.toReversed();
    normal = normalFor(...points);
  }
  const uv = points.map(([x, y, z]) => [x + 0.63 * z, up ? z : y]);
  if (points.length === 3) out.addTriangle(slot, ref, points, normal, uv, color);
  else out.addQuad(slot, ref, points, normal, uv, color);
}
function triangles(out, slot, rings, height, color) {
  const points = rings.flat(),
    paths = rings.map((ring) => ring.map(([x, z]) => new Vector2(x, z)));
  for (const [i, j, k] of ShapeUtils.triangulateShape(paths[0], paths.slice(1))) {
    const corners = [points[i], points[j], points[k]].map(([x, z]) => [x, height(x, z), z]);
    polyFace(out, slot, corners, color, true);
  }
}
function sides(out, slot, ring, base, top, tint, inner = false) {
  const sign = ring.reduce((sum, [x, z], i) => {
    const [a, b] = ring[(i + 1) % ring.length];
    return sum + x * b - z * a;
  }, 0);
  const reverse = sign > 0 !== inner;
  for (let i = 0; i < ring.length; i++) {
    const [x, z] = ring[i],
      [xx, zz] = ring[(i + 1) % ring.length];
    const points = [
      [x, base(x, z), z],
      [xx, base(xx, zz), zz],
      [xx, top(xx, zz), zz],
      [x, top(x, z), z],
    ];
    polyFace(out, slot, reverse ? points.reverse() : points, tint);
  }
}
const eaves = [
  [-85, -135.8, 4.55],
  [-49, -76.9, 10],
  [-29, -14, 18],
  [-44, 10.2, 21],
  [-48, 78, 17],
  [-15, 112, 17],
  [26, 195, 17.5],
  [61, 182, 22],
  [111, 147, 23],
  [145, 113, 15.2],
  [141, 87, 10.5],
  [136, 35, 20],
  [134, -33, 21],
  [91, -63, 20],
  [50, -83, 12.5],
  [16, -80, 9],
  [1, -73, 4.5],
  [0, -29, 12.5],
  [5, 22, 14],
  [11, 62, 17],
  [45, 111, 21],
  [65, 94, 25],
  [58, 41, 17],
  [41, -5, 23],
  [20, -43, 18],
  [-32, -92, 4],
  [-66, -90, 8.5],
];

function roofProfile(x, z) {
  let wt = 0,
    total = 0;
  for (const [a, b, y] of eaves) {
    const influence = 1 / (90 + (a - x) * (a - x) + (b - z) * (b - z));
    total += influence * y;
    wt += influence;
  }
  return total / wt;
}
const roofPoints = plot.flat();
const roofTriangles = ShapeUtils.triangulateShape(
  plot[0].map((p) => new Vector2(...p)),
  plot.slice(1).map((ring) => ring.map((p) => new Vector2(...p))),
).map((indexes) => indexes.map((i) => [...roofPoints[i], roofProfile(...roofPoints[i])]));

function roofHeight(x, z) {
  for (const [[a, b, h], [c, d, i], [e, f, j]] of roofTriangles) {
    const determinant = (d - f) * (a - e) + (e - c) * (b - f);
    if (Math.abs(determinant) < 0.0001) continue;
    const first = ((d - f) * (x - e) + (e - c) * (z - f)) / determinant;
    const second = ((f - b) * (x - e) + (a - e) * (z - f)) / determinant;
    const third = 1 - first - second;
    if (Math.min(first, second, third) >= -0.00001) return first * h + second * i + third * j;
  }
  return undefined;
}

function ridgeStrip(out, route, width, color, spacing, slot = 'wall') {
  for (let i = 1; i < route.length; i++) {
    const [a, b] = route[i - 1],
      [c, d] = route[i];
    const length = Math.hypot(c - a, d - b),
      count = Math.ceil(length / spacing);
    const side = [((b - d) * width) / (2 * length), ((c - a) * width) / (2 * length)];
    for (let segment = 0; segment < count; segment++) {
      const point = (fraction, sign) => [
        a + (c - a) * fraction + side[0] * sign,
        b + (d - b) * fraction + side[1] * sign,
      ];
      const p = [
        point(segment / count, -1),
        point((segment + 1) / count, -1),
        point((segment + 1) / count, 1),
        point(segment / count, 1),
      ];
      const heights = p.map(([x, z]) => roofHeight(x, z));
      if (heights.some((y) => y === undefined)) continue;
      polyFace(
        out,
        slot,
        p.map(([x, z], j) => [x, heights[j] + 0.09, z]),
        color,
        true,
      );
    }
  }
}

function roofLandscape(out, detail) {
  const routes = [
    [
      [37.2, -88.6],
      [23.3, -65.5],
      [39.4, -43.5],
      [69.6, -11.2],
      [96.1, 8],
      [121.4, 13.3],
    ],
    [
      [51.3, 18.7],
      [66.7, 45],
      [64.7, 78.3],
      [49.8, 100.6],
      [29.7, 96.7],
    ],
    [
      [-47, -56],
      [-60, -31],
      [-64.7, -6],
      [-64.4, 18],
      [-66.7, 53.3],
      [-68.5, 94],
      [-54.7, 115.3],
      [-30, 138.3],
      [-0.6, 166.6],
      [24.5, 187.1],
      [52.5, 190.9],
      [71.5, 181.8],
    ],
    [
      [-48.5, 88.9],
      [-35.4, 111.7],
      [-21.1, 125],
      [-3.9, 122],
      [11.8, 113.5],
    ],
    [
      [16.1, 155.3],
      [27, 165.7],
      [51.3, 176.4],
    ],
  ];
  for (const [index, route] of routes.entries()) {
    if (!detail && index % 2) continue;
    ridgeStrip(out, route, index === 2 ? 3.35 : 2.35, roofWalk, detail > 1 ? 6 : 15);
  }
  if (detail > 1) {
    for (let k = 0; k < 10; k++) {
      ridgeStrip(
        out,
        [
          [49 + k * 4.7, -77 + k * 2.35],
          [58 + k * 6.7, -39 + k * 3.1],
        ],
        1.05,
        roofBeds[k % 2],
        8,
        'planted',
      );
    }
  }
}

function baseProfile(x, z) {
  return Math.max(-10, -4.8 - 0.017 * x - 0.017 * z);
}

function retainingBands(out, detail, ring) {
  const step = detail === 1 ? 10.75 : 6.25;
  for (let i = 0; i < ring.length; i++) {
    const [x, z] = ring[i],
      [a, b] = ring[(i + 1) % ring.length];
    const length = Math.hypot(a - x, b - z);
    if (length < 9) continue;
    const toward = (t) => [x + (a - x) * t, z + (b - z) * t];
    const exterior = [((b - z) * 0.045) / length, ((x - a) * 0.045) / length];
    for (const y of detail === 1 ? [3.14, 6.88] : [3.14, 6.88, 10.79]) {
      if (y + 0.25 > Math.min(roofProfile(x, z), roofProfile(a, b))) continue;
      beam(
        out,
        'wall',
        [x + exterior[0] * 5, y, z + exterior[1] * 5],
        [a + exterior[0] * 5, y, b + exterior[1] * 5],
        0.48,
        0.32,
        ivory,
      );
    }
    for (let start = 1.2; start < length - 1.2; start += step) {
      const end = Math.min(length - 1.1, start + step * 0.92);
      if (end - start < 0.6) continue;
      const [u, v] = toward(start / length),
        [w, q] = toward(end / length);
      for (const y of [2.9, 6.6, 10.5, 14.05, 17.65]) {
        if (y + 2.9 > Math.min(roofProfile(u, v), roofProfile(w, q))) continue;
        const base = y - 2.25;
        polyFace(
          out,
          'glass',
          [
            [u + exterior[0], y, v + exterior[1]],
            [w + exterior[0], y, q + exterior[1]],
            [w + exterior[0], base, q + exterior[1]],
            [u + exterior[0], base, v + exterior[1]],
          ],
          shop,
        );
      }
    }
  }
}

const courts = [
  [
    [-27, -94],
    [-15, -100],
    [5, -87],
    [15.5, -69],
    [7.3, -64],
    [-4.4, -60],
    [-15, -70],
  ],
  [
    [-2.5, 7.8],
    [9.1, -18.0],
    [25.6, -20],
    [42, 6],
    [59.5, 24.3],
    [66, 41],
    [53.6, 81],
    [46, 104],
    [35.4, 99.2],
    [13.0, 79.3],
    [6.9, 65.9],
    [10.6, 39.3],
    [-3, 30.6],
  ],
];
function courtHeight(x, z) {
  return Math.max(
    -2.4,
    Math.min(2.8, 0.39 - 0.0174 * x - 0.0128 * z - 0.008 * Math.max(0, z - 44)),
  );
}
const terracePools = [
  [
    [-26.8, 98.5],
    [-7.9, 101.4],
    [-9.2, 114.6],
    [-29.1, 111.5],
  ],
  [
    [21, 147],
    [49, 150],
    [47.5, 164],
    [19.2, 161.1],
  ],
];
const gardens = [
  [
    [-10, -82],
    [-6, -81],
    [2, -70],
    [-2.6, -69],
  ],
  [
    [24, 32],
    [35, 33.5],
    [34.1, 37.4],
    [24, 35.7],
  ],
  [
    [45.4, 50.9],
    [51.1, 52],
    [49.5, 60.4],
    [44.3, 58.2],
  ],
  [
    [35.7, 80.6],
    [39.8, 82],
    [38.8, 90],
    [34.4, 89.3],
  ],
];
function hotelArrival(out, detail) {
  const front = [
    [141.95, 87.9],
    [143.15, 103.7],
    [143.65, 103.7],
    [142.45, 87.9],
  ];
  const decal = (y, a) => [front[a][0], y, front[a][1]];
  polyFace(out, 'glass', [decal(-0.25, 0), decal(-0.25, 1), decal(-5.7, 1), decal(-5.7, 0)], shop);
  const canopy = [
    [142.1, 87.1],
    [143.55, 104.8],
    [148.2, 104.5],
    [146.8, 86.8],
  ];
  sides(
    out,
    'wall',
    canopy,
    () => -0.44,
    () => 0.06,
    ivory,
  );
  triangles(out, 'tile', [canopy], () => 0.06, grayRoof);
  if (detail >= 2) {
    for (const [x, z] of canopy.slice(2)) {
      beam(out, 'frame', [x, baseProfile(x, z) + 0.42, z], [x, -0.42, z], 0.37, 0.37, soffit);
    }
  }
}
function landscapedCourts(out, detail) {
  for (const p of gardens) {
    sides(out, 'wall', p, courtHeight, (x, z) => courtHeight(x, z) + 0.43, ivory);
    triangles(out, 'planted', [p], (x, z) => courtHeight(x, z) + 0.55, planterGreen);
  }
  const [x, z] = [19.6, 72.8];
  const y = courtHeight(x, z);
  const box = (w, d) => [
    [x - w, z - d],
    [x + w, z - d],
    [x + w, z + d],
    [x - w, z + d],
  ];
  if (detail >= 1) {
    triangles(out, 'wall', [box(8.8, 7.84)], () => y + 0.11, poolStone);
    triangles(out, 'water', [box(8.26, 7.3)], () => y + 0.15, pool);
  }
  sides(
    out,
    detail >= 2 ? 'pavilion' : 'glass',
    box(5.0, 5.0),
    () => y + 0.17,
    () => y + 3.16,
    pavilionGlass,
  );
  sides(
    out,
    'wall',
    box(5.12, 5.12),
    () => y + 3.16,
    () => y + 3.38,
    ivory,
  );
  triangles(out, 'wall', [box(5.12, 5.12)], () => y + 3.38, ivory);
}
function plaza(out, detail) {
  const ring = plot[0];
  sides(out, 'wall', ring, baseProfile, roofProfile, sand);
  for (const hole of plot.slice(1))
    sides(out, 'wall', hole, baseProfile, roofProfile, soffit, true);
  triangles(out, 'planted', plot, roofProfile, shellGrass);
  roofLandscape(out, detail);
  for (const p of courts) triangles(out, 'wall', [p], courtHeight, pale);
  landscapedCourts(out, detail);
  for (const p of terracePools) {
    const y = Math.max(...p.map(([x, z]) => roofProfile(x, z))) + 0.1;
    triangles(out, 'wall', [p], () => y + 0.15, ivory);
    const center = p.reduce(([sx, sz], [x, z]) => [sx + x / p.length, sz + z / p.length], [0, 0]);
    const inner = p.map(([x, z]) => [
      center[0] + (x - center[0]) * 0.89,
      center[1] + (z - center[1]) * 0.82,
    ]);
    triangles(out, 'water', [inner], () => y + 0.18, pool);
  }
  if (detail) {
    retainingBands(out, detail, ring);
    hotelArrival(out, detail);
    for (let i = 0; i < 8; i++) {
      const x = 11.2 + i * 0.69,
        z = -30.5 + i * 1.25,
        y = 0.85 + i * 0.23;
      triangles(
        out,
        'wall',
        [
          [
            [x - 3, z],
            [x + 22, z],
            [x + 21.6, z + 1.18],
            [x - 3.2, z + 1.18],
          ],
        ],
        () => y,
        ivory,
      );
      polyFace(
        out,
        'wall',
        [
          [x - 3, y - 0.23, z],
          [x - 3, y, z],
          [x + 22, y, z],
          [x + 22, y - 0.23, z],
        ],
        pale,
      );
    }
  }
}

function tower(out, detail, outline, index) {
  const ring = detail ? outline : outline.filter((_p, i) => i % 2 === 0);
  const center = ring.reduce(
    ([x, z], [a, b]) => [x + a / ring.length, z + b / ring.length],
    [0, 0],
  );
  const height = [107, 105.8, 105.4, 107][index];
  const base = [14.1, 14.9, 11.7, 12.95][index];
  const scaled = (scale) =>
    ring.map(([x, z]) => [
      center[0] + (x - center[0]) * scale,
      center[1] + (z - center[1]) * scale,
    ]);
  const core = scaled(0.73);
  sides(out, 'wall', core, baseProfile, () => base + 1.5, soffit);
  sides(
    out,
    'glass',
    ring,
    () => base,
    () => height - 2.4,
    glazing[index],
  );
  sides(
    out,
    'wall',
    scaled(0.91),
    () => height - 2.5,
    () => height,
    pale,
  );
  triangles(out, 'tile', [scaled(0.91)], () => height, grayRoof);
  const levels = [5, 12, 18, 27][detail];
  const trim = scaled(1.019);
  const stripes = index === 3 ? pale : ivory;
  for (let floor = 0; floor < levels; floor++) {
    const y = base + 1.6 + ((height - base - 6.4) * floor) / (levels - 1);
    sides(
      out,
      'wall',
      trim,
      () => y,
      () => y + [0.72, 0.58, 0.45, 0.42][detail],
      stripes,
    );
  }
  if (detail >= 2) {
    const [px, pz] = center;
    for (const [x, z] of ring.filter((_p, n) => n % 2 === 0)) {
      const [a, b] = [px + (x - px) * 1.008, pz + (z - pz) * 1.008];
      beam(out, 'frame', [a, base + 0.25, b], [a, height - 2.4, b], 0.19, 0.19, soffit);
    }
  }
}
function build(out, detail) {
  plaza(out, detail);
  towerRings.forEach((ring, i) => tower(out, detail, ring, i));
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
