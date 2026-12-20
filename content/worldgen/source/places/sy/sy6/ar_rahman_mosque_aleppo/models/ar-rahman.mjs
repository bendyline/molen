import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  stone: { graph: 'stone_limestone', slot: 'wall', roughness: 0.86, metallic: 0 },
  trim: { graph: 'stone_ashlar', slot: 'trim', roughness: 0.83, metallic: 0 },
  copper: { graph: 'metal_painted', slot: 'roof', roughness: 0.61, metallic: 0.15 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'recessed glazing and shadow',
    slot: 'window',
    roughness: 0.63,
    metallic: 0.07,
  },
};
const stone = [0.79, 0.71, 0.55],
  trim = [0.86, 0.77, 0.58],
  bronze = [0.48, 0.46, 0.32],
  dark = [0.24, 0.25, 0.22],
  plinth = [0.65, 0.58, 0.43];
function round(out, slot, levels, count, color) {
  const rings = levels.map(([y, r]) =>
    Array.from({ length: count }, (_, i) => {
      const pitch = (-2 * Math.PI * i) / count;
      return [r * Math.cos(pitch), y, r * Math.sin(pitch)];
    }),
  );
  loft(out, slot, rings, color);
}
function square(x, z, y, xHalf, zHalf) {
  return [
    [x - xHalf, y, z + zHalf],
    [x + xHalf, y, z + zHalf],
    [x + xHalf, y, z - zHalf],
    [x - xHalf, y, z - zHalf],
  ];
}
function spire(out, x, z, tall, detail) {
  const height = tall ? 75 : 29.2;
  const width = tall ? 2.58 : 3.09;
  const first = tall ? 53.4 : 21.5,
    second = tall ? 67.9 : 25.6;
  const shaft = [
    [0, width],
    [2.8, width],
    [first, width * 0.88],
    [first + 1.4, width * 1.2],
    [first + 2.15, width * 1.03],
    [second, width * 0.73],
  ];
  loft(
    out,
    'stone',
    shaft.map(([y, s]) => square(x, z, y, s, s)),
    stone,
  );
  loft(
    out,
    'trim',
    [
      [second, width * 0.73],
      [second + 1.15, width * 1.52],
      [second + 1.98, width * 1.52],
      [height - 1.34, width * 0.74],
      [height - 0.6, width * 0.74],
    ].map(([y, s]) => square(x, z, y, s, s)),
    trim,
  );
  box(
    out,
    'stone',
    [x - width * 0.54, height - 0.63, z - width * 0.54],
    [x + width * 0.54, height - 0.1, z + width * 0.54],
    stone,
  );
  if (!tall) return;
  const y = second - 0.02;
  for (const side of [-1, 1]) {
    loft(
      out,
      'trim',
      [
        square(x + side * width * 0.84, z, y - 1.05, width * 0.27, width * 0.68),
        square(x + side * width * 1.06, z, y + 1.75, width * 0.43, width * 0.74),
        square(x + side * width * 1.05, z, y + 3.1, width * 0.43, width * 0.74),
      ],
      trim,
    );
  }
  if (detail) {
    box(
      out,
      'glass',
      [x - 0.19, first + 4.4, z + width * 0.79],
      [x + 0.19, second - 0.8, z + width * 0.82],
      dark,
    );
    box(
      out,
      'glass',
      [x - width * 0.83, first + 4.4, z - 0.19],
      [x - width * 0.79, second - 0.8, z + 0.19],
      dark,
    );
    tube(out, 'copper', [x, height - 0.23, z], [x, height, z], 0.16, bronze, 6);
  }
}
function inlay(out, x, y, width, height, z) {
  const points = [
    [x - width / 2, y, z],
    [x + width / 2, y, z],
    [x + width / 2, y + height, z],
    [x - width / 2, y + height, z],
  ];
  quad(out, 'glass', points, normalFor(...points.slice(0, 3)), dark);
}
function mosque(out, detail) {
  box(out, 'trim', [-32.8, 0, -32], [32.8, 1.28, 29.58], plinth);
  box(out, 'stone', [-28.2, 1.23, -29.7], [28.2, 20.82, 26.2], stone);
  box(out, 'stone', [-22.2, 19.1, -23.0], [22.2, 23.42, 19.64], trim);
  box(out, 'trim', [-29.4, 17.91, -30.6], [29.4, 19.0, 27.12], trim);
  round(
    out,
    'stone',
    [
      [23.3, 19.0],
      [25.8, 19.0],
      [27.0, 18.3],
    ],
    detail ? 28 : 16,
    stone,
  );
  const top = [
    [26.8, 18.6],
    [28.2, 19.15],
    [29.55, 17.7],
    [31.9, 16.2],
    [34.7, 14.1],
    [37.0, 10.4],
    [38.2, 5.8],
    [38.48, 1.14],
  ];
  round(
    out,
    'copper',
    detail ? top : [top[0], top[2], top[4], top[6], top[7]],
    detail === 2 ? 48 : detail === 1 ? 28 : 16,
    bronze,
  );
  if (detail) {
    for (const [y, r] of [
      [28.26, 19.11],
      [31.95, 16.16],
      [34.74, 14.06],
    ])
      round(
        out,
        'trim',
        [
          [y - 0.08, r + 0.045],
          [y + 0.11, r + 0.06],
        ],
        28,
        trim,
      );
    tube(out, 'copper', [0, 38.35, 0], [0, 40.2, 0], 0.21, bronze, 7);
  }
  for (const x of [-20.58, 20.58]) spire(out, x, 19.8, true, detail);
  for (const x of [-23.3, 23.3]) for (const z of [-24.55, 0.5]) spire(out, x, z, false, detail);
  box(out, 'stone', [-20.85, 15.35, 25.9], [20.85, 17.19, 30.3], trim);
  const steps = detail === 2 ? 8 : 3;
  for (let i = 0; i < steps; i++) {
    const z = 27.36 + (6.6 * i) / steps;
    box(out, 'trim', [-18.5, 0, z], [18.5, (1.28 * (steps - i)) / steps, z + 6.6 / steps], trim);
  }
  if (detail) {
    for (const x of [-16.8, -11.25, -5.65, 0, 5.65, 11.25, 16.8]) {
      box(out, 'stone', [x - 0.39, 1.28, 28.53], [x + 0.39, 15.4, 29.32], trim);
      inlay(out, x + 1.59, 2.8, 1.75, 7.28, 26.24);
    }
    for (const x of [-21, -13, -5, 4, 12, 20]) {
      box(out, 'trim', [x - 1.6, 10.8, 26.17], [x + 1.6, 14.45, 26.54], trim);
      if (detail === 2)
        for (let i = 0; i < 4; i++) {
          const y = 11.4 + i * 0.62;
          box(out, 'stone', [x - 1.17, y, 26.52], [x + 1.17, y + 0.16, 26.59], plinth);
        }
    }
  }
}
export const buildMaster = layered(
  function buildMaster(out) {
    mosque(out, 2);
  },
  { grade: 0 },
);
export const buildDistrict = layered(
  function buildDistrict(out) {
    mosque(out, 1);
  },
  { grade: 0 },
);
export const buildSkyline = layered(
  function buildSkyline(out) {
    mosque(out, 0);
  },
  { grade: 0 },
);
