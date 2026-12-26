/**
 * EON Free Zone, phase one, Kharadi, Pune: four horseshoe-shaped office clusters and a smaller
 * fifth building around an oval green. Every cluster has a pointed outer corner, a leaf-shaped
 * court that opens toward the green, walls that lean outward and one plane roof that rises to
 * the corner and overhangs all round.
 *
 * +X is east and +Z south; the origin is the middle of the oval green. Plans are the mapped roof
 * edges of OpenStreetMap ways 168802447, 168802450, 168802454, 243776644 and 628748657. Heights,
 * lean and the order of the facade parts come from open photographs; see
 * reference-rights/open-review.md.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.28, metallic: 0.12 },
  panel: { graph: 'metal_painted', slot: 'wall', roughness: 0.62, metallic: 0.08 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.5, metallic: 0.15 },
  roof: { graph: 'metal_painted', slot: 'roof', roughness: 0.7, metallic: 0.08 },
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
};

const GLASS = rgb('40595f');
const GLASS_UPPER = rgb('49656a');
const GLASS_DARK = rgb('2c393d');
const GLASS_LIGHT = rgb('9db6bd');
const GLASS_BLUE = rgb('5f94a5');
const MULLION = rgb('27343a');
const LINE = rgb('c3c8c5');
const PANEL = rgb('857b77');
const SLAB = rgb('8f7867');
const CORE = rgb('9d8776');
const CREAM = rgb('b3a9a1');
const WHITE = rgb('dfe2de');
const FASCIA = rgb('b7b5af');
const SOFFIT = rgb('56504d');
const ROOF = rgb('a8adaa');
const STEEL = rgb('a7a29c');
const CONCRETE = rgb('aaa69e');
const PARKING = rgb('4a4b49');

// Mapped roof edges, counterclockwise, one line a stretch: outer arc from the corner, end, court
// arc to the court corner, court arc back, end, outer arc back to the corner.
const PETALS = {
  southwest: [
    [
      [-122.8, 174.96],
      [-106.36, 175.1],
      [-90.85, 173.85],
      [-74, 169.45],
      [-56.33, 160.94],
      [-43.55, 152.27],
      [-31.02, 140.67],
      [-21.93, 128.86],
      [-14.61, 113.51],
      [-10.68, 101.72],
      [-7.9, 86.92],
      [-7.93, 72.63],
      [-10.48, 54.89],
      [-14.67, 42.09],
    ],
    [
      [-14.67, 42.09],
      [-38.54, 46.21],
    ],
    [
      [-38.54, 46.21],
      [-36.94, 63.19],
      [-38.12, 73.63],
      [-42.49, 87.34],
      [-47.63, 95.63],
      [-54.11, 103.76],
      [-63.2, 112.46],
      [-72.84, 117.6],
      [-83.5, 121.69],
      [-94.71, 123.03],
    ],
    [
      [-94.71, 123.03],
      [-100.56, 112.5],
      [-103.25, 101.46],
      [-104.48, 90.65],
      [-102.47, 78.28],
      [-99.44, 68.35],
      [-95.51, 59.43],
      [-86.66, 48.06],
      [-78.69, 41.14],
      [-64.22, 33.67],
    ],
    [
      [-64.22, 33.67],
      [-72.01, 10.16],
    ],
    [
      [-72.01, 10.16],
      [-85.91, 13.83],
      [-102.85, 21.87],
      [-114.84, 30.9],
      [-125.49, 41.61],
      [-133.01, 51.52],
      [-141.53, 66.24],
      [-146.13, 80.41],
      [-148.59, 97.25],
      [-148.49, 112.63],
      [-145.46, 131.93],
      [-139.52, 148.21],
      [-132.6, 161.81],
      [-122.8, 174.96],
    ],
  ],
  southeast: [
    [
      [157.06, 191.04],
      [161.43, 174.88],
      [163.47, 163.96],
      [164.5, 150.13],
      [164.86, 137.87],
      [162.54, 124.03],
      [158.64, 110.86],
      [153.61, 99.48],
      [147.03, 88.66],
      [139.86, 79.16],
      [130.69, 70.56],
      [121.17, 62.85],
      [111.2, 56.47],
      [98.83, 50.52],
      [88.05, 46.71],
      [77.75, 44.64],
      [68.33, 43.52],
      [56.07, 43.86],
    ],
    [
      [56.07, 43.86],
      [52.89, 66.19],
    ],
    [
      [52.89, 66.19],
      [70.71, 71.02],
      [78.67, 74.16],
      [88.63, 80.53],
      [96.02, 87.01],
      [102.07, 94.05],
      [107.77, 103.09],
      [111.89, 114.58],
      [114.11, 126.08],
      [114.76, 135.67],
      [113.9, 148.72],
    ],
    [
      [113.9, 148.72],
      [99.73, 149.37],
      [90.08, 148.69],
      [78.52, 146.47],
      [66.98, 142.34],
      [57.89, 136.65],
      [50.83, 130.63],
      [44.32, 123.27],
      [37.94, 113.35],
      [34.79, 105.43],
      [29.75, 88.37],
    ],
    [
      [29.75, 88.37],
      [7.3, 88.25],
    ],
    [
      [7.3, 88.25],
      [7.14, 103.24],
      [8.25, 112.38],
      [10.31, 122.63],
      [14.12, 133.35],
      [20.08, 145.66],
      [26.47, 155.58],
      [34.21, 165.07],
      [42.84, 174.21],
      [52.38, 181.35],
      [63.25, 187.92],
      [74.69, 192.94],
      [87.93, 196.84],
      [101.84, 199.18],
      [114.17, 198.85],
      [128.07, 197.85],
      [139.07, 195.84],
      [157.06, 191.04],
    ],
  ],
  northeast: [
    [
      [169.83, -114.43],
      [153.88, -119.78],
      [143.05, -122.48],
      [129.23, -124.37],
      [116.95, -125.5],
      [102.91, -124.06],
      [89.46, -121.01],
      [77.72, -116.74],
      [66.44, -110.88],
      [56.46, -104.37],
      [47.24, -95.79],
      [38.91, -86.83],
      [31.89, -77.34],
      [25.13, -65.44],
      [20.64, -54.98],
      [17.92, -44.88],
      [16.21, -35.61],
      [15.78, -23.42],
    ],
    [
      [15.78, -23.42],
      [37.99, -18.86],
    ],
    [
      [37.99, -18.86],
      [43.95, -36.25],
      [47.6, -43.94],
      [54.62, -53.44],
      [61.6, -60.37],
      [69.04, -65.93],
      [78.47, -71.02],
      [90.26, -74.39],
      [101.93, -75.88],
      [111.6, -75.92],
      [124.64, -74.25],
    ],
    [
      [124.64, -74.25],
      [124.41, -60.14],
      [123.13, -50.61],
      [120.17, -39.28],
      [115.3, -28.08],
      [109.03, -19.42],
      [102.54, -12.79],
      [94.74, -6.79],
      [84.39, -1.08],
      [76.24, 1.55],
      [58.8, 5.49],
    ],
    [
      [58.8, 5.49],
      [57.28, 27.76],
    ],
    [
      [57.28, 27.76],
      [72.31, 28.85],
      [81.55, 28.32],
      [91.97, 26.92],
      [102.98, 23.82],
      [115.7, 18.67],
      [126.07, 12.95],
      [136.06, 5.86],
      [145.78, -2.14],
      [153.54, -11.15],
      [160.83, -21.53],
      [166.58, -32.57],
      [171.32, -45.46],
      [174.55, -59.11],
      [174.98, -71.37],
      [174.84, -85.23],
      [173.51, -96.27],
      [169.83, -114.43],
    ],
  ],
  north: [
    [
      [-20.37, -254.22],
      [-31.37, -251.38],
      [-40.65, -245.21],
      [-51.33, -236.28],
      [-60.41, -227.97],
      [-68.74, -216.66],
      [-75.49, -204.68],
      [-80.18, -193.16],
      [-83.36, -180.91],
      [-85.2, -169.19],
      [-84.98, -156.64],
      [-83.88, -144.48],
      [-81.51, -132.94],
      [-77.16, -119.97],
      [-72.37, -109.65],
      [-66.66, -100.87],
      [-60.89, -93.39],
      [-52.07, -84.9],
    ],
    [
      [-52.07, -84.9],
      [-35.06, -97.25],
    ],
    [
      [-35.06, -97.25],
      [-42.77, -114.29],
      [-46.06, -122.14],
      [-48.43, -133.69],
      [-48.93, -143.47],
      [-48.08, -152.68],
      [-45.56, -163.05],
      [-40.17, -174.02],
      [-33.45, -183.63],
      [-27, -190.79],
      [-17, -199.28],
    ],
    [
      [-17, -199.28],
      [-6.64, -189.65],
      [-0.38, -182.32],
      [6.09, -172.54],
      [11.18, -161.45],
      [13.43, -151.01],
      [14.03, -141.78],
      [13.28, -132.01],
      [10.6, -120.53],
      [7.1, -112.76],
      [-1.66, -97.25],
    ],
    [
      [-1.66, -97.25],
      [16.47, -83.72],
    ],
    [
      [16.47, -83.72],
      [24.83, -91.55],
      [30.63, -98.72],
      [36.57, -107.36],
      [41.63, -117.55],
      [46.33, -130.39],
      [49.01, -141.87],
      [50.42, -154],
      [50.97, -166.53],
      [49.45, -178.3],
      [46.58, -190.64],
      [42.21, -202.28],
      [35.77, -214.42],
      [27.74, -225.95],
      [18.89, -234.49],
      [8.45, -243.69],
      [-0.67, -250.11],
      [-20.37, -254.22],
    ],
  ],
};
const SOUTH = [
  [-17.37, 254.42],
  [-5.79, 264.22],
  [-1.85, 259.07],
  [5.05, 251.23],
  [13.93, 240.94],
  [20.33, 229.43],
  [23.53, 218.89],
  [24.27, 208.11],
  [22.31, 199.78],
  [17.62, 190.71],
  [11.71, 184.35],
  [5.55, 180.67],
  [-2.09, 177.73],
  [-14.42, 175.53],
  [-26.24, 176.74],
  [-36.83, 181.4],
  [-45.71, 189.49],
  [-51.13, 199.29],
  [-53.1, 213.01],
  [-50.88, 226.73],
  [-45.95, 239.72],
  [-39.3, 249.52],
  [-29.69, 260.06],
];
const TIP_HEIGHT = 34.6;
const FALL = 0.07;
const FLAT_ROOF = 30;
const PODIUM = 17.7;
const STOREY = 3.85;

const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);

// How far each part stands before (or behind) the plane of the glass, below and above the ledge.
const PROUD = {
  corner: [0, 0],
  blue: [0, 0],
  flank: [0, 0],
  slot: [-1.4, -1.4],
  pier: [0.8, 0],
  dark: [0, 0],
  box: [0.8, 0],
  slab: [1, 1],
  core: [-1.8, -1.8],
  cream: [0.6, 0.6],
  wing: [0.6, 0.6],
  white: [0.3, 0.3],
  glazed: [-1.2, -1.2],
  recess: [-2.4, -2.4],
  module: [0.8, 0],
  middle: [0, 0],
  mean: [0.4, 0],
};
const MODULE = ['pier', 'dark', 'box'];
const withLines = (glass, share) => mix(glass, LINE, share);
const parts = (list) => list[0][0].map((_, i) => list.reduce((s, [c, w]) => s + c[i] * w, 0));
const LOW = {
  corner: withLines(GLASS, 0.1),
  blue: withLines(GLASS_BLUE, 0.04),
  slot: GLASS_DARK,
  pier: PANEL,
  dark: withLines(GLASS_DARK, 0.07),
  box: withLines(GLASS_LIGHT, 0.06),
  slab: SLAB,
  core: CORE,
  cream: CREAM,
  wing: PANEL,
  white: WHITE,
  glazed: withLines(GLASS_LIGHT, 0.05),
  recess: GLASS_DARK,
};
LOW.module = parts([
  [LOW.pier, 0.3],
  [LOW.dark, 0.1],
  [LOW.box, 0.6],
]);
LOW.middle = parts([
  [LOW.slab, 0.35],
  [LOW.core, 0.65],
]);
// Pale piers and blue shaft of the round building, for the skyline.
LOW.flank = parts([
  [LOW.cream, 0.3],
  [LOW.blue, 0.7],
]);
LOW.mean = parts([
  [LOW.module, 0.84],
  [LOW.middle, 0.16],
]);
const UPPER_MEAN = withLines(GLASS_UPPER, 0.1);
const HIGH = { ...LOW, pier: UPPER_MEAN, dark: UPPER_MEAN, box: UPPER_MEAN, module: UPPER_MEAN };
HIGH.mean = parts([
  [UPPER_MEAN, 0.84],
  [LOW.middle, 0.16],
]);
const isGlass = (type, high) =>
  ['corner', 'blue', 'flank', 'slot', 'dark', 'glazed', 'recess', 'white'].includes(type) ||
  type === 'box' ||
  (high && ['pier', 'module', 'mean'].includes(type)) ||
  type === 'module' ||
  type === 'mean';

/** Parts of a facade as [type, from, to], measured from its corner. */
function outerZones(length, detail, bay) {
  const parts = facadeParts(length + 33 - bay, detail);
  return parts.map(([t, a, b]) => [t, Math.max(0, a - 33 + bay), b - 33 + bay]);
}
function facadeParts(length, detail) {
  if (detail === 0)
    return [
      ['corner', 0, 33],
      ['mean', 33, length],
    ];
  if (detail === 1)
    return [
      ['corner', 0, 33],
      ['slot', 33, 35],
      ['module', 35, 103],
      ['middle', 103, 131],
      ['module', 131, length],
    ];
  return [
    ['corner', 0, 33],
    ['slot', 33, 35],
    ['pier', 35, 42],
    ['dark', 42, 47],
    ['box', 47, 92],
    ['dark', 92, 96],
    ['pier', 96, 103],
    ['slab', 103, 107],
    ['core', 107, 125],
    ['slab', 125, 131],
    ['pier', 131, 138],
    ['dark', 138, 143],
    ['box', 143, length - 17],
    ['dark', length - 17, length - 12],
    ['pier', length - 12, length],
  ];
}
function courtZones(length, detail) {
  if (detail === 0) return [['mean', 0, length]];
  if (detail === 1)
    return [
      ['white', 0, 4.5],
      ['module', 4.5, 38],
      ['glazed', 38, 45],
      ['module', 45, length],
    ];
  return [
    ['white', 0, 4.5],
    ['pier', 4.5, 8],
    ['box', 8, 28],
    ['dark', 28, 32],
    ['pier', 32, 38],
    ['glazed', 38, 45],
    ['pier', 45, 53],
    ['dark', 53, 57],
    ['box', 57, length - 14],
    ['dark', length - 14, length - 10],
    ['pier', length - 10, length],
  ];
}
function endZones(length, detail) {
  if (detail === 0) return [['mean', 0, length]];
  return [
    ['wing', 0, 5],
    ['corner', 5, length - 5],
    ['wing', length - 5, length],
  ];
}
function roundZones(length, detail) {
  const half = length / 2;
  if (detail === 0)
    return [
      ['flank', 0, 24],
      ['mean', 24, length - 24],
      ['flank', length - 24, length],
    ];
  const one =
    detail === 1
      ? [
          ['cream', 0, 7],
          ['blue', 7, 24],
          ['module', 24, 70],
          ['middle', 70, 90],
          ['module', 90, half],
        ]
      : [
          ['cream', 0, 7],
          ['blue', 7, 24],
          ['pier', 24, 30],
          ['dark', 30, 34],
          ['box', 34, 60],
          ['dark', 60, 64],
          ['pier', 64, 70],
          ['slab', 70, 74],
          ['core', 74, 86],
          ['slab', 86, 90],
          ['pier', 90, 96],
          ['dark', 96, 100],
          ['box', 100, half],
        ];
  return [...one, ...one.map(([t, a, b]) => [t, length - b, length - a]).reverse()];
}

