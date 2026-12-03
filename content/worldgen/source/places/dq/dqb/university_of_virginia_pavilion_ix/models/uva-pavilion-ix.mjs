import {
  abox,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.91 },
  plaster: { slot: 'trim', graph: 'plaster_lime', roughness: 0.88 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.83 },
  paving: { slot: 'foundation', graph: 'brick', roughness: 0.93 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.84 },
  glass: { slot: 'window', graph: 'window_sliding', roughness: 0.66 },
};
const C = {
  brick: rgb('a36250'),
  brickShade: rgb('855646'),
  lime: rgb('eee7d7'),
  stone: rgb('bfb5a2'),
  ceiling: rgb('dedbd0'),
  slate: rgb('677075'),
  shallowRoof: rgb('92918a'),
  porch: rgb('ac7760'),
  wood: rgb('3f483d'),
  brown: rgb('684e3f'),
  archShade: rgb('d5d1c6'),
  glass: rgb('54616b'),
};
const y = site.join.northFloor;
const porchTop = site.join.northTerrace;
const axis = site.axes;
const orient = ([x, h, z]) => [x * axis.u[0] + z * axis.v[0], h, x * axis.u[1] + z * axis.v[1]];
const wrapped = (out) => ({
  addQuad(s, m, p, n, uv, c) {
    out.addQuad(s, m, p.map(orient), orient(n), uv, c);
  },
  addTriangle(s, m, p, n, uv, c) {
    out.addTriangle(s, m, p.map(orient), orient(n), uv, c);
  },
});
const box = (out, m, a, b, low, high, l, r, c, base) =>
  abox(out, m, [a, low, l], [b, high, r], c, { bottom: base ?? false });
const exedra = { x: 5.03, z: -0.76, radius: 1.69, spring: porchTop + 0.1, floor: y + 0.54 };
const trim = (out, F, left, right, low, high, d0, d1) =>
  fbox(out, 'plaster', F, left, right, low, high, d0, d1, C.lime);

