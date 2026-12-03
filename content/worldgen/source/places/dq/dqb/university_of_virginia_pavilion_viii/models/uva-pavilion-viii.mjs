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
  slate: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.83 },
  paving: { slot: 'foundation', graph: 'brick', roughness: 0.93 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.84 },
  glass: { slot: 'window', graph: 'window_sliding', roughness: 0.66 },
};
const C = {
  brick: rgb('a56450'),
  brickShade: rgb('855646'),
  lime: rgb('e8e6dc'),
  panels: rgb('d7d8d0'),
  frieze: rgb('b5ac9b'),
  cornice: rgb('e2d9c4'),
  stone: rgb('e6e0d3'),
  ceiling: rgb('dedbd0'),
  slate: rgb('a65e4d'),
  shallowRoof: rgb('a6a29a'),
  porch: rgb('ac7760'),
  wood: rgb('394641'),
  brown: rgb('684e3f'),
  archShade: rgb('d5d1c6'),
  glass: rgb('54616b'),
};
const y = site.floor;
const porchTop = y + 3.18;
const axis = site.axes;
const orient = ([x, h, z]) => [-x * axis.u[0] - z * axis.v[0], h, -x * axis.u[1] - z * axis.v[1]];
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

function door(out, F, a, b, lo, hi, lod, hasGlass = false) {
  fbox(out, 'wood', F, a, b, lo, hi, -0.13, -0.105, C.brown);
  trim(out, F, a - 0.078, a + 0.045, lo, hi + 0.021, -0.133, 0.061);
  trim(out, F, b - 0.045, b + 0.078, lo, hi + 0.021, -0.133, 0.061);
  trim(out, F, a - 0.09, b + 0.09, hi - 0.035, hi + 0.094, -0.133, 0.074);
  if (lod > 1) {
    const middle = (a + b) * 0.5;
    fbox(
      out,
      'wood',
      F,
      middle - 0.012,
      middle + 0.01,
      lo + 0.02,
      hi - 0.029,
      -0.114,
      -0.094,
      C.wood,
    );
    for (const center of [(a + middle) / 2, (middle + b) / 2]) {
      for (const factor of [0.13, 0.43, 0.78]) {
        const h = lo + (hi - lo) * factor;
        if (hasGlass && factor > 0.7)
          pane(out, F, center - 0.17, center + 0.17, h - 0.22, h + 0.35, 1, false);
        else
          fbox(
            out,
            'wood',
            F,
            center - 0.204,
            center + 0.204,
            h - 0.16,
            h + 0.2,
            -0.105,
            -0.083,
            C.brown,
          );
      }
    }
  }
}

