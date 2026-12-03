import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  prism,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const sandstone = [0.69, 0.58, 0.438];
const stoneLight = [0.83, 0.73, 0.59];
const stoneDark = [0.49, 0.429, 0.333];
const glaze = [0.145, 0.204, 0.235];
const sash = [0.48, 0.524, 0.521];
const copper = [0.221, 0.282, 0.257];
const rust = [0.36, 0.217, 0.161];
const gold = [0.76, 0.592, 0.275];
const ref = 'palette:#ffffff';

const mix = (a, b, t) => a + (b - a) * t;
function rect(x0, x1, z0, z1, y) {
  return [
    [x0, y, z0],
    [x0, y, z1],
    [x1, y, z1],
    [x1, y, z0],
  ];
}
function sideOf(shape, side, z) {
  const points = shape.filter((p) => Math.sign(p[0]) === side).sort((a, b) => a[1] - b[1]);
  return mix(points[0][0], points[1][0], (z - points[0][1]) / (points[1][1] - points[0][1]));
}
function wallPanel(out, field, side, slot, z0, z1, y0, y1, color, depth = 0) {
  quad(
    out,
    slot,
    [
      [field(side, z0) + side * depth, y0, z0],
      [field(side, z1) + side * depth, y0, z1],
      [field(side, z1) + side * depth, y1, z1],
      [field(side, z0) + side * depth, y1, z0],
    ],
    [side, 0, 0],
    color,
  );
}
function frontBeam(out, slot, field, side, a, b, width, depth, color, offset = 0.06) {
  const vertex = ([z, y]) => [field(side, z) + side * offset, y, z];
  if (field.level === 3) {
    beam(out, slot, vertex(a), vertex(b), width, depth, color);
    return;
  }
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = ((b[1] - a[1]) * width) / (2 * len),
    v = ((a[0] - b[0]) * width) / (2 * len);
  quad(
    out,
    slot,
    [
      [a[0] + u, a[1] + v],
      [b[0] + u, b[1] + v],
      [b[0] - u, b[1] - v],
      [a[0] - u, a[1] - v],
    ].map(vertex),
    [side, 0, 0],
    color,
  );
}
function arch(out, site, field, level) {
  const floor = site.crossingDeckHeight,
    spring = 7.05,
    rise = 2.29,
    width = 2.32,
    top = 11;
  const segments = [4, 8, 13, 18][level];
  const inner = (t) => [Math.cos(t) * width, spring + Math.sin(t) * rise];
  const rim = Array.from({ length: segments + 1 }, (_, i) => inner(Math.PI * (1 - i / segments)));
  const minV = Math.min(...site.shapes.tower.map((p) => p[1]));
  const maxV = Math.max(...site.shapes.tower.map((p) => p[1]));
  for (const sign of [-1, 1]) {
    wallPanel(out, field, sign, 'stone', minV, -width, floor, top, sandstone);
    wallPanel(out, field, sign, 'stone', width, maxV, floor, top, sandstone);
    for (let i = 0; i < segments; i++) {
      const [a, ay] = rim[i],
        [b, by] = rim[i + 1];
      quad(
        out,
        'stone',
        [
          [field(sign, a), ay, a],
          [field(sign, b), by, b],
          [field(sign, b), top, b],
          [field(sign, a), top, a],
        ],
        [sign, 0, 0],
        sandstone,
      );
      if (level === 0) continue;
      const t0 = Math.PI * (1 - i / segments),
        t1 = Math.PI * (1 - (i + 1) / segments);
      const point = (t, r) => [
        field(sign, Math.cos(t) * (width + r)) + sign * 0.08,
        spring + Math.sin(t) * (rise + r),
        Math.cos(t) * (width + r),
      ];
      quad(
        out,
        'trim',
        [point(t0, 0.045), point(t1, 0.045), point(t1, 0.36), point(t0, 0.36)],
        [sign, 0, 0],
        i % 3 === 0 ? stoneLight : sandstone,
      );
      if (level >= 2)
        frontBeam(out, 'trim', field, sign, [a, ay], [b, by], 0.12, 0.15, stoneLight, 0.125);
    }
    if (level >= 1) {
      for (const s of [-1, 1]) {
        frontBeam(
          out,
          'trim',
          field,
          sign,
          [s * (width + 0.21), floor],
          [s * (width + 0.21), spring],
          0.4,
          0.24,
          stoneLight,
          0.05,
        );
        frontBeam(
          out,
          'trim',
          field,
          sign,
          [s * (width + 0.06), floor],
          [s * (width + 0.06), spring],
          0.09,
          0.12,
          stoneDark,
          0.11,
        );
      }
    }
  }
  for (let i = 0; i < segments; i++) {
    const [a, ay] = rim[i],
      [b, by] = rim[i + 1];
    const q = [
      [field(-1, a), ay, a],
      [field(1, a), ay, a],
      [field(1, b), by, b],
      [field(-1, b), by, b],
    ];
    quad(out, 'passage', q, normalFor(...q), stoneDark);
  }
  for (const s of [-1, 1]) {
    const z = s * width;
    quad(
      out,
      'passage',
      [
        [field(-1, z), floor, z],
        [field(1, z), floor, z],
        [field(1, z), spring, z],
        [field(-1, z), spring, z],
      ],
      [0, 0, -s],
      stoneDark,
    );
  }
  const tread = [
    [-7.31, -width],
    [7.26, -width],
    [7.26, width],
    [-7.31, width],
  ];
  prism(out, 'paving', tread, floor - 0.18, floor, [0.49, 0.454, 0.385]);
}