function face(out, F, u0, u1, y0, y1, c, depth = 0, slot = 'brick') {
  if (u1 - u0 > 0.001 && y1 - y0 > 0.001)
    quad4(
      out,
      slot,
      F.P(u0, y0, depth),
      F.P(u1, y0, depth),
      F.P(u1, y1, depth),
      F.P(u0, y1, depth),
      c,
    );
}
function pane(out, F, a, b, lo, hi, lod, shutters, pediment = false) {
  const depth = -0.1;
  const points = [F.P(a, lo, depth), F.P(b, lo, depth), F.P(b, hi, depth), F.P(a, hi, depth)];
  out.addQuad(
    'glass',
    'metric:uv',
    points,
    [F.normal[0], 0, F.normal[1]],
    [
      [0.11, 0.15],
      [0.89, 0.15],
      [0.89, 0.85],
      [0.11, 0.85],
    ],
    C.glass,
  );
  trim(out, F, a - 0.065, a + 0.025, lo, hi, -0.105, 0.035);
  trim(out, F, b - 0.025, b + 0.065, lo, hi, -0.105, 0.035);
  trim(out, F, a - 0.085, b + 0.085, lo - 0.065, lo + 0.035, -0.105, 0.105);
  trim(out, F, a - 0.075, b + 0.075, hi - 0.035, hi + 0.06, -0.105, 0.048);
  if (lod >= 2) {
    for (const fraction of [0.33, 0.67])
      trim(
        out,
        F,
        a,
        b,
        lo + (hi - lo) * fraction,
        lo + (hi - lo) * fraction + 0.032,
        depth + 0.004,
        depth + 0.017,
      );
    trim(
      out,
      F,
      (a + b) * 0.5 - 0.014,
      (a + b) * 0.5 + 0.014,
      lo,
      hi,
      depth + 0.007,
      depth + 0.019,
    );
  }
  if (shutters) {
    fbox(out, 'wood', F, a - 0.39, a - 0.1, lo + 0.01, hi, 0.014, 0.071, C.wood);
    fbox(out, 'wood', F, b + 0.1, b + 0.39, lo + 0.01, hi, 0.014, 0.071, C.wood);
  }
  if (pediment) {
    trim(out, F, a - 0.17, b + 0.17, hi + 0.075, hi + 0.159, -0.01, 0.135);
    tri(
      out,
      'plaster',
      F.P(a - 0.15, hi + 0.16, 0.105),
      F.P(b + 0.15, hi + 0.16, 0.105),
      F.P((a + b) / 2, hi + 0.37, 0.105),
      C.lime,
    );
  }
}
function brickWall(out, F, bottom, top, rows, lod, c = C.brick) {
  let bottomBand = bottom;
  for (const row of lod === 0 ? [] : rows) {
    const { lo, hi, centres, width, shutters = true, pediment = false } = row;
    face(out, F, 0, F.length, bottomBand, lo, c);
    let edge = 0;
    for (const centre of centres) {
      const [a, b] = [centre - width / 2, centre + width / 2];
      face(out, F, edge, a, lo, hi, c);
      pane(out, F, a, b, lo, hi, lod, shutters, pediment);
      edge = b;
    }
    face(out, F, edge, F.length, lo, hi, c);
    bottomBand = hi;
  }
  face(out, F, 0, F.length, bottomBand, top, c);
}
function hip(out, x0, x1, z0, z1, eave, ridge, c) {
  const A = [x0, eave, z0],
    B = [x1, eave, z0],
    D = [x0, eave, z1],
    E = [x1, eave, z1];
  const n = [(x0 + x1) / 2, ridge, z0 + (x1 - x0) * 0.48],
    s = [n[0], ridge, z1 - (x1 - x0) * 0.48];
  quad4(out, 'slate', A, D, s, n, c);
  quad4(out, 'slate', E, B, n, s, c);
  tri(out, 'slate', B, A, n, c);
  tri(out, 'slate', D, E, s, c);
}
function chimney(out, x, z, bottom, top, lod) {
  box(out, 'brick', x - 0.43, x + 0.43, bottom, top, z - 0.35, z + 0.35, C.brick);
  if (lod >= 1) {
    box(
      out,
      'brick',
      x - 0.49,
      x + 0.49,
      top - 0.16,
      top - 0.055,
      z - 0.41,
      z + 0.41,
      C.brickShade,
    );
    box(
      out,
      'plaster',
      x - 0.525,
      x + 0.525,
      top - 0.064,
      top + 0.032,
      z - 0.447,
      z + 0.447,
      C.stone,
    );
  }
}
function diamondRail(out, z0, z1, x0, x1, level, detail) {
  const F = wallFace([x1, z1], [x0, z0]);
  const bays = Math.max(1, Math.round(F.length / 1.54));
  trim(out, F, 0, F.length, level + 0.05, level + 0.116, -0.035, 0.04);
  trim(out, F, 0, F.length, level + 0.8, level + 0.88, -0.047, 0.054);
  for (let i = 0; i <= bays; i++) {
    const m = (F.length * i) / bays;
    trim(out, F, m - 0.037, m + 0.037, level + 0.04, level + 0.87, -0.048, 0.055);
    if (detail && i < bays) {
      const n = (F.length * (i + 1)) / bays,
        a = m + 0.043,
        b = n - 0.043;
      for (const s of [-1, 1]) {
        const p = level + (s > 0 ? 0.135 : 0.777),
          q = level + (s > 0 ? 0.777 : 0.135);
        quad4(
          out,
          'plaster',
          F.P(a, p - 0.023, 0.012),
          F.P(b, q - 0.023, 0.012),
          F.P(b, q + 0.023, 0.012),
          F.P(a, p + 0.023, 0.012),
          C.lime,
        );
        quad4(
          out,
          'plaster',
          F.P(b, q - 0.023, -0.012),
          F.P(a, p - 0.023, -0.012),
          F.P(a, p + 0.023, -0.012),
          F.P(b, q + 0.023, -0.012),
          C.lime,
        );
      }
    }
  }
}
function post(out, x, z, base, head, lod, ionic = false) {
  const radius = ionic ? 0.173 : 0.161,
    s = ionic ? 1.2 : 1.03;
  box(
    out,
    'plaster',
    x - 0.23 * s,
    x + 0.23 * s,
    base,
    base + 0.085,
    z - 0.23 * s,
    z + 0.23 * s,
    C.stone,
  );
  const r = radius;
  const rings =
    lod >= 2
      ? [
          [base + 0.073, r * 1.2, r * 1.2],
          [base + 0.118, r * 1.2, r * 1.2],
          [base + 0.177, r, r],
          [(base + head) * 0.52, r * 0.93, r * 0.93],
          [head - 0.156, r * 0.83, r * 0.83],
          [head - 0.11, r * 1.1, r * 1.1],
          [head - 0.066, r * 1.27, r * 1.27],
        ]
      : [
          [base + 0.08, r, r],
          [head - 0.08, r * 0.8, r * 0.8],
        ];
  lathe(out, 'plaster', [x, z], rings, [5, 8, 10, 14][lod], C.lime, { capTop: false });
  box(
    out,
    'plaster',
    x - 0.235 * s,
    x + 0.235 * s,
    head - 0.083,
    head,
    z - 0.235 * s,
    z + 0.235 * s,
    C.lime,
  );
  if (ionic && lod >= 2) {
    for (const sign of [-1, 1]) {
      const zc = z + 0.195 * sign,
        hc = head - 0.147,
        r = 0.085;
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5,
          b = ((i + 1) * Math.PI) / 5;
        tri(
          out,
          'plaster',
          [x + 0.246, hc, zc],
          [x + 0.246, hc + r * Math.cos(a), zc + r * Math.sin(a)],
          [x + 0.246, hc + r * Math.cos(b), zc + r * Math.sin(b)],
          C.stone,
        );
      }
      const spirals = lod === 3 ? 18 : 9;
      for (let j = 0; j < spirals; j++) {
        const a = (j * 2.85 * Math.PI) / spirals,
          b = ((j + 1) * 2.85 * Math.PI) / spirals;
        const point = (t, o) => {
          const r = 0.073 * (1 - t / (3.4 * Math.PI)) + o;
          return [x + 0.251, hc + r * Math.cos(t), zc + sign * r * Math.sin(t)];
        };
        const p = [point(a, -0.01), point(b, -0.01), point(b, 0.01), point(a, 0.01)];
        quad4(out, 'plaster', ...(sign < 0 ? p : p.reverse()), C.lime);
      }
    }
  }
}