/** A mapped line rounded between its points (Catmull-Rom), with its running length. */
function rounded(points) {
  const line = [];
  const n = points.length;
  const steps = n > 2 ? 6 : 1;
  for (let i = 0; i + 1 < n; i++) {
    const [b, c] = [points[i], points[i + 1]];
    const a = points[i - 1] ?? [2 * b[0] - c[0], 2 * b[1] - c[1]];
    const d = points[i + 2] ?? [2 * c[0] - b[0], 2 * c[1] - b[1]];
    for (let k = 0; k < steps; k++) {
      const t = k / steps;
      line.push(
        [0, 1].map(
          (x) =>
            0.5 *
            (2 * b[x] +
              (c[x] - a[x]) * t +
              (2 * a[x] - 5 * b[x] + 4 * c[x] - d[x]) * t * t +
              (3 * b[x] - a[x] - 3 * c[x] + d[x]) * t * t * t),
        ),
      );
    }
  }
  line.push(points[n - 1]);
  const run = [0];
  for (let i = 1; i < line.length; i++) run.push(run[i - 1] + dist(line[i - 1], line[i]));
  const length = run[run.length - 1];
  const find = (s) => {
    let i = 1;
    while (i < line.length - 1 && run[i] < s) i++;
    return i;
  };
  // Beyond its ends the line goes on straight.
  const at = (s) => {
    const i = find(s);
    return mix(line[i - 1], line[i], (s - run[i - 1]) / (run[i] - run[i - 1]));
  };
  // Inward normal; the line runs counterclockwise seen from above.
  const normal = (s) => {
    const a = at(Math.max(0, s - 1.5));
    const b = at(Math.min(length, s + 1.5));
    const l = dist(a, b);
    return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
  };
  return { length, at, normal };
}

