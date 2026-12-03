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
  lime: rgb('cdc7bc'),
  panels: rgb('bfbfb4'),
  frieze: rgb('b5ac9b'),
  cornice: rgb('e2d9c4'),
  stone: rgb('d4c8b2'),
  ceiling: rgb('dedbd0'),
  slate: rgb('838881'),
  shallowRoof: rgb('92918a'),
  porch: rgb('ac7760'),
  wood: rgb('3b5541'),
  brown: rgb('684e3f'),
  archShade: rgb('d5d1c6'),
  glass: rgb('54616b'),
};
const y = site.floor;
const porchTop = y + 3.1;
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
function frontPanels(out, F, floor, lod) {
  const widths = F.length / 2;
  if (lod === 0) {
    face(out, F, 0, F.length, y - 1.06, floor.y2, C.brick);
    return;
  }
  let bottom = y - 1.06;
  for (const [a, b, doors] of [
    [y - 0.25, y + 0.12, false],
    [y + 0.19, y + 2.66, true],
    [porchTop + 0.15, porchTop + 2.53, true],
  ]) {
    face(out, F, 0, F.length, bottom, a, C.brick);
    let cursor = 0;
    const centers = [
      widths - 4.45,
      widths - 2.36,
      ...(doors ? [widths] : []),
      widths + 2.36,
      widths + 4.45,
    ];
    for (const center of centers) {
      const width = center === widths ? 1.31 : 0.91,
        l = center - width / 2,
        r = center + width / 2;
      face(out, F, cursor, l, a, b, C.brick);
      if (center === widths) door(out, F, l, r, a, b, lod, a > porchTop);
      else pane(out, F, l, r, a, b, lod, doors);
      cursor = r;
    }
    face(out, F, cursor, F.length, a, b, C.brick);
    bottom = b;
  }
  face(out, F, 0, F.length, bottom, floor.y2, C.brick);
}
function massiveDoric(out, x, z, bottom, top, lod, large) {
  const r = large ? 0.385 : 0.163,
    d = large ? 1 : 0.52;
  box(
    out,
    'plaster',
    x - r * 1.07,
    x + r * 1.07,
    bottom,
    bottom + 0.075 * d,
    z - r * 1.07,
    z + r * 1.07,
    C.stone,
  );
  const rings =
    lod < 2
      ? [
          [bottom + 0.035, r, r],
          [top - 0.145 * d, r * 0.78, r * 0.78],
        ]
      : [
          [bottom + 0.045, r, r],
          [bottom + 0.16, r, r],
          [bottom + (top - bottom) * 0.37, r * 0.968, r * 0.968],
          [bottom + (top - bottom) * 0.7, r * 0.861, r * 0.861],
          [top - 0.27 * d, r * 0.785, r * 0.785],
          [top - 0.22 * d, r * 0.86, r * 0.86],
          [top - 0.183 * d, r * 0.865, r * 0.865],
          [top - 0.14 * d, r * 1.04, r * 1.04],
        ];
  lathe(
    out,
    'plaster',
    [x, z],
    rings,
    large ? [7, 10, 16, 20][lod] : [5, 7, 10, 14][lod],
    C.stone,
    { capTop: false },
  );
  box(
    out,
    'plaster',
    x - r * 1.11,
    x + r * 1.11,
    top - 0.153 * d,
    top,
    z - r * 1.11,
    z + r * 1.11,
    C.stone,
  );
}
function triangleGable(out, lod, front, back, z0, z1, spring, apex) {
  const F = wallFace([front, z1], [front, z0]),
    m = F.length * 0.5,
    r = 0.73,
    lower = spring + 0.17;
  const roofLevel = (z) => spring + (apex - spring) * (1 - Math.abs(z - m) / m);
  const rim = [0, m - r, m + r, F.length];
  for (const [a, b] of [
    [rim[0], rim[1]],
    [rim[2], rim[3]],
  ]) {
    const A = F.P(a, spring),
      B = F.P(b, spring),
      C0 = F.P(b, roofLevel(b)),
      D = F.P(a, roofLevel(a));
    if (a === 0) tri(out, 'plaster', A, B, C0, C.panels);
    else tri(out, 'plaster', A, B, D, C.panels);
  }
  face(out, F, m - r, m + r, spring, lower, C.panels, 0, 'plaster');
  const steps = [8, 12, 20, 28][lod];
  for (let i = 0; i < steps; i++) {
    const a = (Math.PI * i) / steps,
      b = (Math.PI * (i + 1)) / steps;
    const u0 = m - r * Math.cos(a),
      u1 = m - r * Math.cos(b);
    const y0 = lower + r * Math.sin(a),
      y1 = lower + r * Math.sin(b);
    quad4(
      out,
      'plaster',
      F.P(u0, y0),
      F.P(u1, y1),
      F.P(u1, roofLevel(u1)),
      F.P(u0, roofLevel(u0)),
      C.panels,
    );
    tri(out, 'glass', F.P(m, lower, -0.125), F.P(u1, y1, -0.125), F.P(u0, y0, -0.125), C.glass);
    const p = (a, f) => F.P(m - f * Math.cos(a), lower + f * Math.sin(a), 0.034);
    quad4(
      out,
      'plaster',
      p(a, r - 0.027),
      p(b, r - 0.027),
      p(b, r + 0.065),
      p(a, r + 0.065),
      C.lime,
    );
    if (lod > 1 && i % 2 === 0) {
      const q = (f, theta) => F.P(m - f * Math.cos(theta), lower + f * Math.sin(theta), -0.112);
      quad4(
        out,
        'plaster',
        q(0.14, a - 0.018),
        q(0.14, a + 0.018),
        q(r, a + 0.015),
        q(r, a - 0.015),
        C.lime,
      );
      quad4(out, 'plaster', q(0.355, a), q(0.355, b), q(0.377, b), q(0.377, a), C.lime);
    }
  }
  const mid = (z0 + z1) * 0.5;
  quad4(
    out,
    'slate',
    [back, spring, z0],
    [back, apex, mid],
    [front + 0.2, apex, mid],
    [front + 0.2, spring, z0],
    C.slate,
  );
  quad4(
    out,
    'slate',
    [front + 0.2, spring, z1],
    [front + 0.2, apex, mid],
    [back, apex, mid],
    [back, spring, z1],
    C.slate,
  );
  for (const [a, b] of [
    [0, m],
    [m, F.length],
  ]) {
    const ya = roofLevel(a),
      yb = roofLevel(b),
      q = (v, h) => F.P(v, h, 0.16);
    quad4(
      out,
      'plaster',
      q(a, ya - 0.21),
      q(b, yb - 0.21),
      q(b, yb + 0.115),
      q(a, ya + 0.115),
      C.cornice,
    );
    quad4(
      out,
      'plaster',
      F.P(a, ya + 0.115, -0.022),
      F.P(b, yb + 0.115, -0.022),
      q(b, yb + 0.115),
      q(a, ya + 0.115),
      C.lime,
    );
    if (lod >= 2)
      for (let i = 0; i < 16; i++) {
        const s = a + ((b - a) * (i + 0.5)) / 16,
          h = roofLevel(s);
        trim(out, F, s - 0.026, s + 0.026, h - 0.145, h - 0.091, 0.15, 0.2);
      }
  }
}

