/**
 * Frost Museum of Science, Miami: two tiled wings joined by open galleries, the planetarium sphere in
 * front of them, and the drip-shaped aquarium building with its membrane canopy behind a glazed strip
 * roof. Plan in metres on the map: x to the east, z to the south, y 0 is the published parking level,
 * 2.9 m above the sea. Outlines follow OpenStreetMap, heights a photograph of 2022 and the published
 * levels, roofs a public aerial picture.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  fan,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  tile: { graph: 'concrete_plain', slot: 'wall', roughness: 0.72 },
  white: { graph: 'concrete_plain', slot: 'wall', roughness: 0.8 },
  shell: { graph: 'concrete_plain', slot: 'wall', roughness: 0.68 },
  accent: { graph: 'metal_painted', slot: 'trim', roughness: 0.6, metallic: 0.05 },
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.92 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.86 },
  canopy: { graph: 'membrane', slot: 'roof', roughness: 0.6 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.5, metallic: 0.25 },
  plant: { localRef: 'palette:#ffffff', name: 'Roof planting', slot: 'roof', roughness: 1 },
  glass: { localRef: 'palette:#ffffff', name: 'Glazing', slot: 'window', roughness: 0.24 },
};
const C = {
  tile: rgb('cfd3d2'),
  white: rgb('dcdcd5'),
  band: rgb('d6d3ca'),
  slab: rgb('b9b7ae'),
  soffit: rgb('77756f'),
  shell: rgb('e4ded1'),
  seam: rgb('9a958b'),
  turquoise: rgb('7fbdb7'),
  turquoiseDark: rgb('4f8f8c'),
  navy: rgb('23293a'),
  planet: rgb('4a3f8f'),
  base: rgb('8f918d'),
  deck: rgb('bdbab1'),
  roof: rgb('d3d3cc'),
  box: rgb('dedcd4'),
  hull: rgb('dedfda'),
  joint: rgb('b4b7b3'),
  canopy: rgb('f0f0ec'),
  steel: rgb('b8bcbc'),
  plant: ['5d6f42', '6f7f4c', '4f6339', '7b7c50'].map(rgb),
  solar: rgb('33475f'),
  strip: rgb('9fbcbd'),
  dark: rgb('1f292d'),
  pane: rgb('3a5560'),
  shaft: rgb('38474c'),
  water: rgb('2b5f6c'),
  letters: rgb('1d2226'),
};
const FOOT = -4;
/** Main plaza level, the three gallery floors above it, the open top level and the roof terrace. */
const PLAZA = 3.7;
const FLOORS = [8.5, 12.2, 16.5, 20.1];
const ROOF = 24.7;
const SOFFIT = 23.6;
const WALL_TOP = 25.8;
/** The relief tiles are square cells of 1.2 m; the lowest row ends here. */
const CELL = 1.2;
const WALL_FOOT = WALL_TOP - 18 * CELL;

const A = [-41.36, -31.43];
const at = (s, t) => [A[0] + 0.905 * s + 0.4256 * t, A[1] - 0.4256 * s + 0.905 * t];
const NE = [11.33, -56.21];
const SE = [22.16, -32.95];
const WN = [-71.03, 15.83];
const WS = [-70.29, 46.11];
const WE = [-45.77, 49.08];
/** Edge of the galleries, bending round the sphere from the north wing to the west wing. */
const CURVE = [
  [-41.2, -23],
  [-40.97, -8.86],
  [-41.45, -5.42],
  [-42.43, -2.22],
  [-44.24, 0.71],
  [-46.37, 3.39],
  [-49.25, 5.24],
  [-53.02, 7.47],
  [-63.75, 12.52],
  WN,
];
/** The other side of the bridge between the wings, from north to south. */
const INNER = [
  [-36.37, -6.57],
  [-37.93, -5.44],
  [-37.31, -4.45],
  [-39.18, -1.77],
  [-40.82, 1.13],
  [-42.43, 4.39],
  [-43.67, 6.99],
  [-44.08, 8.44],
  [-46.02, 7.57],
];
const NORTH = [A, [-41.2, -23], [-37.25, -23], INNER[0], [-33.31, -8.41], [18.49, -31.33], SE, NE];
const WEST = [[-46.5, 9.2], [-46.4, 17.84], WE, WS, [-70.92, 20.2]];
const AQUARIUM = [
  [21.5, -24.9],
  [-29.29, -0.66],
  [-31.85, 0.69],
  [-33.66, 2.04],
  [-35.4, 4.01],
  [-36.94, 6.84],
  [-37.78, 9.13],
  [-38.2, 11.26],
  [-38.23, 14.14],
  [-37.87, 34.72],
  [-37.25, 36.84],
  [-36.09, 39.12],
  [-34.61, 41.21],
  [-31.73, 43.64],
  [-27.86, 44.98],
  [-24.88, 44.98],
  [-22.91, 44.67],
  [-1.89, 35.31],
  [2.51, 31.53],
  [4.59, 28.68],
  [30.25, -8.91],
  [31.46, -11.28],
  [32.52, -14.71],
  [32.71, -16.22],
  [32.46, -24.31],
  [31.32, -26.8],
  [29.7, -27.69],
  [27.13, -27.52],
];
/** Fewer corners for the farthest level. */
const every = (ring, keep) => ring.filter((_, i) => keep.includes(i));
const FAR_CURVE = every(CURVE, [0, 1, 3, 5, 7, 9]);
const FAR_INNER = every(INNER, [0, 4, 7, 8]);
const FAR_AQUARIUM = every(AQUARIUM, [0, 1, 4, 7, 9, 11, 13, 15, 17, 19, 20, 23, 25]);
const SPHERE = { x: -58.2, z: -9.1, y: 7.9, r: 13.4 };
const TANK = [-17.2, 17.8];

