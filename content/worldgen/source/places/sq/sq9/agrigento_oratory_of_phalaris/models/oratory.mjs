import {
  abox,
  facade,
  fbox,
  pointedArch,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  ashlar: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.94 },
  dress: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  base: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.96 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.97 },
  cover: { slot: 'roof', graph: 'metal_painted', roughness: 0.79 },
};

const palette = Object.fromEntries(
  Object.entries({
    ashlar: 'ddbc94',
    north: 'c6ac8b',
    light: 'e2c79f',
    darker: 'b49c7a',
    tread: 'c7ae8f',
    treadLight: 'd4b892',
    treadDark: 'b5a086',
    grade: 'a28d70',
    plaster: 'e6dac7',
    warmPlaster: 'ddd1ba',
    shadowPlaster: 'd0c0a7',
    vault: '988777',
    roof: '777a76',
    strip: '6c6d62',
  }).map(([key, value]) => [key, rgb(value)]),
);

const half = site.width / 2;
const back = -site.length / 2;
const front = site.length / 2;
const floor = 1.57;
const crown = 6.97;
const eastDoor = { width: 2.47, sill: floor + 0.07, shoulder: 2.24, rise: 1.43, offset: 0.08 };
const westWindow = { width: 1.5, sill: floor + 0.16, shoulder: 1.44, rise: 0.81, offset: 0.05 };

function box(out, slot, x0, x1, y0, y1, z0, z1, color) {
  abox(out, slot, [x0, y0, z0], [x1, y1, z1], palette[color]);
}

function ring(o, x, z0, z1, lo, hi, color) {
  box(o, 'dress', -x, x, lo, hi, z0, z1, color);
}

function wornTread(o, x0, x1, y0, y1, z0, z1, weight, color) {
  const chamfer = Math.min(0.06, y1 - y0);
  const p = (x, y, z) => [x, y, z];
  const a = p(x0, y0, z1),
    b = p(x1, y0, z1 + weight),
    c = p(x1, y1 - chamfer, z1 + weight),
    d = p(x0, y1 - chamfer, z1);
  const e = p(x0, y1, z1 - 0.095),
    f = p(x1, y1, z1 + weight - 0.067),
    g = p(x1, y1, z0),
    h = p(x0, y1, z0);
  const baseLeft = p(x0, y0, z0),
    baseRight = p(x1, y0, z0);
  for (const points of [
    [a, b, c, d],
    [d, c, f, e],
    [e, f, g, h],
    [baseLeft, a, d, h],
    [b, baseRight, g, c],
    [baseRight, baseLeft, h, g],
  ])
    quad4(o, 'base', ...points, palette[color]);
  tri(o, 'base', d, e, h, palette[color]);
  tri(o, 'base', c, g, f, palette[color]);
}

