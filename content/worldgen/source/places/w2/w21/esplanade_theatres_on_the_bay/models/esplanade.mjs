/** Esplanade's paired glass space frames with individual triangular sunshades. */
import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  podium: { slot: 'wall', graph: 'stone_granite', metallic: 0, roughness: 0.87 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.84 },
  shade: { slot: 'trim', graph: 'metal_painted', metallic: 0.29, roughness: 0.63 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.24, roughness: 0.38 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', metallic: 0, roughness: 0.88 },
};

const recess = rgb('768883');
const terrace = rgb('738052');
const paving = rgb('ada99d');
const cream = rgb('d2cfc3');
const grey = rgb('626562');
const copper = rgb('926d5c');
const glass = ['48625f', '4c615e', '59716e', '56716a'].map(rgb);
const sunshades = ['c8c0a9', 'd2caba', 'c9c2af', 'bab6a5'].map(rgb);

function tri(out, slot, p, tint) {
  out.addTriangle(
    slot,
    'palette:#ffffff',
    p,
    normalFor(...p),
    [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
    tint,
  );
}

function poncho(out, points, height, tint, lean) {
  const normal = normalFor(...points);
  const mid = points[0].map((_, i) => points.reduce((sum, p) => sum + p[i], 0) / 3);
  const vertices = points.map((p) => p.map((v, i) => mid[i] * 0.17 + v * 0.83 + normal[i] * 0.085));
  const apex = points[lean].map((v, i) => mid[i] * 0.68 + v * 0.32 + normal[i] * height);
  tri(out, 'shade', [vertices[2], vertices[1], vertices[0]], tint);
  for (let i = 0; i < 3; i++) tri(out, 'shade', [vertices[i], vertices[(i + 1) % 3], apex], tint);
}

// Meters relative to the main mapped Esplanade anchor and heading. OSM ways
// 97582570, 256163011 and 256163012 share the outer bends of both halls.
const podiumOutline = [
  [-14.35, 89.92],
  [-14.98, 87.69],
  [-22.74, 65.01],
  [-14.82, 53.78],
  [-11.59, 55.99],
  [-6.87, 56.58],
  [-3.21, 55.99],
  [1.68, 52.92],
  [3.76, 49.41],
  [4.79, 45.71],
  [4.32, 42.32],
  [3.17, 38.89],
  [0.57, 35.87],
  [-1.87, 33.98],
  [-4.78, 33.27],
  [-9.08, 33.15],
  [-13.06, 34.53],
  [-14.59, 35.52],
  [-17.9, 39.22],
  [-18.56, 42.76],
  [-30.57, 39.1],
  [-34.35, 28.75],
  [-38.45, 29.86],
  [-41.84, 30.33],
  [-48.76, 30.68],
  [-54.31, 29.14],
  [-59.43, 27.1],
  [-63.33, 24.85],
  [-67.86, 20.37],
  [-71.17, 14.94],
  [-73.97, 7.65],
  [-74.4, 4.35],
  [-74.16, -1.95],
  [-73.22, -6.6],
  [-77.67, -8.61],
  [-74.67, -16.09],
  [-69.87, -13.26],
  [-68.65, -15.74],
  [-85.82, -31.44],
  [-90.19, -36.31],
  [-92.51, -40.21],
  [-94.01, -44.47],
  [-94.76, -47.74],
  [-95.35, -55.21],
  [-91.53, -65.33],
  [-87.21, -71.75],
  [-77.36, -79.24],
  [-67.56, -82.78],
  [-58.27, -83.18],
  [-48.06, -80.69],
  [-38.58, -72.79],
  [-23.43, -78.3],
  [-10.04, -79.8],
  [3.82, -79.2],
  [17.48, -77.01],
  [28.19, -73.11],
  [37.88, -68.77],
  [48.42, -80.47],
  [57.52, -84.37],
  [66.84, -84.45],
  [75.12, -83.42],
  [84.6, -80.09],
  [91.09, -74.06],
  [96.84, -65.21],
  [98.85, -55.95],
  [97.79, -45.49],
  [94.81, -36.7],
  [86.81, -28.71],
  [68.04, -12.84],
  [77.48, -1.98],
  [65.68, 8.3],
  [68.12, 14],
  [68.59, 24.25],
  [72.33, 24.6],
  [72.49, 34.87],
  [69.35, 46.33],
  [66.83, 52.63],
  [62.22, 59.4],
  [53.57, 66.37],
  [46.75, 70.27],
  [45.41, 67.9],
];
const concertHall = [
  [-48.37, 5.17],
  [-68.65, -15.74],
  [-85.82, -31.44],
  [-90.19, -36.31],
  [-92.51, -40.21],
  [-94.01, -44.47],
  [-94.76, -47.74],
  [-95.35, -55.21],
  [-91.53, -65.33],
  [-87.21, -71.75],
  [-77.36, -79.24],
  [-67.56, -82.78],
  [-58.27, -83.18],
  [-48.06, -80.69],
  [-38.58, -72.79],
  [-9.28, -33.34],
  [-5.93, -26.29],
  [-6.6, -20.23],
  [-11.25, -12.04],
  [-16.95, -5.03],
  [-27.27, 3.63],
  [-33.68, 6.71],
  [-41.91, 7.3],
];
const theatre = [
  [4.49, -33.69],
  [37.88, -68.77],
  [48.42, -80.47],
  [57.52, -84.37],
  [66.84, -84.45],
  [75.12, -83.42],
  [84.6, -80.09],
  [91.09, -74.06],
  [96.84, -65.21],
  [98.85, -55.95],
  [97.79, -45.49],
  [94.81, -36.7],
  [86.81, -28.71],
  [68.04, -12.84],
  [40.24, 8.11],
  [34.55, 10.55],
  [29.31, 10.51],
  [25.49, 9.21],
  [16.07, 3.23],
  [8.43, -3.94],
  [2.26, -13.26],
  [-0.27, -21.97],
  [0.87, -29.2],
];

function face(out, slot, points, tint) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), tint);
}