function front(out, lod) {
  const wall = 4.45,
    roofBack = 3.74,
    top = y + 6.87,
    portico = 10.33,
    z0 = -5.482,
    z1 = 5.015;
  const Fn = wallFace([portico, z1], [portico, z0]);
  box(out, 'paving', wall, 10.46, y - 0.2, y, z0, z1, C.porch);
  box(out, 'wood', wall, wall + 0.64, y, y + 0.106, -0.915, 0.915, C.brown);
  box(out, 'wood', wall, wall + 0.37, y + 0.106, y + 0.218, -0.861, 0.861, C.brown);
  for (const z of [-4.57, -1.61, 1.39, 4.49]) massiveDoric(out, 9.93, z, y, top, lod, true);
  box(out, 'plaster', roofBack, portico + 0.039, top - 0.014, top + 0.235, z0, z1, C.lime, true);
  box(
    out,
    'plaster',
    roofBack,
    portico + 0.094,
    top + 0.216,
    top + 0.703,
    z0 - 0.095,
    z1 + 0.095,
    C.frieze,
    true,
  );
  box(
    out,
    'plaster',
    roofBack,
    portico + 0.266,
    top + 0.701,
    top + 0.872,
    z0 - 0.19,
    z1 + 0.19,
    C.cornice,
    true,
  );
  if (lod > 0) {
    for (let i = 0; i < 11; i++) {
      const u = 0.35 + (i * (Fn.length - 0.7)) / 10;
      trim(out, Fn, u - 0.126, u + 0.126, top + 0.245, top + 0.697, 0.094, 0.135);
      if (lod > 1)
        for (const s of [-0.072, 0, 0.072])
          trim(out, Fn, u + s - 0.019, u + s + 0.019, top + 0.272, top + 0.668, 0.136, 0.154);
    }
    if (lod > 1)
      for (let i = 0; i < 30; i++) {
        const u = 0.18 + (i * (Fn.length - 0.36)) / 29;
        trim(out, Fn, u - 0.027, u + 0.027, top + 0.721, top + 0.783, 0.247, 0.271);
      }
  }
  triangleGable(out, lod, portico + 0.115, 3.74, z0 - 0.165, z1 + 0.165, top + 0.838, y + 9.94);
  box(out, 'wood', wall, 8.66, porchTop - 0.143, porchTop, z0, z1, C.brown, true);
  diamondRail(out, z0, z1, 8.625, 8.625, porchTop, lod >= 2);
  if (lod > 1)
    for (const z of [-4.37, -1.4, 1.64, 4.46])
      box(out, 'plaster', 8.606, 8.627, porchTop, top - 0.04, z - 0.012, z + 0.012, C.stone);
}

