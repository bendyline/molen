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
  slate: rgb('9da5a8'),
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
  const r = 0.401;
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
  const taper = [6, 10, 16, 23][lod],
    neck = head - 0.268;
  const rings =
    lod < 2
      ? [
          [base + 0.078, r, r],
          [neck, r * 0.83, r * 0.83],
        ]
      : [
          [base + 0.077, r * 1.14, r * 1.14],
          [base + 0.151, r * 1.18, r * 1.18],
          [base + 0.271, r, r],
          [base + (neck - base) * 0.52, r * 0.94, r * 0.94],
          [neck, r * 0.84, r * 0.84],
        ];
  lathe(out, 'plaster', [x, z], rings, taper, C.lime, { capTop: false });
  const cap = [
    [neck, r * 0.83, r * 0.83],
    [neck + 0.11, r * 0.92, r * 0.92],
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

const front = 5.3;
const rear = -8.367;
const edge = 8.546;
const south = -6.155;
const north = 6.223;
const head = 6.975;
const terrace = 3.475;
const eave = 8.125;
const ridge = 10.42;
const shafts = [-5.278, -1.757, 1.758, 5.34];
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
function radialWindow(out, F, base, width, lod) {
  const count = [6, 8, 10, 14][lod];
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

function doricBand(out, F, y, lod) {
  if (lod === 0) {
    trim(out, F, -0.19, F.length + 0.19, y, y + 0.968, -0.043, 0.305);
    return;
  }
  trim(out, F, -0.11, F.length + 0.11, y, y + 0.133, -0.064, 0.137);
  trim(out, F, -0.14, F.length + 0.14, y + 0.122, y + 0.282, -0.056, 0.212);
  fbox(out, 'plaster', F, -0.12, F.length + 0.12, y + 0.28, y + 0.695, -0.048, 0.173, C.panels);
  trim(out, F, -0.18, F.length + 0.18, y + 0.69, y + 0.825, -0.055, 0.259);
  trim(out, F, -0.234, F.length + 0.234, y + 0.82, y + 0.97, -0.058, 0.32);
  if (lod >= 2) {
    const blocks = Math.round(F.length / 1.075);
    for (let j = 0; j < blocks; j++) {
      const center = ((j + 0.5) * F.length) / blocks;
      trim(out, F, center - 0.141, center + 0.141, y + 0.285, y + 0.681, 0.163, 0.206);
      if (lod === 3) {
        for (const x of [center - 0.073, center, center + 0.073])
          trim(out, F, x - 0.011, x + 0.011, y + 0.31, y + 0.654, 0.207, 0.222);
        for (const x of [center - 0.073, center + 0.073])
          trim(out, F, x - 0.022, x + 0.022, y + 0.225, y + 0.286, 0.179, 0.212);
      }
    }
  }
}
function roof(out, lod) {
  const a = rear - 0.285,
    b = edge + 0.165,
    s = south - 0.245,
    n = north + 0.25,
    k = (s + n) / 2;
  quad4(out, 'slate', [a, eave, s], [a, ridge, k], [b, ridge, k], [b, eave, s], C.slate);
  quad4(out, 'slate', [b, eave, n], [b, ridge, k], [a, ridge, k], [a, eave, n], C.slate);
  const c = 3.65,
    z = 0.13,
    bottom = 9.86,
    top = 12.037;
  box(out, 'brick', c - 0.59, c + 0.59, bottom, top, z - 0.505, z + 0.505, C.brick);
  if (lod > 0) {
    box(
      out,
      'brick',
      c - 0.644,
      c + 0.644,
      top - 0.235,
      top - 0.07,
      z - 0.549,
      z + 0.549,
      C.brickShade,
    );
    box(out, 'brick', c - 0.665, c + 0.665, top - 0.088, top + 0.02, z - 0.582, z + 0.582, C.brick);
    if (lod > 1)
      box(
        out,
        'slate',
        c - 0.639,
        c + 0.639,
        bottom + 0.18,
        bottom + 0.239,
        z - 0.553,
        z + 0.553,
        C.shallowRoof,
      );
  }
}
function frontDoorSteps(out, F, lod) {
  const u = F.length * 0.19,
    z = F.P(u, 0, 0)[2],
    y = floorAt(z);
  for (let i = 0; i < 3; i++) {
    const t = i * 0.216,
      hi = y + (i + 1) * 0.153;
    box(
      out,
      'paving',
      front + 0.643 - t - 0.218,
      front + 0.651 - t,
      hi - 0.175,
      hi,
      z - 0.735,
      z + 0.735,
      C.porch,
    );
  }
  if (lod >= 2)
    box(
      out,
      'plaster',
      front + 0.004,
      front + 0.193,
      y + 0.449,
      y + 0.483,
      z - 0.748,
      z + 0.748,
      C.stone,
    );
}
function modelWalls(out, lod) {
  const lawn = wallFace([front, north], [front, south]),
    garden = wallFace([rear, south], [rear, north]);
  const q = [lawn.length * 0.19, lawn.length * 0.508, lawn.length * 0.823];
  const low = floorAt(q[0]);
  facade(
    out,
    lawn,
    -0.6,
    7.28,
    [
      [
        low + 0.494,
        low + 2.9,
        [
          [q[0], 1.17, 'door'],
          [q[1], 1.28, 'sash'],
          [q[2], 1.29, 'sash'],
        ],
      ],
      [
        terrace + 0.191,
        6.79,
        [
          [q[0], 1.25, 'sash'],
          [q[1], 1.32, 'sash'],
          [q[2], 1.25, 'sash'],
        ],
      ],
    ],
    lod,
    C.brick,
  );
  frontDoorSteps(out, lawn, lod);
  if (lod > 0) {
    const a = q[0] - 0.527,
      b = q[0] + 0.527,
      h = low + 2.7;
    pane(out, lawn, a, b, h, h + 0.189, lod, false);
  }
  const r = [garden.length * 0.19, garden.length * 0.5, garden.length * 0.819];
  facade(
    out,
    garden,
    -1.28,
    7.16,
    [
      [
        -0.81,
        0.26,
        [
          [r[0], 0.71, 'cellar'],
          [r[2], 0.71, 'cellar'],
        ],
      ],
      [
        0.33,
        2.67,
        [
          [r[0], 1.17, 'sash'],
          [r[1], 1.2, 'door'],
          [r[2], 1.17, 'sash'],
        ],
      ],
      [3.89, 6.77, r.map((v) => [v, 1.204, 'sash'])],
    ],
    lod,
    C.brickShade,
  );
  if (lod > 0) box(out, 'paving', rear - 0.528, rear + 0.087, 0.083, 0.328, -0.694, 0.685, C.porch);
  for (const F of [
    wallFace([front, south], [rear, south]),
    wallFace([rear, north], [front, north]),
  ]) {
    brickWall(
      out,
      F,
      -1.24,
      7.155,
      [
        { lo: 0.43, hi: 2.82, centres: [2.11, 6.72, 10.58], width: 1.06 },
        { lo: 3.77, hi: 6.68, centres: [2.05, 6.73, 10.62], width: 1.13 },
      ],
      lod,
      C.brick,
    );
  }
}
function portico(out, lod) {
  const northFloor = floorAt(north),
    southFloor = floorAt(south);
  quad4(
    out,
    'paving',
    [front, southFloor, south],
    [front, northFloor, north],
    [edge, northFloor, north],
    [edge, southFloor, south],
    C.porch,
  );
  quad4(
    out,
    'paving',
    [edge, -0.188, north],
    [edge, -0.188, south],
    [edge, southFloor, south],
    [edge, northFloor, north],
    C.porch,
  );
  const deck = 7.745;
  box(out, 'slate', front, deck, terrace - 0.285, terrace, south, north, C.shallowRoof, true);
  const F = wallFace([deck, north], [deck, south]);
  trim(out, F, 0, F.length, terrace - 0.124, terrace + 0.038, -0.033, 0.142);
  trim(out, F, 0, F.length, terrace - 0.331, terrace - 0.244, -0.042, 0.151);
  for (let i = 0; i < 5; i++)
    fret(out, F, (i * F.length) / 5, ((i + 1) * F.length) / 5, terrace + 0.015, lod, i);
  for (const z of shafts) post(out, 8.08, z, floorAt(z), head, lod);
  box(out, 'plaster', front, edge, head, eave - 0.054, south, north, C.panels, true);
  for (const F of [
    wallFace([edge, north], [edge, south]),
    wallFace([edge, south], [rear, south]),
    wallFace([rear, south], [rear, north]),
    wallFace([rear, north], [edge, north]),
  ])
    doricBand(out, F, eave - 0.956, lod);
  radialWindow(out, wallFace([edge, north], [edge, south]), 8.282, 1.028, lod);
  // The garden gable forms the enclosed east end of the temple roof.
  const Fback = wallFace([rear, south], [rear, north]);
  for (const x of [-1, 1]) {
    const m = Fback.length / 2,
      a = m + x * (m + 0.17),
      b = m;
    tri(
      out,
      'plaster',
      Fback.P(Math.min(a, b), eave, 0),
      Fback.P(Math.max(a, b), eave, 0),
      Fback.P(m, ridge, 0),
      C.lime,
    );
    const a0 = Fback.P(Math.min(a, b), x < 0 ? eave : ridge, 0.17),
      b0 = Fback.P(Math.max(a, b), x < 0 ? ridge : eave, 0.17);
    quad4(
      out,
      'plaster',
      a0,
      b0,
      [b0[0], b0[1] + 0.142, b0[2]],
      [a0[0], a0[1] + 0.142, a0[2]],
      C.lime,
    );
  }
}
function build(out, lod) {
  const target = wrapped(out);
  modelWalls(target, lod);
  portico(target, lod);
  roof(target, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
