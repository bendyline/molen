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
  shingle: { slot: 'roof', graph: 'shingle_asphalt', roughness: 0.86 },
  tin: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.85 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.84 },
  stone: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.91 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.86 },
  glass: { slot: 'window', graph: 'window_sliding', roughness: 0.68 },
};
const C = {
  brick: rgb('8e5d4f'),
  spandrel: rgb('8f5849'),
  shaded: rgb('755043'),
  brickTrim: rgb('966557'),
  mortar: rgb('aa8271'),
  white: rgb('e6e4d9'),
  lowerWhite: rgb('d8d4c6'),
  soffit: rgb('c7c1ae'),
  floor: rgb('aaa394'),
  annexBrick: rgb('a17460'),
  iron: rgb('393a36'),
  annexRoof: rgb('666975'),
  stone: rgb('b7b0a1'),
  step: rgb('857e70'),
  shingle: rgb('656a75'),
  mainRoof: rgb('727682'),
  tin: rgb('777c87'),
  glass: rgb('51606c'),
  fanGlass: rgb('47535b'),
  wood: rgb('272a28'),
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
  face(out, F, door ? 'wood' : 'glass', a, b, low, end, door ? C.wood : C.glass, d);
  quad4(out, 'brick', F.P(a, end, d), F.P(b, end, d), F.P(b, end, 0), F.P(a, end, 0), C.shaded);
  quad4(out, 'brick', F.P(a, low, 0), F.P(b, low, 0), F.P(b, low, d), F.P(a, low, d), C.shaded);
  if (lod >= 2) {
    quad4(out, 'brick', F.P(a, low, 0), F.P(a, end, 0), F.P(a, end, d), F.P(a, low, d), C.shaded);
    quad4(out, 'brick', F.P(b, low, d), F.P(b, end, d), F.P(b, end, 0), F.P(b, low, 0), C.shaded);
  }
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
function facadeWithOpenings(out, F, a, b, low, high, openings, lod, brick = C.brick) {
  if (lod <= 1) {
    face(out, F, 'brick', a, b, low, high, brick);
    if (lod)
      for (const [u, y, width, height, kind] of openings) {
        const l = u - width * 0.5,
          r = u + width * 0.5,
          head = y + height,
          door = kind === 'door';
        face(out, F, 'pale', l - 0.039, r + 0.039, y - 0.044, head + 0.065, C.lowerWhite, 0.013);
        face(out, F, door ? 'wood' : 'glass', l, r, y, head, door ? C.wood : C.glass, 0.021);
      }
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
      face(out, F, 'brick', cursor, center - width * 0.5, y0, y1, brick);
      cursor = center + width * 0.5;
    }
    face(out, F, 'brick', cursor, b, y0, y1, brick);
  }
  for (const o of openings) windowOrDoor(out, F, o, lod);
}
function horizontalTrim(out, x0, x1, z0, z1, lo, hi, lod) {
  const levels = lod
    ? [
        [0, 0.096],
        [0.15, 0.096],
        [0.15, 0.135],
        [0.29, 0.135],
        [0.29, 0.101],
        [0.61, 0.101],
        [0.61, 0.177],
        [0.83, 0.177],
        [0.83, 0.222],
        [1, 0.222],
      ]
    : [
        [0, 0.12],
        [1, 0.12],
      ];
  const vertices = (d, y) => [
    [x0 - d, y, z0 - d],
    [x0 - d, y, z1 + d],
    [x1 + d, y, z1 + d],
    [x1 + d, y, z0 - d],
  ];
  for (let j = 1; j < levels.length; j++) {
    const [a, d0] = levels[j - 1],
      [b, d1] = levels[j];
    const lower = vertices(d0, lo + (hi - lo) * a),
      upper = vertices(d1, lo + (hi - lo) * b);
    for (let i = 0; i < 4; i++) {
      const k = (i + 1) % 4;
      quad4(
        out,
        'pale',
        lower[i],
        lower[k],
        upper[k],
        upper[i],
        j % 3 === 1 ? C.white : C.lowerWhite,
      );
    }
  }
  const bottom = vertices(levels[0][1], lo),
    top = vertices(levels.at(-1)[1], hi);
  quad4(out, 'pale', bottom[3], bottom[2], bottom[1], bottom[0], C.white);
  quad4(out, 'pale', top[0], top[1], top[2], top[3], C.lowerWhite);
}
function hip(out, x0, x1, z0, z1, height, top, run, lod, tint, axis) {
  const a = [x0, height, z0],
    b = [x1, height, z0],
    c = [x1, height, z1],
    d = [x0, height, z1];
  if (axis === 'x') {
    const mid = (z0 + z1) / 2,
      p = [x0 + run, top, mid],
      q = [x1 - run, top, mid];
    roofFace(out, b, a, q, p, tint, lod);
    roofFace(out, d, c, p, q, tint, lod);
    tri(out, 'shingle', c, b, q, tint);
    tri(out, 'shingle', a, d, p, tint);
  } else {
    const mid = (x0 + x1) / 2,
      p = [mid, top, z0 + run],
      q = [mid, top, z1 - run];
    roofFace(out, a, d, p, q, tint, lod);
    roofFace(out, c, b, q, p, tint, lod);
    tri(out, 'shingle', b, a, p, tint);
    tri(out, 'shingle', d, c, q, tint);
  }
}
function roofFace(out, a, b, p, q, tint, lod) {
  quad4(out, 'shingle', a, b, q, p, tint);
  if (lod < 2) return;
  const count = lod === 3 ? 21 : 12;
  const between = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
  for (let i = 1; i < count; i++) {
    const f = i / count;
    const a0 = between(a, p, f - 0.004),
      a1 = between(a, p, f);
    const b0 = between(b, q, f - 0.004),
      b1 = between(b, q, f);
    for (const k of [a0, b0, a1, b1]) k[1] += 0.018;
    quad4(out, 'shingle', a0, b0, b1, a1, i % 4 === 0 ? C.tin : tint);
  }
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
) {
  const span = (b - a) / num,
    yBase = -0.91;
  const fasciaTop = top,
    archRise = formal ? 0.85 : 0.93;
  for (let i = 0; i <= num; i++) {
    const p = a + span * i,
      l = Math.max(a, p - pier),
      r = Math.min(b, p + pier);
    fbox(out, 'brick', F, l, r, yBase, fasciaTop, -depth, 0, C.brick);
    if (lod) {
      const inner = -depth - 0.005;
      quad4(
        out,
        'pale',
        F.P(r, spring, inner),
        F.P(l, spring, inner),
        F.P(l, fasciaTop, inner),
        F.P(r, fasciaTop, inner),
        C.lowerWhite,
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
      seg = lod === 0 ? (formal ? 4 : 3) : lod === 1 ? (formal ? 7 : 5) : lod === 2 ? 14 : 22;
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
        C.lowerWhite,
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
function galleryFloor(out, x0, x1, z0, z1, y0, y1) {
  quad4(out, 'stone', [x0, y1, z1], [x1, y1, z1], [x1, y0, z0], [x0, y0, z0], C.floor);
  quad4(out, 'stone', [x0, y0, z0], [x0, y1, z1], [x0, y1 - 0.17, z1], [x0, y0 - 0.17, z0], C.step);
}

function shortRail(out, F, u, h0, h1, d0, d1, lod) {
  fbox(out, 'iron', F, u - 0.024, u + 0.024, h0 - 0.9, h0, d0 - 0.022, d0 + 0.022, C.iron);
  fbox(out, 'iron', F, u - 0.024, u + 0.024, h1 - 0.89, h1, d1 - 0.022, d1 + 0.022, C.iron);
  if (lod >= 2)
    fbox(
      out,
      'iron',
      F,
      u - 0.016,
      u + 0.016,
      (h0 + h1) * 0.5 - 0.94,
      (h0 + h1) * 0.5,
      (d0 + d1) * 0.5 - 0.014,
      (d0 + d1) * 0.5 + 0.014,
      C.iron,
    );
  const p = (d, h, uOff) => F.P(u + uOff, h, d);
  for (const [y, w] of [
    [0, 0.033],
    [-0.027, 0.032],
  ]) {
    quad4(
      out,
      'iron',
      p(d0, h0 + y, -w),
      p(d1, h1 + y, -w),
      p(d1, h1 + y, w),
      p(d0, h0 + y, w),
      C.iron,
    );
  }
  quad4(
    out,
    'iron',
    p(d0, h0 - 0.024, -0.033),
    p(d1, h1 - 0.024, -0.033),
    p(d1, h1, -0.033),
    p(d0, h0, -0.033),
    C.iron,
  );
  quad4(
    out,
    'iron',
    p(d1, h1 - 0.024, 0.033),
    p(d0, h0 - 0.024, 0.033),
    p(d0, h0, 0.033),
    p(d1, h1, 0.033),
    C.iron,
  );
}
function stoneSteps(out, F, c, w, d0, d1, base, top, n, lod, rails) {
  const span = (d1 - d0) / n;
  for (let i = 0; i < n; i++) {
    const y = base + ((top - base) * (i + 1)) / n,
      outer = d1 - span * i,
      inner = outer - span;
    fbox(out, 'stone', F, c - w * 0.5, c + w * 0.5, base - 0.13, y, inner - 0.004, outer, C.step);
    if (lod)
      fbox(
        out,
        'stone',
        F,
        c - w * 0.5 - 0.024,
        c + w * 0.5 + 0.024,
        y - 0.044,
        y,
        outer - 0.041,
        outer + 0.018,
        C.stone,
      );
  }
  if (rails && lod >= 1)
    for (const sign of [-1, 1])
      shortRail(
        out,
        F,
        c + sign * w * 0.467,
        top + 0.908,
        base + 0.973,
        d0 + 0.075,
        d1 - 0.11,
        lod,
      );
}
function hotel(out, lod) {
  const { front, inside, back, zNorth: n, zSouth: s, center, gallery } = site.main,
    { steps } = site;
  const low = -1.25,
    eave = 6.46,
    loggiaTop = 4.36,
    ceiling = 4.72;
  const westWall = west(inside);
  facadeWithOpenings(
    out,
    westWall,
    n,
    s,
    low,
    eave,
    [
      [center, 1.708, 1.6, 2.52, 'door'],
      [center - 3.61, 2.06, 1.08, 2.07, 'shutters'],
      [center + 3.61, 2.06, 1.08, 2.07, 'shutters'],
      [center - 3.61, 0.99, 0.88, 0.48, 'cellar'],
      [center + 3.61, 0.99, 0.88, 0.48, 'cellar'],
    ],
    lod,
  );
  facadeWithOpenings(
    out,
    east(back),
    -s,
    -n,
    low,
    eave,
    [
      [-2.15, 1.36, 1.08, 2.16, 'shutters'],
      [1.55, 1.42, 1.12, 2.13, 'window'],
      [5.25, 1.36, 1.04, 2.16, 'shutters'],
      [1.55, -0.541, 1.112, 1.9, 'door'],
      [5.25, -0.4, 0.91, 0.66, 'cellar'],
    ],
    lod,
  );
  const ends = [
    [north(n), -back, -inside],
    [south(s), inside, back],
  ];
  for (const [F, a, b] of ends) {
    const u = (a + b) * 0.5;
    facadeWithOpenings(
      out,
      F,
      a,
      b,
      low,
      eave,
      [
        [u - 2.73, 2.03, 1.06, 1.95, 'window'],
        [u + 2.62, 2.02, 1.03, 1.97, 'window'],
      ],
      lod,
    );
  }
  horizontalTrim(out, inside, back, n, s, eave, eave + 0.46, lod);
  hip(
    out,
    inside - 0.224,
    back + 0.233,
    n - 0.252,
    s + 0.248,
    eave + 0.466,
    9.39,
    5.1,
    lod,
    C.mainRoof,
    'x',
  );
  capStack(out, -2.51, -4.72, 1.062, 1.047, 7.76, 10.2, lod);
  capStack(out, 4.58, 1.51, 1.058, 1.038, 8.14, 10.51, lod);
  voidsAndPiers(out, west(front), n, s, 3, () => gallery, loggiaTop, 2.62, 0.49, 0.562, lod, true);
  voidsAndPiers(
    out,
    south(s),
    front,
    inside,
    1,
    () => gallery,
    loggiaTop,
    2.54,
    0.52,
    0.4,
    lod,
    true,
  );
  horizontalTrim(out, front, inside, n, s, loggiaTop, ceiling, lod);
  galleryFloor(out, front + 0.012, inside + 0.021, n, s, gallery, gallery);
  box(out, 'brick', front + 0.04, front + 0.35, -0.857, gallery - 0.17, n, s, C.shaded);
  roofFace(
    out,
    [front - 0.23, ceiling + 0.014, s + 0.225],
    [inside - 0.027, 6.34, s + 0.237],
    [front - 0.23, ceiling + 0.014, n - 0.229],
    [inside - 0.027, 6.34, n - 0.234],
    C.shingle,
    lod,
  );
  const roomFront = -8.38;
  if (roomFront > front)
    fbox(out, 'brick', north(n), -roomFront, -front, gallery - 0.94, loggiaTop, -0.28, 0, C.brick);
  stoneSteps(
    out,
    west(front),
    steps.front.z,
    1.76,
    0,
    front - steps.front.start,
    steps.front.grade,
    gallery,
    steps.front.count,
    lod,
    true,
  );
  stoneSteps(
    out,
    south(s),
    steps.south.x,
    2.05,
    0,
    steps.south.start - s,
    steps.south.grade,
    gallery,
    steps.south.count,
    lod,
    false,
  );
  stoneSteps(out, west(inside), center, 1.64, 0, 0.74, gallery, 1.708, 3, lod, false);
  const rear = east(back);
  stoneSteps(out, rear, 1.55, 1.37, 0, 0.39, -0.72, -0.541, 1, lod, false);
  if (lod >= 1) fbox(out, 'brick', rear, -s, -n, 0.75, 0.834, 0, 0.07, C.brickTrim);
}
function rooms(out, lod) {
  const { xFront, xBack, zNorth: n, zSouth: s } = site.room,
    x0 = (xFront[0] + xFront[1]) * 0.5,
    x1 = (xBack[0] + xBack[1]) * 0.5;
  const inside = x0 + 2.817,
    ceiling = 4.642,
    lo = 1.873,
    hi = site.main.gallery,
    f = (z) => lo + ((hi - lo) * (z - n)) / (s - n);
  voidsAndPiers(out, west(x0), n, s, 8, f, 4.329, 2.871, 0.27, 0.392, lod);
  voidsAndPiers(out, north(n), -inside, -x0, 1, () => lo, 4.329, 2.987, 0.27, 0.338, lod);
  horizontalTrim(out, x0, inside, n, s, 4.329, ceiling, lod);
  galleryFloor(out, x0 + 0.017, inside + 0.018, n, s, lo, hi);
  const doors = [],
    windows = [];
  for (let i = 0; i < 4; i++) {
    const z = n + ((s - n) * (i + 0.5)) / 4,
      y = f(z);
    doors.push([z, y + 0.13, 0.995, 1.99, 'door']);
    windows.push([-z, y + 0.66, 0.98, 1.63, 'shutters']);
    box(
      out,
      'stone',
      inside - 0.264,
      inside + 0.009,
      y - 0.012,
      y + 0.132,
      z - 0.557,
      z + 0.56,
      C.stone,
    );
  }
  facadeWithOpenings(out, west(inside), n, s, 0.78, ceiling, doors, lod);
  facadeWithOpenings(out, east(x1), -s, -n, 0.524, ceiling, windows, lod);
  facadeWithOpenings(out, north(n), -x1, -inside, 0.75, ceiling, [], lod);
  facadeWithOpenings(out, south(s), inside, x1, 0.57, ceiling, [], lod);
  horizontalTrim(out, inside, x1, n, s, ceiling, ceiling + 0.102, lod);
  hip(
    out,
    x0 - 0.205,
    x1 + 0.23,
    n - 0.228,
    s + 0.214,
    ceiling + 0.109,
    6.26,
    3.22,
    lod,
    C.shingle,
    'z',
  );
  capStack(out, -3.31, n + 4.46, 0.83, 0.72, 5.78, 6.965, lod);
  capStack(out, -3.32, n + 12.89, 0.81, 0.69, 5.75, 6.93, lod);
}
function annex(out, lod) {
  const { xWest: x0, xEast: x1, zNorth: n, zSouth: s } = site.annex;
  const low = -1.94,
    fascia = 4.86,
    roofEave = 5.247,
    ridge = 6.13;
  const westWall = west(x0),
    eastWall = east(x1),
    sides = [
      [westWall, n, s, [6.95, 11.33, 15.7, 19.61]],
      [eastWall, -s, -n, [-19.61, -15.7, -11.33, -6.95]],
    ];
  for (const [F, a, b, centers] of sides) {
    const windows = centers.map((u) => [u, 2.13, 1.175, 2.093, 'window']);
    for (const u of centers) {
      if (F === westWall && u === 15.7) windows.push([u, -1.05, 1.188, 2.036, 'door']);
      else windows.push([u, -0.72, 1.052, 1.379, 'window']);
    }
    facadeWithOpenings(out, F, a, b, low, fascia, windows, lod, C.annexBrick);
    if (lod) fbox(out, 'brick', F, a, b, -0.215, -0.12, 0, 0.07, C.brickTrim);
  }
  facadeWithOpenings(
    out,
    south(s),
    x0,
    x1,
    low,
    fascia,
    [
      [-0.18, 2.13, 1.15, 2.09, 'window'],
      [3.13, 2.13, 1.16, 2.093, 'window'],
      [6.47, 2.13, 1.17, 2.092, 'window'],
      [-0.18, -0.76, 1.11, 1.39, 'window'],
      [3.13, -1.46, 1.55, 2.02, 'door'],
      [6.47, -0.76, 1.13, 1.4, 'window'],
    ],
    lod,
    C.annexBrick,
  );
  horizontalTrim(out, x0, x1, n, s, fascia, roofEave, lod);
  const a = [x0 - 0.235, roofEave + 0.013, n - 0.272],
    b = [x1 + 0.248, roofEave + 0.013, n - 0.272];
  const c = [x1 + 0.248, roofEave + 0.013, s + 0.223],
    d = [x0 - 0.235, roofEave + 0.013, s + 0.223];
  const p = [(x0 + x1) * 0.5, ridge, n + 4.1],
    q = [p[0], ridge, s - 4.1];
  quad4(out, 'tin', a, d, q, p, C.annexRoof);
  quad4(out, 'tin', c, b, p, q, C.annexRoof);
  tri(out, 'tin', b, a, p, C.annexRoof);
  tri(out, 'tin', d, c, q, C.annexRoof);
  if (lod >= 1) {
    const edge = n + 0.28;
    for (let z = edge; z < s - 0.15; z += lod === 3 ? 0.304 : 0.448) {
      for (const F of [westWall, eastWall]) {
        const u = F === westWall ? z : -z;
        fbox(
          out,
          'pale',
          F,
          u - 0.067,
          u + 0.067,
          fascia + 0.035,
          fascia + 0.148,
          0.092,
          0.198,
          C.lowerWhite,
        );
      }
    }
  }
  stoneSteps(out, westWall, 15.7, 1.29, 0, 0.31, -1.27, -1.05, 1, lod, false);
  stoneSteps(out, south(s), 3.13, 1.68, 0, 0.34, -1.66, -1.46, 1, lod, false);
}
function build(mesh, lod) {
  const out = wrap(mesh);
  hotel(out, lod);
  rooms(out, lod);
  annex(out, lod);
}
export const buildSkyline = (m) => build(m, 0);
export const buildDistrict = (m) => build(m, 1);
export const buildStreet = (m) => build(m, 2);
export const buildCloseup = (m) => build(m, 3);
export const buildMaster = buildCloseup;