function sashWindow(out, field, side, z, y, level) {
  const w = 1.24,
    h = 2.11,
    left = z - w / 2,
    right = z + w / 2;
  wallPanel(
    out,
    field,
    side,
    'passage',
    left - 0.13,
    right + 0.13,
    y - 0.11,
    y + h + 0.12,
    stoneDark,
    0.022,
  );
  wallPanel(out, field, side, 'glass', left, right, y, y + h, glaze, 0.042);
  for (const x of level < 2 ? [left, right] : [left, z, right])
    frontBeam(out, 'frame', field, side, [x, y], [x, y + h], 0.077, 0.09, sash, 0.076);
  for (const q of [0, 0.56, 1])
    frontBeam(
      out,
      'frame',
      field,
      side,
      [left, y + q * h],
      [right, y + q * h],
      0.07,
      0.08,
      sash,
      0.078,
    );
  frontBeam(
    out,
    'trim',
    field,
    side,
    [left - 0.22, y - 0.14],
    [right + 0.22, y - 0.14],
    0.19,
    0.34,
    stoneLight,
    0.115,
  );
  const arch = [
    [-0.89, 0],
    [-0.63, 0.04],
    [-0.42, 0.21],
    [-0.21, 0.4],
    [0, 0.45],
    [0.22, 0.4],
    [0.42, 0.21],
    [0.63, 0.04],
    [0.89, 0],
  ];
  const points = level === 1 ? arch.filter((_, i) => i % 2 === 0) : arch;
  for (let i = 0; i < points.length - 1; i++) {
    const [a, ay] = points[i],
      [b, by] = points[i + 1];
    frontBeam(
      out,
      'trim',
      field,
      side,
      [z + a, y + h + ay],
      [z + b, y + h + by],
      0.14,
      0.22,
      stoneLight,
      0.114,
    );
  }
  if (level >= 2) {
    for (const d of [-1, 1])
      frontBeam(
        out,
        'trim',
        field,
        side,
        [z + d * 0.79, y],
        [z + d * 0.79, y + h + 0.07],
        0.107,
        0.17,
        sandstone,
        0.105,
      );
    frontBeam(
      out,
      'trim',
      field,
      side,
      [z, y + h + 0.04],
      [z, y + h + 0.41],
      0.21,
      0.24,
      stoneLight,
      0.17,
    );
  }
}

