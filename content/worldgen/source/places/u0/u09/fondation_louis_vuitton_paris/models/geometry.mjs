/** Glass sails, white galleries and the exterior courts of the Fondation. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { box, prism } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  wall: {
    slot: 'wall',
    localRef: 'palette:#f6f3ee',
    name: 'Ivory Ductal gallery panels',
    roughness: 0.82,
  },
  paving: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.88 },
  chute: {
    slot: 'foundation',
    localRef: 'palette:#ffffff',
    name: 'Wet slate of the water cascade',
    metallic: 0.13,
    roughness: 0.48,
  },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.42, roughness: 0.43 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.67 },
  clear: {
    slot: 'window',
    localRef: 'palette:#d0dce0',
    name: 'Silvery curved glazing',
    alphaMode: 'BLEND',
    baseColorFactor: [0.95, 0.98, 1, 0.66],
    roughness: 0.27,
    metallic: 0.14,
    doubleSided: true,
  },
  frit: {
    slot: 'window',
    localRef: 'palette:#e2e8e8',
    name: 'Pale fritted sail glazing',
    alphaMode: 'BLEND',
    baseColorFactor: [0.96, 0.98, 1, 0.74],
    roughness: 0.33,
    metallic: 0.22,
    doubleSided: true,
  },
  window: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Shadowed lobby glazing',
    roughness: 0.38,
    metallic: 0.15,
  },
};

const ivory = rgb('f5f2eb');
const lime = rgb('bfbab0');
const warmStone = rgb('ccc5b8');
const silver = rgb('c7cdd0');
const column = rgb('9da3a4');
const wood = rgb('b78658');
const dark = rgb('607579');
const skylight = rgb('455657');
const doorGlass = rgb('7b8c8f');
const glassTints = ['ccd8db', 'cbd5d7', 'beccd5', 'd0d9d7'].map(rgb);

/**
 * The three roof sails are read off the IGN LiDAR HD surface model: rows of [x, height, z] triples from
 * the low outer edge to the crest. The nine sails under them are drawn from a foot, a fold and a rim,
 * whose rims follow the same survey where it sees them.
 */
