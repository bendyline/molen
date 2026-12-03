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
  slate: { slot: 'roof', graph: 'metal_painted', roughness: 0.83 },
  paving: { slot: 'foundation', graph: 'brick', roughness: 0.93 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.84 },
  glass: { slot: 'window', graph: 'window_sliding', roughness: 0.66 },
};
const C = {
  brick: rgb('a06952'),
  brickShade: rgb('8d573f'),
  lime: rgb('e9e9e0'),
  panels: rgb('d7d8d0'),
  frieze: rgb('b5ac9b'),
  cornice: rgb('e2d9c4'),
  stone: rgb('e6e0d3'),
  ceiling: rgb('dedbd0'),
  slate: rgb('96999b'),
  shallowRoof: rgb('a6a29a'),
  porch: rgb('ac7760'),
  wood: rgb('303932'),
  brown: rgb('684e3f'),
  archShade: rgb('d5d1c6'),
  glass: rgb('54616b'),
};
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
  if (lod === 1) {
    trim(out, F, a - 0.056, b + 0.056, lo - 0.052, lo + 0.018, -0.104, 0.062);
    if (shutters) {
      fbox(out, 'wood', F, a - 0.34, a - 0.06, lo, hi, 0.012, 0.063, C.wood);
      fbox(out, 'wood', F, b + 0.06, b + 0.34, lo, hi, 0.012, 0.063, C.wood);
    }
    return;
  }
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
function entrance(out, F, a, b, lo, hi, lod, paint = C.wood) {
  const mid = (a + b) / 2;
  fbox(out, 'wood', F, a, b, lo, hi, -0.142, -0.108, paint);
  for (const j of [a, b]) trim(out, F, j - 0.067, j + 0.067, lo, hi + 0.082, -0.148, 0.064);
  trim(out, F, a - 0.098, b + 0.098, hi - 0.01, hi + 0.1, -0.148, 0.12);
  if (lod > 1) {
    for (const center of [mid - 0.27, mid + 0.27]) {
      for (const [low, high] of [
        [lo + 0.2, lo + 0.76],
        [lo + 1.02, hi - 0.17],
      ])
        fbox(out, 'wood', F, center - 0.17, center + 0.17, low, high, -0.107, -0.077, paint);
    }
    fbox(out, 'wood', F, mid - 0.014, mid + 0.014, lo + 0.045, hi - 0.045, -0.11, -0.073, C.brown);
  }
}