function balcony(out, field, side, level) {
  const segments = level === 0 ? 3 : level === 1 ? 5 : level === 2 ? 9 : 15;
  const rail = Array.from({ length: segments + 1 }, (_, i) => {
    const z = (i / segments - 0.5) * 5.29;
    return [z, 0.43 + 0.67 * Math.cos((Math.PI * z) / 5.3)];
  });
  const front = (z, depth, y) => [field(side, z) + side * depth, y, z];
  const ring = [
    [field(side, -2.65), -2.65],
    [field(side, 2.65), 2.65],
    ...rail.toReversed().map(([z, d]) => [field(side, z) + side * d, z]),
  ];
  prism(out, 'trim', side > 0 ? ring : [...ring].reverse(), 9.65, 9.94, stoneLight);
  for (let i = 0; i < rail.length - 1; i++) {
    const [a, d] = rail[i],
      [b, e] = rail[i + 1];
    beam(out, 'trim', front(a, d, 10.66), front(b, e, 10.66), 0.105, 0.16, stoneLight);
    if (level === 0) continue;
    if (level === 1) {
      const mid = (a + b) / 2,
        dep = (d + e) / 2;
      beam(out, 'trim', front(mid, dep, 9.94), front(mid, dep, 10.64), 0.13, 0.08, stoneLight);
      continue;
    }
    const y = 10.3;
    const mid = (a + b) / 2,
      dep = (d + e) / 2;
    beam(
      out,
      'trim',
      front(mid - 0.17, dep - 0.03, 9.94),
      front(mid + 0.11, dep + 0.02, y),
      0.12,
      0.08,
      sandstone,
    );
    beam(
      out,
      'trim',
      front(mid + 0.11, dep + 0.02, y),
      front(mid - 0.16, dep - 0.01, 10.64),
      0.105,
      0.07,
      stoneLight,
    );
    if (level >= 2)
      beam(
        out,
        'trim',
        front(mid + 0.16, dep - 0.02, 9.94),
        front(mid - 0.18, dep - 0.02, 10.62),
        0.075,
        0.07,
        stoneLight,
      );
  }
  if (level >= 1)
    for (const z of [-1.64, 0, 1.64]) {
      const a = front(z, 0.24, 9.17),
        b = front(z, 0.86, 9.65);
      beam(out, 'trim', a, b, 0.38, 0.42, stoneLight);
    }
}

function clockAndArms(out, field, side, level) {
  const zero = -0.55;
  const roofFace = field(side, zero) + side * 0.39;
  const n = level === 0 ? 8 : level === 1 ? 14 : 22;
  out.addConvexPolygon(
    'paint',
    ref,
    Array.from({ length: n }, (_, i) => {
      const t = (i * 2 * Math.PI) / n;
      return [roofFace + side * 0.025, 17.57 + 0.78 * Math.sin(t), zero + 0.78 * Math.cos(t)];
    }),
    [side, 0, 0],
    (p) => [p[2], p[1]],
    [0.54, 0.244, 0.162],
  );
  if (level === 0) return;
  tube(
    out,
    'paint',
    [roofFace + side * 0.02, 17.57, zero],
    [roofFace + side * 0.034, 17.57, zero],
    0.55,
    [0.292, 0.341, 0.313],
    n,
  );
  for (const i of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]) {
    const a = (i * Math.PI) / 6;
    const point = (r) => [roofFace + side * 0.047, 17.57 + r * Math.sin(a), zero + r * Math.cos(a)];
    if (level >= 2 || i % 3 === 0)
      beam(out, 'trim', point(0.62), point(0.71), i % 3 === 0 ? 0.045 : 0.027, 0.015, stoneLight);
  }
  for (const [z, y, w] of [
    [0.26, 0.37, 0.065],
    [-0.13, 0.49, 0.049],
  ]) {
    beam(
      out,
      'hardware',
      [roofFace + side * 0.06, 17.57, zero],
      [roofFace + side * 0.06, 17.57 + y, zero + z],
      w,
      0.019,
      gold,
    );
  }
  if (level < 2) return;
  const crestX = field(side, -0.51) + side * 0.24;
  const shield = [
    [crestX, 12.64, -0.98],
    [crestX, 13.34, -0.98],
    [crestX, 13.34, -0.04],
    [crestX, 12.64, -0.04],
    [crestX, 12.24, -0.51],
  ];
  out.addConvexPolygon('trim', ref, shield, [side, 0, 0], (p) => [p[2], p[1]], stoneLight);
  wallPanel(out, field, side, 'paint', -0.84, -0.2, 12.64, 13.23, [0.58, 0.224, 0.147], 0.252);
  for (const s of [-1, 1]) {
    frontBeam(
      out,
      'hardware',
      field,
      side,
      [-0.51 + s * 0.12, 12.63],
      [-0.51 + s * 0.21, 13.15],
      0.095,
      0.045,
      gold,
      0.27,
    );
    const anchor = -0.52 + s * 0.57;
    for (let i = 0; i < 7; i++) {
      const p = (t) => [anchor + s * 0.2 * Math.cos(t), 12.83 + 0.54 * Math.sin(t)];
      frontBeam(
        out,
        'trim',
        field,
        side,
        p(i * 0.65),
        p((i + 1) * 0.65),
        0.138,
        0.13,
        stoneLight,
        0.23,
      );
    }
  }
}