const inset = (ring, d) => {
  const r = outwardRing(ring);
  return r.map((p, i) => {
    const a = r[(i + r.length - 1) % r.length];
    const b = r[(i + 1) % r.length];
    const u = wallFace(a, p).normal;
    const v = wallFace(p, b).normal;
    const k = d / Math.max(0.35, 1 + u[0] * v[0] + u[1] * v[1]);
    return [p[0] - (u[0] + v[0]) * k, p[1] - (u[1] + v[1]) * k];
  });
};
/** A strip along an open line, `thick` deep to the inner side of its walls. */
const strip = (line, thick) => {
  const back = line.map((p, i) => {
    const u = wallFace(line[Math.max(0, i - 1)], line[Math.max(1, i)]).normal;
    const v = wallFace(
      line[Math.min(i, line.length - 2)],
      line[Math.min(i + 1, line.length - 1)],
    ).normal;
    const k = thick / (1 + u[0] * v[0] + u[1] * v[1]);
    return [p[0] - (u[0] + v[0]) * k, p[1] - (u[1] + v[1]) * k];
  });
  return [...line, ...back.reverse()];
};
const pieces = (ring, longest) =>
  ring.flatMap((p, i) => {
    const q = ring[(i + 1) % ring.length];
    const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / longest));
    return Array.from({ length: n }, (_, k) => [
      p[0] + ((q[0] - p[0]) * k) / n,
      p[1] + ((q[1] - p[1]) * k) / n,
    ]);
  });
const circle = (c, r, n, turn = 0) =>
  Array.from({ length: n }, (_, i) => {
    const a = turn + (i / n) * Math.PI * 2;
    return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
  });
const flat = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
const mix = (c, k) => c.map((v) => Math.min(1, v * k));

/** Window cells of the outer walls: row counted from the top, distance from the wall's own zero. */
const NORTH_WINDOWS = [
  [
    2,
    [
      14, 15.2, 16.4, 20.2, 21.3, 23.8, 28.7, 31.2, 32.4, 33.6, 34.8, 37.3, 40.8, 46.8, 48, 50.4,
      51.6,
    ],
  ],
  [3, [15.2, 19, 22.7, 23.8, 25.1, 28.7, 30, 32.4, 34.8, 37.3, 42.2, 46.8]],
  [5, [5.1, 16.6, 20.2, 21.3, 22.7, 25.3, 28.8, 30.1, 32.6, 33.7, 37.5]],
  [6, [20.2, 22.8, 24, 25.3, 30.2, 31.5]],
  [12, [5.4]],
  [13, [5.4]],
];
const WEST_ROWS = [18.9, 20.1, 21.4];
const WEST_MID = [23.9, 25.2, 26.3, 27.5];
const WEST_LOW = [34.8, 36.1, 38.5, 39.9];
const WEST_END = [42.1, 43.4, 44.8];
const WEST_WINDOWS = [
  [2, [...WEST_ROWS, ...WEST_MID, 33.6, 34.9, 38.5, 39.9, ...WEST_END]],
  [3, [...WEST_ROWS, ...WEST_MID, 33.6, 34.9, 38.5, 39.9, ...WEST_END]],
  [5, [...WEST_ROWS, ...WEST_MID, ...WEST_LOW, ...WEST_END]],
  [6, [...WEST_ROWS, ...WEST_MID, ...WEST_LOW, ...WEST_END]],
  [9, [18.9, 20.1, ...WEST_LOW, 42.1, 44.8]],
  [10, [18.9, 20.1]],
  [13, [21.4, 22.7, ...WEST_MID, ...WEST_LOW]],
  [14, [21.4, 22.7, ...WEST_MID]],
  [15, [18.9, 20.1, 21.4, 22.7, ...WEST_MID]],
  [16, [18.9, 20.1, 21.4, 22.7, ...WEST_MID, 31.1, 32.5, ...WEST_LOW]],
  [17, [21.4, 22.7, ...WEST_MID, 31.1, 32.5, ...WEST_LOW]],
].map(([row, z]) => [row, z.map((v) => v - WN[1])]);

