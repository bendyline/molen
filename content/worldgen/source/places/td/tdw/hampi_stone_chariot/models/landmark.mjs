import {
  facade,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  granite: { slot: 'wall', graph: 'stone_granite', roughness: 0.96 },
  relief: { slot: 'wall', graph: 'stone_granite', roughness: 0.94 },
  weathered: { slot: 'roof', graph: 'stone_granite', roughness: 0.99 },
};

const granite = rgb('b7a084');
const carving = rgb('ccb497');
const shade = rgb('8c7459');
const crown = rgb('625448');
const interior = rgb('40362b');
const { cross, front, coreCenter, grades } = site;
const tau = 2 * Math.PI;
const tint = (color, factor) => color.map((c) => c * factor);
const W = (x, y, z) => [
  coreCenter[0] + x * cross[0] + z * front[0],
  y,
  coreCenter[1] + x * cross[1] + z * front[1],
];
const xz = (x, z) => {
  const [a, , b] = W(x, 0, z);
  return [a, b];
};
const plusZ = (z) => facade(xz(0, z), cross);
const minusZ = (z) =>
  facade(
    xz(0, z),
    cross.map((v) => -v),
  );
const plusX = (x) =>
  facade(
    xz(x, 0),
    front.map((v) => -v),
  );
const minusX = (x) => facade(xz(x, 0), front);

function box(out, slot, x0, x1, y0, y1, z0, z1, color) {
  fbox(out, slot, plusZ(z1), x0, x1, y0, y1, z0 - z1, 0, color, { bottom: true });
}

function foundation(out, x0, x1, z0, z1, y) {
  const plan = [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ];
  const sample = (x, z) => {
    const [u, v] = xz(x, z).map((point) => point + 12);
    const i = Math.floor(u),
      j = Math.floor(v),
      a = u - i,
      b = v - j;
    const row = (k) => grades[k][i] * (1 - a) + grades[k][i + 1] * a;
    return Math.min(y - 0.035, row(j) * (1 - b) + row(j + 1) * b - 0.135);
  };
  for (let i = 0; i < plan.length; i++) {
    const [x, z] = plan[i],
      [u, v] = plan[(i + 1) % plan.length];
    quad4(
      out,
      'granite',
      W(x, sample(x, z), z),
      W(x, y, z),
      W(u, y, v),
      W(u, sample(u, v), v),
      shade,
    );
  }
}

function band(out, slot, rows, color, cut = 0.09, zCenter = 0, xCenter = 0) {
  const rings = rows.map(([y, x, z]) => {
    const c = Math.min(x * 0.65, z * 0.65, cut);
    return [
      [-x + c, -z],
      [x - c, -z],
      [x, -z + c],
      [x, z - c],
      [x - c, z],
      [-x + c, z],
      [-x, z - c],
      [-x, -z + c],
    ].map(([u, v]) => W(u + xCenter, y, v + zCenter));
  });
  for (let r = 1; r < rings.length; r++) {
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8;
      quad4(
        out,
        slot,
        rings[r - 1][i],
        rings[r][i],
        rings[r][j],
        rings[r - 1][j],
        tint(color, 0.975 + 0.03 * Math.sin(r * 1.33 + i * 2.78)),
      );
    }
  }
  const top = rings.at(-1);
  for (let i = 1; i < 7; i++) tri(out, slot, top[0], top[i + 1], top[i], color);
}