function copperRoof(out, field, level) {
  const layers = [
    [15.97, 7.58, 5.69],
    [16.19, 7.77, 5.84],
    [16.42, 7.77, 5.84],
    [16.63, 7.41, 5.55],
    [17.17, 6.9, 5.0],
    [17.8, 6.17, 4.3],
    [18.02, 5.33, 3.89],
    [18.36, 5.29, 3.81],
    [19.3, 4.43, 3.37],
    [20.02, 3.67, 2.73],
    [21.42, 2.19, 1.91],
    [22.13, 1.37, 1.31],
  ];
  const roof = (a, b, y) => rect(-a, a, -0.88 - b, -0.88 + b, y);
  loft(
    out,
    'copper',
    layers
      .filter((_, i) => level > 0 || [0, 2, 6, 11].includes(i))
      .map(([y, a, b]) => roof(a, b, y)),
    copper,
  );
  for (const side of [-1, 1]) {
    const x = field(side, -0.55) + side * 0.34;
    const a = [x, 15.99, -3.84],
      b = [x, 15.99, 2.74],
      c = [x, 18.4, -0.55];
    out.addTriangle(
      'stone',
      ref,
      [a, b, c],
      [side, 0, 0],
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      sandstone,
    );
    if (level >= 1) {
      beam(out, 'trim', a, c, 0.18, 0.26, stoneLight);
      beam(out, 'trim', c, b, 0.18, 0.26, stoneLight);
      beam(out, 'trim', a, b, 0.19, 0.31, stoneLight);
    }
  }
  const center = [-0.045, -0.89];
  const shell = (slot, layers, color, segments) =>
    loft(
      out,
      slot,
      layers.map(([y, r]) => radialRing(y, r, r, segments, center, Math.PI / 8)),
      color,
    );
  shell(
    'copper',
    [
      [21.94, 1.35],
      [22.21, 1.35],
      [22.53, 1.19],
      [22.86, 1.19],
    ],
    copper,
    8,
  );
  shell(
    'trim',
    [
      [22.75, 1.17],
      [23.06, 1.19],
    ],
    stoneDark,
    8,
  );
  const sides = 8;
  for (let i = 0; i < sides; i += level === 0 ? 2 : 1) {
    const t = ((2 * i + 1) * Math.PI) / 8,
      x = center[0] + 0.96 * Math.cos(t),
      z = center[1] + 0.96 * Math.sin(t);
    beam(out, 'lantern', [x, 23.03, z], [x, 26.18, z], level === 0 ? 0.23 : 0.27, 0.25, rust);
    if (level >= 1) {
      box(out, 'trim', [x - 0.155, 23.01, z - 0.155], [x + 0.155, 23.19, z + 0.155], stoneDark);
      box(out, 'lantern', [x - 0.15, 25.98, z - 0.15], [x + 0.15, 26.24, z + 0.15], rust);
    }
  }
  shell(
    'lantern',
    [
      [26.0, 1.15],
      [26.28, 1.25],
      [26.54, 1.35],
    ],
    rust,
    8,
  );
  if (level >= 1)
    shell(
      'hardware',
      [
        [23.14, 0.73],
        [23.27, 0.78],
        [23.49, 0.52],
        [24.46, 0.44],
        [24.73, 0.2],
      ],
      stoneDark,
      10,
    );
  const bulb = [
    [26.41, 1.39],
    [26.67, 1.39],
    [26.92, 1.18],
    [27.3, 1.02],
    [27.84, 1.03],
    [28.23, 1.14],
    [28.64, 1.06],
    [29.12, 0.77],
    [29.5, 0.45],
    [29.81, 0.27],
    [30.14, 0.22],
    [30.42, 0.12],
    [30.72, 0.13],
    [30.98, 0.075],
    [31.27, 0.065],
    [31.97, 0.024],
  ];
  shell(
    'copper',
    bulb.filter((_, i) => level > 0 || [0, 3, 5, 7, 9, 12, 15].includes(i)),
    copper,
    level > 1 ? 16 : 8,
  );
  if (level >= 2)
    tube(
      out,
      'hardware',
      [center[0], 30.54, center[1]],
      [center[0], 31.03, center[1]],
      0.154,
      gold,
      7,
    );
}