function podium(o, level) {
  const lower = site.supportBottom;
  const upper = lower.map(([x, , z]) => [x, 0.31, z]);
  for (let k = 0; k < lower.length; k++) {
    const j = (k + 1) % lower.length;
    quad4(o, 'base', lower[j], lower[k], upper[k], upper[j], palette.grade);
  }
  ring(o, 4.46, -4.26, 3.76, 0.19, 0.39, 'treadDark');
  ring(o, 4.32, -4.23, 3.78, 0.39, 0.62, 'darker');
  ring(o, 4.11, -4.17, 3.88, 0.62, 1.26, 'tread');
  ring(o, 4.25, -4.21, 3.97, 1.26, 1.4, 'darker');
  ring(o, 4.32, -4.24, 4.04, 1.4, floor, 'treadLight');
  const steps = [
    [7.98, 0.31, [-3.67, -2.15, -0.37, 1.38, 3.66]],
    [7.29, 0.51, [-3.57, -2.6, -0.81, 0.97, 2.15, 3.52]],
    [6.55, 0.72, [-3.52, -1.99, -0.64, 1.15, 2.58, 3.47]],
    [5.82, 0.96, [-3.47, -2.16, -0.55, 0.91, 2.02, 3.35]],
    [5.17, 1.22, [-3.37, -1.89, -0.44, 1.36, 3.36]],
    [4.55, 1.49, [-3.3, -1.7, 0.11, 1.66, 3.29]],
  ];
  for (let i = 0; i < steps.length; i++) {
    const [z, y, x] = steps[i];
    const start = i === 0 ? -0.12 : steps[i - 1][1] - 0.025;
    const edges = level < 2 ? [x[0], x.at(-1)] : x;
    for (let k = 1; k < edges.length; k++) {
      const wobble = level >= 2 ? (((i * 13 + k * 3) % 7) - 3) * 0.021 : 0;
      const gap = level >= 2 ? 0.018 : 0;
      const color = ['tread', 'treadLight', 'treadDark'][(i + k) % 3];
      if (level >= 2)
        wornTread(
          o,
          edges[k - 1] + gap,
          edges[k] - gap,
          start,
          y + wobble,
          3.93,
          z + wobble,
          wobble * 0.7,
          color,
        );
      else box(o, 'base', edges[k - 1] + gap, edges[k] - gap, start, y, 3.93, z, color);
    }
  }
  if (level >= 2)
    for (const [x, z, w, h] of [
      [-3.67, 6.38, 0.66, 0.58],
      [-3.9, 5.33, 0.7, 0.72],
      [3.65, 5.83, 0.77, 0.68],
      [3.95, 4.65, 0.51, 0.82],
    ]) {
      box(o, 'base', x - w / 2, x + w / 2, 0.15, h + 0.16, z - 0.39, z + 0.38, 'treadDark');
      box(
        o,
        'dress',
        x - w * 0.44,
        x + w * 0.46,
        h + 0.11,
        h + 0.25,
        z - 0.31,
        z + 0.3,
        'treadLight',
      );
    }
}

function aperture(o, F, data, thick, cap, level) {
  const { width, sill, shoulder, rise, offset } = data;
  const radius = width / 2,
    spring = sill + shoulder;
  const contour = pointedArch(radius, rise, [3, 5, 8, 10, 12][level]).map(([x, y]) => [
    x + offset,
    y + spring,
  ]);
  const left = offset - radius,
    right = offset + radius;
  fbox(o, 'ashlar', F, -half, left, floor, cap, -thick, 0, palette.ashlar);
  fbox(o, 'ashlar', F, right, half, floor, cap, -thick, 0, palette.ashlar);
  if (sill > floor + 0.005)
    fbox(o, 'dress', F, left, right, floor, sill, -thick, 0, palette.treadLight);
  const p = (x, y, d = 0) => F.P(x, y, d);
  for (let i = 1; i < contour.length; i++) {
    const [a, ya] = contour[i - 1],
      [b, yb] = contour[i];
    quad4(o, 'ashlar', p(a, ya), p(b, yb), p(b, cap), p(a, cap), palette.ashlar);
    quad4(
      o,
      'ashlar',
      p(b, yb, -thick),
      p(a, ya, -thick),
      p(a, cap, -thick),
      p(b, cap, -thick),
      palette.north,
    );
    quad4(o, 'dress', p(a, ya), p(a, ya, -thick), p(b, yb, -thick), p(b, yb), palette.darker);
    if (level >= 1) {
      const ya0 = ya + Math.min(0.24, 0.15 + Math.abs(a - offset) * 0.055);
      const yb0 = yb + Math.min(0.24, 0.15 + Math.abs(b - offset) * 0.055);
      quad4(
        o,
        'dress',
        p(a, ya, 0.057),
        p(b, yb, 0.057),
        p(b, yb0, 0.047),
        p(a, ya0, 0.047),
        [palette.light, palette.ashlar, palette.treadDark][i % 3],
      );
    }
  }
}