function wheel(out, side, z, level, index) {
  const n = [10, 12, 28, 44][level];
  const y = 0.91,
    diameter = index === 0 ? 0.755 : 0.705;
  const x = 1.48;
  const profile =
    level === 0
      ? [
          [-0.15, 0.92],
          [0, 1],
          [0.16, 0.93],
          [0.221, 0.18],
          [0.349, 0.125],
        ]
      : level === 1
        ? [
            [-0.16, 0.89],
            [0, 1],
            [0.145, 0.963],
            [0.18, 0.815],
            [0.239, 0.173],
            [0.361, 0.122],
          ]
        : [
            [-0.186, 0.86],
            [-0.125, 0.965],
            [0.031, 1],
            [0.127, 0.982],
            [0.169, 0.925],
            [0.178, 0.858],
            [0.189, 0.815],
            [0.189, 0.672],
            [0.203, 0.61],
            [0.199, 0.536],
            [0.217, 0.41],
            [0.212, 0.255],
            [0.251, 0.168],
            [0.366, 0.142],
            [0.383, 0.105],
          ];
  const rings = profile.map(([depth, radius], row) =>
    Array.from({ length: n }, (_, i) => {
      const angle = (-side * i * tau) / n;
      const r =
        diameter * radius * (1 + (level > 1 ? 0.012 * Math.sin(i * 3.89 + row * 0.17 + index) : 0));
      return W(side * (x + depth), y + r * Math.cos(angle), z + r * Math.sin(angle));
    }),
  );
  for (let k = 1; k < rings.length; k++) {
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const color = k % 4 === 0 ? carving : granite;
      quad4(
        out,
        'granite',
        rings[k - 1][i],
        rings[k][i],
        rings[k][j],
        rings[k - 1][j],
        tint(color, 0.95 + 0.075 * Math.sin(i * 4.13 + index * 2.47 + k * 1.64)),
      );
    }
  }
  const face = rings.at(-1);
  const hub = W(side * (x + profile.at(-1)[0] + 0.016), y, z);
  for (let i = 0; i < n; i++) tri(out, 'relief', hub, face[(i + 1) % n], face[i], shade);
  const inside = rings[0],
    innerHub = W(side * (x + profile[0][0]), y, z);
  for (let i = 0; i < n; i++) tri(out, 'granite', innerHub, inside[i], inside[(i + 1) % n], shade);
  if (level < 2) return;
  const reliefs = level === 2 ? 20 : 32;
  for (const [row, rad, depth] of [
    [0, 0.735, 0.198],
    [1, 0.495, 0.215],
    [2, 0.878, 0.184],
  ]) {
    for (let i = 0; i < reliefs; i++) {
      const a = ((i + row * 0.42) * tau) / reliefs;
      const dot = (radius, angle, width) =>
        W(
          side * (x + width),
          y + diameter * radius * Math.cos(angle),
          z + diameter * radius * Math.sin(angle),
        );
      const pts = [
        dot(rad - 0.044, a, depth),
        dot(rad, a - side * 0.081, depth),
        dot(rad + 0.044, a, depth),
        dot(rad, a + side * 0.081, depth),
      ];
      const high = dot(rad, a, depth + 0.022);
      for (let j = 0; j < 4; j++)
        tri(
          out,
          'relief',
          pts[j],
          pts[(j + 1) % 4],
          high,
          tint(carving, 0.88 + 0.1 * Math.sin(i * 3.1 + index + row)),
        );
    }
  }
}

function frieze(out, F, width, y, depth, cellWidth, rows, level) {
  const bays = Math.ceil(width / cellWidth);
  for (let i = 0; i < bays; i++) {
    const u = ((i + 0.5) * width) / bays - width / 2;
    const c = tint(carving, 0.905 + 0.065 * Math.sin(i * 2.81 + y * 7.35));
    fbox(
      out,
      'relief',
      F,
      u - cellWidth * 0.37,
      u + cellWidth * 0.37,
      y,
      y + rows,
      depth,
      depth + 0.023,
      c,
    );
    if (level < 2) continue;
    const a = F.P(u - cellWidth * 0.26, y + rows * 0.51, depth + 0.026);
    const b = F.P(u, y + rows * 0.14, depth + 0.026);
    const d = F.P(u + cellWidth * 0.26, y + rows * 0.51, depth + 0.026);
    const e = F.P(u, y + rows * 0.85, depth + 0.026);
    const h = F.P(u, y + rows * 0.48, depth + 0.052);
    for (const [p, q] of [
      [a, b],
      [b, d],
      [d, e],
      [e, a],
    ])
      tri(out, 'relief', p, q, h, tint(c, 1.06));
  }
}