const sails = [
  // east roof: from the garden edge up to the crest over the avenue
  [
    [15, 29.9, -7.5, 21.4, 31.9, -10, 28.7, 33.4, -12.3, 36.9, 34, -14.1, 46.1, 33.9, -14.9, 54.9, 34, -14.1, 63, 34.6, -11.9, 70.5, 36.2, -8],
    [16.3, 33.7, -0.1, 23.2, 35.8, -2.3, 30.8, 37, -4.5, 39, 37.5, -6.6, 48, 37.4, -7.8, 56.5, 37.4, -8, 64.4, 37.4, -7.3, 71.6, 36.9, -5.4],
    [17.6, 36.9, 7.3, 25, 38.5, 5.4, 32.9, 39.8, 3.2, 41.1, 40.7, 1, 49.9, 40.6, -0.8, 58.1, 40.3, -1.9, 65.8, 39.6, -2.6, 72.7, 38.8, -2.8],
    [18.9, 39, 14.7, 26.8, 40.9, 13.1, 35, 42.5, 11, 43.3, 43.7, 8.6, 51.7, 43.9, 6.2, 59.7, 43.1, 4.2, 67.2, 41.8, 2.1, 73.8, 40.4, -0.2],
    [20.2, 37.7, 22.1, 28.6, 41.1, 20.7, 37.1, 44.3, 18.7, 45.4, 46.5, 16.2, 53.6, 47, 13.2, 61.4, 46, 10.3, 68.5, 43.9, 6.8, 74.9, 41.1, 2.4],
    [21.5, 32.6, 29.5, 30.4, 34.2, 28.4, 39.1, 35.8, 26.5, 47.6, 37.5, 23.8, 55.4, 39.5, 20.2, 63, 41.4, 16.4, 69.9, 42.6, 11.4, 76, 41.5, 5],
  ],
  // central roof
  [
    [-21.5, 20.8, -37, -15.2, 23.5, -33.7, -9, 25, -30.2, -3, 25.9, -26.3, 2.2, 26.8, -22.2, 7, 27.9, -18],
    [-25.8, 27.7, -32.4, -19.8, 27.5, -28.3, -14, 28.9, -24.1, -8.4, 30.2, -19.9, -4, 31.4, -16, -0.5, 31.6, -12.4],
    [-30, 28.5, -27.8, -24.5, 30.2, -22.8, -19, 31.6, -18, -13.8, 32.7, -13.5, -8.9, 33.4, -9.1, -5.5, 32.7, -6],
    [-34.3, 30.2, -23.1, -29.1, 31.4, -17.4, -24, 32.3, -11.9, -19.1, 32.9, -7.1, -14.4, 32.7, -2.5, -11, 31.6, 0.9],
    [-38.5, 30.3, -18.5, -33.7, 31.4, -11.9, -29, 31.8, -5.8, -24.5, 31.4, -0.7, -20, 30.3, 4, -15.5, 28.6, 8.5],
  ],
  // west roof
  [
    [-58.5, 5.8, -36, -56, 8.7, -44.5, -49, 7.6, -49.5, -40, 11, -47, -32.5, 19.5, -40.5, -26.5, 25.4, -35.5],
    [-55.8, 16.3, -29.8, -53.2, 15.9, -36.7, -47, 16.8, -41.5, -39.2, 18.9, -41, -32.3, 23.1, -37.5, -26.7, 26.2, -34.8],
    [-53.2, 23.2, -23.7, -50.3, 23.2, -28.8, -45, 24.6, -33.5, -38.3, 25.6, -35, -32.2, 26.6, -34.5, -26.8, 27.2, -34.2],
    [-50.5, 26.9, -17.5, -47.5, 30.2, -21, -43, 31.7, -25.5, -37.5, 31.9, -29, -32, 30.1, -31.5, -27, 27.8, -33.5],
  ],
  // west street sail
  [
    [
      [-53.8, 3, -18.5],
      [-46.7, 3, -7.7],
      [-40.4, 6, -4.7],
    ],
    [
      [-58.7, 9, -28.8],
      [-53.5, 14, -10.5],
      [-41, 16, 3],
    ],
    [
      [-58, 16.5, -29.5],
      [-50.2, 25.4, -9.5],
      [-38.4, 28.6, 5],
    ],
  ],
  // west street lower sail
  [
    [
      [-41.3, 1.75, -4.5],
      [-30.1, 2, 7.1],
      [-18.7, 4, 20.0],
    ],
    [
      [-41, 9, 1],
      [-31, 12, 13],
      [-18.4, 12, 23.8],
    ],
    [
      [-38, 19.6, 5.4],
      [-28, 21.6, 14.2],
      [-18.8, 24, 22.6],
    ],
  ],
  // street entrance blade
  [
    [
      [-8.8, 2, 16.5],
      [-6.7, 1.9, 23.9],
      [-5.0, 2.5, 30.6],
    ],
    [
      [-8.1, 14, 13],
      [-4.5, 15.5, 23],
      [-3.2, 14, 31],
    ],
    [
      [-9, 25.2, 15],
      [-5, 25.8, 24],
      [-1.6, 25.6, 31],
    ],
  ],
  // east street sail
  [
    [
      [19.3, 3, 16.1],
      [35.7, 5, 25.1],
      [45.6, 7, 26.4],
    ],
    [
      [19.5, 14, 27.6],
      [40.1, 20, 29.3],
      [59.0, 19, 27.8],
    ],
    [
      [20.6, 31.4, 27],
      [38, 35, 25.6],
      [57.5, 37.6, 18.6],
    ],
  ],
  // far east sail
  [
    [
      [62, 0, 17],
      [66, -2.5, 15],
      [72, 6, 10],
    ],
    [
      [57, 17, 27],
      [64, 16, 24],
      [73, 17, 17],
    ],
    [
      [47, 31, 28.6],
      [60, 32.4, 29.4],
      [71.5, 29.5, 27.6],
    ],
  ],
  // west garden sail
  [
    [
      [-52.6, -0.1, -39.3],
      [-43.6, 0.5, -33.0],
      [-35.5, 3, -32.1],
    ],
    [
      [-55.5, 3.6, -41.6],
      [-42, 5.5, -43],
      [-30, 12, -34],
    ],
    [
      [-57, 7.2, -41.5],
      [-43.4, 8.6, -47.4],
      [-29, 21.8, -37.4],
    ],
  ],
  // middle west garden sail
  [
    [
      [-34.2, -0.7, -29.9],
      [-27.3, 1, -20.1],
      [-15.5, 2, -19.8],
    ],
    [
      [-33, 11, -33.5],
      [-25, 12, -30],
      [-11, 14, -23],
    ],
    [
      [-29, 20.6, -36.5],
      [-19.4, 20.4, -35.2],
      [-6, 24.2, -27.8],
    ],
  ],
  // middle east garden sail
  [
    [
      [12.0, 0.6, -13.3],
      [22.4, 4, -6.3],
      [33.4, 4, -7.8],
    ],
    [
      [9.5, 11, -19],
      [24, 12, -16.5],
      [38, 15, -12.5],
    ],
    [
      [10.5, 18.6, -19.8],
      [22, 19.6, -18.8],
      [36, 28, -14.4],
    ],
  ],
  // east garden sail
  [
    [
      [31.9, 3, -12.2],
      [48.0, 4, -1.4],
      [66.1, 0.15, 2.7],
    ],
    [
      [32, 16, -14],
      [53, 20, -11.8],
      [70.1, 17, -7.3],
    ],
    [
      [36, 33.4, -13.8],
      [54.9, 33.6, -13.9],
      [69.8, 35.8, -7.8],
    ],
  ],
];