/** Samples round a building: position, the normals before and after, and the part that follows. */
function survey(stretches, step) {
  const ring = [];
  stretches.forEach(({ points, zones, reversed, inset }) => {
    const line = rounded(points);
    let list = zones(line.length);
    if (reversed) list = list.map(([t, a, b]) => [t, line.length - b, line.length - a]).reverse();
    for (const [type, from, to] of list) {
      const count = Math.max(1, Math.round((to - from) / step));
      for (let i = 0; i < count; i++) {
        const s = lerp(from, to, i / count);
        ring.push({
          p: line.at(s),
          after: line.normal(s),
          before: s > 0 ? line.normal(s) : null,
          type,
          inset,
          first: i === 0,
          line,
          s,
        });
      }
    }
    ring[ring.length - 1].end = line.normal(line.length);
  });

  const n = ring.length;
  ring.forEach((r, i) => {
    r.before ??= ring[(i + n - 1) % n].end;
    r.corner = r.before[0] * r.after[0] + r.before[1] * r.after[1] < 0.97;
  });
  let start = 0;
  for (let i = 0; i < n; i++) {
    if (ring[i].line !== ring[start].line) start = i;
    let stop = i;
    while (stop < n && ring[stop].line === ring[i].line) stop++;
    ring[i].from = start;
    ring[i].to = stop % n;
  }
  return ring;
}

