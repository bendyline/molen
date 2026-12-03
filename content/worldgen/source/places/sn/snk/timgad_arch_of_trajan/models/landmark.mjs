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
  wall: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.95 },
  sandstone: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.93 },
  limestone: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.94 },
  sett: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.97 },
};

const ashlar = rgb('af916d');
const cutStone = rgb('b59870');
const limestone = rgb('c6b18d');
const weathered = rgb('a08a6c');
const deep = rgb('8f765a');
const roadStone = rgb('aaa398');
const joint = rgb('756a57');
const thickness = site.bodyDepth / 2;
const half = site.bodyWidth / 2;
const spring = ({ height, width }) => height - width / 2;
const bays = [
  { x: -4.83, width: 2.5, height: 3.5, left: -half, right: -2.72, cap: 4.52 },
  { x: 0, width: 4.2, height: 6.65, left: -2.72, right: 2.72, cap: 7.5 },
  { x: 4.83, width: 2.5, height: 3.5, left: 2.72, right: half, cap: 4.52 },
];

const { east, north } = site.axes;
const p = (u, y, d) => [north[0] * u + east[0] * d, y, north[1] * u + east[1] * d];
const xz = (u, d) => {
  const [x, , z] = p(u, 0, d);
  return [x, z];
};
const tint = (c, f) => c.map((v) => Math.min(0.94, v * f));
const stoneVariation = (i, s = 0) => 0.87 + ((i * 37 + s * 29 + 9) % 31) / 100;
const faceQuad = (out, s, slot, vertices, col) =>
  quad4(out, slot, ...(s > 0 ? vertices : vertices.toReversed()), col);
const pi = Math.PI;

function box(out, slot, x0, x1, y0, y1, d0, d1, color) {
  const f = facade(xz(x0, d1), north);
  fbox(out, slot, f, 0, x1 - x0, y0, y1, d0 - d1, 0, color, { bottom: true });
}

function projectingBox(out, s, slot, x0, x1, y0, y1, d0, d1, color) {
  box(out, slot, x0, x1, y0, y1, s * (s > 0 ? d0 : d1), s * (s > 0 ? d1 : d0), color);
}

function course(out, s, x0, x1, y0, y1, d, level, col = ashlar) {
  if (x1 <= x0 || y1 <= y0) return;
  const rows = level < 2 ? 1 : Math.ceil((y1 - y0) / 0.69);
  for (let i = 0; i < rows; i++) {
    const low = y0 + ((y1 - y0) * i) / rows;
    const high = y0 + ((y1 - y0) * (i + 1)) / rows;
    const columns = level < 2 ? 1 : Math.max(1, Math.ceil((x1 - x0) / (level === 2 ? 2.1 : 1.43)));
    for (let j = 0; j < columns; j++) {
      const left = x0 + ((x1 - x0) * j) / columns;
      const right = x0 + ((x1 - x0) * (j + 1)) / columns;
      const tone = level >= 2 ? tint(col, stoneVariation(j + i * 27, s > 0 ? 1 : 4)) : col;
      faceQuad(
        out,
        s,
        'wall',
        [p(left, low, d), p(right, low, d), p(right, high, d), p(left, high, d)],
        tone,
      );
    }
  }
}

function archPoint(bay, theta, d, extra = 0) {
  const r = bay.width / 2 + extra;
  return p(bay.x + r * Math.cos(theta), spring(bay) + r * Math.sin(theta), d);
}

function opening(out, s, bay, level) {
  const d = s * thickness;
  const radius = bay.width / 2;
  course(out, s, bay.left, bay.x - radius, -0.8, bay.cap, d, level);
  course(out, s, bay.x + radius, bay.right, -0.8, bay.cap, d, level);
  const count = [6, 12, 20, 26][level];
  const dOuter = s * (thickness + 0.14);
  const edge = bay.width > 3 ? 0.47 : 0.37;
  for (let i = 0; i < count; i++) {
    const a = (pi * i) / count;
    const b = (pi * (i + 1)) / count;
    const [left, right] = [bay.x + radius * Math.cos(b), bay.x + radius * Math.cos(a)];
    faceQuad(
      out,
      s,
      'wall',
      [archPoint(bay, b, d), archPoint(bay, a, d), p(right, bay.cap, d), p(left, bay.cap, d)],
      tint(ashlar, stoneVariation(i, 2)),
    );
    faceQuad(
      out,
      s,
      'sandstone',
      [
        archPoint(bay, a, dOuter),
        archPoint(bay, a, dOuter, edge),
        archPoint(bay, b, dOuter, edge),
        archPoint(bay, b, dOuter),
      ],
      tint(cutStone, stoneVariation(i, s > 0 ? 1 : 6)),
    );
    if (level >= 1) {
      const trim = s * (thickness + 0.21);
      faceQuad(
        out,
        s,
        'sandstone',
        [
          archPoint(bay, a, trim),
          archPoint(bay, a, trim, 0.13),
          archPoint(bay, b, trim, 0.13),
          archPoint(bay, b, trim),
        ],
        cutStone,
      );
    }
  }
  if (level === 0) return;
  const top = spring(bay);
  for (const sign of [-1, 1]) {
    const x = bay.x + sign * (radius + 0.02);
    const extent = bay.width > 3 ? 0.48 : 0.3;
    projectingBox(
      out,
      s,
      'sandstone',
      x - extent * 0.25,
      x + extent * 0.74,
      top - 0.16,
      top + 0.045,
      thickness - 0.09,
      thickness + 0.25,
      cutStone,
    );
  }
}