function pavilionStreet(out, lod) {
  const west = -4.06,
    north = -6.8,
    south = 5.47,
    east = exedra.x;
  const eave = y + 7.04,
    low = -0.88;
  const sideRows = [
    { lo: y + 0.65, hi: y + 2.65, centres: [2.18, 5.55, 7.58], width: 0.87 },
    { lo: y + 3.76, hi: y + 5.77, centres: [2.18, 5.55, 7.58], width: 0.87 },
  ];
  brickWall(out, wallFace([east, north], [west, north]), low, eave, sideRows, lod);
  brickWall(out, wallFace([west, south], [east, south]), low, eave, sideRows, lod);
  brickWall(out, wallFace([west, north], [west, south]), low, eave, [], lod, C.brickShade);
  for (const [z0, z1] of [
    [north, exedra.z - exedra.radius],
    [exedra.z + exedra.radius, south],
  ]) {
    const faceFrame = wallFace([east, z1], [east, z0]);
    const centres = [faceFrame.length * 0.52];
    brickWall(
      out,
      faceFrame,
      low,
      eave,
      [
        { lo: y + 0.69, hi: y + 2.61, centres, width: 1.08 },
        { lo: porchTop + 0.24, hi: porchTop + 2.45, centres, width: 1.15, pediment: true },
      ],
      lod,
    );
  }
  const F = wallFace([east, exedra.z + exedra.radius], [east, exedra.z - exedra.radius]);
  const radius = exedra.radius,
    spring = exedra.spring;
  face(out, F, 0, F.length, low, exedra.floor, C.brick);
  const width = [6, 14, 24, 36][lod];
  for (let i = 0; i < width; i++) {
    const a = (i * Math.PI) / width,
      b = ((i + 1) * Math.PI) / width;
    const aZ = radius * (1 - Math.cos(a)),
      bZ = radius * (1 - Math.cos(b));
    const A = F.P(aZ, spring + radius * Math.sin(a)),
      B = F.P(bZ, spring + radius * Math.sin(b));
    quad4(out, 'brick', A, B, F.P(bZ, eave), F.P(aZ, eave), C.brick);
    quad4(
      out,
      'plaster',
      F.P(aZ, spring + radius * Math.sin(a), 0.042),
      F.P(bZ, spring + radius * Math.sin(b), 0.042),
      F.P(bZ - 0.2 * Math.cos(b), spring + (radius + 0.2) * Math.sin(b), 0.036),
      F.P(aZ - 0.2 * Math.cos(a), spring + (radius + 0.2) * Math.sin(a), 0.036),
      C.lime,
    );
  }
  const arc = (angle, h, r, shift = 0) => [
    east - r * Math.sin(angle) + shift,
    h,
    exedra.z + Math.cos(angle) * r,
  ];
  for (let i = 0; i < width; i++) {
    const a = (i * Math.PI) / width,
      b = ((i + 1) * Math.PI) / width;
    const door = Math.abs((a + b) / 2 - Math.PI / 2) < 0.36;
    quad4(
      out,
      'plaster',
      arc(a, exedra.floor, radius),
      arc(b, exedra.floor, radius),
      arc(b, spring, radius),
      arc(a, spring, radius),
      C.archShade,
    );
    if (door) {
      quad4(
        out,
        'wood',
        arc(a, exedra.floor + 0.013, radius, 0.012),
        arc(b, exedra.floor + 0.013, radius, 0.012),
        arc(b, exedra.floor + 2.19, radius, 0.012),
        arc(a, exedra.floor + 2.19, radius, 0.012),
        C.wood,
      );
      if (lod >= 2)
        for (const [l, h] of [
          [0.22, 0.29],
          [0.84, 0.91],
          [1.54, 1.62],
          [2.07, 2.16],
        ])
          quad4(
            out,
            'wood',
            arc(a, exedra.floor + l, radius, 0.022),
            arc(b, exedra.floor + l, radius, 0.022),
            arc(b, exedra.floor + h, radius, 0.022),
            arc(a, exedra.floor + h, radius, 0.022),
            C.brown,
          );
    }
    for (const h of [spring - 0.34, spring - 0.22, spring - 0.1])
      quad4(
        out,
        'plaster',
        arc(a, h - 0.021, radius, 0.018),
        arc(b, h - 0.021, radius, 0.018),
        arc(b, h + 0.021, radius, 0.026),
        arc(a, h + 0.021, radius, 0.026),
        C.lime,
      );
    const rings = [2, 5, 8, 12][lod];
    for (let j = 0; j < rings; j++) {
      const p = (j * Math.PI) / (2 * rings),
        q = ((j + 1) * Math.PI) / (2 * rings);
      const P = (a, t) => arc(a, spring + radius * Math.sin(t), radius * Math.cos(t));
      if (j === rings - 1) tri(out, 'plaster', P(a, p), P(b, p), P(b, q), C.lime);
      else quad4(out, 'plaster', P(a, p), P(b, p), P(b, q), P(a, q), C.lime);
    }
  }
  const curve = Array.from({ length: width + 1 }, (_, i) => {
    const p = arc((i * Math.PI) / width, 0, radius);
    return [p[0], p[2]];
  });
  for (let i = 1; i < curve.length; i++) {
    const a = curve[i - 1],
      b = curve[i];
    tri(
      out,
      'wood',
      [east, exedra.floor, exedra.z],
      [b[0], exedra.floor, b[1]],
      [a[0], exedra.floor, a[1]],
      C.brown,
    );
  }
  for (let i = 0; i < 3; i++)
    box(
      out,
      'wood',
      east - 0.014,
      east + 0.35 * (3 - i),
      y + 0.18 * i,
      y + 0.18 * (i + 1),
      exedra.z - radius + 0.022,
      exedra.z + radius - 0.022,
      C.brown,
    );
  for (const dz of [-0.88, 0.88])
    post(out, east + 0.035, exedra.z + dz, exedra.floor, spring - 0.4, lod, true);
  for (const dz of [-1.65, 1.65])
    box(
      out,
      'plaster',
      east - 0.01,
      east + 0.17,
      exedra.floor,
      spring - 0.4,
      exedra.z + dz - 0.1,
      exedra.z + dz + 0.1,
      C.lime,
    );
  trim(out, F, -0.04, F.length + 0.04, spring - 0.4, spring - 0.16, -0.03, 0.21);
  if (lod >= 2)
    for (let i = 0; i < 21; i++)
      trim(
        out,
        F,
        0.043 + i * 0.155,
        0.079 + i * 0.155,
        spring - 0.243,
        spring - 0.181,
        0.212,
        0.248,
      );
  fbox(
    out,
    'wood',
    F,
    0.022,
    F.length - 0.022,
    spring + 0.5,
    spring + 0.532,
    -0.022,
    0.012,
    C.wood,
  );
  if (lod >= 2)
    for (const f of [0.15, 0.33, 0.5, 0.67, 0.85])
      fbox(
        out,
        'wood',
        F,
        F.length * f - 0.012,
        F.length * f + 0.012,
        spring + 0.07,
        spring + 0.52,
        -0.022,
        0.012,
        C.wood,
      );
  for (const [delta, start, finish] of [
    [0.06, eave - 0.2, eave - 0.05],
    [0.2, eave - 0.06, eave + 0.15],
    [0.285, eave + 0.126, eave + 0.24],
  ])
    box(
      out,
      'plaster',
      west - delta,
      east + delta,
      start,
      finish,
      north - delta,
      south + delta,
      C.lime,
    );
  hip(
    out,
    west - 0.26,
    east + 0.26,
    north - 0.26,
    south + 0.26,
    eave + 0.228,
    eave + 1.46,
    C.slate,
  );
  chimney(out, -0.42, -0.64, eave + 1.16, eave + 2.7, lod);
}

