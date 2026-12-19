import {
  abox,
  facade,
  fbox,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.94 },
  paving: { slot: 'foundation', graph: 'brick_longformat', roughness: 0.95 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.86 },
  stone: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.94 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  glass: { slot: 'window', graph: 'window_sliding', roughness: 0.71 },
};
const colors = {
  brick: rgb('b98067'),
  brickCap: rgb('ae765b'),
  paving: rgb('b7886d'),
  stone: rgb('aa8969'),
  stoneTop: rgb('b79979'),
  plaster: rgb('e2d9c6'),
  cream: rgb('eee4cb'),
  shadow: rgb('493b32'),
  glass: rgb('5a5e57'),
  wood: rgb('c7ae8c'),
  woodShade: rgb('c2a886'),
  green: rgb('496350'),
  greenTop: rgb('556e5a'),
  darkGreen: rgb('3c5041'),
  stair: rgb('805344'),
};
const { u, v } = site.axes;
const orient = ([x, y, z]) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
const wrap = (out) => ({
  addQuad: (slot, mode, points, normal, uv, color) =>
    out.addQuad(slot, mode, points.map(orient), orient(normal), uv, color),
  addTriangle: (slot, mode, points, normal, uv, color) =>
    out.addTriangle(slot, mode, points.map(orient), orient(normal), uv, color),
});
const { positions, lowerArcade, stairGrade, thresholdFromPavilion } = site.gradeProfiles;
const x0 = positions[0];
const x1 = positions.at(-1);
const roadSide = 5.993;
const lawnSide = -0.621;
const back = 3.455;
const returnX = 11.848;
const returnEnd = -20.754;
const farTop = 1.54;
const startStair = -2.17;
const nearBottom = -2.3;
const columns = [-20.54, -17.32, -14.12, -10.95, -7.76, -4.57, -1.38, 1.81, 5.0, 8.19, 11.38];

function deckY(x, z) {
  const t = (x - x0) / (x1 - x0);
  const branch = z < lawnSide ? (lawnSide - z) / (lawnSide - returnEnd) : 0;
  return thresholdFromPavilion + t * (farTop - thresholdFromPavilion) + branch * 0.965;
}

function gradeAt(x) {
  const index = Math.min(
    positions.length - 2,
    Math.max(0, Math.floor(((x - x0) / (x1 - x0)) * (positions.length - 1))),
  );
  const t = (x - positions[index]) / (positions[index + 1] - positions[index]);
  return lowerArcade[index] * (1 - t) + lowerArcade[index + 1] * t;
}

function cap(out, slot, a, b, c, d, color) {
  const span = Math.abs(b[0] - a[0]);
  const depth = Math.abs(c[2] - b[2]);
  const p = [a, b, c, d];
  const n = [0, 1, 0];
  out.addQuad(
    slot,
    'metric:uv',
    p,
    n,
    [
      [a[0], a[2]],
      [a[0] + span, a[2]],
      [a[0] + span, a[2] + depth],
      [a[0], a[2] + depth],
    ],
    color,
  );
}
function deckTop(out, detail) {
  const xPieces = detail > 1 ? 221 : 1;
  for (let i = 0; i < xPieces; i++) {
    const a = x0 + ((x1 - x0) * i) / xPieces;
    const b = x0 + ((x1 - x0) * (i + 1)) / xPieces;
    const p = (x, z) => [x, deckY(x, z), z];
    cap(
      out,
      'timber',
      p(a, roadSide),
      p(b, roadSide),
      p(b, lawnSide),
      p(a, lawnSide),
      detail > 1 && i % 5 === 3 ? colors.woodShade : colors.wood,
    );
  }
  const returnPieces = detail > 1 ? 126 : 1;
  for (let i = 0; i < returnPieces; i++) {
    const a = returnEnd + ((lawnSide - returnEnd) * i) / returnPieces;
    const b = returnEnd + ((lawnSide - returnEnd) * (i + 1)) / returnPieces;
    const p = (x, z) => [x, deckY(x, z), z];
    cap(
      out,
      'timber',
      p(returnX, b),
      p(x1, b),
      p(x1, a),
      p(returnX, a),
      detail > 1 && i % 7 === 1 ? colors.woodShade : colors.wood,
    );
  }
}

