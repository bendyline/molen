/** The pale glass vesica, curving timber profiles and low cathedral plaza. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beamPath,
  chamferedRectangle,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.87, metallic: 0 },
  concrete: { slot: 'wall', graph: 'concrete_panel', roughness: 0.78, metallic: 0.04 },
  timber: {
    slot: 'trim',
    localRef: 'palette:#966d43',
    name: 'Douglas-fir ribs',
    roughness: 0.7,
    metallic: 0,
  },
  frit: {
    slot: 'window',
    localRef: 'palette:#93ac9a',
    name: 'Fritted glazing',
    roughness: 0.35,
    metallic: 0.14,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.86],
  },
  crown: {
    slot: 'roof',
    localRef: 'palette:#668589',
    name: 'Glazed oculus',
    roughness: 0.27,
    metallic: 0.09,
  },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.63, metallic: 0.18 },
  entry: {
    slot: 'door',
    localRef: 'palette:#565047',
    name: 'Recessed entrance',
    roughness: 0.62,
    metallic: 0.17,
  },
};
const glass = [
  [0.34, 0.48, 0.43],
  [0.39, 0.51, 0.47],
  [0.32, 0.44, 0.41],
  [0.41, 0.52, 0.46],
  [0.37, 0.48, 0.44],
];
const warm = [0.54, 0.34, 0.16],
  bronze = [0.3, 0.29, 0.23],
  steel = [0.48, 0.52, 0.49],
  stone = [0.49, 0.46, 0.4];
const shape = [
  [3.1, 16.1, 25.7],
  [8.0, 19.1, 28.7],
  [15.0, 21.2, 30.7],
  [23.0, 21.65, 31.33],
  [31.0, 21.1, 31.0],
  [37.4, 19.3, 29.3],
  [41.0, 17.0, 27.1],
];
function lens(w, l, y, t) {
  const c = (l * l - w * w) / (2 * w);
  const r = w + c;
  const side = t < 0.5 ? -1 : 1;
  const fraction = t < 0.5 ? t * 2 : (1 - t) * 2;
  const theta = Math.asin(l / r) * (2 * fraction - 1);
  return [side * (r * Math.cos(theta) - c), y, r * Math.sin(theta)];
}
function ring([y, w, l], n, offset = 0) {
  return Array.from({ length: n }, (_, i) => lens(w + offset, l + offset, y, i / n));
}
function face(out, material, points, color) {
  quad(out, material, points, normalFor(...points.slice(0, 3)), color);
}
// Native review of retained elevation tile 15/5255/12661 fixes the skirt controls.
const deckOutline = [
  [-28.05793, 56.37196],
  [-22.89841, 60.36529],
  [-58.39907, 107.52915],
  [-57.21902, 108.34542],
  [-51.59315, 100.82581],
  [-46.96096, 104.83161],
  [-7.26603, 52.08139],
  [-0.422, 42.52805],
  [2.62894, 42.13932],
  [7.97763, 40.74655],
  [12.87453, 38.0982],
  [48.8138, -3.90546],
  [12.89816, -32.28561],
  [2.18902, -34.45933],
  [-4.02582, -33.99577],
  [-8.39541, -31.35989],
  [-14.1841, -26.26343],
  [-23.60235, -14.01115],
  [-25.20924, -15.02837],
  [-48.45342, 14.96207],
  [-37.59461, 23.46358],
  [-55.31341, 46.14783],
  [-66.05927, 37.96022],
  [-83.13781, 60.94589],
  [-86.2144, 64.71193],
  [-55.04391, 88.77238],
  [-65.39136, 101.89082],
  [-63.55858, 103.53583],
];
const deckFooting = [
  [-28.05793, 2.337, 56.37196],
  [-26.33809, 2.386, 57.70307],
  [-24.61825, 2.159, 59.03418],
  [-22.89841, 1.61, 60.36529],
  [-34.73196, 0.171, 76.08658],
  [-46.56552, -0.919, 91.80786],
  [-58.39907, -2.308, 107.52915],
  [-58.00572, -2.334, 107.80124],
  [-57.61237, -2.36, 108.07333],
  [-57.21902, -2.386, 108.34542],
  [-55.34373, -2.309, 105.83888],
  [-53.46844, -2.21, 103.33235],
  [-51.59315, -1.995, 100.82581],
  [-50.04909, -2.244, 102.16108],
  [-48.50502, -2.467, 103.49634],
  [-46.96096, -2.658, 104.83161],
  [-33.72932, -2.321, 87.2482],
  [-20.49767, -2.058, 69.6648],
  [-7.26603, -0.882, 52.08139],
  [-4.98469, -0.462, 48.89694],
  [-2.70334, -0.259, 45.7125],
  [-0.422, -0.209, 42.52805],
  [0.59498, -0.507, 42.39847],
  [1.61196, -0.803, 42.2689],
  [2.62894, -1.097, 42.13932],
  [4.41184, -1.494, 41.67506],
  [6.19473, -1.83, 41.21081],
  [7.97763, -2.16, 40.74655],
  [9.60993, -2.236, 39.86377],
  [11.24223, -2.323, 38.98098],
  [12.87453, -2.416, 38.0982],
  [24.85429, -2.335, 24.09698],
  [36.83404, -2.293, 10.09576],
  [48.8138, -2.335, -3.90546],
  [36.84192, -2.065, -13.36551],
  [24.87004, -1.78, -22.82556],
  [12.89816, -1.286, -32.28561],
  [9.32845, -1.065, -33.01018],
  [5.75873, -0.865, -33.73476],
  [2.18902, -0.76, -34.45933],
  [0.11741, -0.735, -34.30481],
  [-1.95421, -0.71, -34.15029],
  [-4.02582, -0.739, -33.99577],
  [-5.48235, -0.749, -33.11714],
  [-6.93888, -0.743, -32.23852],
  [-8.39541, -0.731, -31.35989],
  [-10.32497, -0.648, -29.66107],
  [-12.25454, -0.557, -27.96225],
  [-14.1841, -0.44, -26.26343],
  [-17.32352, 0.032, -22.17934],
  [-20.46293, 0.422, -18.09524],
  [-23.60235, 1.461, -14.01115],
  [-24.13798, 1.347, -14.35022],
  [-24.67361, 1.283, -14.6893],
  [-25.20924, 1.274, -15.02837],
  [-32.9573, 2.41, -5.03156],
  [-40.70536, 2.427, 4.96526],
  [-48.45342, 2.289, 14.96207],
  [-44.83382, 2.352, 17.79591],
  [-41.21421, 2.411, 20.62974],
  [-37.59461, 2.412, 23.46358],
  [-43.50088, 2.425, 31.025],
  [-49.40714, 2.443, 38.58641],
  [-55.31341, 2.419, 46.14783],
  [-58.89536, 2.448, 43.41863],
  [-62.47732, 2.335, 40.68942],
  [-66.05927, 1.864, 37.96022],
  [-71.75212, 1.946, 45.62211],
  [-77.44496, 2.009, 53.284],
  [-83.13781, 1.462, 60.94589],
  [-84.16334, 1.265, 62.20124],
  [-85.18887, 1.061, 63.45658],
  [-86.2144, 0.843, 64.71193],
  [-75.82424, 2.185, 72.73208],
  [-65.43407, 2.215, 80.75223],
  [-55.04391, -0.255, 88.77238],
  [-58.49306, -0.988, 93.14519],
  [-61.94221, -1.594, 97.51801],
  [-65.39136, -1.889, 101.89082],
  [-64.78043, -1.919, 102.43916],
  [-64.16951, -1.949, 102.98749],
  [-63.55858, -1.981, 103.53583],
  [-51.72503, -0.522, 87.81454],
  [-39.89148, 0.96, 72.09325],
];
const deckTriangles = [
  [1, 2, 3],
  [1, 3, 4],
  [1, 4, 5],
  [1, 5, 6],
  [0, 1, 6],
  [0, 6, 7],
  [7, 8, 9],
  [7, 9, 10],
  [7, 10, 11],
  [0, 7, 11],
  [0, 11, 12],
  [0, 12, 13],
  [0, 13, 14],
  [0, 14, 15],
  [0, 15, 16],
  [0, 16, 17],
  [0, 17, 18],
  [18, 19, 20],
  [0, 18, 20],
  [0, 20, 21],
  [21, 22, 23],
  [0, 21, 23],
  [0, 23, 24],
  [0, 24, 25],
  [27, 0, 25],
  [25, 26, 27],
];
const pilgrimApproach = [
  [
    [-28.05793, 3.04, 56.37196],
    [-22.89841, 3.04, 60.36529],
  ],
  [
    [-32.49551, 2.4468, 62.26744],
    [-27.33599, 2.4059, 66.26077],
  ],
  [
    [-36.93309, 1.8535, 68.16293],
    [-31.77358, 1.7718, 72.15626],
  ],
  [
    [-41.37067, 1.2603, 74.05841],
    [-36.21116, 1.1376, 78.05174],
  ],
  [
    [-45.80826, 0.667, 79.9539],
    [-40.64874, 0.5035, 83.94722],
  ],
  [
    [-50.24584, 0.0738, 85.84938],
    [-45.08632, -0.1306, 89.8427],
  ],
  [
    [-54.68342, -0.5195, 91.74486],
    [-49.5239, -0.7647, 95.73819],
  ],
  [
    [-59.121, -1.1127, 97.64035],
    [-53.96149, -1.3988, 101.63367],
  ],
  [
    [-63.55858, -1.706, 103.53583],
    [-58.39907, -2.033, 107.52915],
  ],
];
const terraceHeight = 3.04;
function podium(out, tier) {
  const top = deckOutline.map(([x, z]) => [x, terraceHeight, z]);
  for (const indices of deckTriangles) {
    const p = indices.map((i) => top[i]);
    out.addTriangle(
      'stone',
      'palette:#ffffff',
      p,
      [0, 1, 0],
      p.map(([x, , z]) => [x, z]),
      stone,
    );
  }
  for (let i = 1; i < pilgrimApproach.length; i++) {
    const [upperLeft, upperRight] = pilgrimApproach[i - 1];
    const [lowerLeft, lowerRight] = pilgrimApproach[i];
    face(out, 'concrete', [upperRight, upperLeft, lowerLeft, lowerRight], [0.54, 0.51, 0.43]);
  }
  const points = tier === 0 ? deckFooting.filter((_, i) => i % 3 === 0) : deckFooting;
  for (let i = 0; i < points.length; i++) {
    const bottom = points[i],
      next = points[(i + 1) % points.length];
    face(
      out,
      'stone',
      [bottom, next, [next[0], terraceHeight, next[2]], [bottom[0], terraceHeight, bottom[2]]],
      stone,
    );
  }
}
function cathedral(out, tier) {
  const n = tier === 2 ? 52 : tier === 1 ? 26 : 16;
  const shells = tier === 0 ? [shape[0], shape[2], shape[4], shape[6]] : shape;
  const levels = shells.map((section) => ring(section, n));
  podium(out, tier);
  const base = chamferedRectangle(0, terraceHeight - 0.02, 0, 38, 55.2, 7.2);
  loft(out, 'concrete', [base, base.map(([x, , z]) => [x, 4.14, z])], [0.57, 0.54, 0.46]);
  for (let y = 1; y < levels.length; y++) {
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const q = [levels[y - 1][i], levels[y - 1][j], levels[y][j], levels[y][i]];
      const tip = (i + 0.5) % (n / 2);
      face(
        out,
        'frit',
        q,
        tip < 1.7 || tip > n / 2 - 1.7 ? [0.47, 0.52, 0.48] : glass[(i * 7 + y) % glass.length],
      );
    }
  }
  const top = shape.at(-1);
  loft(
    out,
    'crown',
    [ring([40.62, top[1] - 1, top[2] - 1], n), ring([40.82, top[1], top[2]], n)],
    [0.23, 0.34, 0.33],
  );
  const ocular = ring([41.45, top[1] * 0.73, top[2] * 0.83], n);
  loft(out, 'crown', [ocular.map(([x, , z]) => [x, 40.7, z]), ocular], [0.36, 0.56, 0.53]);
  if (tier > 0) {
    for (let i = -4; i <= 4; i++) {
      const z = i * 3.55;
      const w = top[1] * 0.73 * (1 - 0.65 * (z / (top[2] * 0.83)) * (z / (top[2] * 0.83)));
      beamPath(
        out,
        'trim',
        [
          [-w, 41.44, z],
          [w, 41.44, z],
        ],
        0.12,
        0.02,
        steel,
      );
    }
  }
  beamPath(out, 'trim', ring([41.16, top[1] + 0.16, top[2] + 0.16], n), 0.36, 0.42, steel, true);
  const pairs = tier === 0 ? 8 : 26;
  for (let i = 0; i < pairs; i++) {
    const t = (i + 0.5) / pairs;
    const outer = shells.map(([y, w, l]) => lens(w + 0.12, l + 0.12, y, t));
    beamPath(out, 'timber', outer, tier === 0 ? 0.44 : 0.3, 0.34, warm);
    if (tier === 2) {
      const slant = shells.map(([y, w, l], j) =>
        lens(w + 0.27, l + 0.24, y + 0.02, t + 0.01 * (j / 3 - 1)),
      );
      beamPath(out, 'trim', slant, 0.095, 0.14, steel);
    }
  }
  const rows = tier === 2 ? 32 : tier === 1 ? 6 : 0;
  for (let row = 0; row < rows; row++) {
    const y = 5.5 + (row * 34.5) / rows;
    const i = shape.findIndex(([by]) => by > y);
    const [y1, a, b] = shape[i - 1],
      [y2, c, d] = shape[i];
    const u = (y - y1) / (y2 - y1);
    beamPath(
      out,
      row % 8 === 0 ? 'trim' : 'timber',
      ring([y, a + (c - a) * u, b + (d - b) * u], 26, 0.092),
      0.13,
      row % 8 === 0 ? 0.2 : 0.074,
      row % 8 === 0 ? steel : warm,
      true,
    );
  }
  const pad0 = chamferedRectangle(-2.7, terraceHeight - 0.02, 33.0, 24.0, 12.9, 2.2);
  const pad1 = pad0.map(([x, , z]) => [x, 6.11, z]);
  loft(out, 'concrete', [pad0, pad1], [0.44, 0.43, 0.37]);
  box(out, 'entry', [-11.12, terraceHeight + 0.01, 39.43], [5.9, 6.05, 39.62], [0.27, 0.25, 0.22]);
  if (tier === 2) {
    for (const x of [-10.9, -8.1, -5.3, -2.5, 0.3, 3.1, 5.9])
      box(out, 'trim', [x - 0.07, terraceHeight + 0.03, 39.62], [x + 0.07, 6.1, 39.76], bronze);
    for (const y of [8.5, 15.6, 22.6, 29.1, 35.1]) {
      const i = shape.findIndex(([by]) => by > y);
      const [y1, , a] = shape[i - 1],
        [y2, , b] = shape[i];
      const l = a + ((b - a) * (y - y1)) / (y2 - y1);
      for (const sign of [-1, 1])
        beamPath(
          out,
          'trim',
          [
            [-4.5, y, sign * (l - 4.1)],
            [0, y, sign * (l + 0.15)],
            [4.5, y, sign * (l - 4.1)],
          ],
          0.12,
          0.15,
          steel,
        );
    }
  }
}
export const buildModel = (out) => cathedral(out, 2);
export const buildDistrict = (out) => cathedral(out, 1);
export const buildSkyline = (out) => cathedral(out, 0);