function shell(o, level) {
  const west = facade([0, back], [-1, 0]);
  const east = facade([0, front - 0.6], [1, 0]);
  aperture(o, east, eastDoor, 0.81, crown, level);
  aperture(o, west, westWindow, 0.76, crown, level);
  box(o, 'ashlar', -half, -half + 0.69, floor, crown, back + 0.06, front, 'ashlar');
  box(o, 'ashlar', half - 0.69, half, floor, crown, back + 0.06, front, 'north');
  if (level)
    for (const sign of [-1, 1]) {
      const F = facade([sign * half, 0], [0, -sign]);
      const start = back + 0.13,
        end = front - 0.12;
      for (let row = 0; row < 10; row++) {
        const y0 = floor + row * 0.534 + 0.024;
        const y1 = y0 + 0.512;
        const pieces = [
          start,
          ...Array.from(
            { length: 4 },
            (_, i) =>
              start + ((end - start) * (i + 1)) / 5 + (((row * 19 + i * 11) % 13) - 6) * 0.041,
          ),
          end,
        ];
        for (let i = 1; i < pieces.length; i++) {
          const relief = 0.008 + ((row * 9 + i * 17) % 11) * 0.002;
          fbox(
            o,
            'dress',
            F,
            pieces[i - 1] + 0.009,
            pieces[i] - 0.011,
            y0,
            y1,
            -0.009,
            relief,
            palette[
              ['ashlar', 'light', 'north', 'tread', 'darker'][(i * 11 + row * 3 + sign + 5) % 5]
            ],
          );
        }
      }
    }
  box(
    o,
    'base',
    -half + 0.51,
    half - 0.51,
    floor - 0.11,
    floor + 0.014,
    back + 0.62,
    front - 0.8,
    'darker',
  );
  for (const sign of [-1, 1]) {
    const a = sign === -1 ? -half : half - 0.53,
      b = a + 0.53;
    box(o, 'dress', a - 0.07, b + 0.07, floor, floor + 0.24, front - 0.76, front + 0.06, 'light');
    box(o, 'ashlar', a, b, floor + 0.24, crown - 0.3, front - 0.74, front + 0.07, 'ashlar');
    box(
      o,
      'dress',
      a - 0.09,
      b + 0.08,
      crown - 0.43,
      crown - 0.25,
      front - 0.79,
      front + 0.19,
      'light',
    );
    if (level >= 1)
      box(
        o,
        'dress',
        a - 0.02,
        b + 0.022,
        crown - 0.25,
        crown - 0.08,
        front - 0.8,
        front + 0.085,
        'darker',
      );
  }
  // Flat modern cover is inset below the crown and remains visible chiefly from above.
  box(
    o,
    'cover',
    -half + 0.087,
    half - 0.087,
    crown - 0.1,
    crown - 0.028,
    back + 0.12,
    front - 0.12,
    'roof',
  );
  for (const [a, b, z0, z1] of [
    [-half, -half + 0.14, back, front],
    [half - 0.14, half, back, front],
    [-half + 0.14, half - 0.14, back, back + 0.19],
    [-half + 0.14, half - 0.14, front - 0.21, front + 0.04],
  ])
    box(o, 'dress', a, b, crown - 0.065, crown + 0.055, z0, z1, 'darker');
  if (level >= 1) {
    for (const [u0, u1, y0, y1, d0, d1] of [
      [-1.51, 1.5, 5.91, 6.09, 0, 0.14],
      [-1.57, 1.56, 6.09, 6.2, 0, 0.23],
      [-1.61, 1.59, 6.2, 6.33, 0, 0.27],
    ])
      fbox(o, 'dress', east, u0, u1, y0, y1, d0, d1, palette.treadDark);
  }
  if (level >= 2) {
    for (const x of [-2.18, -1.1, 0, 1.1, 2.19])
      box(
        o,
        'cover',
        x - 0.014,
        x + 0.014,
        crown - 0.026,
        crown - 0.003,
        back + 0.25,
        front - 0.27,
        'strip',
      );
    for (const z of [-3.06, -0.34, 2.59])
      box(
        o,
        'cover',
        half - 0.09,
        half + 0.34,
        crown - 0.19,
        crown - 0.14,
        z - 0.019,
        z + 0.019,
        'strip',
      );
  }
  plaster(o, east, west, level);
  vault(o, level);
}

function patch(o, F, x, y, w, h, number, d, color, level) {
  const corners = [
    [-0.47, -0.39],
    [0.15, -0.5],
    [0.48, -0.38],
    [0.5, -0.03],
    [0.42, 0.39],
    [0.07, 0.5],
    [-0.47, 0.42],
    [-0.5, 0.02],
  ];
  const points = corners.map(([a, b], i) =>
    F.P(
      x + w * (a + (((number + i * 5) % 7) - 3) * 0.019),
      y + h * (b + (((number * 2 + i * 3) % 5) - 2) * 0.025),
      d,
    ),
  );
  const center = F.P(x, y, d + 0.001);
  const contour = level ? points : [points[0], points[2], points[4], points[6]];
  for (let i = 0; i < contour.length; i++)
    tri(o, 'plaster', center, contour[i], contour[(i + 1) % contour.length], palette[color]);
}