export function buildGateTower(out, site, level) {
  const outline = site.shapes.tower,
    field = (side, z) => sideOf(outline, side, z);
  field.level = level;
  const minV = Math.min(...outline.map((p) => p[1])),
    maxV = Math.max(...outline.map((p) => p[1]));
  prism(out, 'foundation', outline, -0.86, site.crossingDeckHeight - 0.18, stoneDark);
  prism(out, 'stone', outline, 10.96, 15.98, sandstone);
  const f = site.crossingDeckHeight - 0.2;
  for (const s of [-1, 1]) {
    const a = outline.filter((p) => s * p[1] > 0).sort((p, q) => p[0] - q[0]);
    quad(
      out,
      'stone',
      [
        [a[0][0], f, a[0][1]],
        [a[1][0], f, a[1][1]],
        [a[1][0], 11, a[1][1]],
        [a[0][0], 11, a[0][1]],
      ],
      [0, 0, s],
      sandstone,
    );
  }
  if (level >= 1) {
    const south = outline.filter((p) => p[1] > 0).sort((a, b) => a[0] - b[0]);
    const z = (x) => mix(south[0][1], south[1][1], (x - south[0][0]) / (south[1][0] - south[0][0]));
    const window = (x, y, d) => [x, y, z(x) + d];
    const l = -1.1,
      r = 0.05,
      sill = 12.92,
      lintel = 15;
    quad(
      out,
      'glass',
      [
        window(l, sill, 0.06),
        window(r, sill, 0.06),
        window(r, lintel, 0.06),
        window(l, lintel, 0.06),
      ],
      [0, 0, 1],
      glaze,
    );
    if (level >= 2) {
      beam(
        out,
        'trim',
        window(l - 0.16, sill - 0.11, 0.14),
        window(r + 0.16, sill - 0.11, 0.14),
        0.18,
        0.21,
        stoneLight,
      );
      beam(
        out,
        'frame',
        window((l + r) / 2, sill, 0.092),
        window((l + r) / 2, lintel, 0.092),
        0.09,
        0.08,
        sash,
      );
      beam(out, 'frame', window(l, 14.1, 0.101), window(r, 14.1, 0.101), 0.076, 0.08, sash);
    }
  }
  arch(out, site, field, level);
  copperRoof(out, field, level);
  for (const side of [-1, 1]) {
    balcony(out, field, side, level);
    clockAndArms(out, field, side, level);
    if (level === 0) continue;
    for (const z of [-3.0, 1.9])
      for (const y of [10.28, 13.22]) sashWindow(out, field, side, z, y, level);
    for (const z of [minV + 0.72, maxV - 0.68]) {
      frontBeam(out, 'trim', field, side, [z, 4.7], [z, 15.88], 0.4, 0.34, sandstone, 0.11);
      for (const y of [4.72, 9.53, 15.4, 15.77])
        frontBeam(
          out,
          'trim',
          field,
          side,
          [z - 0.32, y],
          [z + 0.32, y],
          0.16,
          0.45,
          stoneLight,
          0.14,
        );
    }
    for (const y of [9.76, 12.77, 15.91])
      frontBeam(
        out,
        'trim',
        field,
        side,
        [minV + 0.18, y],
        [maxV - 0.14, y],
        0.15,
        0.22,
        stoneLight,
        0.12,
      );
  }
}
