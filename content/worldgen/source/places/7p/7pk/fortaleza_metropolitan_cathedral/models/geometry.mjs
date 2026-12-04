import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { graph: 'stone_limestone_weathered', slot: 'wall', roughness: 0.88, metallic: 0 },
  trim: { graph: 'stone_limestone', slot: 'trim', roughness: 0.86, metallic: 0 },
  roof: { graph: 'stone_basalt', slot: 'roof', roughness: 0.86, metallic: 0 },
  foundation: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'stained lancet glazing',
    slot: 'window',
    roughness: 0.58,
    metallic: 0.03,
  },
};

const wall = [0.67, 0.656, 0.61];
const light = [0.78, 0.76, 0.69];
const base = [0.62, 0.62, 0.57];
const roof = [0.32, 0.36, 0.37];
const pane = [0.22, 0.3, 0.32];
const surround = [0.42, 0.43, 0.4];
const colorFor = (i) =>
  [
    [0.27, 0.35, 0.36],
    [0.37, 0.35, 0.25],
    [0.3, 0.38, 0.4],
    [0.43, 0.32, 0.25],
  ][i % 4];

function rectangle(y, x, z, halfX, halfZ) {
  return [
    [x - halfX, y, z + halfZ],
    [x + halfX, y, z + halfZ],
    [x + halfX, y, z - halfZ],
    [x - halfX, y, z - halfZ],
  ];
}

function neck(out, slot, x, z, layers, tint) {
  for (let l = 1; l < layers.length; l++) {
    const a = rectangle(layers[l - 1][0], x, z, layers[l - 1][1], layers[l - 1][2]);
    const b = rectangle(layers[l][0], x, z, layers[l][1], layers[l][2]);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      const corners = [a[i], a[j], b[j], b[i]];
      quad(out, slot, corners, normalFor(...corners.slice(0, 3)), tint);
    }
  }
}

function gable(out, x, z0, z1, half, eave, ridge) {
  const a = [x - half, eave, z1],
    b = [x, ridge, z1],
    c = [x + half, eave, z1];
  const d = [x - half, eave, z0],
    e = [x, ridge, z0],
    f = [x + half, eave, z0];
  for (const points of [
    [d, a, b, e],
    [b, c, f, e],
  ]) {
    quad(out, 'roof', points, normalFor(...points.slice(0, 3)), roof);
  }
  out.addTriangle(
    'stone',
    'palette:#ffffff',
    [a, c, b],
    [0, 0, 1],
    [
      [0, 0],
      [1, 0],
      [0.5, 1],
    ],
    wall,
  );
  out.addTriangle(
    'stone',
    'palette:#ffffff',
    [d, e, f],
    [0, 0, -1],
    [
      [0, 0],
      [0.5, 1],
      [1, 0],
    ],
    wall,
  );
}

function lancet(out, y0, spring, w, h, place, facing, tint = pane) {
  const half = w / 2;
  const outline = [
    [-half, y0],
    [half, y0],
    [half, spring],
    [half * 0.89, spring + h * 0.39],
    [half * 0.55, spring + h * 0.73],
    [0, spring + h],
    [-half * 0.55, spring + h * 0.73],
    [-half * 0.89, spring + h * 0.39],
    [-half, spring],
  ];
  const front = outline.map(([x, y]) => place(x, y));
  if (normalFor(...front.slice(0, 3)).reduce((sum, n, i) => sum + n * facing[i], 0) < 0)
    front.reverse();
  out.addConvexPolygon(
    'glass',
    'palette:#ffffff',
    front,
    facing,
    (p) => [p[1] / 4, (p[0] + p[2]) / 4],
    tint,
  );
}

function frontWindow(out, x, z, y, top, width, cap, detail) {
  lancet(
    out,
    y - 0.25,
    top + 0.14,
    width + 0.46,
    cap + 0.33,
    (dx, v) => [x + dx, v, z],
    [0, 0, 1],
    light,
  );
  lancet(out, y, top, width, cap, (dx, v) => [x + dx, v, z + 0.035], [0, 0, 1]);
  if (detail > 1)
    box(out, 'trim', [x - 0.1, y, z + 0.045], [x + 0.1, top + cap * 0.6, z + 0.15], surround);
}