const masses = [
  // westIceberg
  [
    [
      [-54.4, 13, -29.3],
      [-47.6, 20, -35.6],
      [-35.5, 23, -30.5],
      [-33.2, 18, -18.8],
      [-39.2, 9, -12.7],
      [-48.6, 11, -13.6],
    ],
    -5.6,
    [2.5, 0.8],
    false,
  ],
  // westGallery
  [
    [
      [-40.0, 15, -24.6],
      [-28.4, 24, -31.0],
      [-17.6, 20, -20.2],
      [-12.8, 18, -7.7],
      [-21.7, 14, 1.3],
      [-35.1, 13, -2.6],
    ],
    0.15,
    [-1.1, -0.7],
    false,
  ],
  // westLightWell
  [
    [
      [-37.6, 30, -12.2],
      [-30.6, 31.6, -9.6],
      [-27.6, 29.4, -1.4],
      [-29.4, 28, 4.4],
      [-37.2, 28, 3.6],
      [-40.4, 29, -4.8],
    ],
    7.2,
    [1.8, 1.7],
    true,
  ],
  // centreGallery
  [
    [
      [-21.1, 18, -17.5],
      [-10.1, 22, -23.6],
      [0.7, 16, -17.4],
      [3.6, 17, -11.0],
      [-3.6, 20, 1.1],
      [-13.0, 11, 3.5],
      [-22.6, 11, -2.3],
    ],
    0.19,
    [2.1, -0.6],
    false,
  ],
  // centreLightWell
  [
    [
      [-3.6, 32.6, -7.4],
      [4.4, 31, -9.4],
      [8.8, 32, -3.4],
      [7.6, 33, 5.4],
      [1, 33.2, 8],
      [-4.2, 33, 2.6],
    ],
    9.5,
    [0.5, -0.8],
    true,
  ],
  // eastLightWell
  [
    [
      [8.6, 31.6, 12.6],
      [15.6, 31, 14.2],
      [16.2, 32, 21],
      [12.8, 32.2, 28],
      [4.2, 32.6, 29],
      [2.6, 31.6, 23.4],
    ],
    0.1,
    [-0.6, -1.2],
    true,
  ],
  // middle terrace, the open deck between the sails
  [
    [
      [-12.6, 23.2, 3.4],
      [-6.8, 23.2, -9.6],
      [4.2, 23.2, -16.2],
      [13.2, 23.2, -13.4],
      [17.4, 23.2, 1.6],
      [15.8, 23.2, 14.6],
      [2.6, 23.2, 20.2],
      [-8.2, 23.2, 15.8],
    ],
    0.19,
    [0.8, -0.8],
    false,
  ],
  // eastIceberg
  [
    [
      [9.2, 26, -9.9],
      [24.8, 27, -12.7],
      [45.1, 29, -5.1],
      [54.7, 30, 8.2],
      [49.7, 22, 15.3],
      [36.3, 17, 25.1],
      [20.1, 17, 22.7],
      [15.1, 20, 9.0],
    ],
    -4.1,
    [2.5, -2.4],
    false,
  ],
  // bow
  [
    [
      [45.5, 20, -1.9],
      [59.1, 27, -4.1],
      [69.4, 26, 2.8],
      [72.7, 19, 13.3],
      [64.7, 12, 18.8],
      [50.0, 9, 18.4],
    ],
    -4.2,
    [-2.1, -1.9],
    false,
  ],
];

