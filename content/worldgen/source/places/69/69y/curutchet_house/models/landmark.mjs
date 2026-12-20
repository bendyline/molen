import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import controls from '../site-controls.json' with { type: 'json' };
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  render: { slot: 'wall', graph: 'plaster_lime', roughness: 0.97 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.96 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.88 },
  panel: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.41 },
  foliage: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 1 },
  bark: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 1 },
  timber: { slot: 'door', graph: 'wood_plain', roughness: 0.88 },
};

const { outline, uvs, gradeGrid, foundationFloor } = controls;
const [leftFront, rightFront, , rightRear, leftRear] = outline;
const cream = rgb('e1ded1'),
  white = rgb('ece8d9'),
  cement = rgb('a6a198'),
  weather = rgb('b8b3a5');
const black = rgb('3b3d39'),
  green = rgb('78896b'),
  bark = rgb('64544a'),
  glazing = rgb('5e7580');
const frosted = rgb('8ea6a4'),
  umber = rgb('957552'),
  shade = rgb('495b60');
const tint = (c, f) => c.map((k) => k * f),
  mix = (a, b, t) => a + (b - a) * t;
const blend = (a, b, t) => a.map((x, i) => mix(x, b[i], t));
const variation = (i, j) =>
  0.63 * Math.sin(i * 4.537 + j * 7.623) + 0.37 * Math.cos(i * 8.735 - j * 2.156);
const TAU = Math.PI * 2;
const P = (u, y, d) => {
  const [x, z] = blend(blend(leftFront, leftRear, d), blend(rightFront, rightRear, d), u);
  return [x, y, z];
};

function footprintGrade([x, z]) {
  const { axis, front } = controls;
  const i = x * axis[0] + z * axis[1] + gradeGrid.center,
    j = x * front[0] + z * front[1] + gradeGrid.center;
  const ix = Math.floor(i),
    iz = Math.floor(j),
    { values } = gradeGrid;
  return mix(
    mix(values[iz][ix], values[iz][ix + 1], i - ix),
    mix(values[iz + 1][ix], values[iz + 1][ix + 1], i - ix),
    j - iz,
  );
}

function loft(out, slot, lower, upper, color) {
  for (let i = 0; i < upper.length; i++) {
    const j = (i + 1) % upper.length;
    quad4(
      out,
      slot,
      lower[i],
      lower[j],
      upper[j],
      upper[i],
      tint(color, 0.985 + 0.027 * variation(i, 2)),
    );
  }
  for (let i = 1; i + 1 < upper.length; i++) {
    tri(out, slot, upper[0], upper[i], upper[i + 1], color);
    tri(out, slot, lower[0], lower[i + 1], lower[i], tint(color, 0.91));
  }
}

function box(out, slot, u0, u1, y0, y1, d0, d1, color) {
  const ring = [
    [u0, d0],
    [u1, d0],
    [u1, d1],
    [u0, d1],
  ];
  loft(
    out,
    slot,
    ring.map(([u, d]) => P(u, y0, d)),
    ring.map(([u, d]) => P(u, y1, d)),
    color,
  );
}

function cylinder(out, slot, a, b, r0, r1, n, color) {
  const direction = b.map((v, i) => v - a[i]);
  const d = Math.hypot(...direction),
    [x, y, z] = direction.map((k) => k / d);
  const flat = Math.hypot(x, z);
  const normal = flat < 0.005 ? [1, 0, 0] : [z / flat, 0, -x / flat];
  const [px, , pz] = normal;
  const cross = [pz * y, px * z - pz * x, -px * y];
  const ring = (p, r) =>
    Array.from({ length: n }, (_, i) => {
      const t = (i * TAU) / n;
      return p.map((v, c) => v + r * (normal[c] * Math.cos(t) + cross[c] * Math.sin(t)));
    });
  loft(out, slot, ring(a, r0), ring(b, r1), color);
}

