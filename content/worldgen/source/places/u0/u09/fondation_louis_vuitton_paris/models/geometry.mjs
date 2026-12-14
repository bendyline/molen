/** Glass sails, white galleries and the exterior courts of the Fondation. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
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
    baseColorFactor: [0.95, 0.98, 1, 0.73],
    roughness: 0.27,
    metallic: 0.14,
    doubleSided: true,
  },
  frit: {
    slot: 'window',
    localRef: 'palette:#e2e8e8',
    name: 'Pale fritted sail glazing',
    alphaMode: 'BLEND',
    baseColorFactor: [0.96, 0.98, 1, 0.87],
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

const sails = [
  // east roof
  [
    [
      [20.7, 10, 29.5],
      [52.4, 13, 26.5],
      [68.8, 11, 21.1],
    ],
    [
      [17.5, 28, 12.6],
      [46.9, 31, 11.5],
      [79.6, 29, 11.0],
    ],
    [
      [15.8, 36, -6.8],
      [49.0, 46, -14.9],
      [68.7, 40, -10.7],
    ],
  ],
  // central roof
  [
    [
      [-41.4, 6, -17.3],
      [-23.8, 12, 5.2],
      [-10.2, 14, 7.2],
    ],
    [
      [-33.3, 18, -24.3],
      [-13.4, 31, -7.9],
      [2.0, 29, -10.8],
    ],
    [
      [-21.6, 28, -40.1],
      [-4.2, 34, -27.9],
      [12.0, 28, -16.8],
    ],
  ],
  // west roof
  [
    [
      [-54.5, 5, -29.5],
      [-50.4, 7, -18.6],
      [-34.1, 13, -22.8],
    ],
    [
      [-56.9, 17, -41.3],
      [-44.9, 25, -36.5],
      [-25.8, 23, -30.0],
    ],
    [
      [-55.6, 28, -50.6],
      [-42.6, 35, -49.2],
      [-23.0, 25, -36.8],
    ],
  ],
  // west street sail
  [
    [
      [-53.8, 3, -18.5],
      [-46.7, 3, -7.7],
      [-40.4, 6, -4.7],
    ],
    [
      [-58.7, 11, -28.8],
      [-55.1, 19, -10.5],
      [-39.7, 15, 3.7],
    ],
    [
      [-57.2, 21, -34.5],
      [-49.6, 27, -17.7],
      [-32.7, 22, -4.5],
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
      [-42.8, 8, 0.3],
      [-31.9, 15, 13.6],
      [-15.3, 10, 24.6],
    ],
    [
      [-39.5, 15, -7.7],
      [-26.6, 24, 5.7],
      [-13.7, 16, 16.7],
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
      [-8.1, 14, 11.2],
      [-3.9, 15.5, 22.1],
      [-3.2, 9, 30.5],
    ],
    [
      [-11.1, 29, 4.5],
      [-4.5, 28, 13.2],
      [1.6, 15, 23.4],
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
      [40.1, 21, 29.3],
      [59.0, 19, 27.8],
    ],
    [
      [18.3, 21, 7.2],
      [36.2, 32, 16.9],
      [61.9, 29, 17.9],
    ],
  ],
  // far east sail
  [
    [
      [63.6, -1, 16.7],
      [73.4, -2.5, 14.8],
      [79.1, 6, 10.0],
    ],
    [
      [71.1, 12, 28.0],
      [79.3, 21, 25.0],
      [80.8, 24, 14.2],
    ],
    [
      [61.0, 32, 12.1],
      [76.2, 39, 7.8],
      [77.0, 36, 3.6],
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
      [-53.9, 12, -46.8],
      [-41.6, 19, -45.2],
      [-28.1, 18, -36.0],
    ],
    [
      [-48.7, 24, -47.8],
      [-37.3, 32, -42.1],
      [-25.4, 24, -32.0],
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
      [-35.2, 12, -34.6],
      [-26.8, 23, -28.7],
      [-11.6, 17, -21.2],
    ],
    [
      [-28.5, 21, -38.5],
      [-18.6, 31, -33.3],
      [-5.2, 25, -23.9],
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
      [8.8, 13, -20.2],
      [25.6, 19, -18.1],
      [39.8, 17, -12.9],
    ],
    [
      [11.9, 22, -20.8],
      [25.2, 32, -16.7],
      [40.3, 31, -8.8],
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
      [30.0, 17, -15.2],
      [53.1, 22, -10.8],
      [70.1, 17, -7.3],
    ],
    [
      [37.5, 25, -16.7],
      [54.9, 35, -16.0],
      [69.6, 30, -7.3],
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
      [-34.7, 22, -13.1],
      [-28.8, 26, -9.5],
      [-26.1, 26, -1.2],
      [-30.1, 23, 4.0],
      [-39.1, 23, 0.3],
      [-41.9, 24, -6.2],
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
      [0.2, 23, -11.4],
      [7.3, 24, -7.2],
      [9.6, 22, 2.5],
      [1.2, 21, 11.2],
      [-8.1, 21, 5.5],
      [-7.0, 22, -2.4],
    ],
    9.5,
    [0.5, -0.8],
    true,
  ],
  // eastLightWell
  [
    [
      [7.7, 24, 10.1],
      [18.1, 27, 11.3],
      [20.6, 23, 20.4],
      [13.8, 23, 27.6],
      [2.5, 21, 29.0],
      [-0.3, 23, 21.1],
    ],
    0.1,
    [-1.1, -3.6],
    true,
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

function sail(out, detail, rows, index) {
  const [across, rising] = [
    [4, 4],
    [5, 4],
    [10, 8],
    [17, 14],
  ][detail];
  function point(u, v) {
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
  for (const u of [0.22, 0.74]) {
    const join = point(u, 0.72);
    const foot = point(u, 0.1);
    const hinge = [
      foot[0] + (index < 3 ? 3.1 : -1.4),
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
      continue;
    }
    triangle(out, 'wall', center, b, a, ivory);
    if (detail < 2) continue;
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
  for (let i = 1; i < cascadeStations.length; i++) {
    const a = cascadeStations[i - 1],
      b = cascadeStations[i];
    face(out, 'chute', row(a, 0), row(a, 1), row(b, 1), row(b, 0), wetSlate[i % 3]);
    if (detail >= 2) {
      const lip = between(a, b, 0.97);
      const crest = (station, t) => row(station, t).map((v, j) => (j === 1 ? v + 0.024 : v));
      face(
        out,
        'chute',
        crest(lip, 0.025),
        crest(lip, 0.975),
        crest(b, 0.975),
        crest(b, 0.025),
        rgb('737b80'),
      );
    }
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

export const buildSkyline = (out) => museum(out, 0);
export const buildDistrict = (out) => museum(out, 1);
export const buildStreet = (out) => museum(out, 2);
export const buildCloseup = (out) => museum(out, 3);