function skin(out, a, b, bottom, depth, color, slot) {
  const [ax, az] = a,
    [bx, bz] = b;
  quad4(
    out,
    slot,
    [ax, bottom(ax, az), az],
    [bx, bottom(bx, bz), bz],
    [bx, deckY(bx, bz) - depth, bz],
    [ax, deckY(ax, az) - depth, az],
    color,
  );
}
const outline = [
  [x0, roadSide],
  [x1, roadSide],
  [x1, returnEnd],
  [returnX, returnEnd],
  [returnX, lawnSide],
  [x0, lawnSide],
];

function deckEdges(out, detail) {
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i],
      b = outline[(i + 1) % outline.length];
    skin(out, a, b, (x, z) => deckY(x, z) - 0.245, 0, colors.cream, 'timber');
    if (detail) {
      const length = Math.hypot(a[0] - b[0], a[1] - b[1]);
      const dx = (b[0] - a[0]) / length,
        dz = (b[1] - a[1]) / length;
      const aa = [a[0] - dz * 0.023, a[1] + dx * 0.023],
        bb = [b[0] - dz * 0.023, b[1] + dx * 0.023];
      skin(out, aa, bb, (x, z) => deckY(x, z) - 0.167, 0.132, colors.plaster, 'timber');
      skin(out, aa, bb, (x, z) => deckY(x, z) - 0.083, 0.045, colors.cream, 'timber');
    }
  }
  for (const [a, b] of [
    [
      [x1, roadSide],
      [x1, returnEnd],
    ],
    [
      [x1, returnEnd],
      [returnX, returnEnd],
    ],
    [
      [returnX, returnEnd],
      [returnX, lawnSide],
    ],
    [
      [returnX, lawnSide],
      [x0, lawnSide],
    ],
    [
      [x0, lawnSide],
      [x0, back],
    ],
  ]) {
    skin(out, a, b, () => nearBottom, 0.242, colors.stone, 'stone');
  }
  for (const [xmin, xmax, zmin, zmax] of [
    [x0, x1, lawnSide, roadSide],
    [returnX, x1, returnEnd, lawnSide],
  ]) {
    const p = (x, z) => [x, deckY(x, z) - 0.246, z];
    quad4(
      out,
      'plaster',
      p(xmin, zmin),
      p(xmax, zmin),
      p(xmax, zmax),
      p(xmin, zmax),
      colors.plaster,
    );
  }
}

function bottomArcade(out, detail) {
  for (let i = 1; i < positions.length; i++) {
    const a = positions[i - 1],
      b = positions[i];
    cap(
      out,
      'paving',
      [a, gradeAt(a), roadSide],
      [b, gradeAt(b), roadSide],
      [b, gradeAt(b), back - 0.012],
      [a, gradeAt(a), back - 0.012],
      colors.paving,
    );
  }
  for (let i = 1; i < positions.length; i++) {
    const a = positions[i - 1],
      b = positions[i];
    quad4(
      out,
      'paving',
      [a, gradeAt(a) - 0.105, roadSide],
      [b, gradeAt(b) - 0.105, roadSide],
      [b, gradeAt(b), roadSide],
      [a, gradeAt(a), roadSide],
      colors.paving,
    );
  }
  for (const x of columns) {
    const base = gradeAt(x);
    const y = deckY(x, roadSide) - 0.245;
    const z = 5.667;
    abox(
      out,
      'brick',
      [x - 0.165, base - 0.035, z - 0.16],
      [x + 0.165, y + 0.015, z + 0.16],
      colors.brick,
    );
    if (detail) {
      abox(
        out,
        'brick',
        [x - 0.206, base - 0.039, z - 0.201],
        [x + 0.206, base + 0.14, z + 0.201],
        colors.brickCap,
      );
      abox(
        out,
        'brick',
        [x - 0.191, y - 0.13, z - 0.19],
        [x + 0.191, y + 0.005, z + 0.19],
        colors.brickCap,
      );
    }
  }
  const f = facade([0, back], [1, 0]);
  const features = [
    [-19.44, 1.01, 'window'],
    [-16.92, 1.01, 'door'],
    [-13.68, 0.82, 'door'],
    [-10.08, 1.04, 'door'],
    [-6.65, 0.86, 'window'],
    [-3.7, 0.94, 'door'],
    [0.19, 1.04, 'door'],
    [3.74, 0.97, 'door'],
    [7.02, 0.91, 'window'],
    [10.42, 1.06, 'door'],
    [12.58, 1.0, 'window'],
  ];
  const apertures = features.map(([x, width, kind]) => ({
    lo: x - width / 2,
    hi: x + width / 2,
    bottom: gradeAt(x) + (kind === 'window' ? 0.64 : 0.014),
    top: deckY(x, back) - 0.46,
    kind,
  }));
  const panel = (lo, hi, bottom, top) =>
    quad4(
      out,
      'plaster',
      f.P(lo, bottom(lo)),
      f.P(hi, bottom(hi)),
      f.P(hi, top(hi)),
      f.P(lo, top(lo)),
      colors.plaster,
    );
  const bottom = (x) => gradeAt(x) - 0.06,
    top = (x) => deckY(x, back) - 0.243;
  let begin = x0;
  for (const window of apertures) {
    const { lo, hi, kind } = window;
    panel(begin, lo, bottom, top);
    panel(lo, hi, () => window.top, top);
    if (kind === 'window') panel(lo, hi, bottom, () => window.bottom);
    aperture(out, f, window, detail);
    begin = hi;
  }
  panel(begin, x1, bottom, top);
  abox(
    out,
    'stone',
    [x1 - 0.33, gradeAt(x1) - 0.12, back],
    [x1, farTop - 0.24, roadSide - 0.008],
    colors.stone,
  );
}