function vault(out, bay, level) {
  const count = [6, 12, 20, 26][level];
  for (let i = 0; i < count; i++) {
    const a = (pi * i) / count;
    const b = (pi * (i + 1)) / count;
    quad4(
      out,
      'wall',
      archPoint(bay, a, thickness + 0.14),
      archPoint(bay, b, thickness + 0.14),
      archPoint(bay, b, -thickness - 0.14),
      archPoint(bay, a, -thickness - 0.14),
      tint(ashlar, 0.89),
    );
  }
  const r = bay.width / 2;
  const z = thickness + 0.02;
  for (const s of [-1, 1]) {
    const x = bay.x + s * r;
    const corners = [p(x, -0.22, -z), p(x, -0.22, z), p(x, spring(bay), z), p(x, spring(bay), -z)];
    quad4(out, 'wall', ...(s > 0 ? corners : corners.reverse()), ashlar);
  }
}

function capitalLeaves(out, x, d, base, level) {
  const count = level === 2 ? 8 : 12;
  const ring = (y, i, r) => {
    const a = (2 * pi * i) / count;
    return p(x + r * Math.cos(a), y, d + r * Math.sin(a));
  };
  for (let i = 0; i < count; i++) {
    const a = ring(base, i - 0.41, 0.24);
    const b = ring(base, i + 0.41, 0.24);
    const c = ring(base + 0.3, i, 0.435);
    const crest = ring(base + 0.45, i, 0.389);
    tri(out, 'limestone', b, a, c, tint(limestone, stoneVariation(i, 4)));
    tri(out, 'limestone', b, c, crest, limestone);
    tri(out, 'limestone', c, a, crest, limestone);
  }
}

function mainColumn(out, x, s, level) {
  const d = s * (thickness + 0.42);
  const c = xz(x, d);
  if (level === 0) {
    projectingBox(
      out,
      s,
      'wall',
      x - 0.68,
      x + 0.68,
      -0.51,
      1.45,
      thickness - 0.25,
      thickness + 0.89,
      ashlar,
    );
    projectingBox(
      out,
      s,
      'sandstone',
      x - 0.62,
      x + 0.62,
      8.35,
      8.94,
      thickness - 0.02,
      thickness + 1.13,
      cutStone,
    );
    lathe(
      out,
      'limestone',
      c,
      [
        [1.45, 0.4, 0.4],
        [8.4, 0.3, 0.3],
      ],
      6,
      limestone,
      { capTop: false, capBottom: false },
    );
    return;
  }
  projectingBox(
    out,
    s,
    'sandstone',
    x - 0.71,
    x + 0.71,
    -0.51,
    0.24,
    thickness - 0.25,
    thickness + 0.89,
    weathered,
  );
  projectingBox(
    out,
    s,
    'wall',
    x - 0.63,
    x + 0.63,
    0.24,
    1.17,
    thickness - 0.26,
    thickness + 0.78,
    ashlar,
  );
  projectingBox(
    out,
    s,
    'limestone',
    x - 0.69,
    x + 0.69,
    1.17,
    1.45,
    thickness - 0.21,
    thickness + 0.83,
    limestone,
  );
  const shaft = [
    [1.45, 0.48, 0.48],
    [1.62, 0.48, 0.48],
    [1.73, 0.354, 0.354],
    [7.8, 0.291, 0.291],
    [7.94, 0.334, 0.334],
    [8.1, 0.328, 0.328],
    [8.48, 0.46, 0.46],
    [8.61, 0.47, 0.47],
  ];
  lathe(out, 'limestone', c, shaft, [6, 12, 20, 28][level], limestone, { capTop: false });
  if (level >= 2) {
    const count = level === 2 ? 14 : 22;
    const shaftBase = 2.02;
    const shaftTop = 7.76;
    for (let i = 0; i < count; i++) {
      const a = (2 * pi * i) / count;
      const b = a + (2 * pi * 0.38) / count;
      const at = (theta, y, r) => p(x + r * Math.cos(theta), y, d + r * Math.sin(theta));
      quad4(
        out,
        'limestone',
        at(a, shaftBase, 0.355),
        at(a, shaftTop, 0.298),
        at(b, shaftTop, 0.298),
        at(b, shaftBase, 0.355),
        tint(limestone, stoneVariation(i, 2)),
      );
    }
    capitalLeaves(out, x, d, 8.02, level);
  }
  for (const [w, y0, y1, depth] of [
    [0.49, 8.52, 8.67, 0.92],
    [0.53, 8.65, 8.79, 1.02],
    [0.64, 8.8, 8.94, 1.13],
  ]) {
    projectingBox(
      out,
      s,
      'sandstone',
      x - w,
      x + w,
      y0,
      y1,
      thickness - 0.02,
      thickness + depth,
      cutStone,
    );
  }
}