function facade(out, F, low, top, rows, lod, tint) {
  let prev = low;
  for (const [lo, hi, bays] of lod === 0 ? [] : rows) {
    face(out, F, 0, F.length, prev, lo, tint);
    let last = 0;
    for (const [center, width, kind] of bays) {
      const a = center - width * 0.5,
        b = center + width * 0.5;
      face(out, F, last, a, lo, hi, tint);
      if (kind === 'door' || kind === 'white') {
        entrance(out, F, a, b, lo, hi, lod, kind === 'white' ? C.panels : C.wood);
      } else {
        pane(out, F, a, b, lo, hi, lod, kind === 'sash');
      }
      last = b;
    }
    face(out, F, last, F.length, lo, hi, tint);
    prev = hi;
  }
  face(out, F, 0, F.length, prev, top, tint);
}
function fret(out, F, a, b, y, lod, pattern = 0) {
  if (lod === 0) {
    trim(out, F, a, b, y + 0.87, y + 1.015, -0.052, 0.071);
    return;
  }
  const delta = b - a;
  const m = (a + b) / 2;
  trim(out, F, a, b, y + 0.063, y + 0.119, -0.035, 0.054);
  trim(out, F, a, b, y + 0.94, y + 1.015, -0.042, 0.066);
  for (const u of [a, b]) trim(out, F, u - 0.05, u + 0.05, y + 0.045, y + 1.01, -0.065, 0.066);
  const line = (i, j, h, k) => {
    quad4(
      out,
      'plaster',
      F.P(i, y + h - 0.022, 0.027),
      F.P(j, y + k - 0.022, 0.027),
      F.P(j, y + k + 0.022, 0.027),
      F.P(i, y + h + 0.022, 0.027),
      C.lime,
    );
    quad4(
      out,
      'plaster',
      F.P(j, y + k - 0.022, -0.025),
      F.P(i, y + h - 0.022, -0.025),
      F.P(i, y + h + 0.022, -0.025),
      F.P(j, y + k + 0.022, -0.025),
      C.lime,
    );
  };
  const l = a + 0.055,
    r = b - 0.055;
  if (pattern % 3 === 1) {
    line(l, m, 0.17, 0.92);
    line(m, r, 0.92, 0.17);
    line(l, m, 0.89, 0.15);
    line(m, r, 0.15, 0.89);
  } else {
    line(l, r, 0.17, 0.89);
    line(l, r, 0.89, 0.17);
  }
  if (lod >= 2) {
    const k = pattern % 2 === 0 ? 0.33 : 0.26;
    line(l, a + delta * k, 0.5, 0.92);
    line(l, a + delta * k, 0.5, 0.15);
    line(b - delta * k, r, 0.92, 0.5);
    line(b - delta * k, r, 0.15, 0.5);
  }
}
function post(out, x, z, base, head, lod) {
  const r = 0.377;
  box(
    out,
    'plaster',
    x - r * 1.42,
    x + r * 1.42,
    base,
    base + 0.078,
    z - r * 1.42,
    z + r * 1.42,
    C.stone,
  );
  const taper = [5, 7, 10, 14][lod],
    neck = head - 0.71;
  const rings =
    lod < 2
      ? [
          [base + 0.078, r, r],
          [neck, r * 0.83, r * 0.83],
        ]
      : [
          [base + 0.077, r * 1.14, r * 1.14],
          [base + 0.116, r * 1.18, r * 1.18],
          [base + 0.192, r, r],
          [base + (neck - base) * 0.52, r * 0.935, r * 0.935],
          [neck, r * 0.84, r * 0.84],
        ];
  lathe(out, 'plaster', [x, z], rings, taper, C.lime, { capTop: false });
  const cap = [
    [neck, r * 0.83, r * 0.83],
    [neck + 0.065, r * 0.92, r * 0.92],
    [head - 0.064, r * 1.34, r * 1.34],
  ];
  lathe(out, 'plaster', [x, z], cap, taper, C.stone, { capTop: false });
  box(
    out,
    'plaster',
    x - r * 1.42,
    x + r * 1.42,
    head - 0.076,
    head,
    z - r * 1.42,
    z + r * 1.42,
    C.stone,
  );
  if (lod >= 2) {
    const leaves = lod === 3 ? 12 : 7;
    for (const row of [0, 1])
      for (let i = 0; i < leaves; i++) {
        const a = (2 * Math.PI * (i + row * 0.5)) / leaves,
          u = Math.cos(a),
          v = Math.sin(a),
          h = neck + row * 0.205;
        const at = (depth, b, s) => [x + depth * u - s * v, b, z + depth * v + s * u];
        const low = at(r * 0.92, h, 0.0),
          left = at(r * 1.2, h + 0.095, -0.056),
          right = at(r * 1.2, h + 0.095, 0.056),
          tip = at(r * 1.36, h + 0.216, 0.0);
        tri(out, 'plaster', low, tip, right, C.stone);
        tri(out, 'plaster', low, left, tip, C.lime);
      }
  }
}
const front = 5.98;
const west = -8.46;
const north = -6.19;
const south = 6.18;
const lip = 9.49;
const pn = -4.235;
const ps = 3.975;
const head = 7.42;
const eave = 8.25;
const terrace = 3.57;
const porticoAxis = (pn + ps) / 2;
const shaftCenters = [-3.71, -1.33, 1.052, 3.447];
const blockBottom = -0.84;
const pavement = (z) => site.walk.start + (z - site.walk.minZ) * site.walk.grade;

function fascia(out, F, y, lod) {
  if (lod === 0) {
    trim(out, F, -0.05, F.length + 0.05, y, y + 0.83, -0.055, 0.24);
    return;
  }
  trim(out, F, -0.035, F.length + 0.035, y, y + 0.15, -0.038, 0.13);
  trim(out, F, -0.057, F.length + 0.057, y + 0.15, y + 0.62, -0.04, 0.21);
  trim(out, F, -0.085, F.length + 0.085, y + 0.62, y + 0.83, -0.12, 0.31);
  const count = Math.floor(F.length / (lod === 1 ? 0.64 : 0.28));
  for (let i = 0; i < count; i++) {
    const u = ((i + 0.5) * F.length) / count;
    trim(out, F, u - 0.053, u + 0.053, y + 0.559, y + 0.638, 0.195, 0.28);
  }
}