/** One outer wall of relief tiles; `windows` lists cells by row and distance along the wall. */
function tiled(out, a, b, windows, level) {
  const W = wallFace(a, b);
  const D = 0.03;
  if (level < 2) {
    if (!level) return;
    for (const [row, list] of windows) {
      const cells = list.slice().sort((p, q) => p - q);
      const y1 = WALL_TOP - row * CELL - 0.12;
      let from = cells[0];
      cells.forEach((u, i) => {
        if (i + 1 < cells.length && cells[i + 1] - u < 1.6) return;
        flat(out, 'glass', W, from - 0.45, u + 0.45, y1 - 0.95, y1, 0.05, mix(C.pane, 1.5));
        from = cells[i + 1];
      });
    }
    return;
  }
  const cols = Math.round(W.length / CELL);
  const w = W.length / cols;
  const open = new Set();
  for (const [row, list] of windows)
    for (const u of list) open.add(`${row}:${Math.max(0, Math.min(cols - 1, Math.floor(u / w)))}`);
  const step = level > 2 ? 1 : 2;
  const relief = (col, row, wide) => {
    const u0 = col * w;
    const u1 = Math.min(W.length, u0 + w * wide);
    const y1 = WALL_TOP - row * CELL;
    const y0 = y1 - CELL;
    const shade = 0.985 + ((col * 7 + row * 5) % 5) * 0.008;
    const color = mix(C.tile, shade);
    const top = W.P(u0 + (u1 - u0) * 0.62, y0 + CELL * 0.56, 0.05 + 0.08 * Math.min(wide, 1.4));
    const c = [W.P(u0, y0, D), W.P(u1, y0, D), W.P(u1, y1, D), W.P(u0, y1, D)];
    for (let k = 0; k < 4; k++) tri(out, 'tile', c[k], c[(k + 1) % 4], top, color);
  };
  const window = (col, row) => {
    const u0 = col * w;
    const y0 = WALL_TOP - (row + 1) * CELL;
    flat(out, 'tile', W, u0, u0 + w, y0, y0 + CELL, D, C.tile);
    const P = (u, y, d) => W.P(u0 + u * w, y0 + y * CELL, d);
    const dark = level > 2 ? C.dark : C.pane;
    quad4(
      out,
      'glass',
      P(0.42, 0.12, 0.07),
      P(0.8, 0.12, 0.07),
      P(0.95, 0.5, 0.07),
      P(0.6, 0.5, 0.07),
      dark,
    );
    quad4(
      out,
      'glass',
      P(0.6, 0.5, 0.07),
      P(0.95, 0.5, 0.07),
      P(0.8, 0.88, 0.07),
      P(0.42, 0.88, 0.07),
      dark,
    );
    if (level > 2) {
      tri(out, 'tile', P(0.05, 0.02, D), P(0.42, 0.12, 0.17), P(0.05, 0.98, D), C.tile);
      quad4(
        out,
        'tile',
        P(0.42, 0.12, 0.17),
        P(0.6, 0.5, 0.17),
        P(0.42, 0.88, 0.17),
        P(0.05, 0.98, D),
        C.tile,
      );
    }
  };
  for (let row = 0; row < 18; row++)
    for (let col = 0; col < cols; col += step) {
      const pair = Array.from({ length: Math.min(step, cols - col) }, (_, i) => col + i);
      if (!pair.some((c) => open.has(`${row}:${c}`))) relief(col, row, pair.length);
      else
        for (const c of pair)
          if (open.has(`${row}:${c}`)) window(c, row);
          else relief(c, row, 1);
    }
}

/** Outer shell of both wings, roof terrace, plinth, parapets and the walls behind the galleries. */
function wings(out, level) {
  for (const ring of [NORTH, level ? WEST : [...WEST.slice(0, 4), WN]])
    extrude(out, 'white', ring, PLAZA, SOFFIT, C.white, { top: false });
  const [curve, inner] = level ? [CURVE, INNER] : [FAR_CURVE, FAR_INNER];
  const roof = [
    A,
    ...curve,
    WS,
    WE,
    [-46.43, 16.65],
    [-46.51, 12.08],
    ...inner.slice().reverse(),
    [-33.31, -8.41],
    [18.49, -31.33],
    SE,
    NE,
  ];
  extrude(out, 'white', roof, SOFFIT, ROOF, level ? C.slab : C.tile, {
    bottom: true,
    topSlot: 'roof',
    topColor: C.roof,
  });
  // The tiled walls rise above the terrace as its parapet.
  const walls = [
    [SE, NE, []],
    [NE, A, NORTH_WINDOWS.map(([row, s]) => [row, s.map((v) => 58.23 - v)])],
    [WN, WS, WEST_WINDOWS],
    [
      WS,
      WE,
      [
        [2, [3.4, 4.6, 12.2, 13.4]],
        [5, [6, 7.2, 8.4, 17]],
        [9, [3.4, 4.6, 14.6]],
        [13, [8.4, 9.6]],
      ],
    ],
  ];
  for (const [a, b, windows] of walls) {
    const W = wallFace(a, b);
    fbox(out, 'tile', W, 0, W.length, ROOF, WALL_TOP, -0.45, 0, C.tile);
    if (level) flat(out, 'tile', W, 0, W.length, WALL_FOOT, ROOF, 0.012, C.tile);
    tiled(out, a, b, windows, level);
  }
  // End wall of the west wing beside the galleries, and the turquoise edges the tiles stop at.
  if (level)
    extrude(out, 'accent', strip([WN, [-70.92, 20.2]], 0.5), PLAZA, SOFFIT, C.turquoise, {
      top: false,
    });
  if (level) {
    const back = wallFace([-37.25, -23], INNER[0]);
    flat(out, 'accent', back, 0, back.length, PLAZA, SOFFIT, 0.05, C.turquoise);
    const side = wallFace([-41.2, -23], [-37.25, -23]);
    flat(out, 'accent', side, 0, side.length, PLAZA, SOFFIT, 0.05, C.turquoise);
    const far = wallFace([-46.5, 9.2], [-70.92, 20.2]);
    FLOORS.concat(PLAZA).forEach((y) => {
      const top = y === FLOORS[3] ? SOFFIT : y + 3.4;
      flat(out, 'glass', far, 1, far.length - 0.6, y + 0.05, top, 0.05, C.dark);
      if (level > 1)
        for (let u = 1; u < far.length - 1; u += 3.6)
          fbox(
            out,
            'accent',
            far,
            u,
            u + (((u / 3.6) | 0) % 3 ? 0.18 : 1.5),
            y + 0.02,
            top,
            0.02,
            0.12,
            C.turquoise,
          );
    });
    for (const y of [PLAZA, ...FLOORS])
      for (const u of level > 1 ? [0.7, 9.2] : [0.7]) {
        flat(out, 'glass', back, u, u + 1.5, y + 0.03, y + 2.3, 0.1, C.dark);
        if (level > 2)
          fbox(out, 'accent', back, u - 0.1, u, y, y + 2.4, 0.05, 0.14, C.turquoiseDark);
      }
  }
  // Dark banner with the blue planet at the corner of the north wing.
  const end = wallFace(A, [-41.2, -23]);
  flat(out, 'accent', end, 0.05, end.length, WALL_FOOT, SOFFIT, 0.05, C.turquoise);
  flat(out, 'accent', end, 0.35, 6.75, 8.4, SOFFIT - 0.1, 0.1, C.navy);
  if (level) {
    const disc = [];
    const n = level > 1 ? 18 : 10;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      disc.push(end.P(3.45 + 2.62 * Math.cos(a), 11.1 + 2.62 * Math.sin(a), 0.14));
    }
    fan(out, 'accent', disc, C.planet);
  }
  if (level > 1) letters(out);
}