/** Meeting point of two lines moved inward by d0 and d1, as an offset from their corner. */
function mitre(r, d0, d1) {
  const [a, b] = [r.before, r.after];
  const det = a[0] * b[1] - a[1] * b[0];
  return [(d0 * b[1] - d1 * a[1]) / det, (a[0] * d1 - b[0] * d0) / det];
}

/**
 * Point of the ring moved inward: by d0 from the line before it and d1 from the line after. The
 * walls beyond the two ends of its line stand d2 and d3 inside theirs.
 */
function moved(ring, i, d0, d1, d2 = d1, d3 = d1) {
  const r = ring[i];
  if (r.corner) {
    const v = mitre(r, d0, d1);
    return [r.p[0] + v[0], r.p[1] + v[1]];
  }
  // Near a corner the parts close up, so that none of them turns over.
  const { line } = r;
  const reach = Math.min(30, line.length / 2);
  const [a, b] = [ring[r.from], ring[r.to]];
  let s = r.s;
  if (a.corner && r.s < reach) {
    const v = mitre(a, d2, d1);
    s += (v[1] * a.after[0] - v[0] * a.after[1]) * (1 - r.s / reach);
  }
  if (b.corner && line.length - r.s < reach) {
    const v = mitre(b, d1, d3);
    s += (v[1] * b.before[0] - v[0] * b.before[1]) * (1 - (line.length - r.s) / reach);
  }
  const [p, m] = [line.at(s), line.normal(Math.min(line.length, Math.max(0, s)))];
  return [p[0] + m[0] * d1, p[1] + m[1] * d1];
}