function triangle(out, slot, a, b, c, tint) {
  out.addTriangle(
    slot,
    'palette:#ffffff',
    [a, b, c],
    normalFor(a, b, c),
    [a, b, c].map(([x, y, z]) => [x + 0.31 * z, y + 0.67 * z]),
    tint,
  );
}

function face(out, slot, a, b, c, d, tint) {
  triangle(out, slot, a, b, c, tint);
  triangle(out, slot, a, c, d, tint);
}

function between(a, b, t) {
  return a.map((v, i) => v + (b[i] - v) * t);
}

// Interpolate through the surveyed-plan silhouette controls. The two curved
// sides change slope at the fold, as in the built glass and timber assembly.
function arch([a, mid, b], t) {
  return a.map(
    (v, i) => (1 - t) * (1 - 2 * t) * v + 4 * t * (1 - t) * mid[i] + t * (2 * t - 1) * b[i],
  );
}

/** A smooth surface through the surveyed heights, by Catmull-Rom splines along and across. */
function surveyed(rows, u, v) {
  const spline = (a, b, c, d, t) =>
    a.map(
      (p, i) =>
        b[i] +
        0.5 *
          t *
          (c[i] - p + t * (2 * p - 5 * b[i] + 4 * c[i] - d[i] + t * (3 * (b[i] - c[i]) + d[i] - p))),
    );
  const at = (list, t) => {
    const k = Math.min(list.length - 1.000001, t * (list.length - 1));
    const i = Math.floor(k);
    const pick = (n) => list[Math.max(0, Math.min(list.length - 1, n))];
    return spline(pick(i - 1), pick(i), pick(i + 1), pick(i + 2), k - i);
  };
  const across = rows.map((row) =>
    at(
      Array.from({ length: row.length / 3 }, (_, i) => row.slice(3 * i, 3 * i + 3)),
      u,
    ),
  );
  return at(across, v);
}

function sail(out, detail, rows, index) {
  const [across, rising] = [
    [4, 4],
    [5, 4],
    [10, 8],
    [18, 14],
  ][detail];
  function point(u, v) {
    if (index < 3) return surveyed(rows, u, v);
    const [foot, fold, rim] = rows.map((row) => arch(row, u));
    const left = v <= 0.5;
    const t = left ? 2 * v : 2 * v - 1;
    const p = left ? between(foot, fold, t) : between(fold, rim, t);
    const bow = Math.sin(Math.PI * t) * Math.sin(Math.PI * u);
    p[1] += (left ? 0.55 : 0.85) * bow;
    p[2] += (left ? 0.65 : 1.3) * bow;
    return p;
  }
  const sheet = Array.from({ length: rising + 1 }, (_, j) =>
    Array.from({ length: across + 1 }, (_, i) => point(i / across, j / rising)),
  );

  const slot = index < 3 ? 'frit' : 'clear';
  for (let j = 0; j < rising; j++) {
    for (let i = 0; i < across; i++) {
      face(
        out,
        slot,
        sheet[j][i],
        sheet[j][i + 1],
        sheet[j + 1][i + 1],
        sheet[j + 1][i],
        glassTints[(index + Math.floor(i / 3) + Math.floor(j / 4)) % glassTints.length],
      );
    }
  }
  if (detail === 0) return;

  for (let i = 0; i < across; i++) {
    beam(out, 'metal', sheet[rising][i], sheet[rising][i + 1], 0.15, 0.17, silver);
    if (detail < 2) continue;
    for (let j = 1; j < rising; j += detail === 3 ? 1 : 3) {
      beam(out, 'metal', sheet[j][i], sheet[j][i + 1], 0.085, 0.085, silver);
    }
  }
  for (const i of [0, across]) {
    for (let j = 0; j < rising; j++) {
      beam(out, 'timber', sheet[j][i], sheet[j + 1][i], 0.36, 0.52, wood);
    }
  }
  const roof = index < 3;
  for (const u of roof && detail === 3 ? [0.18, 0.42, 0.66, 0.88] : [0.22, 0.74]) {
    const join = point(u, roof ? 0.86 : 0.72);
    const foot = point(u, roof ? 0.45 : 0.1);
    // The struts of the roof sails stand on the galleries below, the others beside their foot.
    const hinge = roof
      ? [foot[0], 20.5, foot[2]]
      : [
          foot[0] - 1.4,
          Math.max(-3.3, foot[1] - 3.9),
          foot[2] + (index >= 8 ? 3.3 : -3.5),
        ];
    beam(out, 'metal', hinge, join, 0.31, 0.44, column);
    if (detail >= 2) {
      const branch = [hinge[0] - 1.55, hinge[1], hinge[2] + 2.8];
      beam(out, 'metal', branch, between(hinge, join, 0.58), 0.23, 0.33, column);
      for (let j = 0; j < rising; j++) {
        beam(out, 'timber', point(u, j / rising), point(u, (j + 1) / rising), 0.25, 0.42, wood);
      }
    }
  }
}