/** The name on the north wall, as strokes in a box of 1 by 1. */
const LETTERS = {
  F: [
    [0, 0, 0.26, 1],
    [0.26, 0.8, 1, 1],
    [0.26, 0.42, 0.85, 0.6],
  ],
  R: [
    [0, 0, 0.26, 1],
    [0.26, 0.82, 0.9, 1],
    [0.26, 0.4, 0.9, 0.57],
    [0.7, 0.57, 1, 0.82],
    [0.68, 0, 0.98, 0.4],
  ],
  O: [
    [0, 0.1, 0.26, 0.9],
    [0.74, 0.1, 1, 0.9],
    [0.1, 0, 0.9, 0.18],
    [0.1, 0.82, 0.9, 1],
  ],
  S: [
    [0.02, 0.82, 0.95, 1],
    [0, 0.5, 0.27, 0.82],
    [0.05, 0.42, 0.95, 0.58],
    [0.73, 0.18, 1, 0.5],
    [0.04, 0, 0.96, 0.18],
  ],
  T: [
    [0, 0.8, 1, 1],
    [0.37, 0, 0.63, 0.8],
  ],
  C: [
    [0, 0.1, 0.26, 0.9],
    [0.1, 0, 0.98, 0.18],
    [0.1, 0.82, 0.98, 1],
  ],
  I: [[0.3, 0, 0.7, 1]],
  E: [
    [0, 0, 0.26, 1],
    [0.26, 0.82, 0.98, 1],
    [0.26, 0.42, 0.86, 0.59],
    [0.26, 0, 0.98, 0.18],
  ],
  N: [
    [0, 0, 0.25, 1],
    [0.75, 0, 1, 1],
    [0.25, 0.5, 0.5, 0.92],
    [0.5, 0.08, 0.75, 0.5],
  ],
};
function letters(out) {
  const W = wallFace(NE, A);
  let u = 0.5;
  for (const c of 'FROST SCIENCE') {
    if (c === ' ') {
      u += 0.5;
      continue;
    }
    const w = c === 'I' ? 0.42 : 0.74;
    for (const [a, b, p, q] of LETTERS[c])
      flat(out, 'trim', W, u + a * w, u + p * w, 24.1 + b * 1.25, 24.1 + q * 1.25, 0.3, C.letters);
    u += w + 0.14;
  }
}

/** Four open floors with solid white parapets that bend round the sphere. */
function galleries(out, level) {
  const [curve, inner] = level ? [CURVE, INNER] : [FAR_CURVE, FAR_INNER];
  const edge = strip(curve, 0.2).slice(curve.length).reverse();
  const back = strip(inner.slice().reverse(), 0.1).slice(inner.length).reverse();
  const floor = [...edge, [-70.92, 20.2], [-46.5, 9.2], ...back, [-37.25, -23]];
  for (const y of FLOORS) {
    if (level) extrude(out, 'white', floor, y - 0.5, y, C.slab, { bottom: true });
    extrude(out, 'white', strip(curve, 0.3), y - 0.9, y + 1.1, C.band, {
      bottom: true,
      top: level > 0,
    });
    if (level)
      extrude(out, 'white', strip(INNER.slice().reverse(), 0.2), y - 0.5, y + 1.1, C.band, {
        bottom: true,
      });
  }
  if (!level) return;
  const posts = [
    [-39.9, -14.6],
    [-40.3, -5.9],
    [-42.9, 0.8],
    [-48, 5.7],
    [-55.6, 9.9],
    [-63.2, 13.5],
  ];
  for (const [x, z] of posts)
    lathe(
      out,
      'white',
      [x, z],
      [
        [PLAZA, 0.34, 0.34],
        [SOFFIT, 0.34, 0.34],
      ],
      level > 1 ? 10 : 5,
      C.band,
      { capTop: false },
    );
  // Recessed underside of the roof edge and the railing on it.
  if (level > 1) {
    const line = strip(CURVE, 0.12).slice(0, CURVE.length);
    for (let i = 0; i + 1 < line.length; i++) {
      const W = wallFace(line[i], line[i + 1]);
      fbox(out, 'trim', W, 0, W.length, ROOF + 1.02, ROOF + 1.08, -0.35, -0.29, C.steel, {
        bottom: true,
      });
      flat(out, 'glass', W, 0.05, W.length - 0.05, ROOF + 0.08, ROOF + 1, -0.32, C.strip);
      fbox(out, 'white', W, 0, W.length, ROOF - 0.42, ROOF + 0.06, -0.2, 0.16, C.band, {
        bottom: true,
      });
    }
  }
}

/** Precast sphere with 32 seams, standing in the ground. */
function sphere(out, level) {
  const { x, z, y, r } = SPHERE;
  const sides = [14, 32, 48, 96][level];
  const rows = [5, 9, 12, 30][level];
  const low = Math.asin((FOOT - y) / r);
  const layers = Array.from({ length: rows + 1 }, (_, i) => {
    const a = low + ((Math.PI / 2 - low) * i) / rows;
    const q = i === rows ? 0 : r * Math.cos(a);
    return [y + r * Math.sin(a), q, q];
  });
  lathe(out, 'shell', [x, z], layers, sides, C.shell);
  if (level < 2) return;
  const w = level > 2 ? 0.045 : 0.07;
  const R = level > 2 ? r + 0.04 : r + 0.05;
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * Math.PI * 2;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const P = (k, e) => {
      const b = low + ((Math.PI / 2 - low) * k) / rows;
      const q = R * Math.cos(b);
      return [x + q * c - e * s, y + R * Math.sin(b), z + q * s + e * c];
    };
    for (let k = Math.floor(rows * 0.2); k < rows - 1; k++)
      quad4(out, 'trim', P(k, w), P(k, -w), P(k + 1, -w), P(k + 1, w), C.seam);
  }
}