function lid(out, slot, ring, height, color) {
  const p = outwardRing(ring);
  const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const at = (q) => [q[0], height(q), q[1]];
  while (p.length > 2) {
    const n = p.length;
    let best = -1;
    let score = -1;
    for (let i = 0; i < n; i++) {
      const [a, b, c] = [p[(i + n - 1) % n], p[i], p[(i + 1) % n]];
      if (cross(a, b, c) >= -1e-9) continue;
      if (
        p.some(
          (q) =>
            q !== a &&
            q !== b &&
            q !== c &&
            cross(a, b, q) <= 1e-9 &&
            cross(b, c, q) <= 1e-9 &&
            cross(c, a, q) <= 1e-9,
        )
      )
        continue;
      const long = Math.max(dist(a, b), dist(b, c), dist(a, c));
      const s = -cross(a, b, c) / (long * long);
      if (s > score) [score, best] = [s, i];
    }
    if (best < 0) return;
    tri(out, slot, at(p[(best + n - 1) % n]), at(p[best]), at(p[(best + 1) % n]), color);
    p.splice(best, 1);
  }
}

/**
 * One building on the ground level `base`: `roofAt` gives the height of its roof plane above
 * that level, `foot` the bottom of its substructure.
 */
function building(out, ring, detail, { base, foot, roofAt, decks }) {
  const n = ring.length;
  const next = (i) => (i + 1) % n;
  const prev = (i) => (i + n - 1) % n;
  const up = (q, h) => [q[0], base + h, q[1]];
  const top = ring.map((r) => roofAt(r.p));
  const wall = (r, h, proud) => r.inset(h) - proud;
  // Corner of a wall face: sample i as seen from segment j.
  const at = (i, j, h, band, extra = 0) => {
    const d = (s) => wall(ring[s], h, PROUD[ring[s].type][band] + extra);
    const own = ring[i].corner ? d(i) : d(j);
    return up(moved(ring, i, d(prev(i)), own, d(prev(ring[i].from)), d(ring[i].to)), h);
  };
  const low = detail > 0 ? 0 : foot;
  for (let i = 0; i < n; i++) {
    const k = next(i);
    const { type } = ring[i];
    const [ta, tb] = [top[i] - 1, top[k] - 1];
    const [p0, p1] = PROUD[type];
    const fine = detail > 1;
    const lowColor = !fine
      ? LOW[type]
      : ({ corner: GLASS, blue: GLASS_BLUE, dark: GLASS_DARK, box: PANEL, glazed: GLASS_LIGHT }[
          type
        ] ?? LOW[type]);
    const highColor = !fine
      ? HIGH[type]
      : ({
          corner: GLASS,
          blue: GLASS_BLUE,
          pier: GLASS_UPPER,
          dark: GLASS_UPPER,
          box: GLASS_UPPER,
          glazed: GLASS_LIGHT,
        }[type] ?? HIGH[type]);
    const lowSlot =
      isGlass(type, false) && type !== 'box'
        ? 'glass'
        : type === 'box' && !fine
          ? 'glass'
          : 'panel';
    const highSlot = isGlass(type, true) ? 'glass' : 'panel';
    quad4(
      out,
      lowSlot,
      at(i, i, low, 0),
      at(k, i, low, 0),
      at(k, i, PODIUM, 0),
      at(i, i, PODIUM, 0),
      lowColor,
    );
    quad4(
      out,
      highSlot,
      at(i, i, PODIUM, 1),
      at(k, i, PODIUM, 1),
      at(k, i, tb, 1),
      at(i, i, ta, 1),
      highColor,
    );
    if (Math.abs(p0 - p1) > 1e-6)
      quad4(
        out,
        'trim',
        at(i, i, PODIUM, 0),
        at(k, i, PODIUM, 0),
        at(k, i, PODIUM, 1),
        at(i, i, PODIUM, 1),
        FASCIA,
      );
    // Returns where a part stands before its neighbour.
    if (!ring[i].corner) {
      const j = prev(i);
      for (const [band, h0, h1] of [
        [0, low, PODIUM],
        [1, PODIUM, ta],
      ]) {
        const [a, b] = [PROUD[ring[j].type][band], PROUD[type][band]];
        if (Math.abs(a - b) < 1e-6) continue;
        const face = a > b ? ring[j].type : type;
        const color = band ? HIGH[face] : LOW[face];
        const slot =
          isGlass(face, band) && !['box', 'module', 'mean'].includes(face) ? 'glass' : 'panel';
        quad4(
          out,
          slot,
          at(i, j, h0, band),
          at(i, i, h0, band),
          at(i, i, h1, band),
          at(i, j, h1, band),
          slot === 'panel' && face === 'box' ? PANEL : color,
        );
      }
      // The returns below and above the ledge do not stand over each other: close the offset.
      const ledge = [
        at(i, j, PODIUM, 0),
        at(i, i, PODIUM, 0),
        at(i, i, PODIUM, 1),
        at(i, j, PODIUM, 1),
      ];
      for (const t of [
        [0, 1, 2],
        [0, 2, 3],
      ]) {
        const [a, b, c] = t.map((m) => ledge[m]);
        const area = Math.abs((b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0])) / 2;
        if (area > (detail > 2 ? 1e-4 : 0.05)) tri(out, 'trim', a, b, c, FASCIA);
      }
    }
    // Eave: fascia and the dark soffit that slopes down to the wall.
    const E = (s, drop) => up(ring[s].p, top[s] - drop);
    const I = (s, j = i) => {
      const [q, e] = [at(s, j, top[s] - 1.7, 1), ring[s].p];
      const f = 0.25 / Math.hypot(q[0] - e[0], q[2] - e[1]);
      return [q[0] + (q[0] - e[0]) * f, base + top[s] - 1.7, q[2] + (q[2] - e[1]) * f];
    };
    quad4(out, 'trim', E(i, 0.9), E(k, 0.9), E(k, 0), E(i, 0), FASCIA);
    quad4(out, 'panel', E(k, 0.9), E(i, 0.9), I(i), I(k), SOFFIT);
    // Two soffits of different depth meet at a step in the wall: close the slit between them.
    const step = PROUD[type][1] - PROUD[ring[prev(i)].type][1];
    if (!ring[i].corner && Math.abs(step) > (detail > 2 ? 1e-6 : 1.1)) {
      const [a, b] = [I(i, prev(i)), I(i)];
      tri(out, 'panel', E(i, 0.9), a, b, SOFFIT);
    }
    if (detail > 0) {
      // Substructure: parking decks with dark openings where the ground falls away.
      const S = (s, h, g = 0) =>
        up(
          moved(
            ring,
            s,
            ring[prev(s)].inset(0) - 1.3 + g,
            ring[s].inset(0) - 1.3 + g,
            ring[prev(ring[s].from)].inset(0) - 1.3 + g,
            ring[ring[s].to].inset(0) - 1.3 + g,
          ),
          h,
        );
      quad4(
        out,
        'concrete',
        S(i, 0),
        S(k, 0),
        at(k, i, 0, 0, -0.2),
        at(i, i, 0, 0, -0.2),
        CONCRETE,
      );
      const levels = [];
      for (let h = 0; h > foot + 0.1; h -= 4)
        levels.push(
          [h, Math.max(foot, h - 1.1), CONCRETE],
          [h - 1.1, Math.max(foot, h - 4), PARKING],
        );
      const bands =
        decks || detail < 2
          ? [[0, foot, detail < 2 ? mix(CONCRETE, PARKING, 0.6) : PARKING]]
          : levels.filter(([a, b]) => a > b);
      const deep = decks ? 3 : 0;
      for (const [a, b, c] of bands)
        quad4(out, 'concrete', S(i, b, deep), S(k, b, deep), S(k, a, deep), S(i, a, deep), c);
      if (decks) {
        // Open decks: pale edges around a dark inside.
        const D = (s, h) => up(moved(ring, s, -decks(ring[s].p), -decks(ring[s].p)), h);
        for (const h of detail > 1 ? [0, -4, -8] : [0, -5]) {
          quad4(
            out,
            'concrete',
            D(i, h - 1.1),
            D(k, h - 1.1),
            D(k, h - 0.02),
            D(i, h - 0.02),
            CONCRETE,
          );
          quad4(
            out,
            'concrete',
            D(i, h - 0.02),
            D(k, h - 0.02),
            S(k, h - 0.02, deep),
            S(i, h - 0.02, deep),
            CONCRETE,
          );
          quad4(
            out,
            'concrete',
            D(k, h - 1.1),
            D(i, h - 1.1),
            S(i, h - 1.1, deep),
            S(k, h - 1.1, deep),
            PARKING,
          );
        }
        if (detail > 1) {
          const q = moved(ring, i, 1 - decks(ring[i].p), 1 - decks(ring[i].p));
          beam(out, 'concrete', up(q, foot), up(q, -1.05), 0.7, 0.7, CONCRETE);
        }
      }
    }
    if (detail > 1)
      skin(out, detail, {
        type,
        at,
        i,
        k,
        ta,
        tb,
        width: dist(ring[i].p, ring[k].p),
        first: ring[i].first,
      });
  }
  lid(
    out,
    'roof',
    ring.map((r) => r.p),
    (q) => base + roofAt(q),
    ROOF,
  );
}

