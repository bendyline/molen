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
  brick: rgb('b07152'),
  brickShade: rgb('975e49'),
  lime: rgb('e8e6dc'),
  panels: rgb('d7d8d0'),
  frieze: rgb('b5ac9b'),
  cornice: rgb('e2d9c4'),
  stone: rgb('e6e0d3'),
  ceiling: rgb('dedbd0'),
  slate: rgb('9a9c96'),
  shallowRoof: rgb('a6a29a'),
  porch: rgb('ac7760'),
  wood: rgb('364139'),
  brown: rgb('684e3f'),
  archShade: rgb('d5d1c6'),
  glass: rgb('54616b'),
};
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
function post(out, x, z, base, head, lod) {
  const r = 0.213;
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
    neck = head - 0.148;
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
    [head - 0.064, r * 1.21, r * 1.21],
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
}

const front = 6.17;
const rear = -9.84;
const edge = 10.252;
const south = -6.628;
const north = 6.682;
const head = 3.564;
const terrace = 4.132;
const eave = 8.136;
const ridge = 10.635;
const mids = [-5.316, -2.66, 0.0, 2.66, 5.316];
const shafts = [-6.462, -3.876, -1.292, 1.292, 3.876, 6.462];
const floorAt = (z) => site.walk.southFloor + (z - site.walk.southZ) * site.walk.grade;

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