function apron(out, lod) {
  const bands = [
    [-11.345, 5.58, 7.379, y],
    [-7.214, 4.93, 8.69, y],
    [5.33, 5.12, 8.932, y - 0.04],
    [9.427, 5.71, 9.006, site.join.southFloor],
  ];
  for (let i = 1; i < bands.length; i++) {
    const [z0, w0, e0, y0] = bands[i - 1],
      [z1, w1, e1, y1] = bands[i];
    quad4(out, 'paving', [w0, y0, z0], [w1, y1, z1], [e1, y1, z1], [e0, y0, z0], C.porch);
    quad4(
      out,
      'paving',
      [e1, -0.15, z1],
      [e0, -0.15, z0],
      [e0, y0, z0],
      [e1, y1, z1],
      C.brickShade,
    );
    quad4(
      out,
      'slate',
      [w0, porchTop, z0],
      [w1, porchTop, z1],
      [e1, porchTop, z1],
      [e0, porchTop, z0],
      C.shallowRoof,
    );
    quad4(
      out,
      'plaster',
      [w0, porchTop - 0.32, z0],
      [e0, porchTop - 0.32, z0],
      [e1, porchTop - 0.32, z1],
      [w1, porchTop - 0.32, z1],
      C.ceiling,
    );
    const F = wallFace([e1, z1], [e0, z0]);
    trim(out, F, 0, F.length, porchTop - 0.4, porchTop - 0.22, -0.05, 0.085);
    trim(out, F, 0, F.length, porchTop - 0.217, porchTop + 0.012, -0.055, 0.115);
    if (lod > 0) diamondRail(out, z0, z1, e0 - 0.04, e1 - 0.04, porchTop, lod >= 2);
    const columns = i === 2 ? (lod === 0 ? 3 : 6) : lod === 0 ? 1 : 2;
    for (let j = 0; j < columns; j++) {
      const t = (j + 0.5) / columns;
      const x = e0 + t * (e1 - e0) - 0.215,
        z = z0 + t * (z1 - z0);
      post(out, x, z, y0 + t * (y1 - y0), porchTop - 0.371, lod);
      if (lod >= 2)
        box(
          out,
          'plaster',
          w0 + t * (w1 - w0),
          x + 0.087,
          porchTop - 0.383,
          porchTop - 0.318,
          z - 0.043,
          z + 0.043,
          C.ceiling,
        );
    }
  }
  if (lod > 0) {
    for (const [a, b, lo, hi] of [
      [-11.21, -6.81, -0.505, 5.59],
      [5.48, 9.41, 0.03, 5.71],
    ]) {
      const F = wallFace([hi, b], [hi, a]);
      brickWall(
        out,
        F,
        -0.42,
        porchTop - 0.003,
        [{ lo: y + 0.6, hi: y + 2.52, centres: [F.length * 0.47], width: 1.15 }],
        lod,
      );
      box(out, 'brick', lo, lo + 0.08, -0.48, porchTop - 0.012, a, b, C.brick);
      box(out, 'brick', lo, hi - 0.003, -0.48, porchTop - 0.012, a, a + 0.072, C.brick);
      box(out, 'brick', lo, hi - 0.003, -0.48, porchTop - 0.012, b - 0.072, b, C.brick);
      box(out, 'slate', lo, hi - 0.015, porchTop - 0.042, porchTop, a, b, C.shallowRoof);
    }
  } else {
    box(out, 'brick', -0.51, 5.585, -0.41, porchTop, -11.21, -6.81, C.brick);
    box(out, 'brick', 0.03, 5.71, -0.41, porchTop, 5.48, 9.41, C.brick);
  }
}