/** Bars, joints, frames and louvres on one segment of the wall. */
function skin(out, detail, { type, at, i, k, ta, tb, width, first }) {
  const fine = detail > 2;
  const on = (u, h, band, d) => mix(at(i, i, h, band, d), at(k, i, h, band, d), u);
  const bar = (h, band, color, size, d = 0.05, slot = 'trim') =>
    quad4(
      out,
      slot,
      on(0, h, band, d),
      on(1, h, band, d),
      on(1, h + size, band, d),
      on(0, h + size, band, d),
      color,
    );
  const post = (u, h0, h1, band, color, size, d = 0.05, slot = 'trim') => {
    const w = size / 2 / width;
    quad4(
      out,
      slot,
      on(u - w, h0, band, d),
      on(u + w, h0, band, d),
      on(u + w, h1, band, d),
      on(u - w, h1, band, d),
      color,
    );
  };
  const cap = Math.min(ta, tb) - 0.6;
  const topAt = (u) => lerp(ta, tb, u) - 0.05;
  const posts = fine ? Math.max(1, Math.round(width / 1.6)) : 1;
  if (['slab', 'cream', 'wing'].includes(type)) {
    if (fine)
      for (let h = 4 * STOREY; h < cap; h += STOREY)
        bar(h, 1, mix(SLAB, MULLION, 0.4), 0.06, 0.04, 'panel');
    return;
  }
  if (type === 'core') {
    for (const h of [5, 9.5, 14, 18.6, 23])
      if (h < cap)
        beam(
          out,
          'trim',
          on(0, h, h > PODIUM ? 1 : 0, 1.4),
          on(1, h, h > PODIUM ? 1 : 0, 1.4),
          0.34,
          0.34,
          STEEL,
        );
    return;
  }
  if (type === 'white' || type === 'recess') {
    for (let h = STOREY; h < cap; h += STOREY)
      bar(h, h > PODIUM - 0.2 ? 1 : 0, type === 'white' ? GLASS_LIGHT : MULLION, 0.12);
    return;
  }
  const full = ['corner', 'blue', 'glazed'].includes(type);
  // Lower band.
  if (type === 'box') {
    const bright = (h0, h1) =>
      quad4(
        out,
        'glass',
        on(0, h0, 0, 0.12),
        on(1, h0, 0, 0.12),
        on(1, h1, 0, 0.12),
        on(0, h1, 0, 0.12),
        GLASS_LIGHT,
      );
    bright(0.5, PODIUM - 1.1);
    for (let h = 0.5 + STOREY / (fine ? 3 : 1); h < PODIUM - 1.4; h += STOREY / (fine ? 3 : 1))
      bar(h, 0, h % STOREY < 1 ? LINE : MULLION, fine ? 0.09 : 0.14, 0.17);
    for (let c = 0; c < posts; c++)
      post((c + 0.5) / posts, 0.5, PODIUM - 1.1, 0, MULLION, 0.08, 0.2);
  } else if (type === 'pier') {
    for (const h of [STOREY, 2 * STOREY, 3 * STOREY, 4 * STOREY]) bar(h, 0, LINE, 0.1, 0.05);
  } else if (!full) {
    if (type !== 'slot')
      for (let h = 1; h < PODIUM - 0.5; h += STOREY / (fine ? 3 : 1))
        bar(h, 0, LINE, fine ? 0.1 : 0.16);
  } else {
    const gap = type === 'corner' ? STOREY / (fine ? 2 : 1) : STOREY;
    for (let h = 1; h < PODIUM - 0.2; h += gap)
      bar(h, 0, type === 'blue' ? GLASS : LINE, fine ? 0.09 : 0.15);
    for (let c = 0; c < posts; c++) post((c + 0.5) / posts, 0, PODIUM, 0, MULLION, 0.08);
  }
  if (type === 'slot') return;
  // Upper band under the eave.
  const gap = STOREY / (fine ? 2 : 1);
  for (let h = PODIUM + 1; h < cap; h += gap)
    bar(h, 1, type === 'blue' ? GLASS : LINE, fine ? 0.09 : 0.15);
  for (let c = 0; c < posts; c++)
    post((c + 0.5) / posts, PODIUM, topAt((c + 0.5) / posts), 1, MULLION, 0.08);
  if (!full && !first && fine) post(0.02, PODIUM, topAt(0), 1, STEEL, 0.24, 0.16);
}