function column(out, u, d, low, high, radius, level) {
  cylinder(
    out,
    'render',
    P(u, low, d),
    P(u, high, d),
    radius,
    radius * 0.98,
    [5, 8, 12, 18][level],
    white,
  );
}

function grille(out, u0, u1, d, y0, y1, level, color = black) {
  const width = u1 - u0,
    height = y1 - y0;
  const segments =
    level === 0
      ? 3
      : level === 1
        ? 7
        : level === 2
          ? Math.max(4, Math.round(width * 37))
          : Math.max(5, Math.round(width * 57));
  const thickness = level === 0 ? 0.007 : level === 1 ? 0.0044 : 0.0028;
  for (let i = 0; i <= segments; i++) {
    const u = mix(u0, u1, i / segments);
    box(out, 'metal', u - thickness, u + thickness, y0, y1, d, d + 0.005, color);
  }
  for (let i = 0; i < (level === 3 ? 5 : level === 2 ? 4 : 2); i++) {
    const y = y0 + (level === 3 ? (height * i) / 4 : level === 2 ? (height * i) / 3 : height * i);
    box(out, 'metal', u0, u1, y - 0.017, y + 0.017, d - 0.001, d + 0.006, color);
  }
}

function glazingBand(out, [u0, u1], d, y0, y1, level, front = true) {
  const thickness = 0.0095,
    d0 = front ? d : d - 0.006,
    d1 = d0 + 0.006;
  const split = y0 + (y1 - y0) * 0.43;
  if (level === 0) {
    box(out, 'panel', u0, u1, y0, split, d0, d1, frosted);
    box(out, 'panel', u0, u1, split, y1, d0, d1, glazing);
    return;
  }
  const bays = level === 1 ? 6 : 9;
  for (let i = 0; i < bays; i++) {
    const a = mix(u0, u1, i / bays),
      b = mix(u0, u1, (i + 1) / bays),
      n = 0.974 + 0.075 * variation(i, 3);
    box(out, 'panel', a, b, y0, split, d0, d1, tint(frosted, n));
    box(out, 'panel', a, b, split, y1, d0, d1, tint(glazing, 0.905 + 0.155 * variation(i, 7)));
    box(out, 'render', a - thickness / 2, a + thickness / 2, y0, y1, d0 - 0.004, d1 + 0.004, cream);
  }
  box(out, 'render', u1 - thickness / 2, u1 + thickness / 2, y0, y1, d0 - 0.004, d1 + 0.004, cream);
  box(out, 'render', u0, u1, split - 0.03, split + 0.045, d0 - 0.004, d1 + 0.004, white);
}