function aperture(out, f, { lo, hi, bottom, top, kind }, detail) {
  const p = f.P,
    depth = kind === 'window' ? -0.085 : -0.69;
  const l = p(lo, bottom),
    r = p(hi, bottom),
    tt = p(hi, top),
    t = p(lo, top);
  const L = p(lo, bottom, depth),
    R = p(hi, bottom, depth),
    TT = p(hi, top, depth),
    T = p(lo, top, depth);
  quad4(
    out,
    kind === 'window' ? 'glass' : 'timber',
    L,
    R,
    TT,
    T,
    kind === 'window' ? colors.glass : colors.shadow,
  );
  quad4(out, 'plaster', l, L, T, t, colors.plaster);
  quad4(out, 'plaster', R, r, tt, TT, colors.plaster);
  quad4(out, 'plaster', t, T, TT, tt, colors.plaster);
  quad4(out, 'paving', l, r, R, L, colors.paving);
  if (!detail) return;
  const solid = (a, b, c, d) => fbox(out, 'timber', f, a, b, c, d, -0.041, 0.044, colors.cream);
  solid(lo - 0.063, lo + 0.019, bottom, top);
  solid(hi - 0.019, hi + 0.063, bottom, top);
  solid(lo - 0.063, hi + 0.063, top, top + 0.078);
  if (kind === 'window') {
    solid(lo - 0.067, hi + 0.067, bottom - 0.047, bottom);
    solid((lo + hi) / 2 - 0.019, (lo + hi) / 2 + 0.019, bottom, top);
    if (detail > 1)
      for (let i = 1; i < 4; i++) {
        const h = bottom + ((top - bottom) * i) / 4;
        solid(lo, hi, h - 0.014, h + 0.014);
      }
  }
}

function bar(out, a, b, width, thickness, color) {
  const [ax, ay, az] = a,
    [bx, by, bz] = b;
  const dx = bx - ax,
    dz = bz - az,
    length = Math.hypot(dx, dz);
  const ox = ((-dz / length) * width) / 2,
    oz = ((dx / length) * width) / 2;
  const p = [
    [ax + ox, ay, az + oz],
    [bx + ox, by, bz + oz],
    [bx - ox, by, bz - oz],
    [ax - ox, ay, az - oz],
  ];
  const q = p.map(([x, y, z]) => [x, y - thickness, z]);
  quad4(out, 'timber', ...p, color);
  for (let i = 0; i < 4; i++) {
    const next = (i + 1) % 4;
    quad4(out, 'timber', p[next], p[i], q[i], q[next], color);
  }
}