function gardenDoor(out, F, a, b, lo, hi, lod) {
  if (lod < 2) {
    entrance(out, F, a, b, lo, hi, lod, C.brown);
    return;
  }
  const center = (a + b) * 0.5,
    base = hi - 0.554,
    r = 0.443,
    count = 10;
  entrance(out, F, a, b, lo, base - 0.084, lod, C.brown);
  face(out, F, a, center - r - 0.067, base - 0.004, hi, C.brickShade);
  face(out, F, center + r + 0.067, b, base - 0.004, hi, C.brickShade);
  const arch = (t, radius, depth) =>
    F.P(center + Math.cos(t) * radius, base + Math.sin(t) * radius, depth);
  const origin = F.P(center, base, -0.107);
  for (let i = 0; i < count; i++) {
    const u = ((i + 1) * Math.PI) / count,
      v = (i * Math.PI) / count;
    const [p, q] = [arch(u, r + 0.067, 0.01), arch(v, r + 0.067, 0.01)];
    quad4(
      out,
      'brick',
      p,
      q,
      F.P(center + Math.cos(v) * (r + 0.067), hi, 0.01),
      F.P(center + Math.cos(u) * (r + 0.067), hi, 0.01),
      C.brickShade,
    );
    quad4(
      out,
      'plaster',
      arch(u, r, 0.033),
      arch(v, r, 0.033),
      arch(v, r + 0.067, 0.033),
      arch(u, r + 0.067, 0.033),
      C.lime,
    );
    out.addTriangle(
      'glass',
      'garden-fanlight',
      [origin, arch(v, r, -0.107), arch(u, r, -0.107)],
      [F.normal[0], 0, F.normal[1]],
      [
        [0.48, 0.12],
        [0.17, 0.56],
        [0.32, 0.69],
      ],
      C.glass,
    );
    quad4(
      out,
      'plaster',
      arch(u - 0.022, 0.05, -0.093),
      arch(u - 0.022, r, -0.093),
      arch(u + 0.022, r, -0.093),
      arch(u + 0.022, 0.05, -0.093),
      C.lime,
    );
  }
  trim(out, F, a - 0.04, b + 0.04, base - 0.035, base + 0.025, -0.13, 0.071);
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
      if (kind === 'fan-door') {
        gardenDoor(out, F, a, b, lo, hi, lod);
      } else if (kind === 'door' || kind === 'white') {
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
  const delta = b - a;
  const m = (a + b) / 2;
  trim(out, F, a, b, y + 0.063, y + 0.119, -0.035, 0.054);
  trim(out, F, a, b, y + 0.94, y + 1.015, -0.042, 0.066);
  for (const u of [a, b]) trim(out, F, u - 0.05, u + 0.05, y + 0.045, y + 1.01, -0.065, 0.066);
  if (lod < 1) return;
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
function mouldings(out, F, bottom, lod) {
  if (lod === 0) {
    trim(out, F, -0.23, F.length + 0.23, bottom, bottom + 0.785, -0.053, 0.331);
    return;
  }
  trim(out, F, -0.085, F.length + 0.085, bottom, bottom + 0.1, -0.028, 0.131);
  trim(out, F, -0.12, F.length + 0.12, bottom + 0.095, bottom + 0.232, -0.041, 0.215);
  fbox(
    out,
    'plaster',
    F,
    -0.13,
    F.length + 0.13,
    bottom + 0.23,
    bottom + 0.59,
    -0.048,
    0.223,
    C.panels,
  );
  trim(out, F, -0.18, F.length + 0.18, bottom + 0.565, bottom + 0.695, -0.052, 0.298);
  trim(out, F, -0.23, F.length + 0.23, bottom + 0.68, bottom + 0.785, -0.053, 0.371);
  if (lod >= 2) {
    const count = Math.floor(F.length / 0.23);
    for (let i = 0; i < count; i++) {
      const center = ((i + 0.5) * F.length) / count;
      trim(out, F, center - 0.043, center + 0.043, bottom + 0.507, bottom + 0.568, 0.22, 0.28);
    }
  }
}
function radialWindow(out, F, base, width, lod) {
  const count = [6, 8, 12, 12][lod];
  const m = F.length / 2;
  const shell = (s, h, p) => F.P(m + s, h, p);
  const gridge = (s) => eave + (ridge - eave) * (1 - Math.abs(s) / (F.length / 2 + 0.13));
  const curve = (radius, theta, depth) =>
    shell(radius * Math.cos(theta), base + radius * Math.sin(theta), depth);
  for (let i = 0; i < count; i++) {
    const a = ((i + 1) * Math.PI) / count,
      b = (i * Math.PI) / count;
    const left = (width + 0.11) * Math.cos(a),
      right = (width + 0.11) * Math.cos(b);
    const aBase = base + (width + 0.11) * Math.sin(a),
      bBase = base + (width + 0.11) * Math.sin(b);
    quad4(
      out,
      'plaster',
      shell(left, aBase, 0.02),
      shell(right, bBase, 0.02),
      shell(right, gridge(right), 0.02),
      shell(left, gridge(left), 0.02),
      C.lime,
    );
    quad4(
      out,
      'plaster',
      curve(width, a, 0.05),
      curve(width, b, 0.05),
      curve(width + 0.11, b, 0.05),
      curve(width + 0.11, a, 0.05),
      C.panels,
    );
    if (lod > 0) {
      const pane = [shell(0, base, -0.101), curve(width, b, -0.101), curve(width, a, -0.101)];
      out.addTriangle(
        'glass',
        'fanlight',
        pane,
        [F.normal[0], 0, F.normal[1]],
        [
          [0.5, 0.44],
          [0.13, 0.66],
          [0.69, 0.72],
        ],
        C.glass,
      );
    } else
      tri(
        out,
        'wood',
        shell(0, base, -0.065),
        curve(width, b, -0.065),
        curve(width, a, -0.065),
        C.wood,
      );
    if (lod >= 2) {
      const spin = a + 0.024;
      quad4(
        out,
        'plaster',
        curve(width * 0.28, a - 0.016, -0.087),
        curve(width, a - 0.01, -0.087),
        curve(width, spin, -0.087),
        curve(width * 0.28, spin, -0.087),
        C.lime,
      );
      for (const k of [0.3, 0.68]) {
        quad4(
          out,
          'plaster',
          curve(width * k, a, -0.084),
          curve(width * k, b, -0.084),
          curve(width * k + 0.023, b, -0.084),
          curve(width * k + 0.023, a, -0.084),
          C.lime,
        );
      }
    }
  }
  face(out, F, 0, F.length, eave, base, C.lime, 0.02, 'plaster');
  for (const sign of [-1, 1]) {
    const reach = width + 0.11,
      rim = F.length / 2 + 0.13;
    const left = Math.min(sign * rim, sign * reach),
      right = Math.max(sign * rim, sign * reach);
    tri(
      out,
      'plaster',
      shell(left, base, 0.02),
      shell(right, base, 0.02),
      shell(sign * reach, gridge(sign * reach), 0.02),
      C.lime,
    );
    const low = shell(sign * (rim + 0.092), eave - 0.08, 0.253),
      hi = shell(0, ridge - 0.056, 0.253);
    quad4(
      out,
      'plaster',
      sign < 0 ? low : hi,
      sign < 0 ? hi : low,
      sign < 0 ? shell(0, ridge + 0.13, 0.253) : shell(sign * (rim + 0.092), eave + 0.117, 0.253),
      sign < 0 ? shell(sign * (rim + 0.092), eave + 0.117, 0.253) : shell(0, ridge + 0.13, 0.253),
      C.lime,
    );
    if (lod >= 2) {
      for (let i = 1; i < 24; i++) {
        const at = (i * rim) / 24,
          y = gridge(at) - 0.087;
        trim(out, F, m + sign * at - 0.032, m + sign * at + 0.032, y - 0.043, y, 0.05, 0.137);
      }
    }
  }
  trim(out, F, m - width - 0.175, m + width + 0.175, base - 0.065, base + 0.04, -0.12, 0.113);
}
function roof(out, lod) {
  const a = rear - 0.308,
    b = front + 0.348,
    s = south - 0.327,
    n = north + 0.331,
    k = (n + s) / 2;
  quad4(out, 'slate', [a, eave, s], [a, ridge, k], [b, ridge, k], [b, eave, s], C.slate);
  quad4(out, 'slate', [b, eave, n], [b, ridge, k], [a, ridge, k], [a, eave, n], C.slate);
  for (const F of [wallFace([a, n], [a, s]), wallFace([b, s], [b, n])]) {
    trim(out, F, 0, F.length, eave - 0.078, eave - 0.021, -0.042, 0.04);
  }
  box(out, 'brick', 2.52, 3.83, 9.82, 11.83, k - 0.654, k + 0.654, C.brick);
  if (lod > 0) {
    box(out, 'brick', 2.42, 3.93, 10.7, 10.93, k - 0.715, k + 0.715, C.brickShade);
    box(out, 'brick', 2.407, 3.944, 11.68, 11.89, k - 0.763, k + 0.763, C.brickShade);
    box(out, 'brick', 2.363, 3.989, 11.84, 11.95, k - 0.789, k + 0.789, C.brick);
  }
}
function body(out, lod) {
  const FW = wallFace([front, north], [front, south]),
    FE = wallFace([rear, south], [rear, north]);
  const five = mids.map((z) => FW.length / 2 + z);
  const frontBays = (width) =>
    five.map((u, i) => [u, i === 2 ? 1.18 : width, i === 2 ? 'white' : 'sash']);
  facade(
    out,
    FW,
    -0.97,
    eave - 0.74,
    [
      [-0.3, 0.13, five.filter((_, i) => i !== 2).map((u) => [u, 0.74, 'cellar'])],
      [0.91, 2.79, five.map((u, i) => [u, i === 2 ? 1.39 : 1.16, i === 2 ? 'door' : 'sash'])],
      [4.21, 6.85, frontBays(1.12)],
    ],
    lod,
    C.brick,
  );
  const three = [2.75, FE.length / 2, FE.length - 2.75];
  facade(
    out,
    FE,
    -1.46,
    eave - 0.74,
    [
      [-0.86, 0.26, three.map((u, i) => [u, i === 1 ? 1.03 : 0.85, i === 1 ? 'door' : 'cellar'])],
      [0.69, 3.24, three.map((u, i) => [u, i === 1 ? 1.31 : 1.18, i === 1 ? 'fan-door' : 'sash'])],
      [4.66, 6.81, three.map((u) => [u, 1.25, 'sash'])],
    ],
    lod,
    C.brickShade,
  );
  for (const F of [
    wallFace([front, south], [rear, south]),
    wallFace([rear, north], [front, north]),
  ]) {
    brickWall(
      out,
      F,
      -1.27,
      eave - 0.74,
      [
        { lo: 0.71, hi: 2.72, centres: [2.57, 5.45, 10.54, 13.56], width: 1.02 },
        { lo: 4.42, hi: 6.84, centres: [2.56, 5.4, 8.28, 11.06, 13.77], width: 1.04 },
      ],
      lod,
      C.brick,
    );
    mouldings(out, F, eave - 0.77, lod);
  }
  for (const F of [FW, FE]) {
    mouldings(out, F, eave - 0.77, lod);
    radialWindow(out, F, 8.23, 1.095, lod);
  }
  roof(out, lod);
}
function steps(out, where, count, z, flare, lod) {
  const stepLength = 0.252;
  for (let i = 0; i < count; i++) {
    const a = z + i * stepLength * where,
      b = a + stepLength * where;
    const deck = terrace - i * (where < 0 ? 0.153 : 0.143);
    box(
      out,
      'slate',
      front + 0.01,
      edge - 0.03,
      deck - 0.174,
      deck,
      Math.min(a, b),
      Math.max(a, b),
      C.shallowRoof,
      true,
    );
  }
  const end = z + stepLength * count * where;
  const opposite = where < 0 ? -0.02 : 0.02;
  for (const x of [front + 0.09, flare]) {
    const d = terrace + 0.9,
      f = d - (count - 1) * (where < 0 ? 0.153 : 0.143);
    quad4(
      out,
      'plaster',
      [x, d - 0.08, z],
      [x, f - 0.08, end + opposite],
      [x, f, end + opposite],
      [x, d, z],
      C.lime,
    );
    quad4(
      out,
      'plaster',
      [x, f - 0.08, end + opposite],
      [x, d - 0.08, z],
      [x, d, z],
      [x, f, end + opposite],
      C.lime,
    );
    if (lod > 0)
      box(out, 'plaster', x - 0.055, x + 0.055, f - 0.87, f + 0.04, end - 0.06, end + 0.06, C.lime);
  }
}
function arcade(out, lod) {
  const lowS = floorAt(south),
    lowN = floorAt(north);
  const frontEdge = wallFace([edge, north], [edge, south]);
  quad4(
    out,
    'paving',
    [front, lowS, south],
    [front, lowN, north],
    [edge, lowN, north],
    [edge, lowS, south],
    C.porch,
  );
  quad4(
    out,
    'paving',
    [edge, -0.23, north],
    [edge, -0.23, south],
    [edge, lowS, south],
    [edge, lowN, north],
    C.porch,
  );
  for (const z of shafts) post(out, edge - 0.295, z, floorAt(z), head, lod);
  const a = south + 1.764,
    b = north - 0.756;
  box(out, 'slate', front, edge, head, terrace, a, b, C.shallowRoof, true);
  for (const [sign, count, z] of [
    [-1, 7, a],
    [1, 3, b],
  ])
    steps(out, sign, count, z, edge - 0.06, lod);
  mouldings(out, wallFace([edge, b], [edge, a]), head - 0.04, Math.min(lod, 2));
  for (let i = 0; i < 5; i++) {
    const k = (b - a) / 5;
    fret(out, frontEdge, north - b + i * k, north - b + (i + 1) * k, terrace + 0.03, lod, i);
  }
}
function gardenPorch(out, lod) {
  const z0 = -1.66,
    z1 = 1.66;
  const y = 0.665,
    x = rear - 1.34;
  box(out, 'wood', x, rear + 0.02, y - 0.145, y, z0, z1, C.lime, true);
  for (const z of [-1.5, -0.52, 0.5, 1.48])
    box(out, 'plaster', x - 0.03, x + 0.137, -1.17, y - 0.131, z - 0.081, z + 0.081, C.panels);
  const F = wallFace([x, z0], [x, z1]);
  for (const [a, b] of [
    [0.0, 1.61],
    [1.61, F.length],
  ])
    fret(out, F, a, b, y, lod, 0);
  if (lod > 0) {
    const risers = 7,
      width = 0.97;
    for (let i = 0; i < risers; i++) {
      const top = y - (i + 1) * 0.155;
      box(
        out,
        'wood',
        x + 0.145,
        x + 0.145 + width,
        top - 0.13,
        top,
        z0 - (i + 1) * 0.231,
        z0 - i * 0.23,
        C.brown,
        true,
      );
    }
  }
}
function build(out, lod) {
  const local = wrapped(out);
  body(local, lod);
  arcade(local, lod);
  gardenPorch(local, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