function forecourt(out, level) {
  const y = foundationFloor;
  const ring = [
    [0.003, 0.004],
    [0.997, 0.004],
    [0.997, 0.994],
    [0.003, 0.994],
  ];
  const upper = ring.map(([u, d]) => P(u, y, d));
  const base = upper.map(([x, , z]) => [x, Math.min(footprintGrade([x, z]) - 0.26, y - 0.22), z]);
  loft(out, 'concrete', base, upper, weather);
  for (const u of uvs.frontColumns) column(out, u, 0.074, y, 2.96, 0.143, level);
  box(out, 'render', 0.005, 0.037, y, 5.44, 0.003, 0.43, cream);
  box(out, 'render', 0.964, 0.995, y, 9.75, 0.012, 0.6, white);
  box(out, 'render', 0.51, 0.965, y, 2.92, 0.264, 0.285, tint(cream, 0.915));
  box(out, 'panel', 0.554, 0.927, y + 0.02, 2.2, 0.25, 0.265, tint(frosted, 0.76));
  if (level > 0) {
    box(out, 'render', 0.542, 0.563, y + 0.01, 2.23, 0.239, 0.272, cream);
    box(out, 'render', 0.918, 0.935, y + 0.01, 2.23, 0.239, 0.272, cream);
    box(out, 'render', 0.552, 0.927, 2.18, 2.24, 0.235, 0.272, cream);
  }
  if (level > 0)
    for (let j = 0; j < (level === 1 ? 6 : level === 2 ? 15 : 29); j++) {
      const s = y + 0.085 + ((2.068 - y) * (j + 1)) / (level === 1 ? 7 : level === 2 ? 16 : 30);
      box(
        out,
        'metal',
        0.556,
        0.924,
        s,
        s + 0.018,
        0.248,
        0.256,
        tint(black, 0.92 + 0.17 * variation(j, 4)),
      );
    }
  const { u, depth } = uvs.entrance;
  box(out, 'render', u - 0.078, u - 0.057, y, y + 2.4, depth, 0.054, white);
  box(out, 'render', u + 0.057, u + 0.078, y, y + 2.4, depth, 0.054, white);
  box(out, 'render', u - 0.078, u + 0.078, y + 2.26, y + 2.4, depth, 0.054, white);
  box(
    out,
    'timber',
    u - 0.057,
    u + 0.057,
    y + 0.025,
    y + 2.25,
    depth + 0.006,
    depth + 0.023,
    umber,
  );
  if (level > 1)
    box(
      out,
      'metal',
      u + 0.031,
      u + 0.046,
      y + 0.98,
      y + 1.019,
      depth + 0.002,
      depth + 0.01,
      black,
    );
  if (level > 0) {
    grille(out, 0.041, u - 0.078, 0.025, y + 0.039, y + 1.24, level);
    grille(out, u + 0.078, 0.962, 0.024, y + 0.039, y + 1.24, level);
  }
  if (level > 1)
    for (let i = 0; i < 13; i++) {
      const u = 0.02 + (i + 1) * 0.073;
      box(
        out,
        'concrete',
        u - 0.001,
        u + 0.001,
        y + 0.002,
        y + 0.011,
        0.046,
        0.258,
        tint(cement, 0.79),
      );
      const d = 0.039 + (i + 1) * 0.017;
      box(out, 'concrete', 0.028, 0.954, y + 0.002, y + 0.009, d, d + 0.001, tint(cement, 0.84));
    }
}

function officeAndTerrace(out, level) {
  const d = uvs.clinicFront,
    e = uvs.officeRear;
  box(out, 'render', 0.023, 0.979, 2.88, 3.12, d, 0.329, white);
  box(out, 'render', 0.033, 0.979, 5.6, 5.98, 0.028, 0.333, white);
  box(out, 'concrete', 0.036, 0.974, 5.975, 6.038, 0.064, 0.32, tint(cement, 0.98));
  glazingBand(out, [0.049, 0.949], 0.086, 3.167, 5.575, level);
  glazingBand(out, [0.076, 0.354], 0.308, 3.169, 5.503, level, false);
  glazingBand(out, [0.535, 0.93], 0.308, 3.169, 5.503, level, false);
  box(out, 'render', 0.352, 0.535, 5.27, 5.592, 0.301, 0.319, cream);
  box(out, 'panel', 0.381, 0.509, 3.145, 5.258, 0.281, 0.29, tint(shade, 0.63));
  box(out, 'render', 0.028, 0.05, 3.112, 5.634, 0.06, e, white);
  box(out, 'render', 0.947, 0.977, 3.112, 5.634, 0.064, e, white);
  const slabLines = [3.098, 4.058, 5.756, 6.728, 8.1];
  for (const line of slabLines)
    box(
      out,
      'render',
      0.057,
      0.939,
      line,
      line + (line === 5.756 ? 0.24 : 0.091),
      d - 0.006,
      0.079,
      white,
    );
  for (const n of [0.056, 0.276, 0.497, 0.718, 0.938])
    box(out, 'render', n - 0.009, n + 0.009, 3.123, 8.17, d - 0.006, 0.088, white);
  if (level > 0)
    for (let i = 0; i < 4; i++) {
      const a = 0.069 + i * 0.22,
        b = a + 0.193;
      grille(out, a, b, 0.053, 6.03, 6.71, level);
    }
  const { left, right, front, back } = uvs.roofShade;
  box(out, 'render', left, right, 10.3, 10.57, front, back, white);
  box(
    out,
    'concrete',
    left + 0.008,
    right - 0.008,
    10.569,
    10.593,
    front + 0.008,
    back - 0.007,
    weather,
  );
  for (const [u, s] of [
    [0.505, 0.084],
    [0.934, 0.082],
    [0.525, 0.295],
    [0.93, 0.293],
  ])
    column(out, u, s, 6.03, 10.33, 0.128, level);
  box(out, 'render', 0.947, 0.992, 6.03, 10.58, 0.078, 0.331, cream);
}