function shell(out, lod) {
  const wall = 4.45,
    rear = -3.29,
    n = -7.21,
    s = 7.39,
    top = y + 7.33;
  const nf = wallFace([wall, n], [rear, n]),
    sf = wallFace([rear, s], [wall, s]);
  const r = [
    { lo: y + 0.29, hi: y + 2.6, centres: [2.25, 5.55], width: 0.92 },
    { lo: porchTop + 0.25, hi: porchTop + 2.52, centres: [2.25, 5.55], width: 0.96 },
  ];
  brickWall(out, nf, -0.55, top, r, lod);
  brickWall(out, sf, -0.55, top, r, lod);
  frontPanels(out, wallFace([wall, s], [wall, n]), { y2: top }, lod);
  const rearEdge = wallFace([rear, n], [rear, s]);
  face(out, rearEdge, 0, rearEdge.length, y + 6.34, top, C.brickShade);
  for (const [a, b, l, h] of [
    [rear - 0.15, wall + 0.17, n - 0.21, s + 0.21],
    [rear - 0.32, wall + 0.36, n - 0.39, s + 0.39],
  ])
    box(
      out,
      'plaster',
      a,
      b,
      top - (b > 4.7 ? 0.017 : 0.18),
      top + (b > 4.7 ? 0.205 : 0.047),
      l,
      h,
      C.lime,
    );
  const base = top + 0.17;
  const [z0, z1] = [n - 0.09, s + 0.09],
    ridge = y + 9.12;
  quad4(
    out,
    'slate',
    [rear, base, z0],
    [rear, base, z1],
    [0.83, ridge, z1],
    [0.83, ridge, z0],
    C.slate,
  );
  quad4(
    out,
    'slate',
    [wall, base, z1],
    [wall, base, z0],
    [0.83, ridge, z0],
    [0.83, ridge, z1],
    C.slate,
  );
  tri(out, 'brick', [wall, base, z0], [rear, base, z0], [0.83, ridge, z0], C.brick);
  tri(out, 'brick', [rear, base, z1], [wall, base, z1], [0.83, ridge, z1], C.brick);
  const levels = [
    [rear - 0.13, wall + 0.26, n + 0.04, s - 0.09, top + 0.21, top + 1.6],
    [-1.38, wall + 0.18, n + 1.58, s - 1.58, top + 1.28, top + 3.15],
  ];
  for (const [a, b, j, k, lo, hi] of levels) {
    const th = 0.165;
    box(out, 'plaster', b - th, b, lo, hi, j, k, C.panels);
    box(out, 'plaster', a, a + th, lo, hi, j, k, C.panels);
    box(out, 'plaster', a, b, lo, hi, j, j + th, C.panels);
    box(out, 'plaster', a, b, lo, hi, k - th, k, C.panels);
    box(
      out,
      'plaster',
      b - th - 0.058,
      b + 0.076,
      hi - 0.129,
      hi + 0.025,
      j - 0.067,
      k + 0.067,
      C.stone,
    );
    box(
      out,
      'plaster',
      a - 0.073,
      b + 0.077,
      hi - 0.128,
      hi + 0.02,
      j - 0.071,
      j + th + 0.032,
      C.stone,
    );
    box(
      out,
      'plaster',
      a - 0.073,
      b + 0.077,
      hi - 0.128,
      hi + 0.02,
      k - th - 0.043,
      k + 0.071,
      C.stone,
    );
    if (lod > 0) {
      box(out, 'plaster', b - 0.066, b + 0.053, lo + 0.11, hi - 0.13, j + 0.06, j + 0.254, C.lime);
      box(out, 'plaster', b - 0.066, b + 0.053, lo + 0.11, hi - 0.13, k - 0.252, k - 0.05, C.lime);
    }
  }
  chimney(out, -1.17, -0.38, y + 8.19, y + 10.68, lod);
}