// An angular sampling of each mapped convex curve keeps its long diagonal axis.
function reach(cx, cz, curve, x, z) {
  let limit = Infinity;
  for (const [i, [u, v]] of curve.entries()) {
    const [r, t] = curve[(i + 1) % curve.length];
    const dx = r - u,
      dz = t - v;
    const cross = x * dz - z * dx;
    if (cross > 0) limit = Math.min(limit, ((u - cx) * dz - (v - cz) * dx) / cross);
  }
  return limit;
}

function dome(out, cx, cz, curve, detail) {
  const { sides, rings, shades } = detail;
  const point = (j, i) => {
    const h = (Math.PI * 0.5 * j) / rings;
    const a = (-i / sides) * Math.PI * 2 + ((j % 2) * Math.PI) / sides;
    const x = Math.cos(a),
      z = Math.sin(a);
    const radius = reach(cx, cz, curve, x, z) * 0.994;
    const scale = Math.pow(Math.max(0, Math.cos(h)), 0.77);
    const spring = 12.95 + 0.039 * z * radius;
    return [
      cx + x * radius * scale,
      spring + Math.sin(h) * (34.1 - spring),
      cz + z * radius * scale,
    ];
  };
  for (let i = 0; i < sides; i++) {
    const a = point(0, i),
      b = point(0, i + 1);
    const foot = ([x, , z]) => [x, 10.72, z];
    face(out, 'glass', [foot(a), foot(b), b, a], glass[0]);
    if (detail.rings > 10) beam(out, 'shade', a, b, 0.44, 0.39, cream);
  }
  for (let row = 1; row <= rings; row++)
    for (let i = 0; i < sides; i++) {
      const a = point(row - 1, i);
      const b = point(row - 1, i + 1);
      const c = point(row, i + 1);
      const d = point(row, i);
      const p = [a, b, c];
      const inner = a[2] > cz && (a[0] - cx) * Math.sign(cx) < 6;
      const shade =
        inner && row < rings * 0.74 ? recess : sunshades[(row * 3 + i * 11) % sunshades.length];
      tri(out, 'glass', p, glass[(row + i) % glass.length]);
      if (row !== rings) {
        const q = [a, c, d];
        tri(out, 'glass', q, glass[(row * 3 + i + 2) % glass.length]);
        if (shades > 1 && row > 1 && (shades === 3 || i % 2 === 0)) {
          poncho(out, q, detail.fin * (0.8 + 0.18 * Math.sin(i)), shade, (row + i) % 3);
        }
      }
      if (row > 1 && (shades > 1 || i % 2 === row % 2))
        poncho(out, p, detail.fin * (0.86 + 0.18 * Math.sin(i + row)), shade, i % 3);
    }
}

