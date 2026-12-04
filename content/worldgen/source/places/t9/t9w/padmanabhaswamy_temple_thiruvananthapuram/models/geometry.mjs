import {
  chamferedRectangle,
  loft,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  B,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  plinth: { slot: 'wall', graph: 'stone_granite', roughness: 0.9 },
  pale: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.88 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.84 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.88 },
  dark: { slot: 'trim', graph: 'wood_plain', roughness: 0.82 },
  copper: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.61, metallic: 0.18 },
};
const gran = rgb('8d8272');
const plinth = rgb('a09076');
const pale = rgb('d4bc83');
const tan = rgb('b79862');
const trim = rgb('ddc28c');
const shadow = rgb('65563d');
const dark = rgb('675349');
const tile = rgb('a16246');
const lowerTile = rgb('8a523e');
const copper = rgb('ad8756');
const gopuram = 78.73;

function solid(out, slot, x, z, tiers, color) {
  loft(
    out,
    slot,
    tiers.map(([y, w, d, c = 0.36]) => chamferedRectangle(x, y, z, w, d, c)),
    color,
  );
}

function tiledHall(out, x, z, width, depth, height, detail, center = false) {
  B(out, 'plinth', x, -0.16, z, width + 1.26, 0.72, depth + 0.93, plinth);
  B(out, 'pale', x, 0.52, z, width, height - 0.39, depth, pale);
  B(out, 'dark', x, height - 0.07, z, width + 0.52, 0.31, depth + 0.57, dark);
  solid(
    out,
    'roof',
    x,
    z,
    [
      [height, width + 1.98, depth + 2.02],
      [height + 0.6, width * 0.9, depth * 0.87],
      [height + width * 0.24, width * 0.53, 0.46, 0.09],
    ],
    center ? lowerTile : tile,
  );
  if (center) {
    B(out, 'dark', x, height + width * 0.13, z, width * 0.56, 0.88, depth * 0.38, dark);
    solid(
      out,
      'roof',
      x,
      z,
      [
        [height + width * 0.148 + 0.88, width * 0.64, depth * 0.45],
        [height + width * 0.311 + 0.88, width * 0.34, 0.31, 0.07],
      ],
      tile,
    );
  }
  if (detail)
    for (const side of [-1, 1]) {
      const n = detail === 2 ? 7 : 4;
      for (let i = 1; i < n; i++) {
        const xx = x + width * (i / n - 0.5);
        const zz = z + side * (depth / 2 + 0.029);
        B(out, 'dark', xx, 1.62, zz, (width * 0.39) / n, height - 2.02, 0.11, dark);
      }
    }
}

const tierData = [
  [4.18, 7.79, 28.9, 12.17],
  [7.79, 11.24, 25.72, 11.08],
  [11.24, 14.68, 22.35, 9.92],
  [14.68, 17.98, 19.16, 8.69],
  [17.98, 21.05, 15.74, 7.41],
  [21.05, 23.84, 12.62, 6.28],
  [23.84, 26.68, 9.74, 5.43],
];