function gallery(out, detail, points, bottom, footOffset, lightWell) {
  const center = points.reduce((p, q) => p.map((v, i) => v + q[i] / points.length), [0, 0, 0]);
  const inner = (p) => [
    p[0] * 0.73 + center[0] * 0.27,
    center[1] - 1.38,
    p[2] * 0.73 + center[2] * 0.27,
  ];
  const foot = (p) => [p[0] + footOffset[0], bottom, p[2] + footOffset[1]];
  for (let i = 0; i < points.length; i++) {
    const a = points[i],
      b = points[(i + 1) % points.length];
    face(out, 'wall', foot(a), a, b, foot(b), ivory);
    if (lightWell) {
      face(out, 'wall', a, inner(a), inner(b), b, ivory);
      triangle(out, 'window', center, inner(b), inner(a), skylight);
    } else triangle(out, 'wall', center, b, a, ivory);
    if (detail < (lightWell ? 3 : 2)) continue;
    for (const t of [0.28, 0.49, 0.7]) {
      const p = between(foot(a), a, t),
        q = between(foot(b), b, t);
      beam(out, 'metal', p, q, 0.035, 0.035, lime);
    }
  }
}

function lobby(out, detail, x0, x1, z0, faceZ, height) {
  const [near, far] = [Math.min(z0, faceZ), Math.max(z0, faceZ)];
  const north = faceZ < z0;
  const sill = north ? 0.295 : 0.035;
  box(out, 'window', [x0, sill, near], [x1, height, far], dark);
  box(
    out,
    'wall',
    [x0 - 0.55, height - 0.02, near - 0.5],
    [x1 + 0.55, height + 0.52, far + 0.5],
    ivory,
  );
  if (detail === 0) return;
  const front = faceZ + Math.sign(faceZ - z0) * 0.025;
  const n = detail === 1 ? 5 : 12;
  for (let i = 0; i <= n; i++) {
    const x = x0 + (x1 - x0) * (i / n);
    beam(out, 'metal', [x, sill, front], [x, height, front], 0.11, 0.12, silver);
  }
  beam(out, 'metal', [x0, 2.58, front], [x1, 2.58, front], 0.1, 0.1, silver);
  if (detail < 2) return;
  const mid = (x0 + x1) / 2,
    edge = front + (north ? -0.085 : 0.085);
  box(
    out,
    'window',
    [mid - 2.15, sill + 0.04, Math.min(front, edge)],
    [mid + 2.15, 2.49, Math.max(front, edge)],
    doorGlass,
  );
  for (const x of [mid - 2.15, mid, mid + 2.15]) {
    beam(out, 'metal', [x, sill + 0.015, edge], [x, 2.49, edge], 0.075, 0.07, silver);
  }
  for (const x of [mid - 0.18, mid + 0.18]) {
    beam(out, 'metal', [x, 0.97, edge], [x, 1.31, edge], 0.04, 0.04, silver);
  }
}

function terraceEdge(out, slot, line, bottom, top, tint) {
  const p = (v, y) => [v[0], y, v[1]];
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1],
      b = line[i];
    face(out, slot, p(a, bottom), p(b, bottom), p(b, top), p(a, top), tint);
  }
}

