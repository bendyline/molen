/** Dream Island's long castle forecourt and seven glazed promenade roofs. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95, metallic: 0 },
  wall: { slot: 'wall', graph: 'stone_limestone', roughness: 0.86, metallic: 0 },
  hall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.83, metallic: 0 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.88, metallic: 0 },
  glaze: {
    slot: 'window',
    localRef: 'palette:#7fa7b5',
    name: 'blue atrium skylight glass',
    roughness: 0.24,
    metallic: 0.18,
  },
  blue: {
    slot: 'roof',
    localRef: 'palette:#4f668f',
    name: 'slate-blue turret roofs',
    roughness: 0.61,
    metallic: 0.16,
  },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.65, metallic: 0.13 },
  dark: {
    slot: 'window',
    localRef: 'palette:#4e626a',
    name: 'shadowed entrance panes',
    roughness: 0.42,
    metallic: 0.09,
  },
};
const pavement = [0.54, 0.52, 0.48];
const stone = [0.76, 0.69, 0.58];
const beige = [0.64, 0.52, 0.44];
const pale = [0.81, 0.76, 0.65];
const roof = [0.48, 0.53, 0.54];
const dark = [0.19, 0.25, 0.3];
const steel = [0.54, 0.62, 0.63];
const glass = [0.35, 0.52, 0.61];
const blue = [0.21, 0.3, 0.48];
const glassRoofs = [
  [-131, 104, 43, 44, 22],
  [0, 92, 54, 49, 31],
  [135, 106, 40, 40, 23],
  [-90, -25, 31, 24, 13],
  [89, -20, 31, 23, 14],
  [-37, -111, 27, 23, 12],
  [45, -124, 28, 21, 12],
];

function face(out, slot, p, color) {
  quad(out, slot, p, normalFor(...p.slice(0, 3)), color);
}

function enclosure(out, detail) {
  box(out, 'base', [-300, 0, -222], [300, 0.78, 225], pavement);
  box(out, 'hall', [-293, 0.77, -216], [293, 22.6, 199], pale);
  box(out, 'roof', [-294.1, 22.5, -217.1], [294.1, 23.48, 200.01], roof);
  box(out, 'hall', [-236, 23.4, -202], [231, 29.5, -147], beige);
  box(out, 'roof', [-237, 29.5, -203], [232, 30.12, -146], roof);
  box(out, 'hall', [-282, 23.3, -129], [-203, 28.2, 39], beige);
  box(out, 'roof', [-283, 28.18, -130], [-202, 28.61, 40], roof);
  box(out, 'hall', [201, 23.33, -130], [281, 27.8, 41], beige);
  box(out, 'roof', [200, 27.8, -131], [282, 28.22, 42], roof);
  if (detail === 'skyline') return;
  const span = detail === 'master' ? 22 : 8;
  for (let i = 0; i < span; i++) {
    const x = -285 + (i * 570) / span;
    box(out, 'dark', [x, 5.1, -216.14], [x + (570 / span) * 0.66, 16.35, -215.96], dark);
    for (const sign of [-1, 1]) {
      const wall = sign * 293.07,
        z = -203 + (i * 390) / span;
      box(out, 'wall', [wall - 0.35, 2.7, z], [wall + 0.35, 23.05, z + 1.3], stone);
      const glassX = sign * 293.24;
      box(
        out,
        'dark',
        [glassX - 0.19, 7, z + 2.5],
        [glassX + 0.19, 15.6, z + (390 / span) * 0.73],
        dark,
      );
    }
  }
}

function skylight(out, [cx, cz, rx, rz, rise], detail) {
  const sides = { master: 42, district: 16, skyline: 8 }[detail];
  const bands = { master: 10, district: 4, skyline: 2 }[detail];
  const base = 23.3;
  const stations = [];
  for (let i = 0; i <= bands; i++) {
    const p = (i / bands) * 1.49;
    stations.push(
      radialRing(base + rise * Math.sin(p), rx * Math.cos(p), rz * Math.cos(p), sides, [cx, cz]),
    );
  }
  loft(out, 'glaze', stations, glass, { cap: false });
  const cap = stations.at(-1);
  const center = [cx, base + rise, cz];
  const uv = [
    [0, 0],
    [1, 0],
    [0.5, 1],
  ];
  for (let i = 0; i < sides; i++) {
    const p = [cap[i], cap[(i + 1) % sides], center];
    out.addTriangle('glaze', '', p, normalFor(...p), uv, glass);
  }
  if (detail === 'skyline') return;
  const spacing = detail === 'master' ? 2 : 4;
  for (let k = 0; k < sides; k += spacing) {
    for (let row = 0; row < bands; row++) {
      const p = stations[row][k],
        q = stations[row + 1][k];
      const pushed = (v, dx) => [v[0] + dx, v[1] + 0.16, v[2]];
      const bias = Math.abs(Math.cos((k * 2 * Math.PI) / sides));
      const shift = (v, d) => (bias >= 0.45 ? pushed(v, d) : [v[0], v[1] + 0.16, v[2] + d]);
      face(out, 'trim', [shift(p, -0.09), shift(q, -0.09), shift(q, 0.09), shift(p, 0.09)], steel);
    }
  }
}

function turret(out, x, z, radius, bodyHeight, tipHeight, detail) {
  const count = { master: 14, district: 9, skyline: 6 }[detail];
  const ring = (y, r) => radialRing(y, r, r, count, [x, z]);
  const shaft =
    detail === 'skyline'
      ? [
          [0, radius],
          [bodyHeight, radius],
        ]
      : [
          [0, radius * 1.06],
          [2.35, radius * 1.06],
          [3.05, radius],
          [bodyHeight - 2.4, radius * 0.94],
          [bodyHeight - 1.8, radius * 1.08],
          [bodyHeight, radius * 1.08],
        ];
  loft(
    out,
    'wall',
    (detail === 'district' ? [shaft[0], shaft[3], shaft[5]] : shaft).map(([y, r]) => ring(y, r)),
    stone,
  );
  const cone =
    detail === 'skyline'
      ? [
          [bodyHeight - 0.1, radius * 1.13],
          [tipHeight, radius * 0.1],
        ]
      : [
          [bodyHeight - 0.11, radius * 1.15],
          [bodyHeight + 1.9, radius * 1.08],
          [bodyHeight + (tipHeight - bodyHeight) * 0.52, radius * 0.51],
          [tipHeight - 1.46, radius * 0.16],
          [tipHeight, radius * 0.08],
        ];
  loft(
    out,
    'blue',
    (detail === 'district' ? [cone[0], cone[2], cone[4]] : cone).map(([y, r]) => ring(y, r)),
    blue,
  );
  if (detail === 'skyline') return;
  for (const f of detail === 'master' ? [0.38, 0.69, 0.87] : [0.45, 0.72]) {
    const y = bodyHeight * f;
    box(out, 'dark', [x - 0.61, y, z + radius - 0.2], [x + 0.61, y + 2.74, z + radius + 0.2], dark);
  }
}

function castleWall(out, detail) {
  box(out, 'wall', [-273, 0.7, 198.3], [273, 17.6, 211.4], stone);
  box(out, 'wall', [-60, 0.71, 207], [60, 29.6, 218], pale);
  box(out, 'wall', [-41, 19.8, 212], [41, 38, 222.6], stone);
  for (const [center, width, eave, peak] of [
    [-43, 31, 28.9, 39.6],
    [0, 47, 37.2, 48.4],
    [43, 31, 28.9, 39.6],
  ]) {
    const panel = (z) => [
      [center - width / 2, eave, z],
      [center + width / 2, eave, z],
      [center, peak, z],
    ];
    const front = panel(center === 0 ? 222.64 : 218.02);
    const rear = panel(208.19);
    const uvs = [
      [0, 0],
      [1, 0],
      [0.5, 1],
    ];
    out.addTriangle('wall', '', front, normalFor(...front), uvs, pale);
    for (const [a, b] of [
      [0, 2],
      [2, 1],
    ])
      face(out, 'blue', [front[a], front[b], rear[b], rear[a]], blue);
  }
  const selected = [
    [-259, 208, 6.8, 21, 32],
    [-198, 211, 7.1, 26, 41],
    [-126, 208, 7.1, 24, 37],
    [-66, 212, 8.4, 37, 52],
    [-34, 217, 8.1, 42, 60],
    [0, 212, 6.15, 52, 72],
    [34, 217, 8.1, 42, 60],
    [66, 212, 8.4, 37, 53],
    [127, 208, 7.1, 24, 37],
    [199, 210, 7.1, 26, 41],
    [260, 208, 6.8, 21, 32],
  ];
  for (const [i, t] of selected.entries()) {
    if (detail === 'skyline' && [1, 2, 8, 9].includes(i)) continue;
    turret(out, ...t, detail);
  }
  const panels = detail === 'master' ? 21 : detail === 'district' ? 10 : 3;
  const span = 83 / panels;
  for (let i = 0; i < panels; i++) {
    const x = -41.5 + i * span;
    const end = x + span - 0.15;
    const arch = (s) => 0.97 + 17.1 * Math.sqrt(Math.max(0, 1 - (s / 41.5) * (s / 41.5)));
    const y0 = arch(x),
      y1 = arch(end);
    const z = 218.05;
    face(
      out,
      'dark',
      [
        [x, 0.95, z],
        [end, 0.95, z],
        [end, y1, z],
        [x, y0, z],
      ],
      dark,
    );
    face(
      out,
      'wall',
      [
        [x, y0, z + 0.045],
        [end, y1, z + 0.045],
        [end, y1 + 0.58, z + 0.045],
        [x, y0 + 0.58, z + 0.045],
      ],
      stone,
    );
    if (detail === 'skyline') continue;
    box(out, 'trim', [x, 0.94, z], [x + 0.15, Math.min(y0, y1) + 0.05, z + 0.12], steel);
  }
  if (detail === 'skyline') return;
  const count = detail === 'master' ? 46 : 24;
  for (let i = 0; i < count; i++) {
    const x = -265 + (i * 526) / (count - 1);
    if (Math.abs(x) < 66) continue;
    box(out, 'wall', [x, 16.85, 209.3], [x + 3.42, 19.48, 212.28], pale);
    box(out, 'dark', [x + 1.6, 4.2, 211.42], [x + 3.0, 10.5, 211.48], dark);
    if (detail === 'master' && i % 2 === 0)
      box(out, 'wall', [x + 4.5, 0.77, 210.72], [x + 5.42, 15.21, 212.17], beige);
  }
  box(out, 'base', [-55, 0.2, 220], [55, 1.0, 231], pavement);
}

function dream(out, detail) {
  enclosure(out, detail);
  for (const pod of glassRoofs) skylight(out, pod, detail);
  castleWall(out, detail);
}
export const buildModel = (out) => dream(out, 'master');
export const buildDistrict = (out) => dream(out, 'district');
export const buildSkyline = (out) => dream(out, 'skyline');
