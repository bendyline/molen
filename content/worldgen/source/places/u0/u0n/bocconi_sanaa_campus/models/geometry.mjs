/**
 * Bocconi campus by SANAA, Milan. Curved glass buildings behind a free-standing pleated metal screen,
 * joined by thin white canopies on slender posts. Plans follow OpenStreetMap; +X is east, +Z south.
 */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'curved glass',
    roughness: 0.22,
    metallic: 0.05,
  },
  screen: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.15 },
  white: { slot: 'trim', graph: 'concrete_plain', roughness: 0.8, metallic: 0 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
};
const blue = rgb('54779f'),
  blueLight = rgb('6787aa'),
  ground = rgb('3a5058'),
  band = rgb('8593a8'),
  silver = rgb('dfe4e8'),
  silverShade = rgb('b9c2cb'),
  mesh = rgb('a9b1b8'),
  white = rgb('e9e7e0'),
  soffit = rgb('cbc8bf'),
  deck = rgb('bdbdb8'),
  post = rgb('d9dadb');
const mix = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t);

// Mapped plans, metres east and south of the anchor.
const TEACHING = [
  {
    outer: [
      [-51.7, -65.3],
      [-54.5, -66.6],
      [-65.1, -66.6],
      [-68.8, -67.4],
      [-72.8, -69.7],
      [-76, -73],
      [-77.6, -76.2],
      [-77.9, -78.4],
      [-78.7, -84.6],
      [-78, -89.8],
      [-76, -94.9],
      [-72.9, -98.5],
      [-69.7, -100.8],
      [-66.4, -102.2],
      [-63.5, -102.7],
      [-59.5, -102.7],
      [-56.3, -102.1],
      [-52.9, -100.6],
      [-50.1, -98.8],
      [-46, -97.2],
      [-41.5, -97.1],
      [-37.1, -98.6],
      [-33.5, -101.3],
      [-31.7, -102.7],
      [-27, -104.3],
      [-22.2, -104.8],
      [-17.2, -103.6],
      [-12.7, -101.4],
      [-9.3, -98.7],
      [-5.6, -94],
      [-3, -89.8],
      [-1.2, -85.8],
      [0.2, -81.1],
      [0.8, -75.4],
      [0.4, -69.5],
      [-1.4, -62.7],
      [-4.2, -57.8],
      [-7.4, -54.1],
      [-10.9, -51.2],
      [-16.4, -48.5],
      [-20.8, -47.3],
      [-25.6, -46.9],
      [-31.1, -48],
      [-37.6, -51],
      [-42.7, -54],
      [-47.2, -58.4],
      [-49.2, -61.8],
    ],
    court: [
      [-44, -86.7],
      [-39.9, -86.4],
      [-24.1, -87],
      [-20.3, -86.4],
      [-17.6, -84.8],
      [-15.6, -83],
      [-14.8, -81.3],
      [-13.9, -78.1],
      [-14.2, -73.7],
      [-15.6, -70.9],
      [-16.7, -68.8],
      [-19.1, -66.2],
      [-22.2, -64.6],
      [-25, -64],
      [-29.2, -64.6],
      [-32.2, -66.4],
      [-35.1, -68.8],
      [-42.8, -79.2],
      [-45.3, -81],
      [-48.2, -81.6],
      [-55, -80],
      [-58.9, -79.7],
      [-63.4, -80.8],
      [-65.8, -82.4],
      [-67.6, -84.8],
      [-68.1, -88.1],
      [-67.2, -91.4],
      [-65.6, -93.3],
      [-62.9, -94.7],
      [-60.2, -94.9],
      [-56.3, -93.3],
      [-51.4, -89.2],
      [-48.9, -87.8],
    ],
  },
  {
    outer: [
      [-99.7, -97.4],
      [-95.3, -97.5],
      [-91.1, -96.9],
      [-86.5, -94.4],
      [-83.1, -91],
      [-80.1, -85.8],
      [-78.6, -78.4],
      [-78.3, -67.9],
      [-78.5, -55.8],
      [-77.9, -50.3],
      [-76.7, -47.4],
      [-74.6, -44.5],
      [-71.4, -42.8],
      [-68.5, -42.5],
      [-63.9, -43.4],
      [-60.8, -45],
      [-54.4, -49.5],
      [-50.4, -51.1],
      [-44.2, -52],
      [-39.8, -51.2],
      [-33, -48.4],
      [-30.3, -46.8],
      [-28.2, -44.4],
      [-26.6, -42.1],
      [-25.8, -39.8],
      [-24.3, -35.1],
      [-24.5, -30.4],
      [-25.3, -25.6],
      [-27.4, -21.5],
      [-30.3, -17.3],
      [-33.5, -14.5],
      [-37, -12.3],
      [-43.1, -9.4],
      [-52.7, -7.7],
      [-61, -7.7],
      [-68.8, -8.9],
      [-79.3, -12.9],
      [-85.1, -16.7],
      [-90.8, -21.7],
      [-95.3, -27.4],
      [-101.9, -39.2],
      [-107.8, -52.6],
      [-114.1, -69.2],
      [-114.8, -75.8],
      [-114.7, -80.8],
      [-112.9, -87.2],
      [-109.2, -92.8],
      [-104.4, -96],
    ],
    court: [
      [-82.7, -39.5],
      [-85.5, -44.6],
      [-87, -49.1],
      [-87.5, -54.1],
      [-87.4, -65.4],
      [-87.8, -79.9],
      [-89.4, -84.3],
      [-91.4, -86.4],
      [-94.4, -88.1],
      [-98.1, -88.3],
      [-101, -87.2],
      [-103.6, -85],
      [-104.6, -83],
      [-105.5, -78.4],
      [-104.9, -72.3],
      [-102.8, -65.9],
      [-95.8, -48.9],
      [-90.7, -37.4],
      [-85.9, -30.5],
      [-81.1, -25.3],
      [-74, -20.7],
      [-67.7, -18.3],
      [-60.3, -17.1],
      [-50.9, -16.8],
      [-44, -19],
      [-38.7, -22.1],
      [-35.4, -25.8],
      [-33.7, -29.2],
      [-33.5, -33.8],
      [-34.6, -37.4],
      [-36.4, -40],
      [-39.3, -41.8],
      [-43, -42.8],
      [-46.7, -42.5],
      [-49.4, -41.6],
      [-53.7, -38.5],
      [-59.5, -35.1],
      [-65.6, -33.3],
      [-71.8, -33.5],
      [-77, -35.3],
      [-79.5, -37],
    ],
  },
  {
    outer: [
      [-82.1, 8.7],
      [-82.3, 15.2],
      [-80.4, 20.3],
      [-76.7, 25.5],
      [-70.1, 31.2],
      [-68.7, 34.3],
      [-69, 37.4],
      [-71.8, 46.1],
      [-72.2, 56.2],
      [-70, 63.9],
      [-64.8, 69.7],
      [-57.7, 72.9],
      [-50, 72.7],
      [-42.3, 68.7],
      [-38.1, 64.5],
      [-30.1, 50.2],
      [-26.4, 31.7],
      [-27.6, 17.3],
      [-33.8, 4.3],
      [-43.8, -4.5],
      [-50.6, -6.8],
      [-57.5, -7.2],
      [-63.6, -6.9],
      [-69.2, -5.5],
      [-74.2, -2.6],
      [-77, -0.6],
      [-80.3, 3.8],
    ],
    court: [
      [-58.3, 55.4],
      [-57.9, 42.1],
      [-58.3, 37.2],
      [-59.1, 33.5],
      [-61, 30.4],
      [-63.6, 27.3],
      [-66.5, 24.8],
      [-67.6, 22.5],
      [-68.2, 20.7],
      [-68.1, 17.1],
      [-66.4, 13.9],
      [-63.9, 11.6],
      [-60.5, 9.8],
      [-56.8, 9.1],
      [-53.9, 9.1],
      [-49.7, 11.3],
      [-47.3, 14.1],
      [-44.5, 19.8],
      [-43.2, 28.3],
      [-43.4, 35.6],
      [-45.4, 44.8],
      [-48.1, 52.6],
      [-50.7, 57.2],
      [-52.9, 58.9],
      [-54.7, 59],
      [-56.4, 58.6],
      [-57.7, 57.2],
    ],
  },
  {
    outer: [
      [8.6, -86.7],
      [4.7, -86.7],
      [1, -87.9],
      [-2.1, -90.2],
      [-4.3, -93.4],
      [-5.4, -97.1],
      [-5.4, -101],
      [-4.1, -104.6],
      [-1.7, -107.7],
      [1.5, -109.9],
      [5.2, -111],
      [8.4, -110.9],
      [11.4, -110.1],
      [14.2, -108.5],
      [16.4, -106.3],
      [17.3, -104.8],
      [18, -103.5],
      [18.8, -100.5],
      [18.9, -97.3],
      [18.1, -94.2],
      [16.5, -91.5],
      [14.3, -89.2],
      [11.6, -87.6],
    ],
  },
];
const SPORTS = [
  [5.8, 32.6],
  [-1.8, 36.7],
  [-6.6, 41],
  [-10.5, 46.5],
  [-13.4, 52.3],
  [-15.5, 61.8],
  [-15.3, 70.4],
  [-14.2, 76.8],
  [-11.9, 82.3],
  [-9.2, 85.6],
  [-4.8, 88.6],
  [1.4, 90.4],
  [8.4, 90.4],
  [20.3, 89.2],
  [31.4, 87.5],
  [45.4, 84.3],
  [50.3, 81.3],
  [53.3, 78.5],
  [56.5, 73.3],
  [58, 67.8],
  [58, 62.6],
  [57.2, 57.8],
  [55.3, 52.1],
  [50.1, 43.6],
  [45, 38.9],
  [37.4, 33.1],
  [29.1, 30.5],
  [22.8, 29.7],
  [13.9, 30.3],
];
const RESIDENCE = {
  outer: [
    [58.4, -20.5],
    [52.3, -19],
    [46.7, -16.4],
    [43.1, -13.6],
    [39.5, -9.1],
    [37.3, -4.1],
    [36.2, 1.1],
    [36.3, 6.1],
    [37.1, 10],
    [39.1, 15.6],
    [42, 20.3],
    [46.6, 24.2],
    [52.7, 26.9],
    [58.8, 27.8],
    [67.8, 27.5],
    [70.1, 27.1],
    [76, 25.5],
    [80.5, 23.5],
    [84.1, 21.3],
    [88.6, 16.5],
    [90.7, 12.5],
    [91.2, 10.8],
    [91.7, 8.8],
    [92.4, 3.1],
    [91.5, -4.2],
    [87.6, -12.4],
    [83.4, -16.6],
    [79, -19.1],
    [74.4, -20.6],
    [69.7, -21.3],
    [64.5, -21.3],
  ],
  court: [
    [73, -9.7],
    [68.2, -10.4],
    [63.8, -10.2],
    [59.1, -9.5],
    [54.7, -8.1],
    [51.2, -6],
    [48.9, -3.7],
    [47.4, -0.1],
    [47.1, 3],
    [48.1, 8],
    [49.3, 6.1],
    [51.6, 5.4],
    [53.9, 6.2],
    [55, 7.5],
    [55.3, 9.8],
    [54.8, 11.7],
    [52.7, 12.8],
    [51, 12.7],
    [50.4, 13.3],
    [54.5, 15.9],
    [58.1, 16.6],
    [61.5, 16.9],
    [65.9, 16.6],
    [69.9, 15.8],
    [73.6, 14.7],
    [75.7, 13.5],
    [77.1, 12.7],
    [78.7, 11.1],
    [79.9, 9.7],
    [80.7, 7.2],
    [81, 4.8],
    [81.1, 2.2],
    [80.4, -1.1],
    [79.4, 0.1],
    [77.7, 0.8],
    [76.2, 1.1],
    [74.3, -0.4],
    [73.3, -2],
    [73.2, -3.7],
    [73.8, -5.4],
    [75.8, -6.5],
    [77.7, -6.6],
    [76.8, -7.7],
  ],
};
const LOOPS = [
  [
    [44, -37.3],
    [48.1, -36.9],
    [49.4, -36.4],
    [51, -35.6],
    [52.8, -33.9],
    [53.7, -32.2],
    [53.7, -29.3],
    [54.9, -26.7],
    [53.7, -24.3],
    [52.6, -22.3],
    [51.3, -20.9],
    [48.1, -19.6],
    [44.5, -19.2],
    [40.1, -19.7],
    [35.7, -20.1],
    [32.3, -19.6],
    [30, -18.2],
    [28.3, -15.7],
    [28, -11.9],
    [29.1, -9.3],
    [30.2, -5.7],
    [31.9, -2.1],
    [33.1, 2.5],
    [33.3, 6.1],
    [33.1, 10.2],
    [31.4, 13.9],
    [29.1, 17.8],
    [26.1, 21],
    [21.9, 23.9],
    [17.1, 26.2],
    [10.3, 27.6],
    [5.2, 27.7],
    [0.3, 26.8],
    [-4.4, 25.2],
    [-8.5, 23.3],
    [-12, 20.4],
    [-15.8, 16.6],
    [-18.9, 12.3],
    [-21.7, 7.2],
    [-24.3, 1.1],
    [-25.1, -4.4],
    [-25.6, -10.2],
    [-24.7, -16.2],
    [-22.7, -21.8],
    [-19.3, -26.6],
    [-15, -30.7],
    [-10, -32.6],
    [-3.9, -33.3],
    [1.4, -32.9],
    [6.4, -30.9],
    [10.8, -28.2],
    [14.1, -26.1],
    [17.3, -23.8],
    [19.9, -22.3],
    [23.5, -21.5],
    [27.9, -21.9],
    [31.4, -24.9],
    [34.4, -28.8],
    [37, -32.4],
    [39.1, -34.3],
  ],
  [
    [38.3, -38.7],
    [33.5, -36],
    [27.9, -34.6],
    [21.6, -33.7],
    [15.8, -34.3],
    [10.3, -35.6],
    [5.3, -38.2],
    [2.1, -41.7],
    [0.1, -45.8],
    [-1.2, -50.3],
    [-1.4, -56.1],
    [0.9, -60.6],
    [4.6, -64],
    [8.3, -66],
    [13, -67],
    [18.6, -66.6],
    [24.8, -65.7],
    [29.2, -65.7],
    [34.6, -66.2],
    [38.2, -68.1],
    [40.2, -71.7],
    [40, -76],
    [39.3, -79.2],
    [37.8, -81.9],
    [34.1, -85],
    [31.4, -87.8],
    [27.5, -91.7],
    [25.5, -94.6],
    [22.9, -99.3],
    [22, -102.9],
    [22.4, -107.1],
    [24.6, -110],
    [28.3, -111.9],
    [32, -112.5],
    [35.8, -112.3],
    [37.9, -110.1],
    [40, -105.3],
    [42, -101.4],
    [44.4, -94.2],
    [45.9, -88],
    [46.6, -79.5],
    [47.2, -76.1],
    [48.1, -72.1],
    [49, -65.6],
    [49, -57.1],
    [48.2, -52.4],
    [46.8, -49.8],
    [44.9, -46.7],
    [42.1, -42.2],
  ],
  [
    [-7.6, 97.5],
    [-9.1, 100.1],
    [-12, 100.9],
    [-17.5, 98.7],
    [-19.6, 97.6],
    [-23, 95.9],
    [-26.4, 93.9],
    [-29.2, 93.3],
    [-32, 94],
    [-35.2, 95.8],
    [-36.5, 98.1],
    [-38.2, 101.5],
    [-39.5, 106.2],
    [-42, 109.4],
    [-44.1, 111.1],
    [-47.8, 112.4],
    [-53.1, 111.8],
    [-56.7, 110.3],
    [-59.6, 106.8],
    [-62, 103.8],
    [-64, 99.7],
    [-64.4, 96.5],
    [-64.3, 93.1],
    [-63.9, 88.6],
    [-62.3, 84.8],
    [-58.3, 80],
    [-54.1, 77.3],
    [-49.4, 75.6],
    [-42.8, 73.3],
    [-36.8, 71.1],
    [-32.1, 68.3],
    [-29.1, 64.7],
    [-26.2, 61.1],
    [-23.9, 56],
    [-23.1, 50.2],
    [-22.7, 42.7],
    [-22.6, 36.9],
    [-20.4, 31],
    [-15.9, 27.6],
    [-12, 28.5],
    [-8.5, 30.8],
    [-8.3, 34.9],
    [-9.4, 39.4],
    [-11.4, 42.9],
    [-13.6, 46.6],
    [-15.3, 50],
    [-16.9, 53.4],
    [-17.8, 58.1],
    [-18.7, 63.6],
    [-19.1, 69.2],
    [-18.9, 73.6],
    [-17.9, 78.3],
    [-16.6, 82.5],
    [-13.9, 85.3],
    [-9.8, 89],
    [-7.7, 92],
    [-7.4, 94.9],
  ],
];
const LINKS = [
  [
    [10.3, -35.6],
    [6.4, -30.9],
  ],
  [
    [-8.5, 23.3],
    [-12, 28.5],
  ],
  [
    [27.9, -21.9],
    [30, -18.2],
  ],
  [
    [40, -76],
    [49.1, -76.5],
  ],
  [
    [-58.3, 80],
    [-62.3, 84.8],
    [-65.5, 84.7],
    [-74, 83.5],
  ],
];
const FENCE = [
  [38.6, -111.6],
  [42.7, -107.6],
  [46.4, -99.1],
  [50.3, -75.4],
  [51.8, -62.6],
  [51.5, -53.5],
  [49.8, -48.8],
  [47.3, -44.1],
  [42.8, -39.2],
  [54.6, -41.4],
  [56.3, -31.1],
];