function fan(out, F, y, radius, top, lod) {
  const center = F.length / 2;
  const pitch = (top - y) / center;
  const p = (r, a, d) => F.P(center + r * Math.cos(a), y + r * Math.sin(a), d);
  const outer = (a) => {
    const u = center + radius * Math.cos(a);
    return F.P(u, top - Math.abs(u - center) * pitch, 0);
  };
  const pieces = [8, 11, 16, 22][lod];
  for (let i = 0; i < pieces; i++) {
    const a = ((i + 1) * Math.PI) / pieces;
    const b = (i * Math.PI) / pieces;
    quad4(out, 'plaster', p(radius, a, 0), p(radius, b, 0), outer(b), outer(a), C.lime);
    const glass = [F.P(center, y, 0.002), p(radius, b, 0.002), p(radius, a, 0.002)];
    out.addTriangle(
      'glass',
      'fanlight',
      glass,
      [F.normal[0], 0, F.normal[1]],
      [
        [0.52, 0.21],
        [0.52 + 0.3 * Math.cos(b), 0.21 + 0.45 * Math.sin(b)],
        [0.52 + 0.3 * Math.cos(a), 0.21 + 0.45 * Math.sin(a)],
      ],
      C.glass,
    );
    if (lod >= 1) {
      quad4(
        out,
        'plaster',
        p(radius, a, 0.018),
        p(radius, b, 0.018),
        p(radius + 0.06, b, 0.018),
        p(radius + 0.06, a, 0.018),
        C.lime,
      );
    }
    if (lod >= 2 && i % 2 === 0) {
      const w = 0.013 / radius;
      quad4(
        out,
        'plaster',
        p(0.12, a - w, 0.025),
        p(radius, a - w, 0.025),
        p(radius, a + w, 0.025),
        p(0.12, a + w, 0.025),
        C.lime,
      );
    }
  }
  for (const [side, edge] of [
    [-1, 0],
    [1, F.length],
  ]) {
    const inner = center + side * radius;
    const low = Math.min(inner, edge);
    const high = Math.max(inner, edge);
    tri(
      out,
      'plaster',
      F.P(low, y, 0),
      F.P(high, y, 0),
      F.P(inner, top - radius * pitch, 0),
      C.lime,
    );
    const rake = [
      F.P(edge, y, 0.27),
      F.P(center, top, 0.27),
      F.P(center, top + 0.194, 0.27),
      F.P(edge, y + 0.194, 0.27),
    ];
    if (side > 0) rake.reverse();
    quad4(out, 'plaster', ...rake, C.lime);
    const soffit = [
      F.P(edge, y, 0),
      F.P(center, top, 0),
      F.P(center, top, 0.27),
      F.P(edge, y, 0.27),
    ];
    if (side > 0) soffit.reverse();
    quad4(out, 'plaster', ...soffit, C.cornice);
    const overhang = [
      F.P(edge, y + 0.194, 0.27),
      F.P(center, top + 0.194, 0.27),
      F.P(center, top + 0.194, -0.039),
      F.P(edge, y + 0.194, -0.039),
    ];
    if (side > 0) overhang.reverse();
    quad4(out, 'slate', ...overhang, C.slate);
    if (lod >= 2) {
      for (let i = 1; i < 17; i++) {
        const fraction = i / 17;
        const u = edge + (center - edge) * fraction;
        const h = y + (top - y) * fraction;
        trim(out, F, u - 0.07, u + 0.07, h + 0.019, h + 0.112, 0.264, 0.327);
      }
    }
  }
}

function sashBays(length, cols) {
  return cols.map((fraction) => [length * fraction, 1.11, 'sash']);
}

