import {
  abox,
  facade,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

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
  wood: rgb('b68f70'),
  woodShade: rgb('b18a6a'),
  green: rgb('536e60'),
  greenTop: rgb('648173'),
  darkGreen: rgb('42594c'),
  doorPaint: rgb('74625c'),
  icehouse: rgb('e1dace'),
  icehouseRim: rgb('75574b'),
};
const { u, v } = site.axes;
const orient = ([x, y, z]) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
const wrap = (out) => ({
  addQuad: (slot, mode, points, normal, uv, color) =>
    out.addQuad(slot, mode, points.map(orient), orient(normal), uv, color),
  addTriangle: (slot, mode, points, normal, uv, color) =>
    out.addTriangle(slot, mode, points.map(orient), orient(normal), uv, color),
});
const { positions, lowerArcade, thresholdFromPavilion } = site.gradeProfiles;
const x0 = positions[0];
const x1 = positions.at(-1);
const roadSide = 6.365;
const lawnSide = -0.184;
const back = 3.455;
const returnX = -11.348;
const returnEnd = -22.109;
const bendTop = 1.438;
const nearBottom = -2.3;
const columns = [-13.48, -10.56, -7.46, -4.27, -1.02, 2.3, 5.56, 8.83, 12.08, 15.36, 18.57, 20.95];

function deckY(x, z) {
  const t = (x - x0) / (x1 - x0);
  const branch = z < lawnSide ? (lawnSide - z) / (lawnSide - returnEnd) : 0;
  return bendTop + t * (thresholdFromPavilion - bendTop) + branch * 0.164;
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
      p(x0, b),
      p(returnX, b),
      p(returnX, a),
      p(x0, a),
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
  [x1, lawnSide],
  [returnX, lawnSide],
  [returnX, returnEnd],
  [x0, returnEnd],
];
function deckEdges(out, detail) {
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i],
      b = outline[(i + 1) % outline.length];
    skin(out, a, b, (x, z) => deckY(x, z) - 0.245, 0, colors.cream, 'timber');
    if (detail) {
      const span = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const dx = (b[0] - a[0]) / span,
        dz = (b[1] - a[1]) / span;
      const aa = [a[0] - dz * 0.026, a[1] + dx * 0.026],
        bb = [b[0] - dz * 0.026, b[1] + dx * 0.026];
      skin(out, aa, bb, (x, z) => deckY(x, z) - 0.173, 0.132, colors.plaster, 'timber');
      skin(out, aa, bb, (x, z) => deckY(x, z) - 0.089, 0.04, colors.cream, 'timber');
    }
  }
  for (const [a, b] of [
    [
      [x1, roadSide],
      [x1, lawnSide],
    ],
    [
      [x1, lawnSide],
      [returnX, lawnSide],
    ],
    [
      [returnX, lawnSide],
      [returnX, returnEnd],
    ],
    [
      [returnX, returnEnd],
      [x0, returnEnd],
    ],
    [
      [x0, returnEnd],
      [x0, back],
    ],
  ]) {
    skin(out, a, b, () => nearBottom, 0.242, colors.stone, 'stone');
  }
  for (const [xmin, xmax, zmin, zmax] of [
    [x0, x1, lawnSide, roadSide],
    [x0, returnX, returnEnd, lawnSide],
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
    const z = 6.07;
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
    [-7.78, 1.63, 'door'],
    [-4.77, 1.82, 'door'],
    [-0.98, 1.64, 'shop'],
    [3.22, 1.37, 'door'],
    [6.71, 1.74, 'shop'],
    [9.93, 1.53, 'door'],
    [13.24, 1.07, 'window'],
    [16.15, 1.12, 'door'],
    [19.51, 1.02, 'door'],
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
    [x1, thresholdFromPavilion - 0.24, roadSide - 0.008],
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
    kind === 'door' ? 'timber' : 'glass',
    L,
    R,
    TT,
    T,
    kind === 'door' ? colors.shadow : colors.glass,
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
  if (kind !== 'window') {
    for (const [x, sign] of [
      [lo, -1],
      [hi, 1],
    ]) {
      const end = x + sign * 0.35;
      const [a, b] = [Math.min(x, end), Math.max(x, end)];
      fbox(out, 'timber', f, a, b, bottom + 0.035, top - 0.025, 0.044, 0.099, colors.doorPaint);
      if (detail > 1)
        for (const y of [bottom + 0.18, top - 0.17]) {
          fbox(
            out,
            'timber',
            f,
            a + 0.025,
            b - 0.025,
            y - 0.014,
            y + 0.014,
            0.1,
            0.112,
            colors.shadow,
          );
        }
    }
  }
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
      [x0 + 0.1, roadSide - 0.09],
      [x1 - 0.08, roadSide - 0.09],
    ],
    [
      [x1 - 0.089, lawnSide + 0.08],
      [returnX + 0.1, lawnSide + 0.08],
    ],
    [
      [returnX - 0.087, lawnSide + 0.052],
      [returnX - 0.087, returnEnd + 0.67],
    ],
    [
      [x0 + 0.102, lawnSide + 0.05],
      [x0 + 0.102, returnEnd + 0.66],
    ],
  ])
    railing(out, a, b, detail);
}

function icehouse(out, detail) {
  const x = -11.4,
    z = 3.44,
    y = gradeAt(x),
    radius = 1.58;
  const top = y + 0.86;
  const count = detail ? 18 : 9;
  const ring = Array.from({ length: count + 1 }, (_, i) => {
    const a = (Math.PI * i) / count;
    return [x + radius * Math.cos(a), z + radius * 0.79 * Math.sin(a)];
  });
  for (let i = 1; i < ring.length; i++) {
    const [ax, az] = ring[i - 1],
      [bx, bz] = ring[i];
    quad4(
      out,
      'stone',
      [bx, y - 0.04, bz],
      [ax, y - 0.04, az],
      [ax, top, az],
      [bx, top, bz],
      colors.icehouse,
    );
    quad4(
      out,
      'timber',
      [bx, top - 0.048, bz + 0.021],
      [ax, top - 0.048, az + 0.021],
      [ax, top + 0.083, az + 0.021],
      [bx, top + 0.083, bz + 0.021],
      colors.icehouseRim,
    );
    const a = [ax, top + 0.08, az],
      b = [bx, top + 0.08, bz],
      c = [x, top + 0.08, z];
    tri(out, 'timber', b, a, c, colors.icehouseRim);
  }
  const f = facade([x, z + radius * 0.79], [1, 0]);
  fbox(out, 'timber', f, -0.29, 0.29, y + 0.075, y + 0.596, 0.004, 0.026, colors.shadow);
  if (detail)
    for (let i = -4; i <= 4; i++) {
      fbox(
        out,
        'timber',
        f,
        i * 0.058 - 0.008,
        i * 0.058 + 0.008,
        y + 0.075,
        y + 0.596,
        0.027,
        0.04,
        colors.doorPaint,
      );
    }
}
function build(out, detail) {
  const target = wrap(out);
  deckTop(target, detail);
  deckEdges(target, detail);
  bottomArcade(target, detail);
  railsAndPaths(target, detail);
  icehouse(target, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