const cascadeStations = [
  [84, -4.8, 1.6, 30.95],
  [89, -4.63, 2.8, 31.05],
  [95, -3.83, 3.7, 31.18],
  [100, -3.18, 4.5, 31.25],
  [105, -2.24, 5.3, 31.32],
  [110, -1.57, 6.1, 29.6],
  [116, -1.17, 7.15, 28.7],
  [122, -0.75, 8.15, 29.2],
  [129.6, -0.11, 9.2, 31.0],
];
const wetSlate = ['5a6268', '5c646b', '5b666b'].map(rgb);

function cascade(out, detail) {
  const row = ([x, y, near, far], t) => [
    x,
    y - 0.04 * Math.sin(Math.PI * t),
    near + (far - near) * t,
  ];
  if (detail < 2) {
    for (let i = 1; i < cascadeStations.length; i++) {
      const a = cascadeStations[i - 1],
        b = cascadeStations[i];
      face(out, 'chute', row(a, 0), row(a, 1), row(b, 1), row(b, 0), wetSlate[i % 3]);
    }
    return;
  }
  // Wide slate treads, the water breaking white over every lip.
  const treads = detail === 3 ? 28 : 14;
  const station = (t) => {
    const k = Math.min(cascadeStations.length - 1.000001, t * (cascadeStations.length - 1));
    const i = Math.floor(k);
    return between(cascadeStations[i], cascadeStations[i + 1], k - i);
  };
  for (let i = 0; i < treads; i++) {
    const a = station(i / treads);
    const b = station((i + 1) / treads);
    const low = (s, y) => [s[0], y, s[2], s[3]];
    const [near, far] = [low(a, a[1]), low(b, a[1])];
    face(out, 'chute', row(near, 0), row(near, 1), row(far, 1), row(far, 0), wetSlate[i % 3]);
    face(out, 'chute', row(far, 0), row(far, 1), row(b, 1), row(b, 0), rgb('363c40'));
    const lip = low(b, b[1] + 0.03);
    const edge = [b[0] + 0.32, b[1] + 0.03, b[2], b[3]];
    const [from, to] = [0.04 + 0.11 * (i % 4), 0.62 + 0.09 * ((i * 3) % 5)];
    face(out, 'chute', row(lip, from), row(lip, to), row(edge, to), row(edge, from), rgb('b9c4ca'));
  }
}

const avenueApron = [
  [-18.6, 20.5],
  [-9.8, 27.2],
  [-0.5, 29.8],
  [42, 30.2],
  [58.6, 30.8],
  [78.7, 31.2],
  [90.8, 29.9],
  [125.2, 29.6],
  [139.5, 37.3],
  [105.1, 39.7],
  [47.8, 39.2],
  [19, 38.9],
  [-1.3, 39.1],
  [-11.7, 38.2],
  [-22, 29.4],
  [-41.9, 14.7],
  [-61.9, 0],
  [-80.8, -15.1],
  [-77.7, -18.1],
  [-58.5, -4.5],
  [-39.5, 9.5],
  [-24.1, 20.6],
];
const gardenCourt = [
  [-6.6, -23.8],
  [8.9, -23.7],
  [14.8, -23.2],
  [29.3, -25.8],
  [34.7, -35],
  [31.6, -39],
  [23.8, -38.8],
  [15.5, -38.0],
  [13.15, -42.6],
  [9.3, -42.7],
  [7.3, -39.8],
  [6.0, -37.2],
  [-0.6, -34.8],
  [-6.2, -30.3],
];
const eastRim = [
  [71.5, -7.7],
  [91.3, -1.3],
  [106.8, 0.6],
  [130.6, 5.5],
  [130, 9.1],
  [105.8, 4],
  [83.7, 1.4],
  [70.9, -2.2],
];
const westRim = [
  [-55.1, -55],
  [-61.6, -46],
  [-74.2, -22.8],
  [-77.9, -18.9],
  [-64.9, -10.2],
  [-60.1, -12.3],
  [-68.5, -18.6],
  [-59.5, -36.4],
  [-54.9, -44.9],
  [-49.8, -49.9],
];

