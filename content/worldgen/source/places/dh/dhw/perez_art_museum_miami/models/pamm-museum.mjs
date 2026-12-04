/** PAMM. Raised concrete galleries, timber soffit and suspended planted columns. */
import {
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { graph: 'concrete_plain', slot: 'wall', roughness: 0.85, metallic: 0 },
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.91, metallic: 0 },
  wood: { graph: 'wood_plain', slot: 'roof', roughness: 0.81, metallic: 0 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.51, metallic: 0.17 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.26, metallic: 0.12 },
  plant: { localRef: 'palette:#f7fcf4', slot: 'wall', roughness: 0.93, metallic: 0 },
};
const concrete = [0.699, 0.669, 0.599],
  light = [0.786, 0.754, 0.683],
  stone = [0.537, 0.523, 0.472];
const shade = [0.323, 0.344, 0.329],
  wood = [0.54, 0.365, 0.231],
  window = [0.182, 0.307, 0.33],
  pond = [0.273, 0.412, 0.315];
const leaf = [
  [0.133, 0.28, 0.12],
  [0.206, 0.339, 0.121],
  [0.25, 0.405, 0.169],
  [0.169, 0.321, 0.144],
];
const tint = (rgb, m) => rgb.map((value) => value * m);
const face = (out, slot, verts, c) => quad(out, slot, verts, normalFor(...verts.slice(0, 3)), c);

function glazed(out, rect, low, high, tier, seed) {
  const [x0, z0, x1, z1] = rect;
  const ring = [
    [x0, z1],
    [x1, z1],
    [x1, z0],
    [x0, z0],
  ];
  for (let i = 0; i < 4; i++) {
    const a = ring[i],
      b = ring[(i + 1) % 4];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(
      2,
      Math.round(length / (tier === 'master' ? 2.59 : tier === 'district' ? 4.6 : 8.4)),
    );
    const p = (t, y, offset = 0) => [
      a[0] + (b[0] - a[0]) * t - ((b[1] - a[1]) * offset) / length,
      y,
      a[1] + (b[1] - a[1]) * t + ((b[0] - a[0]) * offset) / length,
    ];
    const panel = (u, v, y0, y1, slot, c, d = 0) =>
      face(out, slot, [p(u, y0, d), p(v, y0, d), p(v, y1, d), p(u, y1, d)], c);
    for (let k = 0; k < n; k++) {
      const u = k / n,
        v = (k + 1) / n;
      panel(u, v, low, high, 'glass', tint(window, 0.75 + ((k * 13 + i * 7 + seed) % 17) * 0.025));
      if (tier === 'skyline') continue;
      panel(
        u,
        u + Math.min(0.12 / length, 0.037),
        low,
        high,
        'trim',
        tint(shade, 0.87 + (k % 3) * 0.08),
        0.035,
      );
    }
    if (tier === 'skyline') continue;
    const h = low + 0.72 * (high - low);
    panel(0, 1, h - 0.07, h + 0.07, 'trim', shade, 0.05);
  }
}