function decoratedSides(out, x, z, y, height, width, level) {
  const faces = [
    [plusZ(z), x * 2],
    [minusZ(-z), x * 2],
    [plusX(x), z * 2],
    [minusX(-x), z * 2],
  ];
  for (const [F, w] of faces) frieze(out, F, w - 0.17, y, 0.002, width, height, level);
}

function columns(out, x, z, level, index) {
  const position = xz(x, z);
  const colors = [granite, carving, shade];
  const color = colors[index % 3 === 2 ? 1 : 0];
  const n = [5, 6, 10, 14][level];
  const profile =
    level === 0
      ? [
          [2.16, 0.19],
          [2.48, 0.15],
          [3.68, 0.13],
          [3.93, 0.245],
        ]
      : level === 1
        ? [
            [2.13, 0.23],
            [2.34, 0.22],
            [2.49, 0.134],
            [3.34, 0.112],
            [3.58, 0.159],
            [3.81, 0.239],
            [4.0, 0.248],
          ]
        : [
            [2.13, 0.23],
            [2.24, 0.23],
            [2.31, 0.19],
            [2.42, 0.19],
            [2.48, 0.133],
            [2.63, 0.124],
            [3.32, 0.106],
            [3.46, 0.112],
            [3.52, 0.157],
            [3.62, 0.151],
            [3.68, 0.177],
            [3.76, 0.217],
            [3.88, 0.246],
            [4.0, 0.248],
          ];
  lathe(
    out,
    'granite',
    position,
    profile.map(([y, r]) => [y, r, r * 0.94]),
    n,
    color,
  );
  if (level < 2) return;
  for (const [a, b] of [
    [-0.18, 0],
    [0.18, 0],
    [0, -0.17],
    [0, 0.17],
  ]) {
    const side = xz(x + a, z + b);
    lathe(
      out,
      'relief',
      side,
      [
        [2.54, 0.041, 0.041],
        [2.71, 0.051, 0.051],
        [3.46, 0.043, 0.043],
        [3.55, 0.062, 0.062],
      ],
      level === 2 ? 5 : 7,
      carving,
    );
  }
}

function recess(out, F, u, w, level, ornate = true) {
  const y0 = 2.56,
    top = 3.72,
    inset = 0.052;
  fbox(out, 'weathered', F, u - w / 2, u + w / 2, y0, top, -0.044, -0.025, interior);
  fbox(
    out,
    'granite',
    F,
    u - w / 2 - 0.082,
    u - w / 2,
    y0 - 0.055,
    top + 0.11,
    -0.032,
    inset,
    carving,
  );
  fbox(
    out,
    'granite',
    F,
    u + w / 2,
    u + w / 2 + 0.082,
    y0 - 0.055,
    top + 0.11,
    -0.032,
    inset,
    carving,
  );
  fbox(
    out,
    'relief',
    F,
    u - w / 2 - 0.07,
    u + w / 2 + 0.07,
    top,
    top + 0.12,
    -0.01,
    inset + 0.025,
    carving,
  );
  if (level < 2 || !ornate) return;
  const a = F.P(u, y0 + 0.45, -0.006),
    b = F.P(u - 0.21 * w, y0 + 0.64, -0.007);
  const c = F.P(u, y0 + 0.86, -0.005),
    d = F.P(u + 0.21 * w, y0 + 0.64, -0.008);
  const peak = F.P(u, y0 + 0.62, inset + 0.008);
  for (const [p, q] of [
    [a, d],
    [d, c],
    [c, b],
    [b, a],
  ])
    tri(out, 'relief', p, q, peak, tint(granite, 0.88));
}