function tower(out, x, detail) {
  const z = 34.8;
  box(out, 'stone', [x - 5.2, 1.8, 27.7], [x + 5.2, 45, 41.9], wall);
  neck(
    out,
    'trim',
    x,
    z,
    [
      [44.6, 5.45, 7.35],
      [46, 5.45, 7.35],
      [48, 4.3, 5.35],
    ],
    light,
  );
  box(out, 'stone', [x - 4.35, 46, 29.45], [x + 4.35, 56.25, 40.15], wall);
  neck(
    out,
    'trim',
    x,
    z,
    [
      [55.6, 4.6, 5.6],
      [56.65, 4.6, 5.6],
      [57.15, 3.8, 4.6],
    ],
    light,
  );
  neck(
    out,
    'stone',
    x,
    z,
    [
      [56.9, 3.75, 4.4],
      [64.1, 2.6, 2.95],
      [74.1, 0.28, 0.28],
      [75, 0.028, 0.028],
    ],
    light,
  );
  if (!detail) return;
  for (const dx of [-4.68, 4.68]) {
    neck(
      out,
      'trim',
      x + dx,
      41.93,
      [
        [2, 0.63, 0.67],
        [17, 0.63, 0.67],
        [38, 0.43, 0.5],
        [46, 0.31, 0.36],
      ],
      light,
    );
  }
  frontWindow(out, x, 42.02, 21, 28, 2.1, 2.7, detail);
  frontWindow(out, x, 42.03, 33, 40.5, 3.7, 2.1, detail);
  frontWindow(out, x, 40.22, 48.6, 52.4, 2.9, 1.9, detail);
  lancet(
    out,
    48.1,
    52.8,
    2.9,
    1.7,
    (dz, y) => [x - Math.sign(x) * 4.42, y, z + dz],
    [-Math.sign(x), 0, 0],
    pane,
  );
  lancet(
    out,
    48.1,
    52.8,
    2.9,
    1.7,
    (dz, y) => [x + Math.sign(x) * 4.42, y, z + dz],
    [Math.sign(x), 0, 0],
    pane,
  );
  for (const dx of [-3.2, 3.2])
    for (const dz of [-4.0, 4.0]) {
      neck(
        out,
        'trim',
        x + dx,
        z + dz,
        [
          [54.8, 0.53, 0.53],
          [57, 0.46, 0.46],
          [61.1, 0.13, 0.13],
        ],
        light,
      );
    }
}