/** White drip-shaped aquarium building with an open top level under a thin roof. */
function aquarium(out, level) {
  const plan = level ? AQUARIUM : FAR_AQUARIUM;
  // Long walls in shorter pieces, because the leaning ones are twisted.
  const ring = pieces(outwardRing(plan), [99, 99, 12, 4][level]);
  // The published text likens the side view to a ship's bow: the point to the east leans out.
  const lean = (y) =>
    ring.map(([x, z]) => {
      const k = Math.max(0, (x + 20) / 52) * 0.1 * Math.max(0, 1 - (y - PLAZA) / 13);
      return [x - (x + 12) * k, z - (z - 8) * k];
    });
  const heights = [
    [PLAZA, 21.2],
    [PLAZA, 16.7, 21.2],
  ][level] ?? [PLAZA, 8, 12.4, 16.7, 21.2];
  for (let j = 0; j + 1 < heights.length; j++) {
    const [lo, hi] = [lean(heights[j]), lean(heights[j + 1])];
    for (let i = 0; i < ring.length; i++) {
      const n = (i + 1) % ring.length;
      const [a, b] = [lo[i], lo[n]].map((p) => [p[0], heights[j], p[1]]);
      const [d, c] = [hi[i], hi[n]].map((p) => [p[0], heights[j + 1], p[1]]);
      tri(out, 'white', a, b, c, C.hull);
      tri(out, 'white', a, c, d, C.hull);
    }
  }
  if (level > 1)
    for (const y of [8, 12.4, 16.7]) {
      const r = lean(y);
      r.forEach((p, i) => {
        const q = r[(i + 1) % r.length];
        const W = wallFace(p, q);
        if (W.length > 0.6) flat(out, 'white', W, 0, W.length, y - 0.05, y + 0.05, 0.035, C.joint);
      });
    }
  const rim = inset(AQUARIUM, 0.4);
  const n = [10, 16, 24, 36][level];
  const mouth = outwardRing(circle(TANK, 14.7, n, Math.PI / n));
  if (level) {
    extrude(out, 'white', AQUARIUM, 21.15, 21.2, C.hull, { holes: [rim] });
    const well = outwardRing(circle(TANK, 14.9, n, Math.PI / n));
    extrude(out, 'roof', rim, 20.05, 20.1, C.deck, { holes: [well] });
    const r = outwardRing(rim);
    r.forEach((p, i) => {
      const q = r[(i + 1) % r.length];
      quad4(
        out,
        'white',
        [q[0], 20.1, q[1]],
        [p[0], 20.1, p[1]],
        [p[0], 21.2, p[1]],
        [q[0], 21.2, q[1]],
        C.band,
      );
    });
    // The open tank below the canopy.
    extrude(out, 'white', circle(TANK, 15.25, n, Math.PI / n), 20.1, 21.1, C.white, {
      holes: [circle(TANK, 14.85, n, Math.PI / n)],
    });
  }
  if (level)
    fan(
      out,
      'glass',
      circle(TANK, 14.95, n, Math.PI / n)
        .reverse()
        .map(([x, z]) => [x, 20.5, z]),
      C.water,
    );
  // Roof with the round mouth over the tank and four light wells with planting.
  const wells = [
    [
      [21.6, -20.9],
      [26.6, -23.4],
      [28.3, -23.2],
      [28.6, -15.4],
      [26.8, -14.9],
      [22.2, -18.2],
    ],
    [
      [-2.9, -9.7],
      [1, -11.8],
      [2.2, -11.3],
      [2.5, -7.9],
      [1.8, -7.4],
      [-2.4, -8.7],
    ],
    [
      [9, -7.6],
      [12.5, -10.5],
      [15.1, -6.8],
      [15.1, -5.2],
      [9.2, -5.2],
    ],
    [
      [-11.3, -5.7],
      [-7, -8.1],
      [-5.7, -7.7],
      [-3.5, -2],
      [-4.3, -1.1],
      [-10.9, -4.7],
    ],
  ];
  const holes = level ? [mouth, ...wells] : [];
  extrude(out, 'white', plan, 23, 23.7, C.hull, {
    holes,
    bottom: level > 0,
    topSlot: 'roof',
    topColor: C.roof,
  });
  if (!level) return;
  wells.forEach((ring, i) => {
    extrude(out, 'plant', inset(ring, 0.5), 20.1, 22.3 + (i % 2) * 0.35, C.plant[i], {});
  });
  const line = inset(AQUARIUM, 1.4);
  const gap = level > 1 ? 6.5 : 13;
  let run = 0;
  line.forEach((p, i) => {
    const q = line[(i + 1) % line.length];
    const d = Math.hypot(q[0] - p[0], q[1] - p[1]);
    for (; run < d; run += gap) {
      const [x, z] = [p[0] + ((q[0] - p[0]) * run) / d, p[1] + ((q[1] - p[1]) * run) / d];
      lathe(
        out,
        'white',
        [x, z],
        [
          [20.1, 0.24, 0.24],
          [23, 0.24, 0.24],
        ],
        level > 1 ? 8 : 4,
        C.band,
        { capTop: false },
      );
    }
    run -= d;
  });
  if (level > 1) {
    const discs = [
      [-32.4, -4.6],
      [-34.6, -0.6],
      [-39.7, 3.8],
      [-41.8, 9.3],
      [-41.9, 14.9],
    ].map(([x, z]) => [x + 7, z + 0.5]);
    for (const c of [
      ...discs,
      [-33.4, 26.9],
      [-22.6, 31.4],
      [-13.8, 31.7],
      [-7, 29.5],
      [-0.6, 25.7],
      [3.7, 21.1],
      [4.5, 12.3],
    ])
      lathe(
        out,
        'trim',
        c,
        [
          [23.7, 0.5, 0.5],
          [23.95, 0.42, 0.42],
        ],
        level > 2 ? 12 : 6,
        C.box,
      );
  }
}