function podium(out, detail) {
  const { rings } = detail;
  const cap = (y, normal, tint) =>
    out.addCap(
      'roof',
      'palette:#ffffff',
      podiumOutline,
      [],
      () => y,
      normal,
      (p) => p,
      tint,
    );
  cap(10.8, [0, 1, 0], grey);
  cap(0, [0, -1, 0], paving);
  for (const [i, [x, z]] of podiumOutline.entries()) {
    const [u, v] = podiumOutline[(i + 1) % podiumOutline.length];
    const length = Math.hypot(u - x, v - z);
    const sample = (t, y, d = 0) => [
      x + t * (u - x) + (d * (v - z)) / length,
      y,
      z + t * (v - z) - (d * (u - x)) / length,
    ];
    const wall = (lo, hi, slot, tint) =>
      face(out, slot, [sample(0, lo), sample(0, hi), sample(1, hi), sample(1, lo)], tint);
    const front = (i >= 37 && i <= 49) || (i >= 56 && i <= 67);
    if (rings < 6) {
      wall(0, 10.8, 'podium', copper);
      continue;
    }
    wall(0, 0.65, 'concrete', copper);
    wall(0.65, front ? 10.8 : 3.4, 'glass', glass[i % 4]);
    if (!front) {
      wall(3.4, 4.75, 'podium', copper);
      wall(4.75, 6.6, 'glass', glass[2]);
      wall(6.6, 7.8, 'podium', copper);
      wall(7.8, 9.65, 'glass', glass[1]);
      wall(9.65, 10.8, 'podium', copper);
    }
    if (rings > 10) {
      const bays = Math.ceil(length / (rings > 13 ? 3.8 : 6.2));
      for (let j = 0; j < bays; j++) {
        const t = (j + 0.5) / bays;
        beam(
          out,
          front ? 'shade' : 'podium',
          sample(t, 0.59, 0.05),
          sample(t, front ? 10.73 : 9.7, 0.05),
          front ? 0.12 : 0.81,
          front ? 0.12 : 0.33,
          front ? grey : copper,
        );
      }
      beam(out, 'shade', sample(0, 10.68), sample(1, 10.68), 0.31, 0.45, grey);
    }
  }
  // Branching white frame on the southwest promenade, under a rising edge.
  if (rings > 5)
    for (const [i, j] of [
      [37, 37.5],
      [37.5, 38],
      [38, 39],
      [39, 40.5],
      [40.5, 42],
      [42, 43],
    ]) {
      const span = (k) => {
        const m = Math.floor(k);
        const [x, z] = podiumOutline[m].map((n, r) => n + (k - m) * (podiumOutline[m + 1][r] - n));
        return [x - 0.57, 11.12 + (z + 55) * 0.078, z + 1.25];
      };
      const a = span(i),
        b = span(j);
      const stem = (y) => [(a[0] + b[0]) / 2, y, (a[2] + b[2]) / 2];
      beam(out, 'podium', stem(0), stem(4.25), 1.5, 1.5, copper);
      beam(out, 'concrete', stem(4.17), stem(5.72), 0.83, 0.83, cream);
      for (const end of [a, b]) beam(out, 'concrete', stem(5.57), end, 0.64, 0.66, cream);
      beam(out, 'shade', a, b, 0.82, 1.21, cream);
    }
}

function build(out, detail) {
  podium(out, detail);
  // The curved annex is at the base of the Concert Hall. A separate round
  // skylight, paving and planted patches occupy the roof of the lower wing.
  const ellipse = (x, z, rx, rz, y0, y1, slot, tint) => {
    const sides = detail.rings < 6 ? 8 : detail.rings < 10 ? 12 : 36;
    const ring = (y) =>
      Array.from({ length: sides }, (_, i) => {
        const a = (-2 * Math.PI * i) / sides;
        return [x + rx * Math.cos(a), y, z + rz * Math.sin(a)];
      });
    loft(out, slot, [ring(y0), ring(y1)], tint);
  };
  ellipse(-51, 9.5, 19, 18.6, 10.6, 12.88, 'glass', glass[0]);
  ellipse(-51, 9.5, 20.9, 19.3, 12.81, 13.27, 'roof', rgb('858a93'));
  ellipse(31, 25, 12.5, 12.5, 10.46, 13.45, 'podium', paving);
  if (detail.rings > 5) {
    ellipse(31, 25, 11.33, 11.33, 13.41, 13.75, 'roof', cream);
    ellipse(-2, 18, 22, 9.8, 10.72, 10.98, 'roof', terrace);
    ellipse(47, 48, 14, 9, 10.53, 11.03, 'roof', terrace);
    ellipse(56, 13, 6, 17, 10.59, 10.97, 'roof', terrace);
  }
  dome(out, -51.65, -38.46, concertHall, detail);
  dome(out, 50.2, -38.46, theatre, detail);
}

const tier = (sides, rings, shades, fin, maxTriangles) =>
  outward((out) => build(out, { sides, rings, shades, fin }), { maxTriangles });

export const buildSkyline = tier(12, 5, 1, 1.56, 1000);
export const buildDistrict = tier(18, 7, 2, 1.28, 4000);
export const buildStreet = tier(35, 11, 3, 1.12, 16000);
export const buildCloseup = tier(74, 19, 3, 0.93, 64000);