function pediment(out, x, s, level) {
  const count = [5, 9, 14, 19][level];
  const span = 2.08;
  const at = (i, ry, extent, d) => {
    const angle = (pi * i) / count;
    return p(x + extent * Math.cos(angle), 8.97 + ry * Math.sin(angle), s * (thickness + d));
  };
  for (let i = 0; i < count; i++) {
    const color = tint(cutStone, stoneVariation(i, Math.round(x + 5)));
    faceQuad(
      out,
      s,
      'sandstone',
      [
        at(i, 0.78, span, 0.4),
        at(i, 1.05, span + 0.13, 0.4),
        at(i + 1, 1.05, span + 0.13, 0.4),
        at(i + 1, 0.78, span, 0.4),
      ],
      color,
    );
    quad4(
      out,
      'sandstone',
      ...(s > 0
        ? [
            at(i, 1.05, span + 0.13, 0.4),
            at(i, 1.05, span + 0.13, 0.02),
            at(i + 1, 1.05, span + 0.13, 0.02),
            at(i + 1, 1.05, span + 0.13, 0.4),
          ]
        : [
            at(i + 1, 1.05, span + 0.13, 0.4),
            at(i + 1, 1.05, span + 0.13, 0.02),
            at(i, 1.05, span + 0.13, 0.02),
            at(i, 1.05, span + 0.13, 0.4),
          ]),
      color,
    );
  }
}

function niche(out, bay, s, level) {
  const { x, left, right, cap } = bay;
  const d = s * thickness;
  const low = 4.66,
    high = 7.55,
    w = 1.02;
  course(out, s, left, x - w, cap, 8.72, d, level);
  course(out, s, x + w, right, cap, 8.72, d, level);
  course(out, s, x - w, x + w, cap, low, d, level);
  course(out, s, x - w, x + w, high, 8.72, d, level);
  const back = s * (thickness - 0.49);
  course(out, s, x - w, x + w, low, high, back, level, deep);
  for (const sign of [-1, 1]) {
    const a = x + sign * w;
    faceQuad(
      out,
      -s * sign,
      'sandstone',
      [p(a, low, d), p(a, low, back), p(a, high, back), p(a, high, d)],
      cutStone,
    );
  }
  faceQuad(
    out,
    -s,
    'sandstone',
    [p(x - w, low, back), p(x + w, low, back), p(x + w, low, d), p(x - w, low, d)],
    cutStone,
  );
  faceQuad(
    out,
    s,
    'sandstone',
    [p(x - w, high, back), p(x + w, high, back), p(x + w, high, d), p(x - w, high, d)],
    cutStone,
  );
  pediment(out, x, s, level);
  if (level === 0) return;
  for (const [y, depth] of [
    [4.53, 0.18],
    [7.62, 0.23],
    [7.88, 0.32],
    [8.07, 0.37],
  ]) {
    projectingBox(
      out,
      s,
      'sandstone',
      x - 1.46,
      x + 1.46,
      y,
      y + 0.14,
      thickness - 0.045,
      thickness + depth,
      cutStone,
    );
  }
  for (const sign of [-1, 1]) {
    const u = x + sign * 1.34;
    const y0 = 4.56;
    const kept = (s > 0 && x > 0) || (s < 0 && sign === 1);
    const c = xz(u, s * (thickness + 0.21));
    projectingBox(
      out,
      s,
      'limestone',
      u - 0.27,
      u + 0.27,
      y0,
      y0 + 0.49,
      thickness - 0.01,
      thickness + 0.4,
      weathered,
    );
    if (kept && level >= 1) {
      lathe(
        out,
        'limestone',
        c,
        [
          [5.02, 0.18, 0.18],
          [5.17, 0.14, 0.14],
          [7.43, 0.124, 0.124],
          [7.64, 0.204, 0.204],
        ],
        level >= 2 ? 16 : 10,
        limestone,
      );
    }
  }
}