function residence(out, level) {
  const { housingFront: f, housingRear: r } = uvs;
  const a = 0.043,
    b = 0.958;
  box(out, 'render', a, b, 2.17, 3.48, f, r, cream);
  box(out, 'render', a, b, 5.38, 6.24, f, r, white);
  box(out, 'render', a, b, 8.36, 8.97, f, r, white);
  box(out, 'render', a, b, 3.36, 9.32, r - 0.019, r, tint(cream, 0.94));
  box(out, 'render', a, b, 8.95, 9.28, f, f + 0.026, cream);
  box(out, 'render', a, a + 0.022, 3.465, 9.31, f, r, white);
  box(out, 'render', b - 0.028, b, 3.465, 9.31, f, r, white);
  glazingBand(out, [a + 0.029, b - 0.035], f + 0.024, 3.495, 5.365, level);
  glazingBand(out, [a + 0.031, b - 0.039], f + 0.024, 6.262, 8.346, level);
  if (level > 0) {
    box(out, 'concrete', a + 0.022, b - 0.021, 8.96, 8.986, f + 0.028, r - 0.018, weather);
    box(out, 'render', 0.643, 0.89, 9.291, 9.72, 0.755, 0.944, cream);
    box(out, 'concrete', 0.641, 0.892, 9.72, 9.79, 0.753, 0.946, tint(cement, 0.98));
    for (const u of [0.201, 0.505, 0.813])
      column(out, u, 0.788, foundationFloor, 2.2, 0.143, level);
  }
}

function climbingRamp(out, level) {
  const half = [
    { u: 0.185, width: 0.136, start: 0.155, end: 0.59, low: foundationFloor + 0.055, high: 1.21 },
    { u: 0.366, width: 0.155, start: 0.59, end: 0.312, low: 1.21, high: 3.053 },
  ];
  for (const { u, width, start, end, low, high } of half) {
    const d0 = Math.min(start, end),
      d1 = Math.max(start, end),
      lo = start < end ? low : high,
      hi = start < end ? high : low;
    const strip = (slot, u0, u1, offset, h, color) => {
      const coordinates = [
        [u0, d0, lo],
        [u1, d0, lo],
        [u1, d1, hi],
        [u0, d1, hi],
      ];
      loft(
        out,
        slot,
        coordinates.map(([u, d, y]) => P(u, y + offset, d)),
        coordinates.map(([u, d, y]) => P(u, y + offset + h, d)),
        color,
      );
    };
    strip('concrete', u, u + width, -0.145, 0.145, cement);
    for (const v of [u, u + width - 0.015]) {
      strip('render', v, v + 0.015, 0, 0.86, cream);
      if (level > 0) strip('metal', v - 0.002, v + 0.017, 0.841, 0.047, black);
    }
  }
  box(out, 'concrete', 0.184, 0.521, 1.064, 1.21, 0.572, 0.613, tint(cement, 1.06));
  box(out, 'render', 0.184, 0.522, 1.21, 2.053, 0.609, 0.618, cream);
  box(out, 'render', 0.367, 0.52, 2.911, 3.058, 0.28, 0.314, cream);
}