function tower(out, detail) {
  for (const x of [-8.61, 8.61]) {
    B(out, 'plinth', x, -0.19, gopuram, 12.86, 1.5, 14.7, gran);
    B(out, 'pale', x, 1.25, gopuram, 12.28, 2.99, 13.25, pale);
    B(out, 'trim', x, 3.73, gopuram, 12.61, 0.48, 13.89, trim);
    B(out, 'plinth', x * 0.279, 1.25, gopuram + 5.97, 0.46, 2.97, 1.45, plinth);
  }
  B(out, 'pale', 0, 3.88, gopuram, 29.46, 0.83, 12.44, pale);
  const steps = detail === 2 ? 12 : detail ? 7 : 4;
  for (let i = 0; i < steps; i++) {
    const t = i / steps;
    B(
      out,
      'plinth',
      0,
      -0.14,
      85.85 + 11.7 * t,
      12.3 + t * 1.68,
      1.49 - 1.25 * t,
      0.39 + 11.7 / steps,
      gran,
    );
  }

  for (const [i, [y, top, w, d]] of tierData.entries()) {
    const height = top - y;
    const inset = i < 5 ? 2.2 : 1.68;
    solid(
      out,
      'pale',
      0,
      gopuram,
      [
        [y, w, d],
        [top - 0.28, w - inset, d - 0.62],
      ],
      pale,
    );
    B(out, 'trim', 0, y + 0.16, gopuram, w + 0.52, Math.min(0.45, height * 0.15), d + 0.63, trim);
    B(out, 'pale', 0, top - 0.24, gopuram, w - inset + 0.73, 0.24, d + 0.12, tan);
    for (const front of [-1, 1]) {
      B(
        out,
        'dark',
        0,
        y + 0.67,
        gopuram + front * (d / 2 - 0.11),
        w * 0.107,
        height * 0.58,
        0.23,
        shadow,
      );
      if (detail) {
        const bays = detail === 2 ? (i < 4 ? 7 : 5) : 3;
        const face = gopuram + front * (d / 2 - 0.25);
        for (let n = 0; n < bays; n++) {
          const x = w * ((n + 0.5) / bays - 0.5);
          const bay = w / bays;
          if (n === Math.floor(bays / 2)) continue;
          B(out, 'pale', x, y + 0.65, face, bay * 0.56, height * 0.36, 0.42, tan);
          B(out, 'trim', x, y + height * 0.49, face, bay * 0.66, 0.18, 0.49, trim);
          if (detail === 2) {
            solid(
              out,
              'trim',
              x,
              face + front * 0.28,
              [
                [y + height * 0.52, bay * 0.56, 0.56],
                [y + height * 0.7, bay * 0.12, 0.19, 0.05],
              ],
              trim,
            );
            for (const sign of [-1, 1])
              B(
                out,
                'trim',
                x + sign * bay * 0.33,
                y + 0.63,
                face,
                0.16,
                height * 0.43,
                0.51,
                trim,
              );
          }
        }
      }
    }
  }
  solid(
    out,
    'pale',
    0,
    gopuram,
    [
      [26.68, 10.61, 5.82],
      [27.28, 10.74, 6.15],
      [28.63, 10.54, 4.92],
      [29.84, 10.31, 1.31, 0.19],
    ],
    trim,
  );
  for (const x of [-3.9, -2.6, -1.3, 0, 1.3, 2.6, 3.9]) {
    if (!detail && x !== 0 && Math.abs(x) !== 3.9) continue;
    const n = detail === 2 ? 8 : 4;
    const peak = x === 0 ? 30.48 : 30.31;
    const finial = [
      [29.79, 0.18],
      [30.11, 0.22],
      [peak, 0.04],
    ].map(([y, r]) => radialRing(y, r, r, n, [x, gopuram]));
    loft(out, 'copper', finial, copper);
  }
}

const corridorPlans = [
  [60.4, -8.28, 7.9, 117.5],
  [-60.4, -8.28, 7.9, 117.5],
  [0, -66.9, 112.92, 7.83],
];

function corridor(out, detail) {
  for (const [x, z, w, d] of corridorPlans) {
    const alongZ = d > w;
    B(out, 'plinth', x, -0.18, z, w + 0.3, 0.69, d + 0.36, plinth);
    solid(
      out,
      'roof',
      x,
      z,
      [
        [3.64, w, d],
        [5.72, alongZ ? 0.65 : w * 0.9, alongZ ? d * 0.9 : 0.65],
      ],
      lowerTile,
    );
    const count = detail === 2 ? 28 : 16;
    for (let i = 0; i < count; i++) {
      const u = i / (count - 1) - 0.5;
      for (const side of [-1, 1]) {
        const cx = alongZ ? x + side * (w / 2 - 0.66) : x + (w - 2.1) * u;
        const cz = alongZ ? z + (d - 2.1) * u : z + side * (d / 2 - 0.65);
        B(out, 'plinth', cx, 0.49, cz, 0.45, 3.29, 0.45, gran);
      }
    }
  }
}