/** Five folded membrane ridges over the tank, on steel round its mouth. */
function canopy(out, level) {
  const U = [0.882, 0.471];
  const V = [-0.471, 0.882];
  const P = (u, v, y) => [TANK[0] + U[0] * u + V[0] * v, y, TANK[1] + U[1] * u + V[1] * v];
  const pitch = 4.92;
  const half = (v) => Math.sqrt(Math.max(9, 14.6 ** 2 - v * v));
  const [low, high] = [25.6, 28.2];
  for (let k = 0; k < 5; k++) {
    const [a, m, b] = [0, 0.5, 1].map((q) => (k + q - 2.5) * pitch);
    const [la, lm, lb] = [half(a), half(m) - 0.7, half(b)];
    quad4(out, 'canopy', P(-lm, m, high), P(lm, m, high), P(la, a, low), P(-la, a, low), C.canopy);
    quad4(
      out,
      'canopy',
      P(-lb, b, low),
      P(lb, b, low),
      P(lm, m, high),
      P(-lm, m, high),
      mix(C.canopy, 0.97),
    );
  }
  if (!level) return;
  const n = level > 1 ? 24 : 16;
  extrude(out, 'white', circle(TANK, 15.2, n, Math.PI / n), 23.7, 24.15, C.hull, {
    holes: [circle(TANK, 14.72, n, Math.PI / n)],
  });
  const sides = level > 2 ? 8 : level > 1 ? 4 : 3;
  for (let k = 0; k <= 5; k++) {
    const v = (k - 2.5) * pitch;
    for (const s of [-1, 1]) {
      const head = P(s * half(v), v, low);
      const foot = (w) => P(s * Math.sqrt(Math.max(1, 15 ** 2 - w * w)), w, 24.1);
      tube(out, 'trim', foot(v * 1.02), head, 0.11, C.steel, sides);
      if (level < 2) continue;
      for (const w of [v - 2.2, v + 2.2])
        if (Math.abs(w) < 14.5) tube(out, 'trim', foot(w), head, 0.06, C.steel, sides);
      if (k < 5) {
        const m = v + pitch / 2;
        tube(out, 'trim', head, P(s * (half(m) - 0.7), m, high), 0.05, C.steel, sides);
        tube(
          out,
          'trim',
          P(s * (half(m) - 0.7), m, high),
          P(s * half(v + pitch), v + pitch, low),
          0.05,
          C.steel,
          sides,
        );
      }
    }
  }
}

/** Glazed roof over the lane between the north wing and the aquarium, with bridges below. */
function lane(out, level) {
  const [a, b, c, d] = [
    [-33.31, -8.41],
    [18.49, -31.33],
    [21.5, -24.9],
    [-29.29, -0.66],
  ];
  const y = 23.2;
  extrude(out, 'glass', [a, b, c, d], y, y + 0.22, C.strip, { bottom: level > 0 });
  const hook = [
    [-46.4, 11.3],
    [-38.2, 11.26],
    [-38.23, 14.14],
    [-38.16, 17.53],
    [-46.4, 17.84],
  ];
  if (!level) return;
  extrude(out, 'glass', hook, y, y + 0.22, C.strip, { bottom: true });
  const lerp = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
  const n = level > 1 ? 26 : 9;
  for (let i = 0; i <= n; i++) {
    const W = wallFace(lerp(a, b, i / n), lerp(d, c, i / n));
    fbox(out, 'trim', W, 0, W.length, y - 0.25, y + 0.42, -0.09, 0.09, C.white, { bottom: true });
  }
  for (let i = 0; i <= 4; i++) {
    const z = 11.5 + i * 1.5;
    fbox(
      out,
      'trim',
      wallFace([-46.4, z], [-38.2, z]),
      0,
      8.2,
      y - 0.25,
      y + 0.42,
      -0.09,
      0.09,
      C.white,
      { bottom: true },
    );
  }
  for (const [p, q] of level > 1
    ? [
        [a, b],
        [d, c],
      ]
    : []) {
    const W = wallFace(p, q);
    fbox(out, 'trim', W, 0, W.length, y - 0.3, y + 0.34, -0.12, 0.12, C.white, { bottom: true });
  }
  for (const k of [0.2, 0.52])
    for (const f of FLOORS) {
      const W = wallFace(lerp(a, b, k), lerp(d, c, k));
      fbox(out, 'white', W, 0.02, W.length - 0.02, f - 0.4, f, -1.3, 1.3, C.slab, { bottom: true });
      if (level > 1)
        for (const e of [-1.3, 1.22])
          fbox(out, 'white', W, 0.02, W.length - 0.02, f, f + 1.1, e, e + 0.08, C.band);
    }
}