function pavedCourt(out, vertices, surface) {
  const ids = earcut(vertices.flat(), [], 2);
  const points = vertices.map(([x, z]) => [x, surface(x, z), z]);
  for (let i = 0; i < ids.length; i += 3) {
    const [a, b, c] = [points[ids[i]], points[ids[i + 1]], points[ids[i + 2]]];
    triangle(out, 'paving', a, c, b, warmStone);
  }
  for (let i = 0; i < points.length; i++) {
    const a = points[i],
      b = points[(i + 1) % points.length];
    const bottom = ([x, y, z]) => [x, y - 0.52, z];
    face(out, 'paving', a, b, bottom(b), bottom(a), warmStone);
  }
}

function ground(out, detail) {
  prism(
    out,
    'paving',
    [
      [-18, 19],
      [3, 19],
      [4.8, 28.7],
      [-8, 29],
      [-18.6, 26],
    ],
    -0.47,
    0.035,
    warmStone,
  );
  pavedCourt(
    out,
    avenueApron,
    (x, z) => 0.035 + 0.0011 * Math.max(0, x) - 0.009 * Math.max(0, z - 31),
  );
  pavedCourt(out, gardenCourt, (x, z) => 0.295 - 0.0042 * Math.max(0, -z - 24));
  pavedCourt(out, westRim, () => 0.28);
  pavedCourt(out, eastRim, (x) => 0.18 + 0.002 * (x - 71));
  // Lower exterior plinth exposed beside the two water courts. The open
  // entrance terraces above it remain separate from the planted park paths.
  prism(
    out,
    'wall',
    [
      [-54, -42],
      [-22, -27],
      [-28, -7],
      [-54, -13],
      [-60, -26],
    ],
    -6.8,
    0.27,
    ivory,
  );
  prism(
    out,
    'wall',
    [
      [-30, -22],
      [13, -17],
      [15, 10],
      [8, 19],
      [-24, 13],
    ],
    -5.9,
    0.2,
    ivory,
  );
  prism(
    out,
    'wall',
    [
      [10, -15],
      [65, -7],
      [70, 15],
      [48, 29],
      [18, 22],
    ],
    -5.25,
    0.31,
    ivory,
  );
  lobby(out, detail, -15.1, -2.1, 15.5, 24.7, 7.4);
  lobby(out, detail, -1.8, 8.2, -15.7, -24.2, 6.8);
  terraceEdge(
    out,
    'wall',
    [
      [-56.7, -52.0],
      [-65.5, -36],
      [-76.8, -19],
      [-65.0, -11.0],
      [-58.3, -15.5],
    ],
    0.26,
    -6.7,
    ivory,
  );
  terraceEdge(
    out,
    'wall',
    [
      [70.9, -2.2],
      [83.7, 1.4],
      [105.8, 4.0],
      [130.0, 9.1],
    ],
    -4.9,
    0.2,
    ivory,
  );
  terraceEdge(
    out,
    'wall',
    [
      [129.6, 31.2],
      [105.2, 30.8],
      [74.8, 28.2],
    ],
    -4.9,
    0.16,
    ivory,
  );
  cascade(out, detail);
  if (detail === 0) return;
  for (const [x, z, h, w] of [
    [-38, -15, 11.6, 9.7],
    [-1, -3, 15.35, 9.1],
    [18, -7, 18.4, 9.2],
  ]) {
    box(out, 'paving', [x, h - 0.56, z], [x + w, h, z + 6.0], warmStone);
    beam(out, 'metal', [x, h + 0.9, z + 6], [x + w, h + 0.9, z + 6], 0.07, 0.085, silver);
  }
}

function museum(out, detail) {
  ground(out, detail);
  for (let i = 0; i < masses.length; i++) {
    const [points, y, offset, lightWell] = masses[i];
    gallery(out, detail, points, y, offset, lightWell);
  }
  for (let i = 0; i < sails.length; i++) sail(out, detail, sails[i], i);
}

const made = (detail) =>
  layered(
    outward((out) => museum(out, detail), {
      open: ['clear', 'frit'],
      grade: -7,
      ...(detail ? {} : { maxTriangles: 1000 }),
    }),
    { over: ['paving', 'chute', 'wall', 'metal', 'timber', 'window'], grade: -6 },
  );
export const buildSkyline = made(0);
export const buildDistrict = made(1);
export const buildStreet = made(2);
export const buildCloseup = made(3);