function plaster(o, east, west, level) {
  for (const sign of [-1, 1]) {
    const x = sign * 2.2;
    for (const [y, w, h, i, c] of [
      [2.2, 0.89, 0.58, 1, 'warmPlaster'],
      [2.92, 0.82, 1.05, 7, 'plaster'],
      [3.95, 0.79, 1.04, 9, 'warmPlaster'],
      [4.95, 0.91, 1.05, 12, 'plaster'],
      [6.17, 0.83, 1.0, 19, 'warmPlaster'],
    ])
      patch(o, east, x + sign * (i % 3) * 0.11, y, w, h, i + sign * 2, 0.011, c, level);
    patch(
      o,
      facade([0, front + 0.071], [1, 0]),
      sign * (half - 0.29),
      4.1,
      0.4,
      4.45,
      7 + sign,
      0.003,
      'plaster',
      level,
    );
    if (level >= 1) {
      for (const [x, y, w, h, k] of [
        [1.68, 2.14, 0.32, 0.31, 2],
        [2.68, 3.35, 0.38, 0.55, 7],
        [1.74, 4.53, 0.5, 0.74, 10],
        [2.62, 5.4, 0.47, 0.49, 13],
        [1.52, 5.81, 0.66, 0.43, 17],
        [2.86, 6.56, 0.26, 0.33, 29],
      ]) {
        patch(o, east, sign * x, y, w, h, k + sign, 0.012, 'plaster', level);
      }
      const side = facade([sign * half, 0], [0, -sign]);
      patch(o, side, -1.0, 2.34, 1.62, 0.69, 32, 0.034, 'warmPlaster', level);
      patch(o, side, 1.67, 2.12, 1.24, 0.57, 37, 0.034, 'warmPlaster', level);
      patch(o, west, sign * 1.79, 3.65, 0.86, 1.24, 41 + sign, 0.011, 'shadowPlaster', level);
      if (level >= 2)
        for (let i = 0; i < 17; i++) {
          const a = sign * (1.48 + ((i * 37 + 13) % 110) / 100);
          const y = 2.03 + ((i * 113 + 7) % 437) / 100;
          patch(
            o,
            east,
            a,
            y,
            0.12 + (i % 3) * 0.091,
            0.1 + (i % 4) * 0.077,
            50 + i,
            0.014,
            'warmPlaster',
            level,
          );
        }
    }
  }
  if (level >= 1)
    for (const [x, y, w, h, i] of [
      [-0.93, 5.62, 0.36, 0.22, 41],
      [0.47, 5.59, 0.41, 0.2, 43],
      [-1.21, 6.65, 0.61, 0.24, 45],
      [0.95, 6.54, 0.8, 0.25, 47],
    ])
      patch(o, east, x, y, w, h, i, 0.013, 'warmPlaster', level);
}

function vault(o, level) {
  const w = half - 0.69,
    lo = back + 0.76,
    hi = front - 1.4;
  const mid = (lo + hi) / 2,
    span = (hi - lo) / 2;
  const grade = (x, z) =>
    4.04 +
    2.42 *
      Math.max(
        Math.sqrt(Math.max(0, 1 - (x / w) ** 2)),
        Math.sqrt(Math.max(0, 1 - ((z - mid) / span) ** 2)),
      );
  const n = [4, 6, 10, 14, 16][level];
  const p = (i, j) => {
    const x = -w + (2 * w * i) / n,
      z = lo + ((hi - lo) * j) / n;
    return [x, grade(x, z), z];
  };
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const a = p(i, j),
        b = p(i + 1, j),
        c = p(i + 1, j + 1),
        d = p(i, j + 1);
      tri(o, 'ashlar', a, b, c, palette.vault);
      tri(o, 'ashlar', a, c, d, palette.vault);
    }
}

function build(o, level) {
  podium(o, level);
  shell(o, level);
}

export const buildSkyline = (o) => {
  build(o, 0);
};
export const buildDistrict = (o) => {
  build(o, 1);
};
export const buildStreet = (o) => {
  build(o, 2);
};
export const buildCloseup = (o) => {
  build(o, 3);
};
export const buildMaster = (o) => {
  build(o, 4);
};