function garden(out, lod) {
  const x = -7.96,
    join = -4.025,
    n = -6.67,
    s = 5.56,
    eave = y + 6.4;
  const F = wallFace([x, n], [x, s]);
  const rows = [
    { lo: -1.24, hi: -0.15, centres: [2.43, 6.18, 9.57], width: 0.73, shutters: false },
    { lo: y + 0.56, hi: y + 2.18, centres: [2.43, 6.18, 9.57], width: 0.92, shutters: false },
    { lo: y + 3.53, hi: y + 5.3, centres: [2.43, 6.18, 9.57], width: 0.92, shutters: false },
  ];
  brickWall(out, F, -1.93, eave, rows, lod, C.brickShade);
  box(out, 'brick', x, join, -1.94, eave, n, n + 0.072, C.brickShade);
  box(out, 'brick', x, join, -1.94, eave, s - 0.072, s, C.brickShade);
  box(out, 'slate', x - 0.11, join, eave, eave + 0.23, n - 0.1, s + 0.1, C.shallowRoof);
  for (const deck of [y + 0.02, y + 3.16, eave - 0.12]) {
    box(out, 'plaster', -9.782, x + 0.03, deck - 0.135, deck, n - 0.02, s + 0.02, C.lime, true);
    if (deck === eave - 0.12) break;
    for (const z of [-6.37, -2.32, 1.66, 5.38])
      box(out, 'plaster', -9.73, -9.545, deck, deck + 2.98, z - 0.11, z + 0.11, C.lime);
    if (lod > 0) {
      box(out, 'plaster', -9.758, -9.595, deck + 0.8, deck + 0.871, n + 0.06, s - 0.07, C.lime);
      box(out, 'plaster', -9.736, -9.595, deck + 0.1, deck + 0.148, n + 0.06, s - 0.07, C.lime);
      const count = lod >= 2 ? 58 : 24;
      for (let i = 1; i < count; i++) {
        const z = n + ((s - n) * i) / count;
        if (deck === y + 0.02 && Math.abs(z + 0.45) < 0.88) continue;
        box(out, 'plaster', -9.721, -9.651, deck + 0.14, deck + 0.8, z - 0.019, z + 0.019, C.lime);
      }
    }
  }
  for (let i = 0; i < 8; i++)
    box(
      out,
      'plaster',
      -11.3 + i * 0.19,
      -9.74,
      -1.02 + i * 0.214,
      -0.838 + i * 0.214,
      -1.27,
      0.33,
      C.lime,
    );
  box(out, 'brick', -9.64, -3.83, -1.78, y + 2.58, 5.58, 10.205, C.brickShade);
  box(out, 'slate', -9.8, -3.76, y + 2.57, y + 2.74, 5.5, 10.28, C.shallowRoof);
}
function build(out, lod) {
  const mesh = wrapped(out);
  pavilionStreet(mesh, lod);
  apron(mesh, lod);
  garden(mesh, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