function facadeDetails(out, s, level) {
  for (const bay of bays) opening(out, s, bay, level);
  for (const bay of [bays[0], bays[2]]) niche(out, bay, s, level);
  course(out, s, -2.72, 2.72, bays[1].cap, 8.72, s * thickness, level);
  course(out, s, -half, half, 8.72, 11.18, s * thickness, level);
  for (const [x0, x1] of [
    [-7.48, -6.63],
    [-3.59, 3.59],
    [6.63, 7.48],
  ]) {
    const courses =
      level === 0
        ? [[8.42, 0.69, 0.39]]
        : [
            [7.92, 0.18, 0.18],
            [8.42, 0.25, 0.39],
            [8.77, 0.16, 0.47],
            [8.96, 0.15, 0.48],
          ];
    for (const [y, h, d] of courses) {
      projectingBox(
        out,
        s,
        'sandstone',
        x0,
        x1,
        y,
        y + h,
        thickness - 0.02,
        thickness + d,
        cutStone,
      );
    }
  }
  for (const x of [-6.95, -3.33, 3.33, 6.95]) mainColumn(out, x, s, level);
}

function crown(out, level) {
  const cornice =
    level === 0
      ? [[10.94, 11.41, 7.74, 1.91]]
      : [
          [10.94, 11.1, 7.66, 1.83],
          [11.1, 11.29, 7.74, 1.91],
          [11.29, 11.41, 7.48, 1.82],
        ];
  for (const [y0, y1, w, d] of cornice) {
    box(out, 'sandstone', -w, w, y0, y1, -d, d, cutStone);
  }
  const fractures = level === 0 ? 3 : 12;
  for (let i = 0; i < fractures; i++) {
    const a = -half + (2 * half * i) / fractures;
    const b = -half + (2 * half * (i + 1)) / fractures;
    box(
      out,
      'wall',
      a + 0.02,
      b - 0.02,
      11.34,
      11.63 - (i % 4) * 0.039,
      -1.69,
      1.69,
      tint(ashlar, stoneVariation(i, 3)),
    );
  }
  box(out, 'sandstone', -7.69, -3.63, 11.56, 11.81, -1.93, 1.96, cutStone);
  box(out, 'wall', -7.39, -4.21, 11.8, 12.01, -1.73, 1.73, ashlar);
}

function paving(out, level) {
  // A short, rutted stretch belongs to the gateway. The continuing Decumanus comes from the map.
  const x = [-2.14, -1.52, -0.92, -0.47, 0.32, 0.94, 1.51, 2.14];
  const d = [-4.96, -4.18, -3.46, -2.64, -1.76, -0.91, -0.04, 0.81, 1.69, 2.55, 3.34, 4.21, 5.04];
  const y = (u, v) =>
    0.068 -
    0.047 * Math.max(0, 1 - Math.abs(Math.abs(u) - 0.95) * 6) +
    0.01 * Math.sin(4.6 * u + v * 4.7);
  const at = (i, j) => {
    const u = x[i] + (i === 0 || i === x.length - 1 ? 0 : 0.11 * Math.sin(i * 7.3 + j * 2.1));
    const v = d[j] + 0.08 * Math.sin(j * 4.3 + i * 1.6);
    return p(u, y(u, v), v);
  };
  if (level < 2) {
    quad4(
      out,
      'sett',
      p(x[0], 0.031, d[0]),
      p(x[0], 0.031, d.at(-1)),
      p(x.at(-1), 0.031, d.at(-1)),
      p(x.at(-1), 0.031, d[0]),
      roadStone,
    );
    return;
  }
  for (let i = 1; i < x.length; i++)
    for (let j = 1; j < d.length; j++) {
      const tile = [at(i - 1, j - 1), at(i - 1, j), at(i, j), at(i, j - 1)];
      const center = tile.reduce((acc, v) => acc.map((q, k) => q + v[k] / 4), [0, 0, 0]);
      const rock = tile.map((v) => v.map((q, k) => center[k] + 0.972 * (q - center[k])));
      const col = tint(roadStone, stoneVariation(i * 4 + j, 5));
      tri(out, 'sett', rock[0], rock[1], rock[2], col);
      tri(out, 'sett', rock[0], rock[2], rock[3], col);
    }
  quad4(
    out,
    'sett',
    p(x[0], 0.009, d[0]),
    p(x[0], 0.009, d.at(-1)),
    p(x.at(-1), 0.009, d.at(-1)),
    p(x.at(-1), 0.009, d[0]),
    joint,
  );
}

function build(out, level) {
  for (const s of [-1, 1]) facadeDetails(out, s, level);
  for (const bay of bays) vault(out, bay, level);
  for (const side of [-1, 1]) {
    const x = side * half;
    const corners = [
      p(x, -0.8, thickness),
      p(x, -0.8, -thickness),
      p(x, 11.22, -thickness),
      p(x, 11.22, thickness),
    ];
    quad4(out, 'wall', ...(side > 0 ? corners : corners.reverse()), weathered);
  }
  crown(out, level);
  paving(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
