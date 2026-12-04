import {
  beam,
  loft,
  normalFor,
  radialRing,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  B,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  cream: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.83 },
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.86 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.79 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.46, metallic: 0.12 },
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.84 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.72 },
};
const round = (out, material, levels, sides, color, center = [0, 0]) =>
  loft(
    out,
    material,
    levels.map(([y, r]) => radialRing(y, r, r, sides, center)),
    color,
  );
const pale = rgb('e0d8c5');
const ivory = rgb('e9e2d1');
const stone = rgb('c7b4a1');
const shade = rgb('807466');
const rose = rgb('c59a83');
const gilding = rgb('b89156');

function groundQuarter(turn, x, z) {
  switch (turn) {
    case 1:
      return [z, -x];
    case 2:
      return [-x, -z];
    case 3:
      return [-z, x];
    default:
      return [x, z];
  }
}
function boxQuarter(out, turn, material, x, y, z, w, h, d, color) {
  const [cx, cz] = groundQuarter(turn, x, z);
  B(out, material, cx, y, cz, turn % 2 ? d : w, h, turn % 2 ? w : d, color);
}

function emit(out, detail) {
  const n = detail === 2 ? 52 : 20;
  round(
    out,
    'stone',
    [
      [-0.18, 23],
      [0.36, 23],
      [0.86, 22.85],
    ],
    n,
    stone,
  );
  round(
    out,
    'cream',
    [
      [0.8, 21.95],
      [5.72, 21.95],
      [6.18, 22.42],
    ],
    n,
    pale,
  );
  round(
    out,
    'trim',
    [
      [6.12, 22.75],
      [6.64, 22.75],
      [7.05, 22.34],
    ],
    n,
    ivory,
  );
  round(
    out,
    'cream',
    [
      [7.01, 21.22],
      [11.2, 21.22],
      [12.1, 20.1],
      [14.25, 18.9],
    ],
    n,
    pale,
  );
  round(
    out,
    'trim',
    [
      [13.82, 19.28],
      [14.51, 19.15],
    ],
    n,
    ivory,
  );
  const rise = detail === 0 ? 5 : detail === 1 ? 9 : 15;
  const outline = [];
  for (let i = 0; i <= rise; i++) {
    const a = ((Math.PI / 2 - 0.033) * i) / rise;
    outline.push([14.46 + 18.288 * Math.sin(a), 18.288 * Math.cos(a)]);
  }
  round(out, 'cream', outline, n, ivory);
  round(
    out,
    'trim',
    [
      [32.14, 3.7],
      [32.72, 3.7],
      [33.17, 3.52],
    ],
    n,
    pale,
  );
  round(
    out,
    'stone',
    [
      [33.12, 3.43],
      [34.23, 3.43],
      [34.75, 2.92],
    ],
    n,
    stone,
  );
  round(
    out,
    'trim',
    [
      [34.72, 2.77],
      [35.28, 2.72],
      [35.72, 2.0],
    ],
    n,
    ivory,
  );
  round(
    out,
    'metal',
    [
      [35.5, 0.27],
      [36.22, 0.27],
      [36.576, 0.12],
    ],
    8,
    gilding,
  );
  for (let turn = 0; turn < 4; turn++) {
    const at = (...args) => boxQuarter(out, turn, ...args);
    at('stone', 0, -0.09, 24.9, 8.0, 0.49, 11.92, stone);
    at('trim', 0, 0.37, 22.8, 6.08, 2.1, 3.73, ivory);
    const stairs = detail ? 6 : 3;
    for (let i = 0; i < stairs; i++)
      at('trim', 0, 0.35, 24.85 + i * 0.72, 6.08, 2.12 - (i * 1.73) / stairs, 0.86, ivory);
    at('metal', 0, 2.04, 21.92, 4.3, 3.64, 0.27, shade);
    for (const x of [-3.08, 3.08]) {
      at('trim', x, 0.34, 29.73, 1.78, 0.36, 1.65, ivory);
      at('stone', x, 0.67, 29.73, 1.21, 5.13, 1.18, stone);
      at('trim', x, 5.52, 29.73, 1.74, 0.74, 1.51, ivory);
      if (detail)
        for (let y = 1.14; y <= 4.7; y += 0.8) at('trim', x, y, 29.73, 1.35, 0.14, 1.32, rose);
    }
    for (let beamIndex = 0; beamIndex < 3; beamIndex++) {
      const y = 6.1 + beamIndex * 0.74;
      at('trim', 0, y, 29.73, 8.65 - 0.36 * beamIndex, 0.33, 1.13, ivory);
      at('stone', 0, y + 0.29, 29.73, 7.55 - 0.4 * beamIndex, 0.23, 0.97, stone);
      if (detail)
        for (const x of [-3.25, 3.25]) at('stone', x, y - 0.02, 30.02, 0.57, 0.74, 0.62, rose);
    }
    if (detail) {
      const centerY = 8.08;
      const count = detail === 2 ? 12 : 8;
      const p = (x, y) => {
        const [rx, rz] = groundQuarter(turn, x, 29.75);
        return [rx, y, rz];
      };
      for (let i = 0; i < count; i++) {
        const a = (i * 2 * Math.PI) / count,
          b = ((i + 1) * 2 * Math.PI) / count;
        const start = p(0.69 * Math.cos(a), centerY + 0.69 * Math.sin(a));
        const end = p(0.69 * Math.cos(b), centerY + 0.69 * Math.sin(b));
        beam(out, 'metal', start, end, 0.11, 0.1, gilding);
        if (detail === 2) beam(out, 'metal', p(0, centerY), start, 0.063, 0.064, gilding);
      }
    }
  }
  if (detail) {
    const columns = detail === 2 ? 48 : 24;
    for (let i = 0; i < columns; i++) {
      const a = (i * 2 * Math.PI) / columns,
        x = 21.44 * Math.cos(a),
        z = 21.44 * Math.sin(a);
      beam(out, 'trim', [x, 6.57, z], [x, 9.56, z], 0.32, 0.38, ivory);
    }
    round(
      out,
      'trim',
      [
        [9.45, 21.65],
        [9.72, 21.65],
      ],
      n,
      pale,
    );
  }
}
export function buildSkyline(out) {
  const n = 12;
  round(
    out,
    'stone',
    [
      [-0.18, 23],
      [0.84, 22.87],
    ],
    n,
    stone,
  );
  round(
    out,
    'cream',
    [
      [0.82, 21.97],
      [5.73, 21.97],
      [6.55, 22.28],
      [7.05, 21.22],
      [11.22, 21.18],
      [14.43, 18.94],
    ],
    n,
    pale,
  );
  const dome = [
    [14.46, 18.288],
    [20.05, 17.4],
    [24.47, 15.33],
    [29.66, 10.08],
    [32.72, 1.42],
  ];
  round(out, 'cream', dome, n, ivory);
  round(
    out,
    'trim',
    [
      [32.12, 3.7],
      [33.06, 3.66],
      [34.48, 3.01],
      [35.66, 2.03],
    ],
    n,
    pale,
  );
  round(
    out,
    'metal',
    [
      [35.51, 0.27],
      [36.576, 0.12],
    ],
    6,
    gilding,
  );
  for (let turn = 0; turn < 4; turn++) {
    boxQuarter(out, turn, 'stone', 0, -0.09, 24.9, 8, 0.49, 11.92, stone);
    boxQuarter(out, turn, 'trim', 0, 0.36, 23.5, 6.07, 2.1, 4.91, ivory);
    for (const x of [-3.08, 3.08])
      boxQuarter(out, turn, 'stone', x, 0.38, 29.73, 1.45, 5.8, 1.39, stone);
    boxQuarter(out, turn, 'trim', 0, 6.05, 29.73, 8.65, 0.47, 1.17, ivory);
    boxQuarter(out, turn, 'trim', 0, 7.11, 29.73, 7.75, 0.45, 1.17, ivory);
  }
}
export const buildDistrict = (out) => emit(out, 1);
export const buildMaster = (out) => emit(out, 2);