const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const ringArea = (ring) =>
  ring.reduce(
    (sum, p, i) =>
      sum + p[0] * ring[(i + 1) % ring.length][1] - ring[(i + 1) % ring.length][0] * p[1],
    0,
  );
/** Even points on a smooth curve through the mapped points. */
function smooth(points, spacing, closed = true) {
  const n = points.length,
    at = (i) => (closed ? points[(i + n) % n] : points[Math.max(0, Math.min(n - 1, i))]);
  const fine = [];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [p, a, b, q] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let k = 0; k < 6; k++) {
      const t = k / 6;
      fine.push(
        [0, 1].map(
          (c) =>
            0.5 *
            (2 * a[c] +
              (b[c] - p[c]) * t +
              (2 * p[c] - 5 * a[c] + 4 * b[c] - q[c]) * t * t +
              (3 * a[c] - p[c] - 3 * b[c] + q[c]) * t ** 3),
        ),
      );
    }
  }
  fine.push(closed ? fine[0] : points[n - 1]);
  let total = 0;
  for (let i = 1; i < fine.length; i++) total += dist(fine[i - 1], fine[i]);
  const count = Math.max(closed ? 6 : 1, Math.round(total / spacing)),
    out = [];
  let i = 1,
    run = 0;
  for (let k = 0; k < (closed ? count : count + 1); k++) {
    const want = (total * k) / count;
    while (i < fine.length - 1 && run + dist(fine[i - 1], fine[i]) < want)
      run += dist(fine[i - 1], fine[i++]);
    const d = dist(fine[i - 1], fine[i]) || 1,
      t = Math.min(1, (want - run) / d);
    out.push([0, 1].map((c) => fine[i - 1][c] + (fine[i][c] - fine[i - 1][c]) * t));
  }
  return out;
}
/** Outward normals of a closed ring, or left-hand normals of an open path. */
function normals(ring, closed = true) {
  const n = ring.length;
  const s = closed && ringArea(ring) < 0 ? -1 : 1;
  return ring.map((_, i) => {
    const a = closed ? ring[(i + n - 1) % n] : ring[Math.max(0, i - 1)],
      b = closed ? ring[(i + 1) % n] : ring[Math.min(n - 1, i + 1)],
      d = dist(a, b) || 1;
    return [(s * (b[1] - a[1])) / d, (-s * (b[0] - a[0])) / d];
  });
}
const push = (ring, nrm, d) => ring.map((p, i) => [p[0] + nrm[i][0] * d, p[1] + nrm[i][1] * d]);
/** Upright strip round a closed ring; `side` +1 is seen from outside, -1 from inside. */
function strip(out, slot, ring, y0, y1, color, side = 1) {
  const n = ring.length,
    turn = ringArea(ring) * side > 0;
  for (let i = 0; i < n; i++) {
    const [a, b] = turn ? [ring[(i + 1) % n], ring[i]] : [ring[i], ring[(i + 1) % n]];
    quad4(out, slot, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], color);
  }
}
function cap(out, slot, rings, y, color, up = true) {
  const flat = rings.flat(),
    holes = [];
  let at = 0;
  for (const ring of rings.slice(0, -1)) {
    at += ring.length;
    holes.push(at);
  }
  const ids = earcut(flat.flat(), holes, 2);
  for (let i = 0; i < ids.length; i += 3) {
    const [a, b, c] = [flat[ids[i]], flat[ids[i + 1]], flat[ids[i + 2]]];
    const cross = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    const p = (q) => [q[0], y, q[1]];
    if (cross > 0 === up) tri(out, slot, p(a), p(c), p(b), color);
    else tri(out, slot, p(a), p(b), p(c), color);
  }
}
/** Free-standing pleats of expanded metal in front of the glass. */
function pleats(out, outline, y0, y1, spacing, seed) {
  const line = smooth(outline, spacing),
    nrm = normals(line),
    n = line.length;
  for (let i = 0; i < n; i++) {
    const r = ((i * 37 + seed * 11) % 17) / 17,
      q = ((i * 23 + seed * 7) % 13) / 13;
    const w = 0.16 + 0.34 * r * r + (i % 7 === 0 ? 0.22 : 0),
      shift = (q - 0.5) * spacing * 0.55;
    const [nx, nz] = nrm[i],
      [tx, tz] = [-nz, nx],
      p = line[i];
    const point = (along, off, y) => [
      p[0] + tx * (shift + along) + nx * off,
      y,
      p[1] + tz * (shift + along) + nz * off,
    ];
    const top = y1 - 0.14 * q,
      tip = (r - 0.5) * w * 0.8;
    const a = [-w, -0.5],
      m = [tip, -0.02],
      b = [w, -0.5];
    quad4(
      out,
      'screen',
      point(...m, y0),
      point(...a, y0),
      point(...a, top),
      point(...m, top),
      silver,
    );
    quad4(
      out,
      'screen',
      point(...b, y0),
      point(...m, y0),
      point(...m, top),
      point(...b, top),
      silverShade,
    );
    tri(out, 'screen', point(...a, top), point(...b, top), point(...m, top), silver);
  }
}
function pavilion(out, plan, floors, top, detail, seed, spacing = 1.28) {
  const step = [16, 9, 5][detail],
    line = smooth(plan.outer, step),
    nrm = normals(line);
  const wall = push(line, nrm, -0.62),
    roofY = top - 1.1,
    first = floors[0] - 1.35;
  const far = detail === 2 ? 0 : 0.3;
  const glass = mix(blue, silver, far);
  strip(out, 'glass', wall, -1, first, ground);
  strip(out, 'glass', wall, first, roofY, glass);
  if (detail)
    for (const y of detail === 2
      ? floors
      : floors.filter((_, i) => i % 2 === 0 || floors.length < 5))
      strip(out, 'white', push(line, nrm, -0.58), y - 0.28, y + 0.28, mix(band, silver, far / 2));
  strip(
    out,
    'screen',
    push(line, nrm, detail === 2 ? -0.52 : -0.4),
    roofY - (detail === 2 ? 0.1 : 0.4),
    top - 0.16,
    mix(silver, blue, 0.18),
  );
  strip(
    out,
    'screen',
    push(line, nrm, detail === 2 ? -0.53 : -0.41),
    roofY,
    top - 0.16,
    silverShade,
    -1,
  );
  const rings = [push(line, nrm, -0.5)];
  if (plan.court) {
    const court = smooth(plan.court, detail === 2 ? (top > 25 ? 3.6 : 6) : step),
      cn = normals(court);
    rings.push(court);
    strip(out, 'glass', court, -1, first, ground, -1);
    strip(out, 'glass', court, first, roofY, mix(blueLight, silver, far / 2), -1);
    if (detail === 2)
      for (const y of floors.length > 5 ? floors.filter((_, i) => i % 2) : floors)
        strip(out, 'white', push(court, cn, -0.05), y - 0.25, y + 0.25, band, -1);
    if (detail) {
      strip(out, 'white', push(court, cn, -0.06), roofY - 0.25, roofY + 0.35, white, -1);
      strip(out, 'white', push(court, cn, 0.25), roofY, roofY + 0.35, soffit, 1);
      cap(out, 'white', [push(court, cn, 0.25), push(court, cn, -0.06)], roofY + 0.35, white);
    }
  }
  cap(out, 'roof', rings, roofY, deck);
  if (detail === 2) {
    pleats(out, plan.outer, first - 0.25, top, spacing, seed);
    // Bright posts between the panes at ground level.
    const doorAt = Math.round(line.length * 0.62);
    for (let i = 0; i < line.length; i++) {
      const a = wall[i],
        b = wall[(i + 1) % wall.length],
        direct = wallFace(a, b),
        f =
          direct.normal[0] * nrm[i][0] + direct.normal[1] * nrm[i][1] > 0 ? direct : wallFace(b, a);
      const rect = (slot, u0, y0, u1, y1, d, color) =>
        quad4(out, slot, f.P(u0, y0, d), f.P(u1, y0, d), f.P(u1, y1, d), f.P(u0, y1, d), color);
      rect('screen', 0.02, 0, 0.16, first, 0.05, post);
      if (i === doorAt || i === 3) {
        const u = f.length / 2;
        rect('screen', u - 1.15, 0, u + 1.15, 2.6, 0.05, silverShade);
        for (const s of [-0.55, 0.55])
          rect('glass', u + s - 0.47, 0.1, u + s + 0.47, 2.48, 0.09, ground);
      }
    }
  }
}
/** White canopy plate on posts above a mapped walk. */
function canopy(out, path, index, detail, closed) {
  const line = smooth(path, [22, 10, 5][detail], closed),
    nrm = normals(line, closed),
    count = closed ? line.length : line.length - 1,
    half = 2.1,
    y = 3.45 + index * 0.035;
  let L = push(line, nrm, half),
    R = push(line, nrm, -half);
  const V = (p, h) => [p[0], h, p[1]];
  const flip = closed && ringArea(line) < 0;
  if (flip) [L, R] = [R, L];
  for (let i = 0; i < count; i++) {
    const j = (i + 1) % line.length;
    quad4(out, 'white', V(R[i], y), V(R[j], y), V(L[j], y), V(L[i], y), white);
    if (!detail) continue;
    quad4(
      out,
      'white',
      V(L[i], y - 0.22),
      V(L[j], y - 0.22),
      V(R[j], y - 0.22),
      V(R[i], y - 0.22),
      soffit,
    );
    if (detail < 2) continue;
    quad4(out, 'white', V(R[i], y - 0.22), V(R[j], y - 0.22), V(R[j], y), V(R[i], y), white);
    quad4(out, 'white', V(L[j], y - 0.22), V(L[i], y - 0.22), V(L[i], y), V(L[j], y), white);
  }
  if (detail < 2) return;
  for (let i = 0; i < line.length; i++)
    for (const [side, o] of [
      [L, flip ? 0.45 : -0.45],
      [R, flip ? -0.45 : 0.45],
    ]) {
      if (line.length > 3 && (i + (side === L)) % 2) continue;
      const c = [side[i][0] + nrm[i][0] * o, side[i][1] + nrm[i][1] * o],
        r = 0.08;
      const foot = [0, 1, 2].map((k) => [
        c[0] + r * Math.cos(k * 2.0944),
        c[1] + r * Math.sin(k * 2.0944),
      ]);
      strip(out, 'screen', foot, -0.6, y - 0.2, post);
    }
}
function fence(out) {
  // Pleated mesh toward Via Castiglioni. Narrow folds with gaps stand for the see-through metal.
  const line = smooth(FENCE, 0.95, false),
    nrm = normals(line, false);
  const both = (a, b, y0, y1, c) => {
    quad4(out, 'screen', [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], c);
    quad4(out, 'screen', [b[0], y0, b[1]], [a[0], y0, a[1]], [a[0], y1, a[1]], [b[0], y1, b[1]], c);
  };
  for (let i = 0; i + 1 < line.length; i++) {
    const o = (k) => (k % 2 ? 0.13 : -0.13) * (0.5 + ((k * 5) % 7) / 7);
    const [a, b] = [i, i + 1].map((k) => [
        line[k][0] + nrm[k][0] * o(k),
        line[k][1] + nrm[k][1] * o(k),
      ]),
      c = i % 2 ? mesh : mix(mesh, silver, 0.45),
      t = 0.3 + ((i * 3) % 5) * 0.05;
    both(a, b, 3.1, 3.75, c);
    both(a, [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], -0.5, 3.1, c);
  }
}
function build(out, detail) {
  TEACHING.forEach((plan, i) => pavilion(out, plan, [5.1, 9.7, 14.3], 19.8, detail, i + 1));
  pavilion(out, { outer: SPORTS }, [5, 10.4], 17, detail, 6);
  const levels = Array.from({ length: 9 }, (_, i) => 3.95 + 3.15 * i);
  pavilion(out, RESIDENCE, levels, 33, detail, 9, 1.05);
  LOOPS.forEach((path, i) => canopy(out, path, i, detail, true));
  if (detail) LINKS.forEach((path, i) => canopy(out, path, 3 + (i % 2), detail, false));
  if (detail === 2) fence(out);
}
export const buildModel = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