function galleries(out, tier) {
  const baseY = 4.45;
  box(out, 'base', [-51.6, 4.02, -31.1], [50.9, baseY, 29.87], concrete);
  for (const x of tier === 'skyline'
    ? [-46.5, -11.2, 43.1]
    : [-46.5, -28, -11.2, 7.2, 25.7, 43.1]) {
    for (const z of tier === 'skyline' ? [-25.4, 24] : [-25.4, -8.1, 9.7, 24]) {
      box(out, 'base', [x - 0.37, 0, z - 0.48], [x + 0.37, 4.04, z + 0.48], tint(concrete, 0.84));
    }
  }
  box(out, 'base', [-51.6, 0, -30.7], [-28.2, 4.05, -28.3], tint(stone, 0.89));
  glazed(out, [-41.9, -20.3, 32.8, 18.7], baseY, 10.02, tier, 0);
  glazed(out, [31.3, -13.9, 45.75, 11.3], baseY, 9.35, tier, 5);
  box(out, 'stone', [-42.3, 9.79, -22.9], [10.37, 15.21, 20.69], concrete);
  box(out, 'stone', [10.37, 10.33, -23.88], [33.65, 15.2, 3.35], tint(concrete, 0.96));
  box(out, 'stone', [17.3, 10.41, 3.16], [40.13, 15.1, 19.12], tint(light, 0.89));
  box(out, 'stone', [-44.51, 9.9, -6.17], [-39.4, 15.16, 13.6], tint(concrete, 1.02));
  box(out, 'stone', [-40.7, 14.76, -21.8], [37.2, 15.48, 20.23], stone);
  glazed(out, [-35.1, -19, 31.4, 18.54], 15.36, 19.48, tier, 12);
  box(out, 'stone', [-11.5, 15.4, -11.5], [13.5, 19.73, 0.63], concrete);
  box(out, 'wood', [-36, 19.47, -18.7], [32.4, 19.66, 18.2], tint(wood, 0.69));
  for (const [x0, x1, z] of [
    [-31.6, -23.64, 20.715],
    [-14.9, -9.7, 20.71],
    [22.2, 25.7, 19.15],
    [29.5, 36.5, 19.16],
  ]) {
    face(
      out,
      'glass',
      [
        [x0, 11.04, z],
        [x1, 11.04, z],
        [x1, 12.48, z],
        [x0, 12.48, z],
      ],
      tint(window, 0.82),
    );
  }
}

function canopy(out, tier) {
  const bars = tier === 'master' ? 26 : tier === 'district' ? 12 : 5;
  for (let i = 0; i <= bars; i++) {
    const z = -36.5 + (73 * i) / bars;
    const half = i === 0 || i === bars ? 0.29 : 0.22;
    box(
      out,
      'stone',
      [-58.5, 20.18, z - half],
      [58.5, 21, z + half],
      tint(concrete, 0.9 + (i % 5) * 0.024),
    );
  }
  const n = tier === 'skyline' ? 5 : tier === 'district' ? 11 : 15;
  for (let i = 0; i < n; i++) {
    const x = -57.8 + (115.6 * i) / (n - 1);
    box(
      out,
      'wood',
      [x - 0.16, 20.11, -36.45],
      [x + 0.16, 20.89, 36.45],
      tint(wood, 0.94 + (i % 4) * 0.04),
    );
  }
  for (let i = 0; i < n - 1; i++) {
    const x = -57.8 + (115.6 * i) / (n - 1);
    const slat = 115.6 / (n - 1);
    for (const [a, b] of [
      [-35.94, -22],
      [-21.62, -8],
      [-7.65, 13.4],
      [13.78, 23.9],
      [24.27, 35.94],
    ]) {
      if ((i + Math.round(a)) % 6 === 0 || ((i === 0 || i === n - 2) && a < 0)) continue;
      const shade = tint(wood, 0.8 + ((i + Math.round(b)) % 7) * 0.031);
      if (tier === 'skyline') {
        face(
          out,
          'wood',
          [
            [x + 0.52, 20.43, b],
            [x + slat - 0.4, 20.43, b],
            [x + slat - 0.4, 20.43, a],
            [x + 0.52, 20.43, a],
          ],
          shade,
        );
        continue;
      }
      box(out, 'wood', [x + 0.52, 20.31, a], [x + slat - 0.4, 20.54, b], shade);
    }
  }
  for (const x of tier === 'skyline'
    ? [-51.4, -13.8, 28.6, 48.2]
    : [-51.4, -33.4, -13.8, 8.2, 28.6, 48.2]) {
    for (const z of [-28.3, 25.8]) {
      box(out, 'stone', [x - 0.27, 4.45, z - 0.26], [x + 0.27, 20.31, z + 0.26], light);
    }
  }
  for (const x of [-54.1, 49.3])
    for (const z of [-13.6, 8.5]) {
      box(out, 'stone', [x - 0.26, 0, z - 0.27], [x + 0.26, 20.31, z + 0.27], tint(light, 0.94));
    }
}