function sanctuary(out, level) {
  // The west portal has an open dark reveal and set-back rear wall.
  box(out, 'granite', -1.24, 1.24, 2.08, 3.82, -1.34, -0.96, granite);
  for (const side of [-1, 1]) {
    const a = side * 0.6,
      b = side * 1.24;
    box(out, 'granite', Math.min(a, b), Math.max(a, b), 2.1, 3.82, -0.96, 1.2, shade);
  }
  box(out, 'granite', -0.61, 0.61, 3.62, 3.82, -1.03, 1.27, shade);
  box(out, 'weathered', -0.63, 0.63, 2.15, 3.63, -0.93, -0.86, interior);
  box(out, 'relief', -0.69, 0.69, 2.05, 2.2, -1.2, 1.35, carving);
  if (level === 0) {
    for (const x of [-1.27, 1.27])
      for (const z of [-1.27, 1.22])
        box(out, 'granite', x - 0.13, x + 0.13, 2.18, 3.99, z - 0.13, z + 0.13, carving);
    band(
      out,
      'granite',
      [
        [3.89, 1.52, 1.53],
        [4.16, 1.68, 1.67],
      ],
      carving,
    );
    box(out, 'weathered', -1.3, 1.3, 4.17, 4.33, -1.3, 1.28, crown);
    return;
  }
  for (const [i, [x, z]] of [
    [-1.35, 1.19],
    [1.35, 1.19],
    [-1.35, -1.19],
    [1.35, -1.19],
    [-1.31, 0],
    [1.31, 0],
    [-0.48, -1.23],
    [0.48, -1.23],
  ].entries()) {
    columns(out, x, z, level, i);
  }
  for (const F of [plusX(1.242), minusX(-1.242), minusZ(-1.341)]) {
    for (const u of level === 1 ? [-0.68, 0.68] : [-0.83, 0, 0.83]) recess(out, F, u, 0.57, level);
  }
  const west = plusZ(1.203);
  for (const u of [-0.91, 0.91]) recess(out, west, u, 0.32, level, false);
  for (const [u, width] of [
    [-0.606, 0.096],
    [0.606, 0.096],
  ]) {
    fbox(out, 'relief', west, u - width, u + width, 2.23, 3.7, -0.19, 0.075, carving);
    fbox(out, 'relief', west, u - 0.134, u + 0.134, 2.28, 2.54, -0.09, 0.16, shade);
  }
  fbox(out, 'relief', west, -0.72, 0.72, 3.64, 3.81, -0.045, 0.102, carving);
  band(
    out,
    'granite',
    [
      [3.84, 1.42, 1.42],
      [3.91, 1.62, 1.59],
      [3.99, 1.68, 1.65],
    ],
    shade,
  );
  band(
    out,
    'relief',
    [
      [3.99, 1.67, 1.64],
      [4.08, 1.75, 1.69],
      [4.17, 1.66, 1.62],
    ],
    carving,
  );
  decoratedSides(out, 1.65, 1.61, 4.06, 0.084, level === 1 ? 0.49 : 0.142, level);
  band(
    out,
    'granite',
    [
      [4.16, 1.6, 1.55],
      [4.24, 1.58, 1.56],
      [4.32, 1.48, 1.44],
    ],
    granite,
  );
  const darkCourse = [
    [-1.29, -1.23, 0.27, 0.58],
    [-0.7, -1.23, 0.53, 0.69],
    [-0.11, -1.23, 0.47, 0.53],
    [0.43, -1.23, 0.4, 0.56],
    [0.93, -1.23, 0.34, 0.54],
    [-1.29, 0.76, 0.25, 0.48],
    [-0.9, 0.83, 0.54, 0.38],
    [-0.27, 0.8, 0.52, 0.44],
    [0.32, 0.81, 0.44, 0.4],
    [0.83, 0.84, 0.44, 0.42],
  ];
  for (const [i, [x, z, xw, zw]] of darkCourse.entries()) {
    const h = 0.1 + 0.095 * (0.5 + 0.5 * Math.sin(i * 5.1));
    box(
      out,
      'weathered',
      x,
      x + xw,
      4.3,
      4.3 + h,
      z,
      z + zw,
      tint(crown, 0.91 + 0.12 * Math.sin(i * 3.74)),
    );
  }
  if (level < 2) return;
  for (const [F, w] of [
    [plusZ(1.51), 3.0],
    [minusZ(-1.51), 3.0],
    [plusX(1.53), 2.93],
    [minusX(-1.53), 2.93],
  ]) {
    frieze(out, F, w, 3.89, 0.035, 0.26, 0.083, level);
    for (let i = 0; i < 10; i++) {
      const u = ((i + 0.5) * w) / 10 - w / 2;
      fbox(out, 'relief', F, u - 0.055, u + 0.055, 3.787, 3.91, 0.013, 0.107, shade);
    }
  }
}