/** Curved lift and stair tower between the wings, with its slatted canopy towards the sphere. */
function tower(out, level) {
  const front = [
    [-35.9, -4.8],
    [-38.2, -3.5],
    [-41.1, -0.3],
    [-42.8, 3.5],
    [-43.1, 7.6],
  ];
  const back = [
    [-39.8, 7.6],
    [-38.8, 4.8],
    [-36.5, 1.3],
    [-33.7, -1.4],
  ];
  extrude(out, 'white', [...front, ...back], level ? PLAZA : ROOF, 31.6, C.box, {
    topSlot: 'roof',
    topColor: C.box,
  });
  if (!level) return;
  for (let i = 0; i + 1 < front.length; i++) {
    const W = wallFace(front[i], front[i + 1]);
    const L = W.length;
    for (const f of level > 1 ? [PLAZA, ...FLOORS] : [])
      flat(
        out,
        'glass',
        W,
        0.15,
        L - 0.15,
        f + 0.1,
        f === FLOORS[3] ? SOFFIT - 0.1 : f + 3,
        0.05,
        C.shaft,
      );
    quad4(
      out,
      'trim',
      W.P(0, 27.3, 2.1),
      W.P(L, 27.3, 2.1),
      W.P(L, 28.2, 0.02),
      W.P(0, 28.2, 0.02),
      C.steel,
    );
    fbox(out, 'trim', W, 0, L, 27.15, 27.3, 1.95, 2.1, C.soffit, { bottom: true });
    if (level < 2) continue;
    for (const u of [[1.1], [1.7, 3.3], [], []][i])
      flat(out, 'glass', W, u, u + 0.95, ROOF + 0.1, ROOF + 2.2, 0.04, C.dark);
    for (let u = 0.6; u < L; u += 1.4)
      tube(out, 'trim', W.P(u, 27.32, 2.1), W.P(u, 28.6, 0.05), 0.045, C.soffit, 4);
  }
}

/** Plant, solar panels, roof houses and planting on the terraces. */
function roofs(out, level) {
  const block = (points, y1, color = C.box) =>
    extrude(out, 'white', points, ROOF, y1, color, { topSlot: 'roof', topColor: mix(color, 1.03) });
  const N = (list) => list.map(([s, t]) => at(s, t));
  block(
    N([
      [1.8, 7.4],
      [25, 7.4],
      [25, 13.3],
      [8.4, 13.3],
      [8.4, 17.4],
      [1.8, 17.4],
    ]),
    29.2,
  );
  block(
    [
      [-65.7, 28.2],
      [-50.4, 28.2],
      [-50.4, 37.7],
      [-65.7, 37.7],
    ],
    28.1,
  );
  if (!level) return;
  block(
    N([
      [25.6, 7.2],
      [50.7, 7.2],
      [50.7, 11.6],
      [25.6, 11.6],
    ]),
    25.9,
  );
  block(
    [
      [-63.6, 12.9],
      [-52.9, 12.9],
      [-52.9, 18],
      [-63.6, 18],
    ],
    27.7,
    C.slab,
  );
  block(
    N([
      [9.5, 1.6],
      [24.5, 1.6],
      [24.5, 6.6],
      [9.5, 6.6],
    ]),
    26.1,
    C.base,
  );
  if (level > 1)
    for (let i = 0; i < 4; i++)
      lathe(
        out,
        'trim',
        at(11.8 + i * 3.45, 4.1),
        [
          [26.1, 1.45, 1.45],
          [26.5, 1.35, 1.35],
        ],
        level > 2 ? 16 : 8,
        C.soffit,
      );
  // Solar fields on the north wing and on the aquarium roof, tilted a little to the south.
  const rows = (F, u0, u1, v0, v1, y) => {
    const n = level > 1 ? Math.max(1, Math.round((v1 - v0) / 1.75)) : 1;
    const deep = (v1 - v0) / n;
    const parts = level > 2 ? Math.max(1, Math.round((u1 - u0) / 3.1)) : 1;
    for (let i = 0; i < n; i++)
      for (let k = 0; k < parts; k++) {
        const [a, b] = [
          u0 + ((u1 - u0) * k) / parts,
          u0 + ((u1 - u0) * (k + 1)) / parts - (level > 2 ? 0.12 : 0),
        ];
        const [p, q] = [v0 + i * deep, v0 + i * deep + deep - (level > 1 ? 0.35 : 0)];
        const P = (u, v, h) => {
          const [x, z] = F(u, v);
          return [x, y + h, z];
        };
        quad4(out, 'glass', P(a, q, 0.22), P(b, q, 0.22), P(b, p, 0.5), P(a, p, 0.5), C.solar);
        if (level > 1)
          quad4(out, 'trim', P(b, p, 0), P(a, p, 0), P(a, p, 0.5), P(b, p, 0.5), C.steel);
      }
  };
  rows(at, 39, 56.4, 2, 5.6, ROOF);
  rows(at, 27.6, 33.2, 2, 5.6, ROOF);
  rows(at, 36.8, 49.6, 14.2, 22.6, ROOF);
  rows(at, 51, 55.6, 14.2, 22.9, ROOF);
  const aqua = (u, v) => [3 + 0.909 * u + 0.4 * v, -13.4 - 0.417 * u + 0.909 * v];
  rows(aqua, 0.2, 17.2, 0.3, 4.4, 23.7);
  rows(aqua, 11, 19.2, 5.3, 11.6, 23.7);
  rows(aqua, -8.6, -0.4, 5.4, 11.4, 23.7);
  // Planting beds along the terrace edges.
  const bed = (ring, k) => {
    const h = [0.7, 1, 0.8, 1.2][k % 4];
    extrude(out, 'plant', ring, ROOF, ROOF + 0.35 + (level > 1 ? 0 : h * 0.6), C.plant[k % 4]);
    if (level < 2) return;
    const r = ring;
    const cx = r.reduce((s, p) => s + p[0], 0) / r.length;
    const cz = r.reduce((s, p) => s + p[1], 0) / r.length;
    r.forEach((p, i) => {
      const q = r[(i + 1) % r.length];
      const c = [(p[0] + q[0]) * 0.36 + cx * 0.28, (p[1] + q[1]) * 0.36 + cz * 0.28];
      const s = 0.75 + ((i * 5 + k * 3) % 4) * 0.22;
      lathe(
        out,
        'plant',
        c,
        [
          [ROOF + 0.3, s, s * 0.9],
          [ROOF + 0.4 + h * 0.8, s * 1.1, s],
          [ROOF + 0.7 + h * 1.2, s * 0.4, s * 0.4],
        ],
        level > 2 ? 9 : 5,
        C.plant[(i + k) % 4],
      );
    });
  };
  bed(
    [
      [-40.4, -22.4],
      [-37.2, -22.4],
      [-36.7, -17.4],
      [-40.3, -17.4],
    ],
    0,
  );
  bed(
    [
      [-40.3, -17],
      [-36.7, -17],
      [-36.5, -12.4],
      [-40.2, -12.4],
    ],
    1,
  );
  bed(
    [
      [-40.2, -12],
      [-36.5, -12],
      [-37.6, -7.4],
      [-40.4, -7.6],
    ],
    2,
  );
  bed([at(27.4, 14), at(35.7, 14.6), at(35.5, 17), at(27.6, 16.4)], 3);
  bed([at(33, 17.4), at(35.5, 17.4), at(35.2, 23), at(32.4, 23)], 1);
  bed(
    [
      [-69.9, 19],
      [-67.6, 18],
      [-67.6, 27],
      [-69.7, 27],
    ],
    0,
  );
  bed(
    [
      [-69.7, 27.6],
      [-67.6, 27.6],
      [-67.6, 36],
      [-69.5, 36],
    ],
    2,
  );
  bed(
    [
      [-69.5, 36.6],
      [-67.6, 36.6],
      [-67.6, 45],
      [-69.3, 45],
    ],
    3,
  );
  bed(
    [
      [-67, 43.2],
      [-57.6, 44.4],
      [-57.6, 46.6],
      [-67, 45.4],
    ],
    1,
  );
  bed(
    [
      [-57, 44.5],
      [-48.2, 45.6],
      [-48.2, 47.8],
      [-57, 46.7],
    ],
    0,
  );
  bed(
    [
      [-63.4, 18.6],
      [-55.4, 18.6],
      [-55.4, 21.6],
      [-63.4, 21.6],
    ],
    3,
  );
}