function house(out, lod) {
  const faceFront = wallFace([front, south], [front, north]);
  const fractions = [0.106, 0.299, 0.5, 0.701, 0.894];
  const ground = sashBays(faceFront.length, fractions);
  const upper = sashBays(faceFront.length, fractions);
  ground[2] = [faceFront.length / 2, 1.15, 'door'];
  upper[2] = [faceFront.length / 2, 1.07, 'white'];
  facade(
    out,
    faceFront,
    blockBottom,
    head,
    [
      [0.39, 3.07, ground],
      [terrace + 0.21, 6.87, upper],
    ],
    lod,
    C.brick,
  );
  if (lod > 0) {
    const F = faceFront;
    const center = F.length / 2;
    trim(out, F, center - 0.603, center + 0.603, 2.73, 3.075, -0.104, 0.113);
    pane(out, F, center - 0.502, center + 0.502, 2.814, 3.02, lod, false);
    for (const k of [-2, -1, 0, 1, 2]) {
      const x = center + k * 0.178;
      trim(out, F, x - 0.013, x + 0.013, 2.818, 3.014, 0.062, 0.079);
    }
  }
  for (const F of [
    wallFace([front, north], [west, north]),
    wallFace([west, south], [front, south]),
    wallFace([west, north], [west, south]),
  ]) {
    brickWall(
      out,
      F,
      blockBottom,
      head,
      [
        { lo: 0.54, hi: 2.98, centres: [0.16, 0.5, 0.84].map((u) => u * F.length), width: 1.12 },
        { lo: 4.17, hi: 6.93, centres: [0.16, 0.5, 0.84].map((u) => u * F.length), width: 1.09 },
      ],
      lod,
      C.brickShade,
    );
    fascia(out, F, head, lod);
  }
  fascia(out, wallFace([front, south], [front, ps]), head, lod);
  fascia(out, wallFace([front, pn], [front, north]), head, lod);
}

function rooftopBalustrade(out, a, b, lod) {
  const F = wallFace(a, b);
  const y = eave + 0.085;
  trim(out, F, -0.025, F.length + 0.025, y, y + 0.135, -0.095, 0.15);
  trim(out, F, -0.043, F.length + 0.043, y + 0.704, y + 0.806, -0.09, 0.143);
  if (lod === 0) return;
  const spans = Math.ceil(F.length / 3.6);
  for (let i = 0; i <= spans; i++) {
    const u = (i * F.length) / spans;
    trim(out, F, u - 0.152, u + 0.152, y + 0.122, y + 0.713, -0.082, 0.129);
    if (lod >= 2) trim(out, F, u - 0.19, u + 0.19, y + 0.691, y + 0.758, -0.117, 0.163);
  }
  const count = Math.ceil(F.length / [1, 1.42, 0.36, 0.281][lod]);
  for (let i = 0; i < count; i++) {
    const u = ((i + 0.5) * F.length) / count;
    if (Math.abs((u * spans) / F.length - Math.round((u * spans) / F.length)) < 0.062) continue;
    const [x, , z] = F.P(u, y, 0.032);
    const outline =
      lod === 1
        ? [
            [y + 0.11, 0.075, 0.075],
            [y + 0.71, 0.051, 0.051],
          ]
        : [
            [y + 0.116, 0.082, 0.082],
            [y + 0.255, 0.076, 0.076],
            [y + 0.394, 0.086, 0.086],
            [y + 0.568, 0.042, 0.042],
            [y + 0.712, 0.075, 0.075],
          ];
    lathe(out, 'plaster', [x, z], outline, lod === 3 ? 6 : 4, C.lime, { capTop: false });
  }
}