function rail(out, a, b, h, lod) {
  const F = wallFace(a, b),
    sections = Math.max(1, Math.round(F.length / 1.35));
  trim(out, F, 0, F.length, h + 0.08, h + 0.132, -0.038, 0.038);
  trim(out, F, 0, F.length, h + 0.77, h + 0.838, -0.048, 0.047);
  for (let i = 0; i <= sections; i++) {
    const u = (F.length * i) / sections;
    trim(out, F, u - 0.04, u + 0.04, h + 0.04, h + 0.838, -0.055, 0.055);
    if (lod >= 2 && i < sections) {
      const v = (F.length * (i + 1)) / sections;
      for (const sign of [1, -1]) {
        const y0 = h + (sign > 0 ? 0.151 : 0.749),
          y1 = h + (sign > 0 ? 0.749 : 0.151);
        const p = [
          F.P(u + 0.039, y0 - 0.023, 0.014),
          F.P(v - 0.039, y1 - 0.023, 0.014),
          F.P(v - 0.039, y1 + 0.023, 0.014),
          F.P(u + 0.039, y0 + 0.023, 0.014),
        ];
        quad4(out, 'plaster', ...p, C.lime);
        quad4(
          out,
          'plaster',
          ...p
            .toReversed()
            .map((q) => [q[0] - F.normal[0] * 0.028, q[1], q[2] - F.normal[1] * 0.028]),
          C.lime,
        );
      }
    }
  }
}
function post(out, x, z, base, head, lod, corinthian = false) {
  const r = corinthian ? 0.327 : 0.168;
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
    neck = head - (corinthian ? 0.63 : 0.142);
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
    [head - 0.064, r * (corinthian ? 1.34 : 1.21), r * (corinthian ? 1.34 : 1.21)],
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
  if (corinthian && lod >= 2) {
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
function hippedRoof(out, x0, x1, z0, z1, eave, ridge) {
  const nw = [x0, eave, z0],
    ne = [x1, eave, z0],
    se = [x1, eave, z1],
    sw = [x0, eave, z1];
  const end = 4.99,
    mid = (z0 + z1) * 0.5,
    a = [x0 + end, ridge, mid],
    b = [x1 - end, ridge, mid];
  quad4(out, 'slate', ne, nw, a, b, C.slate);
  quad4(out, 'slate', sw, se, b, a, C.slate);
  tri(out, 'slate', nw, sw, a, C.slate);
  tri(out, 'slate', se, ne, b, C.slate);
}

function frontMasonry(out, F, low, high, region, lod) {
  const u = F.length * 0.5;
  if (lod === 0) {
    face(out, F, 0, F.length, low, high, C.brick);
    return;
  }
  if (region === 'flank') {
    brickWall(
      out,
      F,
      low,
      high,
      [
        { lo: y + 0.67, hi: y + 2.58, centres: [u], width: 0.97 },
        { lo: porchTop + 0.15, hi: porchTop + 2.42, centres: [u], width: 0.98 },
      ],
      lod,
    );
  } else {
    let base = low;
    for (const [start, finish] of [
      [y + 0.156, y + 2.69],
      [porchTop + 0.155, porchTop + 2.6],
    ]) {
      face(out, F, 0, F.length, base, start, C.brickShade);
      face(out, F, 0, u - 0.63, start, finish, C.brickShade);
      face(out, F, u + 0.63, F.length, start, finish, C.brickShade);
      door(out, F, u - 0.63, u + 0.63, start, finish, lod, true);
      base = finish;
    }
    face(out, F, 0, F.length, base, high, C.brickShade);
  }
}
function front(out, lod) {
  const main = 12.36,
    inset = 10.62,
    z0 = -5.925,
    z1 = 5.72,
    bay = 2.76;
  const low = y - 1.36,
    cap = y + 6.4;
  for (const [a, b] of [
    [z0, -bay],
    [bay, z1],
  ])
    frontMasonry(out, wallFace([main, b], [main, a]), low, cap, 'flank', lod);
  frontMasonry(out, wallFace([inset, bay], [inset, -bay]), low, cap, 'entry', lod);
  for (const s of [-1, 1]) {
    const F = s > 0 ? wallFace([main, bay], [inset, bay]) : wallFace([inset, -bay], [main, -bay]);
    brickWall(
      out,
      F,
      low,
      cap,
      [
        { lo: y + 0.76, hi: y + 2.58, centres: [F.length * 0.51], width: 0.76, shutters: false },
        {
          lo: porchTop + 0.2,
          hi: porchTop + 2.36,
          centres: [F.length * 0.51],
          width: 0.76,
          shutters: false,
        },
      ],
      lod,
      C.brickShade,
    );
  }
  const landing = [
    [-0.9, 0.94, 0.15],
    [-0.98, 1.03, 0.076],
  ];
  for (let i = 0; i < landing.length; i++) {
    const [a, b, h] = landing[i];
    box(out, 'wood', inset, inset + 0.58 + i * 0.32, y, y + h, a, b, C.brown);
  }
  box(out, 'plaster', inset, main + 0.036, cap - 0.11, cap, z0, z1, C.lime, true);
  for (const z of [-2.43, -0.965, 0.97, 2.44])
    post(out, Math.abs(z) > 2 ? 12.105 : 11.725, z, y, cap - 0.097, lod, true);
  box(out, 'wood', inset, 13.09, porchTop - 0.13, porchTop, -0.77, 0.79, C.brown, true);
  if (lod > 0) {
    rail(out, [inset, -0.77], [13.11, -0.77], porchTop, lod);
    rail(out, [13.11, 0.79], [inset, 0.79], porchTop, lod);
  }
  const left = 12.35,
    right = 16.035;
  box(out, 'paving', inset, right, y - 0.2, y, z0, z1, C.porch);
  box(out, 'slate', left, right, porchTop - 0.14, porchTop, z0, z1, C.shallowRoof, true);
  box(
    out,
    'plaster',
    left - 0.04,
    right + 0.08,
    porchTop - 0.42,
    porchTop - 0.147,
    z0 - 0.035,
    z1 + 0.06,
    C.lime,
    true,
  );
  box(
    out,
    'plaster',
    right - 0.16,
    right + 0.12,
    porchTop - 0.165,
    porchTop + 0.07,
    z0,
    z1,
    C.stone,
  );
  if (lod > 0) rail(out, [right, z1], [right, z0], porchTop, lod);
  const props =
    lod === 0 ? [-5.54, -1.7, 1.68, 5.45] : [-5.53, -3.74, -1.98, -0.2, 1.56, 3.38, 5.29];
  for (const z of props) post(out, right - 0.245, z, y, porchTop - 0.425, lod);
}
function cornice(out, a, b, cap, lod) {
  const F = wallFace(a, b);
  trim(out, F, 0, F.length, cap - 0.084, cap + 0.22, -0.06, 0.132);
  fbox(out, 'plaster', F, 0, F.length, cap + 0.208, cap + 0.67, -0.058, 0.155, C.panels);
  trim(out, F, 0, F.length, cap + 0.648, cap + 0.805, -0.076, 0.225);
  trim(out, F, -0.17, F.length + 0.17, cap + 0.803, cap + 1.175, -0.086, 0.327);
  if (lod >= 2) {
    const number = Math.round(F.length / 0.294);
    for (let i = 0; i < number; i++) {
      const s = ((i + 0.5) * F.length) / number;
      trim(out, F, s - 0.056, s + 0.056, cap + 0.737, cap + 0.847, 0.223, 0.326);
    }
  }
}
function structure(out, lod) {
  const cap = y + 6.4,
    a = -9.51,
    b = 12.36,
    n = -5.925,
    s = 5.72;
  const faceCorners = [
    [a, n],
    [a, s],
    [b, s],
    [b, n],
  ];
  box(out, 'plaster', a - 0.01, b + 0.01, cap - 0.04, cap + 1.186, n - 0.01, s + 0.01, C.panels);
  for (let i = 0; i < 4; i++) cornice(out, faceCorners[i], faceCorners[(i + 1) % 4], cap, lod);
  for (const F of [wallFace([b, n], [a, n]), wallFace([a, s], [b, s])]) {
    const spans = [2.08, 6.08, 10.82, 15.58, 19.38];
    const ground = {
      lo: y - 0.99,
      hi: y - 0.025,
      centres: [6.08, 10.82, 15.58, 19.38],
      width: 0.72,
      shutters: false,
    };
    const floors = [
      { lo: y + 0.61, hi: y + 2.83, centres: spans, width: 0.91 },
      { lo: y + 3.61, hi: y + 6.14, centres: spans, width: 0.92 },
    ];
    brickWall(out, F, y - 1.84, cap, lod >= 2 ? [ground, ...floors] : floors, lod, C.brickShade);
  }
  hippedRoof(out, a - 0.32, b + 0.33, n - 0.34, s + 0.34, cap + 1.177, y + 9.43);
  for (const x of [-5.95, 7.08]) {
    box(out, 'brick', x - 0.62, x + 0.62, y + 8.68, y + 10.78, -0.615, 0.51, C.brick);
    if (lod > 0)
      box(out, 'brick', x - 0.675, x + 0.675, y + 10.63, y + 10.82, -0.669, 0.562, C.brickShade);
  }
}
function archRow(out, F, centers, base, spring, radius, cap, lod) {
  const divisions = [4, 7, 12, 20][lod];
  let previous = 0;
  for (const center of centers) {
    const a = center - radius,
      b = center + radius;
    face(out, F, previous, a, base, cap, C.brickShade);
    for (let i = 0; i < divisions; i++) {
      const p = (Math.PI * i) / divisions,
        q = (Math.PI * (i + 1)) / divisions;
      const u0 = center - radius * Math.cos(p),
        u1 = center - radius * Math.cos(q),
        yp = spring + radius * Math.sin(p),
        yq = spring + radius * Math.sin(q);
      quad4(out, 'brick', F.P(u0, yp), F.P(u1, yq), F.P(u1, cap), F.P(u0, cap), C.brick);
      quad4(
        out,
        'brick',
        F.P(u1, yq),
        F.P(u0, yp),
        F.P(u0, yp, -0.392),
        F.P(u1, yq, -0.392),
        C.brickShade,
      );
      if (lod >= 2) {
        const r = radius + 0.152 - (i % 2) * 0.018;
        quad4(
          out,
          'brick',
          F.P(u0, yp, 0.025),
          F.P(u1, yq, 0.027),
          F.P(center - r * Math.cos(q), spring + r * Math.sin(q), 0.016),
          F.P(center - r * Math.cos(p), spring + r * Math.sin(p), 0.016),
          C.brick,
        );
      }
    }
    fbox(out, 'brick', F, a - 0.12, a + 0.02, base, spring, -0.42, 0, C.brickShade);
    fbox(out, 'brick', F, b - 0.02, b + 0.12, base, spring, -0.42, 0, C.brickShade);
    previous = b;
  }
  face(out, F, previous, F.length, base, cap, C.brickShade);
}
function rear(out, lod) {
  const foundation = y - 1.76,
    low = -0.84,
    floor = y + 0.48,
    back = -9.5,
    outx = -12.43,
    n = -5.91,
    s = 5.695;
  const F = wallFace([back, n], [back, s]);
  if (lod > 0) {
    let base = foundation;
    const openings = [
      [foundation + 0.45, y + 0.1],
      [floor + 0.145, floor + 2.36],
      [y + 3.55, y + 6.13],
    ];
    for (const [a, b] of lod === 1 ? openings.slice(1) : openings) {
      face(out, F, 0, F.length, base, a, C.brickShade);
      let start = 0;
      for (const u of [2.18, F.length * 0.5, 9.39]) {
        const w = u === F.length * 0.5 ? 1.085 : 0.88;
        face(out, F, start, u - w * 0.5, a, b, C.brickShade);
        if (u === F.length * 0.5 && a < y + 3.45)
          door(out, F, u - w * 0.5, u + w * 0.5, a, b, lod, a > floor);
        else pane(out, F, u - w * 0.5, u + w * 0.5, a, b, lod, a > floor);
        start = u + w * 0.5;
      }
      face(out, F, start, F.length, a, b, C.brickShade);
      base = b;
    }
    face(out, F, 0, F.length, base, y + 6.4, C.brickShade);
  } else face(out, F, 0, F.length, foundation, y + 6.4, C.brickShade);
  const A = wallFace([outx, n + 0.45], [outx, s - 0.47]);
  const arcCap = floor - 0.147,
    spring = -0.43,
    r = 0.99;
  archRow(out, A, [1.81, A.length * 0.5, A.length - 1.81], foundation, spring, r, arcCap, lod);
  for (const F of [
    wallFace([back, n + 0.45], [outx, n + 0.45]),
    wallFace([outx, s - 0.47], [back, s - 0.47]),
  ])
    archRow(out, F, [F.length * 0.5], foundation, spring, 0.92, arcCap, lod);
  box(out, 'plaster', outx - 0.09, back, floor - 0.17, floor, n + 0.38, s - 0.4, C.stone, true);
  if (lod > 0) {
    rail(out, [outx, n + 0.45], [outx, s - 0.47], floor, lod);
    rail(out, [back, n + 0.45], [outx, n + 0.45], floor, lod);
    rail(out, [outx, s - 0.47], [back, s - 0.47], floor, lod);
  }
  for (let i = 0; i < (lod > 0 ? 4 : 1); i++) {
    const a = outx - 0.24 - (i + 1) * 0.21,
      b = outx - 0.2,
      h = low - i * 0.1;
    box(out, 'paving', a, b, h - 0.13, h, -0.99, 1.02, C.porch);
  }
}
function build(out, lod) {
  const target = wrapped(out);
  structure(target, lod);
  front(target, lod);
  rear(target, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