function crown(out, center, radii, n, tintValue, index) {
  const rings = [-0.82, -0.25, 0.41, 0.83].map((height, j) =>
    Array.from({ length: n }, (_, i) => {
      const a = (-i * TAU) / n + 0.16 * j;
      const h = Math.sqrt(1 - height * height),
        r = (1 + 0.21 * variation(i, index + j)) * h;
      return [
        center[0] + radii[0] * Math.cos(a) * r,
        center[1] + radii[1] * (height + 0.081 * variation(i, j + index)),
        center[2] + radii[2] * Math.sin(a) * r,
      ];
    }),
  );
  for (let j = 0; j + 1 < rings.length; j++)
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      quad4(
        out,
        'foliage',
        rings[j][i],
        rings[j][k],
        rings[j + 1][k],
        rings[j + 1][i],
        tint(green, tintValue * (0.955 + 0.095 * variation(i, j))),
      );
    }
  for (let i = 1; i + 1 < n; i++) {
    tri(out, 'foliage', rings[0][0], rings[0][i + 1], rings[0][i], tint(green, tintValue * 0.91));
    tri(
      out,
      'foliage',
      rings.at(-1)[0],
      rings.at(-1)[i],
      rings.at(-1)[i + 1],
      tint(green, tintValue * 1.08),
    );
  }
}

function planeTree(out, level) {
  const { u, depth } = uvs.tree;
  const root = P(u, foundationFloor, depth),
    one = P(u + 0.034, 3.3, depth - 0.004),
    two = P(u + 0.025, 7.7, depth + 0.008);
  const sides = [5, 7, 9, 12][level];
  cylinder(out, 'bark', root, one, 0.38, 0.26, sides, bark);
  cylinder(out, 'bark', one, two, 0.258, 0.15, sides, tint(bark, 1.06));
  const cast = level === 0 ? 3 : level === 1 ? 5 : 7;
  for (let i = 0; i < cast; i++) {
    const a = (i * TAU) / cast + 0.41;
    const start = blend(one, two, 0.28 + 0.073 * i);
    const elbow = [start[0] + Math.cos(a) * 0.66, start[1] + 2.55, start[2] + Math.sin(a) * 0.68];
    const end = [
      elbow[0] + Math.cos(a) * (1.04 + 0.45 * variation(i, 13)),
      9.78 + 0.63 * variation(i, 7),
      elbow[2] + Math.sin(a) * (1.18 + 0.44 * variation(i, 3)),
    ];
    cylinder(out, 'bark', start, elbow, 0.132, 0.078, sides, tint(bark, 1.02));
    if (level > 0) cylinder(out, 'bark', elbow, end, 0.075, 0.028, sides, tint(bark, 1.12));
    const v = [
      1.04 + 0.24 * variation(i, 13),
      1.16 + 0.35 * variation(i, 8),
      1.12 + 0.2 * variation(i, 12),
    ];
    crown(out, end, v, [4, 5, 7, 9][level], 0.89 + 0.115 * variation(i, 21), i);
    if (level > 1) {
      const spread = [Math.cos(a + 0.51) * 0.61, 0.64, Math.sin(a + 0.51) * 0.56];
      crown(
        out,
        end.map((k, j) => k + spread[j]),
        [0.68, 0.8, 0.71],
        [4, 5, 6, 8][level],
        0.94 + 0.09 * variation(i, 9),
        i + 90,
      );
    }
  }
  crown(
    out,
    [two[0] + 0.17, 11.82, two[2] - 0.25],
    [1.51, 1.27, 1.26],
    [4, 5, 8, 10][level],
    1.03,
    217,
  );
}

function build(out, level) {
  forecourt(out, level);
  officeAndTerrace(out, level);
  residence(out, level);
  climbingRamp(out, level);
  planeTree(out, level);
}

export const buildSkyline = layered((out) => build(out, 0));
export const buildDistrict = layered((out) => build(out, 1));
export const buildStreet = layered((out) => build(out, 2));
export const buildCloseup = layered((out) => build(out, 3));
export const buildMaster = buildCloseup;
