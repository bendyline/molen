import {
  abox,
  facade,
  fbox,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.92 },
  pale: { slot: 'trim', graph: 'plaster_lime', roughness: 0.88 },
  shingle: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.86 },
  stone: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.91 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.86 },
  glass: { slot: 'window', graph: 'window_sliding', roughness: 0.68 },
};
const C = {
  brick: rgb('8b584d'),
  spandrel: rgb('995f4e'),
  shaded: rgb('755043'),
  brickTrim: rgb('966557'),
  mortar: rgb('aa8271'),
  white: rgb('e6e4d9'),
  lowerWhite: rgb('d8d4c6'),
  soffit: rgb('c7c1ae'),
  floor: rgb('a59c87'),
  stone: rgb('b7b0a1'),
  step: rgb('8b8177'),
  copper: rgb('8b654f'),
  brass: rgb('736447'),
  shingle: rgb('67686a'),
  tin: rgb('7b7976'),
  glass: rgb('51606c'),
  wood: rgb('303d31'),
  panels: rgb('30332f'),
};
const { u, v } = site.axes;
const orient = ([x, y, z]) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
const wrap = (buffer) => ({
  addQuad(s, m, p, n, uv, c) {
    buffer.addQuad(s, m, p.map(orient), orient(n), uv, c);
  },
  addTriangle(s, m, p, n, uv, c) {
    buffer.addTriangle(s, m, p.map(orient), orient(n), uv, c);
  },
});
const box = (out, slot, x0, x1, y0, y1, z0, z1, c, bottom = false) =>
  abox(out, slot, [x0, y0, z0], [x1, y1, z1], c, { bottom });
const west = (x) => facade([x, 0], [0, 1]),
  east = (x) => facade([x, 0], [0, -1]);
const north = (z) => facade([0, z], [-1, 0]),
  south = (z) => facade([0, z], [1, 0]);