function railing(out, a, b, detail) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const point = (t, h) => {
    const x = a[0] + (b[0] - a[0]) * t,
      z = a[1] + (b[1] - a[1]) * t;
    return [x, deckY(x, z) + h, z];
  };
  const sections = detail ? Math.ceil(length / 2.85) : 1;
  bar(out, point(0, 0.946), point(1, 0.946), 0.121, 0.121, colors.greenTop);
  bar(out, point(0, 0.119), point(1, 0.119), 0.105, 0.089, colors.darkGreen);
  for (let i = 0; i <= sections; i++) {
    const [x, y, z] = point(i / sections, 0);
    abox(
      out,
      'timber',
      [x - 0.07, y - 0.015, z - 0.07],
      [x + 0.07, y + 0.98, z + 0.07],
      colors.green,
    );
  }
  if (!detail) return;
  const profile = [0, 0.55, 0.25, 0.142][detail];
  const count = Math.ceil(length / profile);
  for (let i = 0; i < count; i++) {
    const [x, y, z] = point((i + 0.5) / count, 0);
    abox(
      out,
      'timber',
      [x - 0.019, y + 0.077, z - 0.019],
      [x + 0.019, y + 0.875, z + 0.019],
      colors.green,
      { bottom: false },
    );
  }
}
function railsAndPaths(out, detail) {
  for (const [a, b] of [
    [
      [x0 + 0.08, roadSide - 0.095],
      [x1 - 0.106, roadSide - 0.095],
    ],
    [
      [x1 - 0.105, roadSide - 0.112],
      [x1 - 0.105, returnEnd + 0.64],
    ],
    [
      [returnX + 0.095, returnEnd + 0.64],
      [returnX + 0.095, lawnSide + 0.1],
    ],
    [
      [returnX + 0.075, lawnSide + 0.087],
      [-18.84, lawnSide + 0.087],
    ],
  ])
    railing(out, a, b, detail);
  const steps = 5,
    startX = -21.18,
    endX = -19.05;
  for (let i = 0; i < steps; i++) {
    const z = startStair + ((lawnSide - startStair) * i) / steps;
    const top = stairGrade + ((thresholdFromPavilion + 0.034 - stairGrade) * (i + 1)) / steps;
    abox(
      out,
      'timber',
      [startX, stairGrade - 0.133, z],
      [endX, top, lawnSide + 0.018],
      colors.stair,
      { bottom: false },
    );
  }
  for (const x of [startX + 0.075, endX - 0.075]) {
    const y = stairGrade + 0.165,
      top = thresholdFromPavilion + 0.024;
    abox(
      out,
      'timber',
      [x - 0.055, y - 0.188, startStair + 0.06],
      [x + 0.055, y + 0.957, startStair + 0.174],
      colors.cream,
    );
    abox(
      out,
      'timber',
      [x - 0.055, top, lawnSide - 0.1],
      [x + 0.055, top + 0.973, lawnSide + 0.023],
      colors.cream,
    );
    bar(
      out,
      [x, y + 0.865, startStair + 0.11],
      [x, top + 0.93, lawnSide - 0.04],
      0.111,
      0.108,
      colors.cream,
    );
  }
}

function chimney(out, detail) {
  const cx = -7.13,
    cz = 3.18,
    y = deckY(cx, cz);
  abox(
    out,
    'brick',
    [cx - 0.45, y - 0.015, cz - 0.47],
    [cx + 0.45, y + 2.06, cz + 0.47],
    colors.brick,
  );
  abox(
    out,
    'brick',
    [cx - 0.5, y + 1.98, cz - 0.51],
    [cx + 0.5, y + 2.09, cz + 0.51],
    colors.brickCap,
  );
  if (detail)
    abox(
      out,
      'stone',
      [cx - 0.53, y + 2.07, cz - 0.53],
      [cx + 0.53, y + 2.145, cz + 0.53],
      colors.stoneTop,
    );
}
function build(out, detail) {
  const target = wrap(out);
  deckTop(target, detail);
  deckEdges(target, detail);
  bottomArcade(target, detail);
  railsAndPaths(target, detail);
  chimney(target, detail);
}
export const buildSkyline = outward((out) => build(out, 0), { ground: ['paving'], grade: -3 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['paving'], grade: -3, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['paving'], grade: -3 });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['paving'], grade: -3 });
export const buildMaster = buildCloseup;