function stairs(out, tier) {
  const n = tier === 'master' ? 21 : tier === 'district' ? 12 : 4;
  for (let i = 0; i < n; i++) {
    const t = i / n,
      u = (i + 1) / n;
    box(
      out,
      'base',
      [44.73 + 11.64 * t, 0, [-26, -24, -22][i % 3]],
      [44.77 + 11.64 * u, 4.43 * (1 - t), 23.9],
      tint(concrete, 0.91 + (i % 4) * 0.043),
    );
  }
  const south = tier === 'skyline' ? 3 : 9;
  for (let i = 0; i < south; i++) {
    const t = i / south,
      u = (i + 1) / south;
    box(
      out,
      'base',
      [-27.4 - 1.7 * t, 0, 25.5 + 8.5 * t],
      [15.5 + 1.2 * t, 4.33 * (1 - t), 25.7 + 8.5 * u],
      tint(concrete, 0.92 + (i % 2) * 0.036),
    );
  }
}

function gardens(out, tier) {
  const positions = [
    [-47.3, 22.5],
    [-37.2, 24.5],
    [-26.1, 23.95],
    [-17.15, 24.6],
    [-7.2, 23.43],
    [2.7, 24.32],
    [13.9, 23.44],
    [25.23, 25.6],
    [35.8, 23.85],
    [46.0, 23.5],
    [-46.3, -25.22],
    [-35.7, -23.8],
    [-25.63, -25.98],
    [-10.9, -25.2],
    [0.3, -25.8],
    [14.5, -25.77],
    [27.9, -26.3],
    [41.5, -24.38],
    [44.4, -14.13],
    [45.2, -6.71],
    [45.01, -0.31],
    [45, 6.57],
    [44, 12.4],
    [45.6, 17.76],
  ];
  for (const [i, [x, z]] of positions.entries()) {
    if (tier === 'skyline' && i % 2 === 1) continue;
    const n = tier === 'master' ? 7 : tier === 'district' ? 5 : 4;
    const bottom = 6.63 + ((i * 13) % 9) * 0.593;
    const radius = 0.5 + ((i * 7) % 8) * 0.074;
    const c = [x, z],
      others = [x + 0.13 * Math.sin(i), z + 0.15 * Math.cos(i)];
    if (tier !== 'skyline')
      box(out, 'trim', [x - 0.08, 18.59, z - 0.08], [x + 0.08, 20.22, z + 0.08], tint(shade, 0.88));
    if (tier === 'skyline') {
      loft(
        out,
        'plant',
        [
          radialRing(bottom, radius * 0.8, radius * 0.86, n, others),
          radialRing(19.58, radius * 0.72, radius * 0.7, n, c),
        ],
        leaf[i % 4],
        { cap: false },
      );
      continue;
    }
    loft(
      out,
      'plant',
      [
        radialRing(bottom, radius * 0.61, radius * 0.64, n, others),
        radialRing(bottom + 1.23, radius, radius * 0.87, n, c),
        radialRing(16.72, radius * 0.89, radius * 0.92, n, others),
        radialRing(19.58, radius * 0.53, radius * 0.48, n, c),
      ],
      leaf[i % 4],
      { cap: false },
    );
    if (tier === 'skyline') continue;
    for (let k = 0; k < (tier === 'master' ? 4 : 1); k++) {
      const y = bottom + 1.11 + ((19 - bottom) * k) / (tier === 'master' ? 4 : 1);
      const R = radius * (0.58 + (k % 2) * 0.15);
      const center = [x + (k % 2 === 0 ? 0.61 : -0.47), z + (k % 3 === 0 ? 0.49 : -0.36)];
      loft(
        out,
        'plant',
        [
          radialRing(y - 0.65, R * 0.37, R * 0.42, n, center),
          radialRing(y, R, R * 0.85, n, center),
          radialRing(y + 0.69, R * 0.52, R * 0.55, n, center),
        ],
        tint(leaf[(i + 2 * k) % 4], 0.86 + 0.038 * k),
        { cap: false },
      );
    }
  }
  box(out, 'base', [27.6, 0.03, 28.09], [45.17, 0.31, 31.03], tint(pond, 1.03));
}
function museum(out, tier) {
  galleries(out, tier);
  canopy(out, tier);
  stairs(out, tier);
  gardens(out, tier);
}
export const buildMaster = (out) => museum(out, 'master');
export const buildDistrict = (out) => museum(out, 'district');
export const buildSkyline = (out) => museum(out, 'skyline');