function roofs(out, lod) {
  const x0 = west - 0.225;
  const x1 = front + 0.268;
  const z0 = north - 0.245;
  const z1 = south + 0.223;
  const a = [x0, eave, z0],
    b = [x1, eave, z0],
    c = [x1, eave, z1],
    d = [x0, eave, z1];
  const inset = 1.48,
    slope = 0.41;
  const A = [x0 + inset, eave + slope, z0 + inset],
    B = [x1 - inset, eave + slope, z0 + inset];
  const C1 = [x1 - inset, eave + slope, z1 - inset],
    D = [x0 + inset, eave + slope, z1 - inset];
  for (const quad of [
    [a, A, B, b],
    [b, B, C1, c],
    [c, C1, D, d],
    [d, D, A, a],
  ])
    quad4(out, 'slate', ...quad, C.slate);
  const y0 = eave + slope - 0.004,
    top = 10.38;
  const rear = [x0 + inset, top, 0],
    frontRidge = [x1 - inset, top, 0];
  quad4(out, 'slate', A, rear, frontRidge, B, C.slate);
  quad4(out, 'slate', D, C1, frontRidge, rear, C.slate);
  tri(out, 'brick', [A[0], y0, A[2]], [D[0], y0, D[2]], rear, C.brickShade);
  tri(out, 'plaster', [B[0], y0, B[2]], frontRidge, [C1[0], y0, C1[2]], C.lime);
  const zf0 = pn - 0.16,
    zf1 = ps + 0.165,
    xf = lip + 0.325;
  const g0 = [front - 1.24, 10.29, porticoAxis],
    g1 = [xf, 10.29, porticoAxis];
  quad4(out, 'slate', [front - 1.24, eave + 0.109, zf0], g0, g1, [xf, eave + 0.109, zf0], C.slate);
  quad4(out, 'slate', [front - 1.24, eave + 0.109, zf1], [xf, eave + 0.109, zf1], g1, g0, C.slate);
  for (const [r, s] of [
    [a, b],
    [c, d],
    [d, a],
  ])
    rooftopBalustrade(out, [r[0], r[2]], [s[0], s[2]], lod);
  rooftopBalustrade(out, [x1, z1], [x1, ps + 0.3], lod);
  rooftopBalustrade(out, [x1, pn - 0.29], [x1, z0], lod);
  for (const [x, z, top] of [
    [-4.72, -0.97, 11.16],
    [2.49, 1.371, 10.98],
  ]) {
    box(out, 'brick', x - 0.51, x + 0.51, 9.75, top, z - 0.39, z + 0.39, C.brickShade);
    if (lod > 0)
      box(
        out,
        'brick',
        x - 0.575,
        x + 0.575,
        top - 0.135,
        top + 0.033,
        z - 0.46,
        z + 0.46,
        C.brick,
      );
  }
}

function portico(out, lod) {
  const F = wallFace([lip, ps], [lip, pn]);
  box(out, 'plaster', front, lip, head, eave, pn, ps, C.ceiling, true);
  fascia(out, F, head, lod);
  fascia(out, wallFace([lip, pn], [front, pn]), head, lod);
  fascia(out, wallFace([front, ps], [lip, ps]), head, lod);
  fan(out, F, eave, 0.854, 10.085, lod);
  for (const z of shaftCenters) post(out, 9.017, z, pavement(z), head, lod);
  box(out, 'slate', front, 8.67, terrace - 0.268, terrace, pn, ps, C.shallowRoof, true);
  const sides = [
    wallFace([8.67, ps], [8.67, pn]),
    wallFace([front, ps], [8.67, ps]),
    wallFace([8.67, pn], [front, pn]),
  ];
  for (const rail of sides) {
    trim(out, rail, 0, rail.length, terrace - 0.321, terrace - 0.081, -0.03, 0.079);
    const k = Math.round(rail.length / 1.21);
    for (let i = 0; i < k; i++)
      fret(out, rail, (i * rail.length) / k, ((i + 1) * rail.length) / k, terrace, lod, i);
  }
  const y0 = pavement(pn),
    y1 = pavement(ps);
  quad4(out, 'paving', [front, y0, pn], [front, y1, ps], [lip, y1, ps], [lip, y0, pn], C.porch);
  quad4(out, 'paving', [lip, y1, ps], [lip, -0.48, ps], [lip, -0.48, pn], [lip, y0, pn], C.porch);
  for (let k = 0; k < 2; k++) {
    const x = front + 0.55 - k * 0.244;
    const y = pavement(porticoAxis) + (k + 1) * 0.154;
    box(out, 'paving', x - 0.245, x, y - 0.154, y, porticoAxis - 0.67, porticoAxis + 0.67, C.porch);
  }
}
function build(out, lod) {
  const oriented = wrapped(out);
  house(oriented, lod);
  portico(oriented, lod);
  roofs(oriented, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