function cluster(out, lines, detail, base, foot, bay = 33) {
  const outer = (h) => 5.4 - 0.075 * h;
  const court = (h) => 3.6 - 0.02 * h;
  const kinds = [
    [(l, d) => outerZones(l, d, bay), false, outer],
    [endZones, false, court],
    [courtZones, true, court],
    [courtZones, false, court],
    [endZones, false, court],
    [(l, d) => outerZones(l, d, bay), true, outer],
  ];
  const ring = survey(
    lines.map((points, i) => ({
      points,
      zones: (l) => kinds[i][0](l, detail),
      reversed: kinds[i][1],
      inset: kinds[i][2],
    })),
    [40, 18, 12.2, 3.4][detail],
  );
  const tip = lines[0][0];
  const mouth = mix(lines[2][0], lines[3][lines[3].length - 1], 0.5);
  const l = dist(tip, mouth);
  const axis = [(mouth[0] - tip[0]) / l, (mouth[1] - tip[1]) / l];
  const roofAt = (q) => TIP_HEIGHT - FALL * ((q[0] - tip[0]) * axis[0] + (q[1] - tip[1]) * axis[1]);
  building(out, ring, detail, { base, foot, roofAt });
}

/** The fifth building: a level round roof with a plant floor, over open parking decks. */
function fifth(out, detail, base, foot) {
  const inset = () => 2.4;
  const n = SOUTH.length;
  const notch = (l, first) =>
    detail === 0
      ? [['corner', 0, l]]
      : first
        ? [
            ['recess', 0, l - 9],
            ['cream', l - 9, l],
          ]
        : [
            ['cream', 0, 9],
            ['recess', 9, l],
          ];
  const ring = survey(
    [
      { points: [SOUTH[0], SOUTH[1]], zones: (l) => notch(l, true), inset },
      { points: SOUTH.slice(1), zones: (l) => roundZones(l, detail), inset },
      { points: [SOUTH[n - 1], SOUTH[0]], zones: (l) => notch(l, false), inset },
    ],
    [40, 18, 12.2, 3.4][detail],
  );
  building(out, ring, detail, {
    base,
    foot,
    roofAt: () => FLAT_ROOF,
    decks: detail > 0 ? (q) => 2.6 * Math.min(1, Math.max(0, (q[1] - 196) / 20)) : undefined,
  });
  // Plant floor behind the southern notch, as broad as the two pale piers with their returns.
  const across = [SOUTH[1][0] - SOUTH[n - 1][0], SOUTH[1][1] - SOUTH[n - 1][1]];
  const w = Math.hypot(...across);
  const u = [across[0] / w, across[1] / w];
  const face = mix(SOUTH[1], SOUTH[n - 1], 0.5);
  const back = wallFace(
    [face[0] - u[0] * 14.5, face[1] - u[1] * 14.5],
    [face[0] + u[0] * 14.5, face[1] + u[1] * 14.5],
  );
  fbox(out, 'panel', back, 0, back.length, base + FLAT_ROOF - 0.05, base + 34, -34, -10.5, CREAM);
  if (detail < 1) return;
  // The glazed shaft that stands in the notch.
  const c = mix(SOUTH[0], face, 0.3);
  const F = wallFace([c[0] - u[0] * 3, c[1] - u[1] * 3], [c[0] + u[0] * 3, c[1] + u[1] * 3]);
  fbox(out, 'glass', F, 0, F.length, base + 3, base + FLAT_ROOF - 1.2, -6, 0, GLASS_BLUE, {
    bottom: true,
  });
  if (detail > 1)
    for (let h = 3 + STOREY; h < FLAT_ROOF - 2; h += STOREY)
      fbox(out, 'trim', F, 0, F.length, base + h, base + h + 0.12, -6, 0.06, GLASS);
}

function build(out, detail) {
  // Ground levels follow the open terrain: highest in the north, falling toward the river.
  cluster(out, PETALS.southwest, detail, -1, -9, 20);
  cluster(out, PETALS.southeast, detail, -2, -13);
  cluster(out, PETALS.northeast, detail, 1, -8);
  cluster(out, PETALS.north, detail, 4.5, -6);
  fifth(out, detail, -2, -10);
}

export const buildCloseup = (out) => build(out, 3);
export const buildStreet = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