function body(out, detail) {
  box(out, 'foundation', [-23, 0, -44], [23, 1.15, 46], base);
  box(out, 'stone', [-18.8, 1, -37.7], [18.8, 17.5, 29], wall);
  box(out, 'stone', [-11, 15, -37.8], [11, 25, 30.5], wall);
  gable(out, 0, -38.15, 31.6, 11.7, 24.6, 34.8);
  box(out, 'stone', [-21.8, 1, -19], [21.8, 21.2, -1.5], wall);
  for (const sign of [-1, 1]) {
    box(
      out,
      'roof',
      [Math.min(7.6 * sign, 22.3 * sign), 20.95, -19.45],
      [Math.max(7.6 * sign, 22.3 * sign), 22.18, -0.95],
      roof,
    );
  }
  box(out, 'stone', [-7.4, 24.1, -16.7], [7.4, 35.7, -3.8], wall);
  neck(
    out,
    'roof',
    0,
    -10.25,
    [
      [35.7, 7.55, 6.65],
      [39.75, 3.6, 3.05],
      [40.45, 0.12, 0.12],
    ],
    roof,
  );
  profile(
    out,
    [
      [1.05, 10.7, 7, 'stone', wall],
      [19.8, 10.7, 7, 'stone', wall],
      [20.4, 11.25, 7.3, 'trim', light],
      [27.1, 1.1, 1.4, 'roof', roof],
      [27.8, 0.1, 0.1, 'roof', roof],
    ],
    detail ? 12 : 7,
    [0, -36.9],
  );
  box(out, 'stone', [-9.4, 1.15, 27.5], [9.4, 30.3, 42.2], wall);
  gable(out, 0, 28.2, 42.29, 9.65, 30.1, 37.1);
  for (const x of [-14, 14]) tower(out, x, detail);
  const steps = detail ? 5 : 2;
  for (let i = 0; i < steps; i++) {
    const n = (i + 1) / steps;
    box(out, 'foundation', [-20 + n, 0, 40.1], [20 - n, 1.42 * n, 46 - 3.66 * n], base);
  }
  for (const x of [-12.9, 0, 12.9]) {
    const z = x === 0 ? 42.27 : 41.96;
    frontWindow(
      out,
      x,
      z,
      1.42,
      x === 0 ? 8.8 : 6.6,
      x === 0 ? 6.1 : 3.95,
      x === 0 ? 4.2 : 2.7,
      detail,
    );
  }
  if (!detail) return;
  for (const x of [-8.5, 8.5]) {
    neck(
      out,
      'trim',
      x,
      42.3,
      [
        [1.3, 0.51, 0.55],
        [15, 0.51, 0.55],
        [29.9, 0.3, 0.31],
        [35.4, 0.15, 0.14],
      ],
      light,
    );
  }
  box(out, 'trim', [-9.7, 15.7, 42.19], [9.7, 16.1, 42.91], light);
  for (const sign of [-1, 1]) {
    tube(out, 'trim', [sign * 8.86, 30.3, 42.35], [0, 36.88, 42.35], 0.14, light, 4);
    for (const x of [2.4, 5.3, 8]) {
      const center = sign * x;
      const top = 35.6 - x * 0.65;
      lancet(
        out,
        30.5,
        top - 0.73,
        0.93,
        0.7,
        (dx, y) => [center + dx, y, 42.29],
        [0, 0, 1],
        surround,
      );
    }
  }
  const roseY = 23.4,
    roseZ = 42.29,
    radius = 3.7,
    sides = detail === 2 ? 20 : 12;
  const rim = Array.from({ length: sides }, (_, i) => {
    const a = (Math.PI * 2 * i) / sides;
    return [radius * Math.cos(a), roseY + radius * Math.sin(a), roseZ];
  });
  out.addConvexPolygon(
    'glass',
    'palette:#ffffff',
    rim,
    [0, 0, 1],
    (p) => [p[0] * 0.15, p[1] * 0.15],
    surround,
  );
  for (let i = 0; i < sides; i++) {
    const a = rim[i],
      b = rim[(i + 1) % sides];
    const inset = ([x, y]) => [x * 0.84, roseY + (y - roseY) * 0.84, roseZ + 0.07];
    const av = inset(a),
      bv = inset(b),
      origin = [0, roseY, roseZ + 0.07];
    out.addTriangle(
      'glass',
      'palette:#ffffff',
      [origin, av, bv],
      [0, 0, 1],
      [
        [0.5, 0.5],
        [0, 0],
        [1, 0],
      ],
      colorFor(i),
    );
    if (i % 2 === 0) tube(out, 'trim', origin, av, 0.08, light, 4);
  }
  for (const sign of [-1, 1]) {
    for (const z of [-32, -24, 4, 12, 20]) {
      const x = sign * 18.87;
      lancet(out, 5.9, 11.65, 2.3, 2.75, (dz, y) => [x, y, z + dz], [sign, 0, 0], pane);
      box(
        out,
        'trim',
        [Math.min(x, x + sign * 0.7), 1.1, z + 2.6],
        [Math.max(x, x + sign * 0.7), 15.02, z + 3.52],
        light,
      );
    }
    for (const z of [-29, -21, 4.5, 13, 21]) {
      lancet(
        out,
        18.25,
        21.6,
        2.25,
        2.15,
        (dz, y) => [sign * 11.07, y, z + dz],
        [sign, 0, 0],
        pane,
      );
    }
  }
}

export const buildSkyline = (out) => body(out, 0);
export const buildDistrict = (out) => body(out, 1);
export const buildMaster = (out) => body(out, 2);