function emit(out, detail) {
  B(out, 'plinth', 0, -0.32, 0, 155.4, 0.62, 173.75, plinth);
  for (const side of [-1, 1]) {
    B(out, 'plinth', side * 76.0, -0.12, -0.36, 1.45, 3.1, 171.1, gran);
    B(out, 'roof', side * 76.0, 2.82, -0.36, 1.87, 0.31, 171.67, lowerTile);
    B(out, 'plinth', side * 44.77, -0.12, 85.77, 63.1, 3.14, 1.65, gran);
    B(out, 'roof', side * 44.77, 2.9, 85.77, 63.58, 0.32, 2.02, lowerTile);
  }
  B(out, 'plinth', 0, -0.14, -85.73, 153.5, 3.2, 1.44, gran);
  B(out, 'roof', 0, 2.94, -85.73, 153.81, 0.32, 1.88, lowerTile);
  B(out, 'plinth', 0, -0.17, 91.29, 33.3, 0.49, 17.1, plinth);
  tiledHall(out, 0, -9.95, 49.0, 21.2, 6.7, detail, true);
  tiledHall(out, 0, 30.1, 39.9, 15.86, 5.7, detail);
  tiledHall(out, 46.85, -12.54, 19.5, 39.33, 4.81, detail);
  tiledHall(out, -45.51, -14.3, 18.53, 35.3, 4.49, detail);
  tiledHall(out, 0, -54.84, 33.81, 13.3, 4.7, detail);
  corridor(out, detail);
  tower(out, detail);
}
export function buildSkyline(out) {
  const rectangle = (x, y, z, w, d) => [
    [x - w / 2, y, z - d / 2],
    [x - w / 2, y, z + d / 2],
    [x + w / 2, y, z + d / 2],
    [x + w / 2, y, z - d / 2],
  ];
  B(out, 'plinth', 0, -0.32, 0, 155.4, 0.62, 173.75, plinth);
  B(out, 'plinth', 0, -0.17, 91.29, 33.3, 0.49, 17.1, plinth);
  for (const side of [-1, 1]) {
    B(out, 'plinth', side * 76.0, -0.12, -0.36, 1.45, 3.1, 171.1, gran);
    B(out, 'plinth', side * 44.77, -0.12, 85.77, 63.1, 3.14, 1.65, gran);
    B(out, 'plinth', side * 8.61, -0.19, gopuram, 12.86, 4.36, 14.7, gran);
  }
  B(out, 'plinth', 0, -0.14, -85.73, 153.5, 3.2, 1.44, gran);
  for (const [x, z, w, d, y] of [
    [0, -9.95, 49.0, 21.2, 6.7],
    [0, 30.1, 39.9, 15.86, 5.7],
    [46.85, -12.54, 19.5, 39.33, 4.81],
    [-45.51, -14.3, 18.53, 35.3, 4.49],
    [0, -54.84, 33.81, 13.3, 4.7],
  ]) {
    B(out, 'pale', x, 0.12, z, w, y - 0.1, d, pale);
    loft(
      out,
      'roof',
      [rectangle(x, y, z, w + 1.98, d + 2.02), rectangle(x, y + w * 0.24, z, w * 0.53, 0.46)],
      tile,
    );
  }
  loft(
    out,
    'roof',
    [rectangle(0, 14.83, -9.95, 30.8, 9.54), rectangle(0, 22.82, -9.95, 16.66, 0.31)],
    lowerTile,
  );
  for (const [x, z, w, d] of corridorPlans) {
    const alongZ = d > w;
    B(out, 'plinth', x, -0.18, z, w * 0.79, 3.84, d * 0.99, gran);
    loft(
      out,
      'roof',
      [
        rectangle(x, 3.64, z, w, d),
        rectangle(x, 5.72, z, alongZ ? 0.65 : w * 0.9, alongZ ? d * 0.9 : 0.65),
      ],
      lowerTile,
    );
  }
  const towerProfile = [[3.98, 28.9, 12.17]];
  for (const [i, [y, top, w, d]] of tierData.entries()) {
    towerProfile.push(
      [y + 0.17, w + 0.52, d + 0.52],
      [top - 0.18, w - (i < 5 ? 1.57 : 1.07), d - 0.23],
    );
  }
  towerProfile.push([27.28, 10.74, 6.15], [28.63, 10.54, 4.92], [29.84, 10.31, 1.31]);
  loft(
    out,
    'pale',
    towerProfile.map(([y, w, d]) => rectangle(0, y, gopuram, w, d)),
    pale,
  );
  for (const x of [-3.9, 0, 3.9])
    B(out, 'copper', x, 29.79, gopuram, 0.31, x === 0 ? 0.69 : 0.52, 0.31, copper);
}
export const buildDistrict = (out) => emit(out, 1);
export const buildMaster = (out) => emit(out, 2);