function sideWing(out, lod, z0, z1, x0, x1, level) {
  const wall = 4.35,
    ground = -0.31,
    F = wallFace([wall, z1], [wall, z0]);
  if (lod > 0) {
    face(out, F, 0, F.length, ground, level + 0.11, C.brickShade);
    const a = F.length * 0.45 - 0.48,
      b = a + 0.96;
    face(out, F, 0, a, level + 0.11, level + 2.2, C.brickShade);
    face(out, F, b, F.length, level + 0.11, level + 2.2, C.brickShade);
    door(out, F, a, b, level + 0.11, level + 2.2, lod);
    face(out, F, 0, F.length, level + 2.2, porchTop - 0.12, C.brickShade);
  } else face(out, F, 0, F.length, ground, porchTop - 0.12, C.brickShade);
  box(out, 'brick', x0, wall - 0.001, ground, porchTop - 0.11, z0, z0 + 0.11, C.brick);
  box(out, 'brick', x0, wall - 0.001, ground, porchTop - 0.11, z1 - 0.11, z1, C.brick);
  box(out, 'brick', x0, x0 + 0.1, ground, porchTop - 0.11, z0, z1, C.brick);
  box(out, 'paving', wall, x1, level - 0.22, level, z0, z1, C.porch);
  box(
    out,
    'slate',
    x0 - 0.06,
    x1 + 0.071,
    porchTop - 0.19,
    porchTop,
    z0 - 0.085,
    z1 + 0.081,
    C.shallowRoof,
    true,
  );
  box(
    out,
    'plaster',
    wall,
    x1 + 0.086,
    porchTop - 0.24,
    porchTop - 0.146,
    z0 - 0.115,
    z1 + 0.12,
    C.lime,
    true,
  );
  diamondRail(out, z0, z1, x1 + 0.009, x1 + 0.009, porchTop, lod >= 2);
  for (const f of lod === 0 ? [0.25, 0.72] : [0.12, 0.37, 0.64, 0.88])
    massiveDoric(out, x1 - 0.17, z0 + (z1 - z0) * f, level, porchTop - 0.244, lod, false);
}

