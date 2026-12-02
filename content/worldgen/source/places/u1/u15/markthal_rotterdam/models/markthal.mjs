import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { graph: 'stone_limestone', slot: 'wall', roughness: 0.78, metallic: 0 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.66, metallic: 0.09 },
  pavement: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.91, metallic: 0 },
  pane: {
    localRef: 'palette:#b5d5d9',
    name: 'tensioned transparent end glazing',
    slot: 'window',
    roughness: 0.17,
    metallic: 0.04,
    alphaMode: 'BLEND',
    doubleSided: true,
    baseColorFactor: [0.72, 0.87, 0.91, 0.28],
  },
  apartment: {
    localRef: 'palette:#ffffff',
    name: 'apartment windows',
    slot: 'window',
    roughness: 0.42,
    metallic: 0.05,
  },
  vault: {
    localRef: 'palette:#ffffff',
    name: 'abstract interior vault tones',
    slot: 'roof',
    roughness: 0.86,
    metallic: 0,
  },
};
const stone = [0.63, 0.63, 0.59],
  joint = [0.55, 0.55, 0.52],
  pale = [0.7, 0.69, 0.64],
  ground = [0.63, 0.6, 0.55];
const glazed = [0.36, 0.47, 0.5],
  dark = [0.33, 0.38, 0.39],
  screen = [0.76, 0.79, 0.76];
const colors = [
  [0.41, 0.3, 0.22],
  [0.57, 0.42, 0.29],
  [0.56, 0.47, 0.26],
  [0.37, 0.4, 0.3],
  [0.54, 0.4, 0.27],
  [0.45, 0.31, 0.24],
];
const depth = 60;
function q(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}
function profile(t, inner, z) {
  const cos = Math.cos(t),
    sin = Math.sin(t);
  return [(inner ? 23.2 : 35) * cos, (inner ? 31.45 : 40) * sin, z];
}
function arch(out, detail) {
  const n = [12, 24, 48][detail];
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * i) / n,
      b = (Math.PI * (i + 1)) / n;
    q(
      out,
      'stone',
      [
        profile(a, false, -depth),
        profile(b, false, -depth),
        profile(b, false, depth),
        profile(a, false, depth),
      ],
      i % 6 === 0 ? joint : stone,
    );
    q(
      out,
      'vault',
      [
        profile(a, true, depth),
        profile(b, true, depth),
        profile(b, true, -depth),
        profile(a, true, -depth),
      ],
      colors[Math.min(colors.length - 1, Math.floor((colors.length * i) / n))],
    );
    const front = [
      profile(a, false, depth),
      profile(b, false, depth),
      profile(b, true, depth),
      profile(a, true, depth),
    ];
    const back = [
      profile(a, true, -depth),
      profile(b, true, -depth),
      profile(b, false, -depth),
      profile(a, false, -depth),
    ];
    q(out, 'stone', front, pale);
    q(out, 'stone', back, pale);
  }
  box(out, 'pavement', [-34.95, 0, -59.9], [34.95, 0.35, 59.9], ground);
}
function glassWall(out, detail) {
  const n = detail === 2 ? 28 : 14;
  for (const side of [-1, 1]) {
    const z = side * (depth - 0.73);
    for (let i = 0; i < n; i++) {
      const a = (Math.PI * i) / n,
        b = (Math.PI * (i + 1)) / n;
      const left = profile(a, true, z),
        right = profile(b, true, z);
      const points = [[0, 0.28, z], left, right];
      out.addTriangle(
        'pane',
        'palette:#ffffff',
        points,
        normalFor(...points),
        [
          [0.5, 0],
          [1, 1],
          [0, 1],
        ],
        screen,
      );
    }
    const spacings = detail === 2 ? 17 : 9;
    for (let i = 1; i < spacings; i++) {
      const x = (i / spacings - 0.5) * 46.4;
      const top = 31.45 * Math.sqrt(1 - (x / 23.2) * (x / 23.2));
      tube(out, 'trim', [x, 0.38, z + side * 0.06], [x, top, z + side * 0.06], 0.064, dark, 4);
    }
    const rows = detail === 2 ? 9 : 4;
    for (let i = 1; i <= rows; i++) {
      const y = (31.45 * i) / (rows + 1);
      const x = 23.2 * Math.sqrt(1 - (y / 31.45) * (y / 31.45)) - 0.08;
      tube(out, 'trim', [-x, y, z + side * 0.07], [x, y, z + side * 0.07], 0.052, dark, 4);
    }
    box(out, 'trim', [-3.7, 0.35, z - 0.22], [3.7, 0.67, z + 0.22], dark);
    box(out, 'trim', [-3.7, 4.76, z - 0.22], [3.7, 4.96, z + 0.22], dark);
    for (const x of [-3.7, -1.25, 1.25, 3.7])
      box(out, 'trim', [x - 0.075, 0.35, z - 0.18], [x + 0.075, 4.96, z + 0.18], dark);
  }
}
function apartments(out, detail) {
  const rows = detail === 2 ? 10 : 5,
    columns = detail === 2 ? 22 : 11;
  for (const side of [-1, 1]) {
    for (let row = 0; row < rows; row++) {
      const a = 0.12 + ((1.29 - 0.12) * row) / rows,
        b = a + 0.073;
      const t0 = side > 0 ? a : Math.PI - b,
        t1 = side > 0 ? b : Math.PI - a;
      for (let j = 0; j < columns; j++) {
        const z = -56 + (112 * (j + 0.5)) / columns;
        const half = detail === 2 ? 1.05 : 1.62;
        const points = [
          profile(t0, false, z - half),
          profile(t1, false, z - half),
          profile(t1, false, z + half),
          profile(t0, false, z + half),
        ].map(([x, y, z]) => [x + side * 0.265, y + 0.1, z]);
        q(out, 'apartment', points, glazed);
      }
    }
  }
}
function market(out, detail) {
  arch(out, detail);
  if (detail) {
    glassWall(out, detail);
    apartments(out, detail);
    const rows = detail === 2 ? 8 : 3;
    for (const x of [-10.3, 10.3])
      for (let i = 0; i < rows; i++) {
        const z = -47.2 + (i * 94) / (rows - 1);
        const tint = colors[i % colors.length];
        box(out, 'vault', [x - 3.16, 0.36, z - 2.65], [x + 3.16, 2.08, z + 2.65], tint);
        box(out, 'trim', [x - 3.35, 2.05, z - 2.78], [x + 3.35, 2.31, z + 2.78], dark);
      }
  }
}
export function buildMaster(out) {
  market(out, 2);
}
export function buildDistrict(out) {
  market(out, 1);
}
export function buildSkyline(out) {
  market(out, 0);
}