function body(out, level) {
  foundation(out, -1.88, 1.88, -2.14, 2.09, -0.086);
  if (level === 0) {
    box(out, 'granite', -1.89, 1.89, -0.095, 0.185, -2.15, 2.03, shade);
    box(out, 'granite', -1.18, 1.18, 0.15, 1.73, -1.51, 1.52, shade);
    box(out, 'relief', -1.61, 1.61, 1.68, 2.15, -1.73, 1.85, carving);
    return;
  }
  band(
    out,
    'granite',
    [
      [-0.09, 1.92, 2.14],
      [0.053, 1.92, 2.14],
      [0.117, 1.82, 2.09],
    ],
    shade,
    0.045,
    -0.03,
  );
  band(
    out,
    'relief',
    [
      [0.11, 1.83, 2.08],
      [0.233, 1.83, 2.08],
      [0.29, 1.74, 2.02],
    ],
    granite,
    0.061,
    -0.03,
  );
  band(
    out,
    'granite',
    [
      [0.244, 1.15, 1.53],
      [0.366, 1.24, 1.59],
      [0.487, 1.2, 1.56],
      [0.631, 1.14, 1.44],
      [0.765, 1.1, 1.43],
    ],
    shade,
    0.12,
  );
  band(
    out,
    'granite',
    [
      [0.751, 1.11, 1.45],
      [0.9, 1.25, 1.55],
      [1.03, 1.29, 1.67],
      [1.16, 1.15, 1.59],
      [1.37, 1.17, 1.59],
    ],
    granite,
    0.15,
  );
  band(
    out,
    'granite',
    [
      [1.31, 1.28, 1.67],
      [1.44, 1.53, 1.8],
      [1.55, 1.57, 1.8],
      [1.7, 1.51, 1.75],
      [1.8, 1.58, 1.79],
    ],
    shade,
    0.14,
    0.027,
  );
  band(
    out,
    'relief',
    [
      [1.79, 1.58, 1.79],
      [1.88, 1.65, 1.86],
      [1.96, 1.61, 1.8],
      [2.025, 1.66, 1.85],
      [2.14, 1.66, 1.85],
    ],
    carving,
    0.15,
    0.028,
  );
  if (level >= 2) decoratedSides(out, 1.83, 2.043, 0.13, 0.078, 0.196, level);
  decoratedSides(out, 1.645, 1.825, 1.984, 0.082, level === 1 ? 0.46 : 0.16, level);
  if (level < 2) return;
  for (const x of [-1.29, 1.29]) {
    const F = x > 0 ? plusX(x) : minusX(x);
    for (const z of [-1.28, -0.54, 0.36, 1.16]) {
      fbox(out, 'granite', F, z - 0.2, z + 0.2, 1.28, 1.5, 0.013, 0.157, shade);
      fbox(out, 'relief', F, z - 0.12, z + 0.15, 1.35, 1.58, 0.05, 0.203, tint(carving, 0.87));
    }
  }
}

// Carved elephant masses on the short west plinths. Trunks and ears follow the surviving profiles.
function sculpture(out, x, y, z, rx, ry, rz, level, color) {
  const n = [5, 7, 10, 14][level];
  const rows = [
    [-0.84, 0.47],
    [-0.51, 0.89],
    [0.12, 1],
    [0.64, 0.77],
    [0.94, 0.37],
  ];
  lathe(
    out,
    'granite',
    xz(x, z),
    rows.map(([h, r]) => [y + h * ry, r * rx, r * rz]),
    n,
    color,
    { capBottom: true },
  );
}