function rear(out, lod) {
  const x = -8.02,
    front = -3.23,
    n = -7.2,
    s = 7.42,
    top = y + 6.42;
  const F = wallFace([x, n], [x, s]);
  const rows = [
    { lo: -0.59, hi: 0.58, centres: [2.91, 6.57, 10.93], width: 0.69, shutters: false },
    { lo: y + 0.83, hi: y + 2.68, centres: [2.91, 6.57, 10.93], width: 0.95, shutters: false },
    { lo: y + 3.64, hi: y + 5.59, centres: [2.91, 6.57, 10.93], width: 0.95, shutters: false },
  ];
  brickWall(out, F, -1.42, top, lod === 1 ? rows.slice(1) : rows, lod, C.brickShade);
  const S = [
    { lo: -0.49, hi: 0.52, centres: [1.45, 3.41], width: 0.66, shutters: false },
    { lo: y + 0.86, hi: y + 2.51, centres: [1.45, 3.41], width: 0.83 },
    { lo: y + 3.76, hi: y + 5.49, centres: [1.45, 3.41], width: 0.83 },
  ];
  const sideRows = lod === 1 ? S.slice(1) : S;
  brickWall(out, wallFace([front, n], [x, n]), -1.42, top, sideRows, lod, C.brickShade);
  brickWall(out, wallFace([x, s], [front, s]), -1.42, top, sideRows, lod, C.brickShade);
  box(
    out,
    'slate',
    x - 0.2,
    front + 0.03,
    top - 0.03,
    top + 0.18,
    n - 0.18,
    s + 0.15,
    C.shallowRoof,
  );
  box(out, 'plaster', x - 0.236, front, top - 0.172, top - 0.005, n - 0.19, s + 0.19, C.lime, true);
  if (lod > 1)
    for (let i = 0; i < 23; i++) {
      const z = n + 0.3 + (i * (s - n - 0.6)) / 22;
      box(
        out,
        'plaster',
        x - 0.151,
        x + 0.011,
        top - 0.402,
        top - 0.146,
        z - 0.045,
        z + 0.045,
        C.lime,
      );
    }
  const end = -13.97,
    an = -3.48,
    as = 3.75,
    h = y + 3.76;
  const endFace = wallFace([end, an], [end, as]);
  if (lod > 0) {
    face(out, endFace, 0, endFace.length, -1.4, -0.65, C.brickShade);
    face(out, endFace, 0, 3.02, -0.65, 1.59, C.brickShade);
    face(out, endFace, 4.11, endFace.length, -0.65, 1.59, C.brickShade);
    const inset = { ...endFace, P: (u, h, d = 0) => endFace.P(u, h, d - 0.239) };
    door(out, inset, 3.02, 4.11, -0.65, 1.59, lod, true);
    for (const a of [3.02, 4.11]) {
      const b = a === 3.02 ? [0, -0.239] : [-0.239, 0];
      quad4(
        out,
        'brick',
        endFace.P(a, -0.65, b[0]),
        endFace.P(a, -0.65, b[1]),
        endFace.P(a, 1.59, b[1]),
        endFace.P(a, 1.59, b[0]),
        C.brickShade,
      );
    }
    trim(out, endFace, 2.99, 4.14, -0.75, -0.65, 0, 0.185);
    brickWall(
      out,
      endFace,
      1.59,
      h,
      [{ lo: 1.63, hi: y + 2.68, centres: [1.46, 5.81], width: 0.87, shutters: false }],
      lod,
      C.brickShade,
    );
  } else face(out, endFace, 0, endFace.length, -1.4, h, C.brickShade);
  brickWall(
    out,
    wallFace([x, an], [end, an]),
    -1.4,
    h,
    [{ lo: y + 0.36, hi: y + 2.68, centres: [1.95, 4.3], width: 0.84, shutters: false }],
    lod,
    C.brickShade,
  );
  brickWall(
    out,
    wallFace([end, as], [x, as]),
    -1.4,
    h,
    [{ lo: y + 0.36, hi: y + 2.68, centres: [1.95, 4.3], width: 0.84, shutters: false }],
    lod,
    C.brickShade,
  );
  box(
    out,
    'slate',
    end - 0.16,
    x + 0.04,
    h - 0.055,
    h + 0.135,
    an - 0.15,
    as + 0.15,
    C.shallowRoof,
  );
  box(out, 'plaster', end - 0.17, x, h - 0.185, h - 0.048, an - 0.12, as + 0.14, C.lime);
}
function continuation(out, lod) {
  sideWing(out, lod, -11.105, -5.47, 0.55, 7.96, y - 0.21);
  sideWing(out, lod, 5.04, 11.215, 0.716, 7.5, y - 0.065);
}
function build(out, lod) {
  const target = wrapped(out);
  shell(target, lod);
  front(target, lod);
  continuation(target, lod);
  rear(target, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