function face(out, F, slot, a, b, y0, y1, c, d = 0) {
  if (b - a > 0.001 && y1 - y0 > 0.001)
    quad4(out, slot, F.P(a, y0, d), F.P(b, y0, d), F.P(b, y1, d), F.P(a, y1, d), c);
}
function windowOrDoor(out, F, [u, low, width, height, kind], lod) {
  const a = u - width / 2,
    b = u + width / 2,
    end = low + height,
    d = lod >= 2 ? -0.098 : -0.062;
  const door = kind === 'door',
    cellar = kind === 'cellar',
    shutters = kind === 'shutters';
  if (door) face(out, F, 'wood', a, b, low, end, C.wood, d);
  else
    out.addQuad(
      'glass',
      'metric:uv',
      [F.P(a, low, d), F.P(b, low, d), F.P(b, end, d), F.P(a, end, d)],
      [F.normal[0], 0, F.normal[1]],
      [
        [0.164, 0.19],
        [0.337, 0.19],
        [0.337, 0.81],
        [0.164, 0.81],
      ],
      C.glass,
    );
  quad4(out, 'brick', F.P(a, end, d), F.P(b, end, d), F.P(b, end, 0), F.P(a, end, 0), C.shaded);
  quad4(out, 'brick', F.P(a, low, 0), F.P(b, low, 0), F.P(b, low, d), F.P(a, low, d), C.shaded);
  quad4(out, 'brick', F.P(a, low, d), F.P(a, end, d), F.P(a, end, 0), F.P(a, low, 0), C.shaded);
  quad4(out, 'brick', F.P(b, low, 0), F.P(b, end, 0), F.P(b, end, d), F.P(b, low, d), C.shaded);

  for (const [x, z] of [
    [a - 0.075, a + 0.031],
    [b - 0.031, b + 0.075],
  ])
    fbox(out, 'pale', F, x, z, low, end, -0.028, 0.061, C.white);
  fbox(out, 'pale', F, a - 0.075, b + 0.075, end - 0.035, end + 0.081, -0.031, 0.067, C.white);
  if (door) {
    if (lod >= 2)
      for (const x of [u - width * 0.253, u + width * 0.253]) {
        for (const [y0, y1] of [
          [0.12, 0.36],
          [0.46, 0.71],
          [0.79, 0.91],
        ])
          fbox(
            out,
            'wood',
            F,
            x - width * 0.17,
            x + width * 0.17,
            low + height * y0,
            low + height * y1,
            d,
            d + 0.03,
            C.panels,
          );
      }
    return;
  }
  fbox(out, 'stone', F, a - 0.115, b + 0.115, low - 0.078, low + 0.013, -0.012, 0.102, C.stone);
  const bars = cellar ? [0.5] : lod >= 2 ? [0.165, 0.33, 0.5, 0.67, 0.835] : [0.5];
  for (const q of bars)
    fbox(
      out,
      'pale',
      F,
      a,
      b,
      low + height * q - 0.014,
      low + height * q + 0.014,
      d,
      d + 0.031,
      C.white,
    );
  if (lod >= 2)
    for (const f of [0.25, 0.5, 0.75]) {
      const x = a + width * f;
      fbox(out, 'pale', F, x - 0.011, x + 0.011, low, end, d, d + 0.032, C.white);
    }
  if (shutters && lod >= 1)
    for (const [left, right] of [
      [a - 0.45, a - 0.092],
      [b + 0.092, b + 0.45],
    ]) {
      fbox(out, 'wood', F, left, right, low + 0.02, end - 0.02, 0.03, 0.08, C.wood);
      if (lod === 3)
        for (let i = 1; i < 22; i++) {
          const y = low + ((height - 0.09) * i) / 22;
          fbox(
            out,
            'wood',
            F,
            left + 0.04,
            right - 0.04,
            y - 0.008,
            y + 0.008,
            0.08,
            0.1,
            C.panels,
          );
        }
    }
}
function facadeWithOpenings(out, F, a, b, low, high, openings, lod) {
  if (lod === 0) {
    face(out, F, 'brick', a, b, low, high, C.brick);
    return;
  }
  const bands = [...new Set([low, high, ...openings.flatMap((w) => [w[1], w[1] + w[3]])])].sort(
    (a, b) => a - b,
  );
  for (let i = 1; i < bands.length; i++) {
    const y0 = bands[i - 1],
      y1 = bands[i],
      mid = (y0 + y1) * 0.5;
    let cursor = a;
    const holes = openings
      .filter((w) => mid > w[1] && mid < w[1] + w[3])
      .sort((a, b) => a[0] - b[0]);
    for (const [center, _, width] of holes) {
      face(out, F, 'brick', cursor, center - width * 0.5, y0, y1, C.brick);
      cursor = center + width * 0.5;
    }
    face(out, F, 'brick', cursor, b, y0, y1, C.brick);
  }
  for (const o of openings) windowOrDoor(out, F, o, lod);
}
function roofFace(out, a, b, p, q, tint, lod) {
  const edge = b.map((v, i) => v - a[i]),
    across = p.map((v, i) => v - a[i]);
  const n = [
    edge[1] * across[2] - edge[2] * across[1],
    edge[2] * across[0] - edge[0] * across[2],
    edge[0] * across[1] - edge[1] * across[0],
  ];
  const mag = Math.hypot(...n),
    sheets = Math.hypot(...edge) * (lod === 0 ? 0.18 : 0.44);
  out.addQuad(
    'shingle',
    'metric:uv',
    [a, b, q, p],
    n.map((v) => v / mag),
    [
      [0, 0],
      [sheets, 0],
      [sheets, 0.85],
      [0, 0.85],
    ],
    tint,
  );
}
function capStack(out, x, z, w, d, base, top, lod) {
  box(out, 'brick', x - w / 2, x + w / 2, base, top - 0.09, z - d / 2, z + d / 2, C.brick);
  if (lod)
    box(
      out,
      'brick',
      x - w * 0.54,
      x + w * 0.54,
      top - 0.19,
      top - 0.08,
      z - d * 0.54,
      z + d * 0.54,
      C.brickTrim,
    );
  box(
    out,
    'stone',
    x - w * 0.56,
    x + w * 0.56,
    top - 0.08,
    top,
    z - d * 0.56,
    z + d * 0.56,
    C.step,
  );
}
function voidsAndPiers(
  out,
  F,
  a,
  b,
  num,
  rangeFloor,
  top,
  spring,
  pier,
  depth,
  lod,
  formal = false,
  archRise = 0.91,
) {
  const span = (b - a) / num,
    yBase = -0.62;
  const fasciaTop = top;
  for (let i = 0; i <= num; i++) {
    const p = a + span * i,
      l = Math.max(a, p - pier),
      r = Math.min(b, p + pier);
    fbox(out, 'brick', F, l, r, yBase, fasciaTop, -depth, 0, C.brick);
    if (lod) {
      const inner = -depth - 0.007;
      quad4(
        out,
        'pale',
        F.P(r, spring, inner),
        F.P(l, spring, inner),
        F.P(l, fasciaTop, inner),
        F.P(r, fasciaTop, inner),
        C.white,
      );
      const height = rangeFloor(p);
      fbox(
        out,
        'brick',
        F,
        l - 0.047,
        r + 0.047,
        height - 0.22,
        height + 0.18,
        -depth - 0.022,
        0.071,
        C.shaded,
      );
      fbox(
        out,
        'brick',
        F,
        l - 0.017,
        r + 0.017,
        spring - 0.085,
        spring - 0.018,
        -depth - 0.015,
        0.058,
        C.brickTrim,
      );
    }
    if (i === num) continue;
    const width = span * 0.5 - pier,
      c = p + span * 0.5,
      seg = lod === 0 ? 4 : lod === 1 ? 7 : lod === 2 ? 15 : 21;
    const arch = roundArch(width, seg).map(([a, b]) => [a + c, spring + b * archRise]);
    const band = roundArch(width + 0.16, seg).map(([a, b]) => [a + c, spring + b * archRise]);
    for (let j = 1; j < arch.length; j++) {
      const [u0, h0] = arch[j - 1],
        [u1, h1] = arch[j];
      quad4(
        out,
        'brick',
        F.P(u0, h0),
        F.P(u1, h1),
        F.P(u1, fasciaTop),
        F.P(u0, fasciaTop),
        C.brick,
      );
      quad4(
        out,
        'pale',
        F.P(u1, h1, -depth),
        F.P(u0, h0, -depth),
        F.P(u0, fasciaTop, -depth),
        F.P(u1, fasciaTop, -depth),
        C.white,
      );
      quad4(
        out,
        'brick',
        F.P(u0, h0, -depth),
        F.P(u1, h1, -depth),
        F.P(u1, h1),
        F.P(u0, h0),
        C.shaded,
      );
      if (lod >= 1) {
        const [bu, bh] = band[j - 1],
          [eu, eh] = band[j];
        const material = formal && j === Math.floor(seg / 2) + 1 ? 'pale' : 'brick';
        quad4(
          out,
          material,
          F.P(u0, h0, 0.027),
          F.P(u1, h1, 0.027),
          F.P(eu, eh, 0.027),
          F.P(bu, bh, 0.027),
          material === 'pale' ? C.white : C.spandrel,
        );
      }
    }
    if (formal) {
      const top = fasciaTop - 0.006,
        head = spring + width * archRise + 0.01;
      quad4(
        out,
        'pale',
        F.P(c - 0.13, head, 0.037),
        F.P(c + 0.13, head, 0.037),
        F.P(c + 0.185, top, 0.037),
        F.P(c - 0.185, top, 0.037),
        C.white,
      );
    }
  }
}
const { floorControls } = site;
const main = { west: -7.15, east: 3.46, north: -12.65, south: 5.72 };
const porch = { west: 3.46, east: 6.846, north: -4.475, joint: 5.72, south: 14.315 };
const dorm = { west: -1.624, east: 3.46, north: 5.72, south: 14.315 };
function grade(z) {
  for (let i = 1; i < floorControls.length; i++) {
    const [a, lo] = floorControls[i - 1];
    const [b, hi] = floorControls[i];
    if (z <= b) return lo + ((hi - lo) * (z - a)) / (b - a);
  }
  return floorControls.at(-1)[1];
}
function pitchedHip(out, x0, x1, z0, z1, y, ridge, tint, lod) {
  const a = [x0 - 0.15, y, z0 - 0.15],
    b = [x1 + 0.15, y, z0 - 0.15],
    c = [x1 + 0.15, y, z1 + 0.15],
    d = [x0 - 0.15, y, z1 + 0.15];
  const x = (x0 + x1) * 0.5,
    inset = Math.min((x1 - x0) * 0.45, (z1 - z0) * 0.39);
  const p = [x, ridge, z0 + inset],
    q = [x, ridge, z1 - inset];
  roofFace(out, a, d, p, q, tint, lod);
  roofFace(out, c, b, q, p, tint, lod);
  tri(out, 'shingle', b, a, p, tint);
  tri(out, 'shingle', d, c, q, tint);
}
function cornice(out, F, a, b, y, depth, lod) {
  fbox(out, 'pale', F, a - 0.035, b + 0.035, y, y + 0.115, -depth, 0.08, C.lowerWhite, {
    bottom: true,
  });
  fbox(out, 'pale', F, a - 0.058, b + 0.058, y + 0.115, y + 0.255, -depth, 0.119, C.white);
  if (lod) fbox(out, 'pale', F, a - 0.095, b + 0.095, y + 0.26, y + 0.367, -depth, 0.158, C.white);
  fbox(
    out,
    'pale',
    F,
    a - 0.119,
    b + 0.119,
    y + (lod ? 0.367 : 0.255),
    y + 0.446,
    -depth,
    0.193,
    C.white,
  );
}
function porchAndWing(out, lod) {
  const e = east(porch.east),
    nw = north(porch.north),
    sw = south(porch.south);
  const frontSpring = 2.81,
    frontTop = 4.36,
    wingSpring = 1.81,
    wingTop = 3.1;
  const { west: inner, east: outer, north: z0, joint: z1, south: z2 } = porch;
  voidsAndPiers(
    out,
    e,
    -z1,
    -z0,
    3,
    (t) => grade(-t),
    frontTop,
    frontSpring,
    0.265,
    0.425,
    lod,
    true,
    1.03,
  );
  voidsAndPiers(
    out,
    e,
    -z2,
    -z1,
    4,
    (t) => grade(-t),
    wingTop,
    wingSpring,
    0.23,
    0.372,
    lod,
    true,
    0.92,
  );
  voidsAndPiers(
    out,
    nw,
    -outer,
    -inner,
    1,
    () => grade(z0),
    frontTop,
    2.63,
    0.27,
    0.416,
    lod,
    true,
    0.81,
  );
  voidsAndPiers(
    out,
    sw,
    inner,
    outer,
    1,
    () => grade(z2),
    wingTop,
    1.785,
    0.23,
    0.366,
    lod,
    true,
    0.87,
  );
  cornice(out, e, -z1, -z0, frontTop, outer - inner - 0.014, lod);
  cornice(out, e, -z2, -z1, wingTop, outer - inner - 0.014, lod);
  cornice(out, nw, -outer, -inner, frontTop, 0.19, lod);
  cornice(out, south(z1), inner, outer, frontTop, 0.19, lod);
  cornice(out, sw, inner, outer, wingTop, 0.19, lod);
  // The raised gallery's short south wall meets the low passage roof above head height.
  const joint = south(z1);
  fbox(
    out,
    'brick',
    joint,
    inner,
    outer,
    wingTop + 0.401,
    frontTop + 0.021,
    -0.177,
    0.055,
    C.spandrel,
  );
  face(out, north(z1 - 0.182), 'pale', -outer, -inner, wingTop + 0.4, frontTop + 0.022, C.soffit);
  fbox(out, 'brick', west(inner), z0, z1, 3.62, frontTop + 0.022, -0.132, 0.008, C.brick);
  cornice(out, west(inner), z0, z1, frontTop, 0.148, lod);
  pitchedHip(out, inner, outer, z0, z1, frontTop + 0.435, 5.53, C.copper, lod);
  pitchedHip(out, dorm.west, outer, z1, z2, wingTop + 0.435, 4.78, C.shingle, lod);
  const points = [z0, -2.0, 1.45, z1, 8.2, 11.12, z2];
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i],
      lo = grade(a),
      hi = grade(b);
    quad4(out, 'paving', [outer, hi, b], [outer, lo, a], [inner, lo, a], [inner, hi, b], C.floor);
    quad4(
      out,
      'stone',
      [outer, lo, a],
      [outer, hi, b],
      [outer, hi - 0.21, b],
      [outer, lo - 0.21, a],
      C.step,
    );
  }
  const door = east(inner);
  const mainOpenings = [-2.71, 0.58, 3.98].map((z, i) => [
    -z,
    grade(z) + (i === 1 ? 0.37 : 0.47),
    i === 1 ? 1.04 : 1.14,
    i === 1 ? 2.39 : 2.04,
    i === 1 ? 'door' : 'shutters',
  ]);
  mainOpenings.sort((a, b) => a[0] - b[0]);
  facadeWithOpenings(out, door, -z1, -z0, -1.01, frontTop + 0.42, mainOpenings, lod);
  for (let i = 0; i < 3; i++) {
    const up = grade(0.58) + (i + 1) * 0.1235;
    fbox(
      out,
      'stone',
      door,
      -0.58 - 0.59,
      -0.58 + 0.59,
      grade(0.58) - 0.05,
      up,
      0,
      0.82 - i * 0.235,
      C.step,
    );
  }
  const dormDoors = [7.78, 12.15]
    .map((z) => [-z, grade(z) + 0.105, 1.04, 2.055, 'door'])
    .sort((a, b) => a[0] - b[0]);
  facadeWithOpenings(out, door, -z2, -z1, -0.95, wingTop + 0.43, dormDoors, lod);
  for (const [z, [center, y]] of [
    [12.15, dormDoors[0]],
    [7.78, dormDoors[1]],
  ]) {
    fbox(
      out,
      'stone',
      door,
      center - 0.55,
      center + 0.55,
      grade(z) - 0.06,
      y,
      -0.012,
      0.303,
      C.step,
    );
  }
  if (lod >= 2) {
    fbox(
      out,
      'wood',
      door,
      -0.58 + 0.61,
      -0.58 + 0.8,
      grade(0.58) + 1.43,
      grade(0.58) + 1.61,
      0.003,
      0.047,
      C.brass,
    );
  }
}
function lowerMasses(out, lod) {
  const a = main;
  const back = west(a.west),
    right = south(a.south),
    left = north(a.north),
    front = east(a.east);
  const eave = 3.23;
  const floor = -1.03;
  const rear = Array.from({ length: 5 }, (_, i) => [
    -10.65 + i * 3.58,
    1.05,
    1.02,
    1.64,
    'shutters',
  ]);
  const side = [
    [-4.9, 1.0, 1.06, 1.7, 'shutters'],
    [-0.95, 1.04, 1.02, 1.67, 'shutters'],
  ];
  facadeWithOpenings(out, back, a.north, a.south, floor, eave, rear, lod);
  facadeWithOpenings(out, right, a.west, dorm.west, floor, eave, [side[0]], lod);
  facadeWithOpenings(
    out,
    left,
    -a.east,
    -a.west,
    floor,
    eave,
    [
      [-3.0, 1.08, 0.94, 1.73, 'shutters'],
      [3.25, 1.09, 1.04, 1.7, 'shutters'],
    ],
    lod,
  );
  facadeWithOpenings(
    out,
    front,
    -porch.north,
    -a.north,
    floor,
    eave,
    [
      [6.78, 1.02, 0.96, 1.73, 'shutters'],
      [10.1, 1.02, 0.96, 1.72, 'shutters'],
    ],
    lod,
  );
  cornice(out, back, a.north, a.south, eave, 0.19, lod);
  cornice(out, left, -a.east, -a.west, eave, 0.19, lod);
  cornice(out, right, a.west, dorm.west, eave, 0.19, lod);
  cornice(out, front, -porch.north, -a.north, eave, 0.19, lod);
  pitchedHip(out, a.west, a.east, a.north, a.south, eave + 0.441, 5.37, C.shingle, lod);
  capStack(out, -2.55, -6.36, 0.83, 0.72, 5.08, 6.19, lod);
  capStack(out, -2.42, 2.63, 0.8, 0.68, 5.08, 5.99, lod);
  // Narrow standing northwest projection follows the re-entrant native polygon.
  const xx = -2.74,
    x1 = 0.433,
    z0 = -14.29,
    z1 = -12.638,
    top = 2.711;
  const n = north(z0),
    w = west(xx),
    e = east(x1);
  facadeWithOpenings(out, n, -x1, -xx, -0.93, top, [[1.07, 0.52, 1.0, 2.0, 'door']], lod);
  facadeWithOpenings(out, w, z0, z1, -0.93, top, [], lod);
  facadeWithOpenings(out, e, -z1, -z0, -0.93, top, [], lod);
  const curb = 2.66;
  roofFace(
    out,
    [xx - 0.115, curb, z0 - 0.12],
    [xx - 0.115, 3.12, z1],
    [x1 + 0.11, curb, z0 - 0.12],
    [x1 + 0.11, 3.12, z1],
    C.shingle,
    lod,
  );
  const wing = west(dorm.west),
    foot = south(dorm.south);
  facadeWithOpenings(
    out,
    wing,
    dorm.north,
    dorm.south,
    -0.95,
    3.1,
    [
      [7.86, 0.77, 0.92, 1.48, 'shutters'],
      [12.16, 0.78, 0.91, 1.48, 'shutters'],
    ],
    lod,
  );
  facadeWithOpenings(
    out,
    foot,
    dorm.west,
    dorm.east,
    -0.95,
    3.1,
    [[0.89, 0.78, 0.96, 1.46, 'shutters']],
    lod,
  );
  cornice(out, wing, dorm.north, dorm.south, 3.1, 0.16, lod);
  cornice(out, foot, dorm.west, dorm.east, 3.1, 0.16, lod);
  capStack(out, 1.28, 10.45, 0.67, 0.62, 4.72, 5.39, lod);
}
function build(mesh, lod) {
  const out = wrap(mesh);
  porchAndWing(out, lod);
  lowerMasses(out, lod);
}
export const buildSkyline = (m) => build(m, 0);
export const buildDistrict = (m) => build(m, 1);
export const buildStreet = (m) => build(m, 2);
export const buildCloseup = (m) => build(m, 3);
export const buildMaster = buildCloseup;
