import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
/** Nanjingnan terminal with the double eaves of the central rail concourse. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93, metallic: 0 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.85, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_stainless_beadblasted', roughness: 0.61, metallic: 0.17 },
  bronze: { slot: 'trim', graph: 'metal_painted', roughness: 0.56, metallic: 0.22 },
  glass: {
    slot: 'window',
    localRef: 'palette:#587582',
    name: 'blue-grey terminal curtain wall',
    roughness: 0.26,
    metallic: 0.19,
  },
  solar: {
    slot: 'roof',
    localRef: 'palette:#3a495a',
    name: 'photovoltaic panel surfaces',
    roughness: 0.43,
    metallic: 0.14,
  },
  name: {
    slot: 'trim',
    localRef: 'palette:#a74539',
    name: 'red railway station sign',
    roughness: 0.59,
    metallic: 0,
  },
};
const stone = [0.55, 0.54, 0.5];
const concrete = [0.53, 0.5, 0.45];
const warm = [0.57, 0.45, 0.31];
const gold = [0.71, 0.59, 0.41];
const roof = [0.53, 0.56, 0.55];
const pv = [
  [0.14, 0.21, 0.27],
  [0.16, 0.23, 0.29],
  [0.18, 0.25, 0.32],
];
const glass = [
  [0.29, 0.4, 0.46],
  [0.31, 0.43, 0.49],
  [0.33, 0.42, 0.46],
];

function face(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}

function elevation(out, sign, detail) {
  const z = sign * 126.6;
  const facing = (x, y, d = 0) => [x, y, z + sign * d];
  box(
    out,
    'stone',
    [-211, 0, sign > 0 ? 129.8 : -166.4],
    [211, 1.5, sign > 0 ? 166.4 : -129.8],
    stone,
  );
  box(
    out,
    'stone',
    [-193, 1.48, sign > 0 ? 124 : -154],
    [193, 13.7, sign > 0 ? 154 : -124],
    concrete,
  );
  box(
    out,
    'bronze',
    [-199, 13.65, sign > 0 ? 122 : -156],
    [199, 14.71, sign > 0 ? 156 : -122],
    warm,
  );
  const bays = { master: 44, district: 24, skyline: 12 }[detail];
  const step = 421 / bays;
  for (let i = 0; i < bays; i++) {
    const x = -210.5 + i * step;
    const cap = Math.abs(x + step / 2) < 125 ? 46 : 36;
    let points = [
      facing(x, 14.55),
      facing(x + step - 0.78, 14.55),
      facing(x + step - 0.78, cap),
      facing(x, cap),
    ];
    if (sign < 0) points = points.reverse();
    face(out, 'glass', points, glass[i % glass.length]);
    if (detail === 'skyline') continue;
    box(out, 'bronze', [x - 0.34, 14.55, z - 0.2], [x + 0.2, cap, z + 0.44], warm);
  }
  if (detail !== 'skyline')
    for (const y of [21.1, 32.6])
      box(out, 'bronze', [-210.5, y, z - 0.25], [210.5, y + 0.5, z + 0.25], warm);
  const columns =
    detail === 'skyline'
      ? [-181, -125, -77, -27, 27, 77, 125, 181]
      : [-200, -170, -139, -111, -83, -55, -27, 27, 55, 83, 111, 139, 170, 200];
  for (const x of columns) {
    // Carry the central eaves all the way to their curved soffit.
    const top = Math.abs(x) < 126 ? 53.7 : 36.35;
    const m = sign * 131.4;
    box(out, 'stone', [x - 1.25, 14.66, m - 1.25], [x + 1.25, top, m + 1.25], stone);
    box(out, 'bronze', [x - 2.65, top - 3, m - 2.3], [x + 2.65, top - 1.85, m + 2.3], warm);
    if (detail !== 'skyline')
      box(out, 'bronze', [x - 3.58, top - 1.87, m - 3], [x + 3.58, top - 0.42, m + 3], gold);
  }
  if (detail === 'skyline') return;
  for (let i = 0; i < 6; i++) {
    const a = 154 + i * 2.8,
      b = a + 2.9;
    box(
      out,
      'stone',
      [-46, 0, sign > 0 ? a : -b],
      [46, 13.65 - i * 1.87, sign > 0 ? b : -a],
      stone,
    );
  }
}

function canopy(out, width, depth, height, spring, detail, central) {
  const xs =
    detail === 'skyline'
      ? [-1, -0.57, 0, 0.57, 1]
      : [-1, -0.84, -0.57, -0.31, 0, 0.31, 0.57, 0.84, 1];
  const rows = [-1, -0.86, -0.55, 0, 0.55, 0.86, 1];
  const point = (u, v, offset = 0) => [
    u * width,
    spring +
      (height - spring) * (1 - v * v) +
      Math.pow(Math.abs(u), 4) * Math.pow(Math.abs(v), 4) * 1.28 +
      offset,
    v * depth,
  ];
  for (let i = 0; i < xs.length - 1; i++) {
    for (let j = 0; j < rows.length - 1; j++) {
      const a = xs[i],
        b = xs[i + 1],
        m = rows[j],
        n = rows[j + 1];
      face(
        out,
        'roof',
        [point(a, m), point(a, n), point(b, n), point(b, m)],
        central ? [0.73, 0.65, 0.46] : roof,
      );
      if (detail !== 'skyline') {
        face(
          out,
          'bronze',
          [point(a, m, -2.1), point(b, m, -2.1), point(b, n, -2.1), point(a, n, -2.1)],
          warm,
        );
      }
      if (
        (!central && Math.abs((a + b) / 2) > 0.57 && Math.abs((m + n) / 2) < 0.88) ||
        (central && Math.abs((a + b) / 2) < 0.31 && Math.abs((m + n) / 2) < 0.8)
      ) {
        const divisions = detail === 'master' ? 8 : detail === 'skyline' ? 1 : 3;
        for (let k = 0; k < divisions; k++) {
          const u = a + ((b - a) * (k + 0.07)) / divisions,
            v = a + ((b - a) * (k + 0.91)) / divisions;
          face(
            out,
            'solar',
            [
              point(u, m + 0.008, 0.08),
              point(u, n - 0.008, 0.08),
              point(v, n - 0.008, 0.08),
              point(v, m + 0.008, 0.08),
            ],
            pv[(i + j + k) % 3],
          );
        }
      }
    }
    for (const z of [-1, 1]) {
      const q = [
        point(xs[i], z, -2.2),
        point(xs[i + 1], z, -2.2),
        point(xs[i + 1], z, 0.1),
        point(xs[i], z, 0.1),
      ];
      face(out, 'bronze', z > 0 ? q : q.reverse(), gold);
    }
  }
  for (const x of [-1, 1]) {
    for (let i = 0; i < rows.length - 1; i++) {
      const q = [
        point(x, rows[i], -2.05),
        point(x, rows[i + 1], -2.05),
        point(x, rows[i + 1], 0.13),
        point(x, rows[i], 0.13),
      ];
      face(out, 'bronze', x < 0 ? q : q.reverse(), warm);
    }
  }
}

const strokes = [
  [
    [1, 8, 8, 8],
    [4, 9.5, 5, 8],
    [2.5, 6.7, 7.4, 6.7],
    [2.5, 6.5, 2.5, 4.2],
    [7.4, 6.5, 7.4, 4.2],
    [2.5, 4.2, 7.4, 4.2],
    [5.2, 4.2, 5.2, 1],
    [3.4, 1, 5.2, 1],
    [2.5, 3.2, 0.7, 1.2],
    [7.2, 3.2, 9, 1.3],
  ],
  [
    [1, 8.7, 4, 8.7],
    [2.3, 9.7, 2.8, 8.8],
    [1.3, 7.4, 1.3, 5.3],
    [1.3, 7.4, 3.8, 7.4],
    [3.8, 7.4, 3.8, 5.3],
    [1.3, 5.3, 3.8, 5.3],
    [2.6, 5.3, 2.6, 1.1],
    [1.9, 1.1, 2.6, 1.1],
    [1.4, 3.8, 0.4, 2.1],
    [3.9, 3.8, 4.6, 2.1],
    [5.2, 6.7, 9.6, 6.7],
    [7.2, 9.6, 7, 5.8],
    [7, 5.8, 6.0, 3.2],
    [6, 3.2, 4.8, 1],
    [7.3, 5.4, 7.4, 1.1],
    [7.4, 1.1, 9.4, 1.1],
    [9.4, 1.1, 9.6, 3],
  ],
  [
    [0.9, 8.5, 9.1, 8.5],
    [5, 9.8, 5, 7.3],
    [1.6, 7.0, 8.6, 7.0],
    [1.6, 7.0, 1.6, 1],
    [8.6, 7.0, 8.6, 1],
    [8.6, 1, 7.5, 1],
    [3.2, 5.9, 4, 4.9],
    [6.5, 5.9, 5.9, 4.9],
    [3.1, 4.7, 6.9, 4.7],
    [3, 3.2, 7, 3.2],
    [5, 4.7, 5, 1.5],
  ],
  [
    [0.5, 7.8, 4.2, 7.8],
    [2.1, 9.5, 2.7, 8],
    [1.2, 6.8, 1.8, 3.6],
    [3.7, 6.9, 3.1, 3],
    [0.5, 2.9, 4.2, 3.6],
    [6.4, 9.6, 6.4, 5.5],
    [6.4, 7.6, 9.2, 7.6],
    [5.2, 5.5, 8.8, 5.5],
    [5.2, 5.5, 5.2, 1],
    [8.8, 5.5, 8.8, 1],
    [5.2, 1.3, 8.8, 1.3],
  ],
];
function signboard(out) {
  box(out, 'glass', [-26, 46.2, 128.8], [26, 53.3, 135.34], glass[0]);
  for (const [i, character] of strokes.entries()) {
    const left = -25 + i * 12.7;
    for (const [x0, y0, x1, y1] of character)
      beam(
        out,
        'name',
        [left + x0, 45.5 + y0 * 0.75, 135.5],
        [left + x1, 45.5 + y1 * 0.75, 135.5],
        0.53,
        0.4,
        [0.47, 0.13, 0.1],
      );
  }
}

function shell(out, detail) {
  box(out, 'stone', [-225, 0, -180], [225, 1.4, 174], stone);
  box(out, 'wall', [-222, 1.39, -118], [222, 14.36, 118], concrete);
  box(out, 'wall', [-211, 14.3, -125.9], [211, 34.6, 125.9], [0.4, 0.39, 0.36]);
  box(out, 'wall', [-125, 34.4, -125.9], [125, 47.8, 125.9], [0.39, 0.38, 0.36]);
  for (const side of [-1, 1]) {
    const x = side * 223.35;
    const ribs = detail === 'skyline' ? 6 : 14;
    for (let i = 0; i < ribs; i++) {
      const z = -172.0 + (344.0 * i) / (ribs - 1);
      const v = z / 186;
      const top = 38 - 3.2 * v * v + 1.28 * Math.pow(v, 4) - 0.08;
      box(out, 'stone', [x - 1.2, 1.36, z - 0.94], [x + 1.2, top, z + 0.94], concrete);
    }
  }
  box(out, 'glass', [-122, 46.4, -129.1], [122, 53.95, 129.1], glass[0]);
  canopy(out, 225, 186, 38, 34.8, detail, false);
  canopy(out, 137, 139, 60, 53, detail, true);
  elevation(out, 1, detail);
  elevation(out, -1, detail);
  if (detail !== 'skyline') signboard(out);
}

export const buildModel = outward((out) => shell(out, 'master'), { maxTriangles: 16000 });
export const buildDistrict = outward((out) => shell(out, 'district'), { maxTriangles: 4000 });
export const buildSkyline = outward((out) => shell(out, 'skyline'), { maxTriangles: 1000 });
