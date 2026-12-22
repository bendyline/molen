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
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.92 },
  pale: { slot: 'trim', graph: 'plaster_lime', roughness: 0.88 },
  shingle: { slot: 'roof', graph: 'shingle_asphalt', roughness: 0.86 },
  tin: { slot: 'roof', graph: 'metal_painted', roughness: 0.82 },
  stone: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.91 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.86 },
  glass: { slot: 'window', graph: 'window_sliding', roughness: 0.68 },
};
const C = {
  brick: rgb('875346'),
  spandrel: rgb('8f5849'),
  shaded: rgb('755043'),
  brickTrim: rgb('966557'),
  mortar: rgb('aa8271'),
  white: rgb('e6e4d9'),
  lowerWhite: rgb('d8d4c6'),
  soffit: rgb('c7c1ae'),
  floor: rgb('a59c87'),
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
function horizontalTrim(out, x0, x1, z0, z1, lo, hi, lod) {
  const h = hi - lo;
  const courses = lod
    ? [
        [0, 0.17, 0.12, C.lowerWhite],
        [0.17, 0.56, 0.09, C.white],
        [0.56, 0.84, 0.18, C.lowerWhite],
        [0.84, 1, 0.22, C.white],
      ]
    : [[0, 1, 0.14, C.white]];
  for (const [a, b, d, c] of courses)
    box(out, 'pale', x0 - d, x1 + d, lo + h * a, lo + h * b, z0 - d, z1 + d, c, true);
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
function westPediment(out, lod) {
  const front = -7.14,
    back = 1.2,
    base = 4.264,
    apex = 6.55,
    middle = 0.34,
    start = -4.64,
    end = 5.31;
  const F = west(front);
  const a = F.P(start, base),
    b = F.P(end, base),
    peak = F.P(middle, apex);
  const sill = 4.76,
    r = 0.86,
    segments = lod >= 2 ? 18 : 8;
  const arch = roundArch(r, segments).map(([x, h]) => [x + middle, sill + h * 0.9]);
  const openingRoof = (z) => apex - ((apex - base) * Math.abs(z - middle)) / (middle - start);
  if (lod === 0) tri(out, 'pale', a, b, peak, C.white);
  else {
    const nodeL = arch[0][0],
      nodeR = arch.at(-1)[0];
    face(out, F, 'pale', nodeL, nodeR, base, sill, C.white);
    const edgeL = F.P(nodeL, openingRoof(nodeL)),
      edgeR = F.P(nodeR, openingRoof(nodeR));
    quad4(out, 'pale', a, F.P(nodeL, base), edgeL, F.P(start, base + 0.037), C.white);
    quad4(out, 'pale', F.P(nodeR, base), b, F.P(end, base + 0.037), edgeR, C.white);
    for (let i = 1; i < arch.length; i++) {
      const [az, ah] = arch[i - 1],
        [bz, bh] = arch[i];
      quad4(
        out,
        'pale',
        F.P(az, ah),
        F.P(bz, bh),
        F.P(bz, openingRoof(bz)),
        F.P(az, openingRoof(az)),
        C.white,
      );
      tri(
        out,
        'glass',
        F.P(middle, sill, -0.029),
        F.P(bz, bh, -0.029),
        F.P(az, ah, -0.029),
        C.fanGlass,
      );
      fbox(
        out,
        'pale',
        F,
        az - 0.021,
        bz + 0.018,
        Math.min(ah, bh) - 0.01,
        Math.min(ah, bh) + 0.023,
        -0.019,
        0.048,
        C.lowerWhite,
      );
    }
    tri(out, 'pale', edgeL, edgeR, peak, C.white);
    fbox(
      out,
      'stone',
      F,
      middle - r - 0.1,
      middle + r + 0.1,
      sill - 0.1,
      sill + 0.026,
      -0.014,
      0.119,
      C.stone,
    );
    if (lod >= 2)
      for (let i = 1; i < 8; i++) {
        const [z, h] = arch[Math.round((i * segments) / 8)];
        const m = 0.016;
        quad4(
          out,
          'pale',
          F.P(middle - m, sill + 0.02, 0.015),
          F.P(middle + m, sill + 0.02, 0.015),
          F.P(z + m, h + 0.003, 0.015),
          F.P(z - m, h + 0.003, 0.015),
          C.white,
        );
      }
  }
  const trim = (endlo, endhi) => {
    for (const [d, t] of [
      [0.145, 0.128],
      [0.107, 0.064],
    ]) {
      const A = endlo.map((n, i) => n + (i === 0 ? -d : i === 1 ? 0.013 : 0));
      const B = endhi.map((n, i) => n + (i === 0 ? -d : i === 1 ? 0.013 : 0));
      const up = (p) => [p[0], p[1] + t, p[2]];
      quad4(out, 'pale', A, B, up(B), up(A), C.lowerWhite);
    }
  };
  trim(a, peak);
  trim(peak, b);
  box(
    out,
    'pale',
    front - 0.134,
    front + 0.17,
    base - 0.1,
    base + 0.042,
    start - 0.09,
    end + 0.09,
    C.white,
  );
  const faceA = [front - 0.17, base + 0.069, start - 0.22],
    faceB = [front - 0.17, base + 0.069, end + 0.22];
  const ridge = [front - 0.17, apex + 0.126, middle],
    ridgeEnd = [back, 6.389, middle];
  const backA = [back, base + 0.12, start - 0.22],
    backB = [back, base + 0.12, end + 0.22];
  quad4(out, 'tin', faceA, ridge, ridgeEnd, backA, C.tin);
  quad4(out, 'tin', backB, ridgeEnd, ridge, faceB, C.tin);
}
function stepStoop(out) {
  const { floor, doorway, rear, center } = site.mainWalk,
    start = -4.14,
    n = 3;
  for (let i = 0; i < n; i++) {
    const x = start + ((rear - start) * i) / n,
      next = start + ((rear - start) * (i + 1)) / n;
    const y = floor + ((doorway - floor) * (i + 1)) / n;
    box(out, 'stone', x, next + 0.008, floor - 0.038, y, center - 0.87, center + 0.87, C.step);
    box(out, 'stone', x - 0.023, x + 0.062, y - 0.036, y, center - 0.903, center + 0.903, C.stone);
  }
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
    yBase = -0.62;
  const fasciaTop = top,
    archRise = formal ? 0.85 : 0.93;
  for (let i = 0; i <= num; i++) {
    const p = a + span * i,
      l = Math.max(a, p - pier),
      r = Math.min(b, p + pier);
    fbox(out, 'brick', F, l, r, yBase, fasciaTop, -depth, 0, C.brick);
    if (lod) {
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
      seg = lod === 0 ? (formal ? 4 : 3) : lod === 1 ? (formal ? 8 : 5) : lod === 2 ? 14 : 22;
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
        'brick',
        F.P(u1, h1, -depth),
        F.P(u0, h0, -depth),
        F.P(u0, fasciaTop, -depth),
        F.P(u1, fasciaTop, -depth),
        C.shaded,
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
function hall(out, lod) {
  const { floor, doorway, front, rear, center } = site.mainWalk;
  const n = -5.267,
    s = 5.921,
    e = 11.103,
    wallLow = -0.57,
    bodyEave = 4.635,
    sideRoof = 3.964;
  const openings = [
    [center - 3.47, 1.111, 1.15, 1.94, 'shutters'],
    [center, doorway, 1.35, 2.36, 'door'],
    [center + 3.47, 1.111, 1.15, 1.94, 'shutters'],
    [center - 3.47, 0.2, 1.12, 0.44, 'cellar'],
    [center + 3.47, 0.2, 1.12, 0.44, 'cellar'],
  ];
  facadeWithOpenings(out, west(rear), n, s, wallLow, bodyEave, openings, lod);
  facadeWithOpenings(
    out,
    east(e),
    -s,
    -n,
    wallLow,
    bodyEave,
    [
      [-3.5, 0.54, 1.16, 2.23, 'window'],
      [0.02, 0.31, 1.17, 2.31, 'door'],
      [3.5, 0.54, 1.16, 2.23, 'window'],
    ],
    lod,
  );
  const ends = [
    [north(n), -e, -rear],
    [south(s), rear, e],
  ];
  for (const [F, a, b] of ends) {
    const c = (a + b) * 0.5;
    facadeWithOpenings(
      out,
      F,
      a,
      b,
      wallLow,
      bodyEave,
      [
        [c - 2.7, 0.86, 1.02, 1.83, 'window'],
        [c + 2.7, 0.86, 1.02, 1.83, 'window'],
      ],
      lod,
    );
  }
  horizontalTrim(out, rear, e, n, s, bodyEave, bodyEave + 0.18, lod);
  hip(
    out,
    rear - 0.24,
    e + 0.24,
    n - 0.236,
    s + 0.236,
    bodyEave + 0.186,
    6.4,
    3.8,
    lod,
    C.mainRoof,
    'x',
  );
  capStack(out, 6.83, -1.86, 0.84, 0.78, 5.43, 7.19, lod);

  voidsAndPiers(out, west(front), n, s, 3, () => floor, 3.624, 1.808, 0.46, 0.52, lod, true);
  horizontalTrim(out, front, rear, n, s, 3.624, sideRoof, lod);
  galleryFloor(out, front + 0.03, rear + 0.034, n, s, floor, floor);
  quad4(
    out,
    'tin',
    [front - 0.23, sideRoof + 0.012, s + 0.23],
    [rear - 0.012, 4.45, s + 0.23],
    [rear - 0.012, 4.45, n - 0.23],
    [front - 0.23, sideRoof + 0.012, n - 0.23],
    C.tin,
  );
  westPediment(out, lod);
  stepStoop(out);
  const rearFloor = 0.31;
  box(out, 'stone', e, e + 0.53, rearFloor - 0.34, rearFloor, -0.72, 0.67, C.step);
  box(out, 'stone', e + 0.49, e + 0.82, rearFloor - 0.34, rearFloor - 0.15, -0.77, 0.72, C.stone);
}
function wing(out, lod, siteWing) {
  const { from: n, to: s, frontStart, frontEnd, floorStart, floorEnd } = siteWing;
  const outlineWest = wallFace([frontStart, n], [frontEnd, s]),
    len = outlineWest.length;
  const avg = (frontStart + frontEnd) * 0.5,
    x = -3.24,
    e = n < 0 ? 2.43 : 2.59;
  const sloped = (u) => floorStart + ((floorEnd - floorStart) * u) / len;
  const eave = 3.464,
    pier = 0.237;
  voidsAndPiers(out, outlineWest, 0, len, 6, sloped, 3.184, 1.73, pier, 0.31, lod);
  horizontalTrim(out, avg, x, n, s, 3.184, eave, lod);
  galleryFloor(out, avg + 0.02, x + 0.05, n, s, floorStart, floorEnd);
  const near = n < 0 ? n : s;
  const face = n < 0 ? north(near) : south(near);
  const ends = n < 0 ? [-x, -frontStart] : [frontEnd, x];
  voidsAndPiers(
    out,
    face,
    ...ends,
    1,
    () => (n < 0 ? floorStart : floorEnd),
    3.184,
    1.78,
    0.27,
    0.29,
    lod,
  );
  const windows = [],
    doors = [];
  for (let i = 0; i < 3; i++) {
    const z = n + ((s - n) * (i + 0.5)) / 3,
      fl = sloped(z - n);
    windows.push([-z, fl + 0.48, 1.03, 1.64, 'window']);
    doors.push(
      [z - 0.58, fl + 0.128, 0.91, 1.99, 'door'],
      [z + 0.76, fl + 0.58, 0.74, 1.54, 'window'],
    );
    const step = fl + 0.13;
    box(out, 'stone', x - 0.25, x + 0.014, fl - 0.04, step, z - 1.14, z + 0.015, C.step);
  }
  facadeWithOpenings(out, west(x), n, s, -0.54, eave, doors, lod);
  facadeWithOpenings(out, east(e), -s, -n, -0.54, eave, windows, lod);
  facadeWithOpenings(out, north(n), -e, -x, -0.54, eave, [], lod);
  facadeWithOpenings(out, south(s), x, e, -0.54, eave, [], lod);
  horizontalTrim(out, x, e, n, s, eave, eave + 0.143, lod);
  hip(
    out,
    avg - 0.205,
    e + 0.244,
    n - 0.206,
    s + 0.208,
    eave + 0.147,
    4.79,
    2.88,
    lod,
    C.shingle,
    'z',
  );
  for (const t of [0.33, 0.72]) capStack(out, -0.3, n + (s - n) * t, 0.78, 0.68, 4.51, 5.3, lod);
}
function build(mesh, lod) {
  const out = wrap(mesh);
  hall(out, lod);
  for (const row of site.sideWalks) wing(out, lod, row);
}
export const buildSkyline = outward((m) => build(m, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((m) => build(m, 1), { maxTriangles: 4000 });
export const buildStreet = outward((m) => build(m, 2));
export const buildCloseup = outward((m) => build(m, 3));
export const buildMaster = buildCloseup;