/** Plaza deck over the open parking level, whose piers show below the tiles. */
function podium(out, level) {
  const deck = [
    A,
    ...(level ? CURVE : FAR_CURVE),
    [-71.03, 46.65],
    [-44.59, 51.42],
    [-36.21, 52.51],
    [-27.17, 48.37],
    [-26.87, 45],
    [18.34, 26.36],
    [17.41, 23.75],
    [44.33, 9.27],
    [62.15, 3.25],
    [38.16, -49.63],
    [30.93, -65.01],
  ];
  extrude(out, 'base', deck, FOOT, PLAZA, C.base, { topSlot: 'roof', topColor: C.deck });
  if (level < 1) return;
  const piers = (a, b, from, to) => {
    const W = wallFace(a, b);
    const n = Math.round((to - from) / 7.2);
    for (let i = 0; i < n; i++) {
      const u = from + ((to - from) * i) / n;
      const e = u + (to - from) / n - 0.9;
      flat(out, 'glass', W, u + 0.4, e, 0.9, 3.05, 0.04, C.dark);
      if (level > 2)
        for (let y = 1.2; y < 3; y += 0.45)
          fbox(out, 'trim', W, u + 0.4, e, y, y + 0.12, 0.05, 0.14, C.soffit, { bottom: true });
    }
  };
  piers(NE, A, 1, 57);
  piers([-71.03, 16.4], [-71.03, 46.65], 1, 30);
  if (level < 2) return;
  // Railing along the free edges of the plaza.
  const free = [
    [-44.59, 51.42],
    [-36.21, 52.51],
    [-27.17, 48.37],
    [-26.87, 45],
    [18.34, 26.36],
    [17.41, 23.75],
    [44.33, 9.27],
    [62.15, 3.25],
  ];
  for (let i = 0; i + 1 < free.length; i++) {
    const W = wallFace(free[i], free[i + 1]);
    fbox(out, 'trim', W, 0, W.length, PLAZA + 1.02, PLAZA + 1.08, -0.2, -0.14, C.steel, {
      bottom: true,
    });
    const n = Math.max(1, Math.round(W.length / (level > 2 ? 1.5 : 3)));
    for (let k = 0; k <= n; k++) {
      const u = (W.length * k) / n;
      flat(out, 'trim', W, u - 0.03, u + 0.03, PLAZA, PLAZA + 1.02, -0.17, C.steel);
    }
  }
}

function build(out, level) {
  podium(out, level);
  wings(out, level);
  galleries(out, level);
  sphere(out, level);
  aquarium(out, level);
  canopy(out, level);
  lane(out, level);
  tower(out, level);
  roofs(out, level);
}

/** Round shading of the sphere, whose facets would show at a few metres. */
export function smoothSphere(mesh) {
  const { x, y, z, r } = SPHERE;
  for (let i = 0; i < mesh.positions.length; i += 3) {
    const d = [mesh.positions[i] - x, mesh.positions[i + 1] - y, mesh.positions[i + 2] - z];
    const length = Math.hypot(...d);
    if (Math.abs(length - r) > 0.004) continue;
    for (let k = 0; k < 3; k++) mesh.normals[i + k] = d[k] / length;
  }
  return mesh;
}

const finish = (level, maxTriangles) => (target) =>
  layered(
    outward((out) => build(out, level), { grade: 0, maxTriangles }),
    { over: ['glass', 'trim', 'accent'], grade: 0 },
  )(target);
export const buildSkyline = finish(0, 1_000);
export const buildDistrict = finish(1, 4_000);
export const buildStreet = finish(2, 16_000);
export const buildMaster = finish(3, 64_000);