function elephant(out, x, level, index) {
  const z = 2.76,
    y = 0.19,
    c = index === 0 ? carving : granite;
  foundation(out, x - 0.39, x + 0.39, 2.08, 3.48, -0.063);
  box(out, 'granite', x - 0.4, x + 0.4, -0.07, y, 2.07, 3.49, granite);
  if (level === 0) {
    box(out, 'granite', x - 0.216, x + 0.216, y, 0.76, 2.35, 3.0, c);
    box(out, 'relief', x - 0.17, x + 0.17, 0.5, 0.88, 2.96, 3.3, c);
    box(out, 'granite', x - 0.094, x + 0.094, 0.39, 0.57, 3.26, 3.43, c);
    return;
  }
  sculpture(out, x, 0.645, z - 0.098, 0.294, 0.309, 0.439, level, c);
  sculpture(out, x, 0.786, z + 0.244, 0.214, 0.224, 0.259, level, c);
  for (const s of [-1, 1])
    for (const j of [-1, 1]) {
      lathe(
        out,
        'granite',
        xz(x + s * 0.148, z + j * 0.209 - 0.041),
        [
          [y, 0.088, 0.116],
          [0.29, 0.086, 0.105],
          [0.46, 0.11, 0.123],
          [0.59, 0.123, 0.145],
        ],
        level === 1 ? 5 : 8,
        c,
      );
    }
  const trunk = [
    [0.765, 0.406, 0.105],
    [0.66, 0.472, 0.099],
    [0.592, 0.535, 0.076],
    [0.555, 0.597, 0.068],
    [0.579, 0.663, 0.056],
    [0.63, 0.684, 0.036],
  ];
  const n = [5, 6, 9, 12][level];
  const trunkPoint = ([h, d, r], i) => {
    const a = (i * tau) / n;
    return W(x + r * Math.cos(a), h + r * 0.71 * Math.sin(a), z + d - r * 0.14 * Math.sin(a));
  };
  for (let r = 1; r < trunk.length; r++)
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      quad4(
        out,
        'granite',
        trunkPoint(trunk[r - 1], i),
        trunkPoint(trunk[r - 1], j),
        trunkPoint(trunk[r], j),
        trunkPoint(trunk[r], i),
        c,
      );
    }
  const tip = W(x, 0.627, z + 0.687);
  for (let i = 0; i < n; i++)
    tri(out, 'granite', tip, trunkPoint(trunk.at(-1), i), trunkPoint(trunk.at(-1), (i + 1) % n), c);
  for (const s of [-1, 1]) {
    sculpture(out, x + s * 0.166, 0.742, z + 0.157, 0.065, 0.138, 0.161, level, tint(c, 0.95));
    if (level >= 2) {
      sculpture(out, x + s * 0.174, 0.785, z + 0.335, 0.031, 0.026, 0.041, 1, shade);
      sculpture(out, x + s * 0.106, 0.615, z + 0.43, 0.048, 0.04, 0.086, 1, carving);
      const F = s > 0 ? plusX(x + 0.21) : minusX(x - 0.21);
      fbox(
        out,
        'relief',
        F,
        s * 0.194 - 0.029,
        s * 0.194 + 0.029,
        0.52,
        0.79,
        -0.03,
        0.052,
        tint(shade, 0.91),
      );
    }
  }
}

function build(out, level) {
  body(out, level);
  for (const side of [-1, 1])
    for (const [i, z] of [-1.055, 1.058].entries()) wheel(out, side, z, level, i);
  sanctuary(out, level);
  elephant(out, -0.78, level, 0);
  elephant(out, 0.78, level, 1);
  const steps = level === 0 ? 4 : 8;
  for (let i = 0; i < steps; i++) {
    const z = 1.78 + i * 0.114,
      y = 1.59 - (i * 1.36) / (steps - 1);
    box(
      out,
      'granite',
      -0.285,
      0.285,
      y - 0.198,
      y,
      z - 0.074,
      z + 0.08,
      tint(shade, 0.92 + 0.035 * i),
    );
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
