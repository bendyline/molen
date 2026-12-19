import {
  beam,
  beamPath,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  limestone: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.95 },
  carved: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.91 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.9 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.89 },
  metal: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.82 },
  shadow: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.78 },
};
const [marigold, gold, ochre, clay, red, brick, cream, shadow, stone, wood, bronze, ivory] = [
  'f6c64f',
  'edb847',
  'd59b3a',
  'b45942',
  'a7473b',
  '934a41',
  'dbc9aa',
  '41403b',
  'b8ae9b',
  '634738',
  '635844',
  'ebe0c9',
].map(rgb);
const { east, south } = site.axes;
const P = (x, y, z) => [east[0] * x + south[0] * z, y, east[1] * x + south[1] * z];
const Q = (x, z) => {
  const [a, , b] = P(x, 0, z);
  return [a, b];
};
const plane = (a, b) => wallFace(Q(...a), Q(...b));
const panel = (o, s, f, x0, x1, y0, y1, d, c) =>
  quad4(o, s, f.P(x0, y0, d), f.P(x1, y0, d), f.P(x1, y1, d), f.P(x0, y1, d), c);
const trim = (o, s, f, a, b, y1, y2, d1, d2, c) =>
  fbox(o, s, f, a, b, y1, y2, d1, d2, c, { bottom: true });
const line = (o, s, p, q, w, c) => beam(o, s, p, q, w, w, c);
const path = (o, s, p, w, c) => beamPath(o, s, p, w, w, c);
const poly = (o, s, r, y1, y2, c, k) =>
  extrude(
    withFootprintCaps(o),
    s,
    r.map((p) => Q(...p)),
    y1,
    y2,
    c,
    k,
  );
const rect = (x1, x2, z1, z2) => [
  [x1, z1],
  [x1, z2],
  [x2, z2],
  [x2, z1],
];
const box = (o, s, b, y1, y2, c, k) => poly(o, s, rect(...b), y1, y2, c, k);
const lat = (o, s, x, z, levels, n, c, opts) =>
  lathe(
    o,
    s,
    Q(x, z),
    levels.map(([y, r]) => [y, r, r]),
    n,
    c,
    opts,
  );
const ring = (x, z, r, n, phase = Math.PI / 8) =>
  Array.from({ length: n }, (_, i) => {
    const a = phase + (i * Math.PI * 2) / n;
    return [x + r * Math.cos(a), z + r * Math.sin(a)];
  });
const faces = (r) => {
  const q = outwardRing(r.map((p) => Q(...p)));
  return q.map((p, i) => wallFace(p, q[(i + 1) % q.length]));
};
const label = plane([5.705, -19.917], [-5.114, -19.917]);
const low = 11.35;
const foundation = -2.42;

function cross(o, x, z, y, h, lod) {
  const w = lod === 0 ? 0.09 : 0.052;
  line(o, 'metal', P(x, y, z), P(x, y + h, z), w, shadow);
  line(o, 'metal', P(x - h * 0.33, y + h * 0.64, z), P(x + h * 0.33, y + h * 0.64, z), w, shadow);
}
function urn(o, x, z, y, lod, h = 0.64) {
  const p =
    lod === 0
      ? [
          [y, 0.2],
          [y + h, 0.012],
        ]
      : [
          [y, 0.22],
          [y + h * 0.21, 0.25],
          [y + h * 0.37, 0.14],
          [y + h * 0.6, 0.164],
          [y + h * 0.81, 0.105],
          [y + h, 0.018],
        ];
  lat(o, 'carved', x, z, p, lod === 0 ? 4 : lod === 3 ? 8 : 5, cream);
}
function window(o, f, u, y, w, h, lod, round = false) {
  if (lod <= 2) {
    if (lod === 2)
      panel(
        o,
        'carved',
        f,
        u - w / 2 - 0.12,
        u + w / 2 + 0.12,
        y - 0.12,
        y + h + 0.15,
        0.041,
        cream,
      );
    panel(o, 'shadow', f, u - w / 2, u + w / 2, y, y + h, 0.072, shadow);
    return;
  }
  opening(o, f, u, y, w, h, {
    head: round ? 'round' : 'flat',
    glassSlot: 'shadow',
    glass: shadow,
    frameSlot: 'carved',
    frame: cream,
    frameWidth: 0.145,
    frameDepth: 0.24,
    d: 0.076,
    sill: true,
    mullions: 1,
    transoms: 1,
  });
}
function pier(o, f, u, y, h, w, lod) {
  if (lod < 3) {
    panel(o, 'carved', f, u - w * 0.5, u + w * 0.5, y, y + h, 0.161, cream);
    return;
  }
  trim(o, 'limestone', f, u - w * 0.77, u + w * 0.77, y, y + 0.28, 0.014, 0.348, stone);
  trim(o, 'carved', f, u - w * 0.49, u + w * 0.49, y + 0.28, y + h - 0.41, 0.021, 0.239, cream);
  trim(o, 'limestone', f, u - w * 0.68, u + w * 0.68, y + h - 0.41, y + h, 0.016, 0.37, cream);
  for (const d of [-0.27, 0, 0.27])
    panel(
      o,
      'limestone',
      f,
      u + w * d - 0.025,
      u + w * d + 0.025,
      y + 0.34,
      y + h - 0.49,
      0.243,
      cream,
    );
}
function figure(o, f, u, y, lod) {
  if (lod < 2) return;
  window(o, f, u, y, 0.73, 1.89, lod, true);
  line(o, 'carved', f.P(u, y + 0.16, 0.18), f.P(u, y + 1.21, 0.38), 0.31, cream);
  sphere(
    o,
    'carved',
    f.P(u, y + 1.37, 0.367),
    [0.14, 0.16, 0.13],
    cream,
    lod === 3 ? 10 : 6,
    lod === 3 ? 5 : 3,
  );
  if (lod === 3)
    for (const s of [-1, 1])
      line(
        o,
        'carved',
        f.P(u + s * 0.09, y + 1.12, 0.41),
        f.P(u + s * 0.21, y + 0.56, 0.36),
        0.076,
        cream,
      );
}

function doorway(o, lod) {
  const f = label,
    u = f.length * 0.52,
    w = 4.25,
    r = w / 2,
    y = 0.025,
    h = 5.64,
    spring = y + h - r * 0.88;
  const arch = roundArch(r, [4, 5, 8, 14][lod]).map(([x, v]) => [u + x, spring + v * 0.88]);
  const inner = [[u - r, y], ...arch, [u + r, y]];
  panel(o, 'plaster', f, 0, u - r, foundation, low, 0, marigold);
  panel(o, 'plaster', f, u + r, f.length, foundation, low, 0, marigold);
  for (let i = 2; i < inner.length - 1; i++) {
    const [a, b] = inner[i - 1],
      [c, d] = inner[i];
    quad4(o, 'plaster', f.P(a, b), f.P(c, d), f.P(c, low), f.P(a, low), marigold);
  }
  for (let i = 1; i < inner.length; i++) {
    const [a, b] = inner[i - 1],
      [c, d] = inner[i];
    quad4(o, 'limestone', f.P(a, b, -1.31), f.P(c, d, -1.31), f.P(c, d), f.P(a, b), stone);
    if (lod > 0) {
      const s = Math.sign((a + c) / 2 - u);
      quad4(
        o,
        'carved',
        f.P(a, b, 0.069),
        f.P(c, d, 0.069),
        f.P(c + s * 0.24, d + 0.24, 0.22),
        f.P(a + s * 0.24, b + 0.24, 0.22),
        cream,
      );
    }
  }
  fan(
    o,
    'wood',
    [[u - r, y], [u + r, y], ...arch.toReversed()].map(([x, v]) => f.P(x, v, -1.312)),
    wood,
  );
  if (lod > 1) {
    panel(o, 'metal', f, u - 0.032, u + 0.032, y, y + h - 0.18, -1.284, shadow);
    for (const t of [0.16, 0.34, 0.51, 0.68]) {
      for (const s of [-1, 1]) {
        const x = u + s * 0.95,
          b = y + h * t;
        panel(o, 'wood', f, x - 0.78, x + 0.78, b - 0.23, b + 0.23, -1.266, brick);
      }
    }
  }
  const depth = 0.42;
  const upperPoint = (x) => {
    const [a, , b] = f.P(x, 0, 0.201);
    return [a, b];
  };
  const upper = wallFace(upperPoint(0), upperPoint(f.length));
  trim(o, 'carved', f, u - 3.4, u + 3.4, 6.03, 6.59, 0.04, depth, cream);
  panel(o, 'carved', f, u - 2.95, u + 2.95, 6.55, low + 0.1, 0.185, stone);
  for (const a of [-1, 1]) {
    pier(o, f, u + a * 2.65, 0.22, 5.65, 0.79, lod);
    pier(o, f, u + a * 2.7, 6.61, 5.33, 0.66, lod);
    if (lod > 0) figure(o, upper, u + a * 1.84, 8.43, lod);
  }
  window(o, upper, u, 8.3, 1.55, 2.62, lod, true);
  if (lod > 0) {
    trim(o, 'carved', f, u - 2.91, u + 2.91, 11.88, 12.16, 0.068, 0.42, cream);
    const outline = [
      [u - 2.93, 12.09],
      [u - 1.89, 12.48],
      [u - 1.22, 13.25],
      [u, 13.7],
      [u + 1.22, 13.25],
      [u + 1.89, 12.48],
      [u + 2.93, 12.09],
    ];
    fan(
      o,
      'carved',
      outline.toReversed().map(([x, v]) => f.P(x, v, 0.24)),
      cream,
    );
    if (lod >= 2)
      path(
        o,
        'limestone',
        outline.map(([x, v]) => f.P(x, v, 0.312)),
        0.12,
        stone,
      );
  }
  if (lod > 1)
    for (let n = 0; n < 4; n++) {
      const d = 0.47 * (n + 1),
        widen = 0.15 * n;
      trim(
        o,
        'limestone',
        f,
        u - 2.9 - widen,
        u + 2.9 + widen,
        -0.66,
        0.045 - n * 0.184,
        0.045,
        d,
        stone,
      );
    }
}

function shell(o, lod) {
  const r = site.ring;
  const top = withFootprintCaps(o),
    world = outwardRing(r.map((p) => Q(...p)));
  if (
    !top.addCap(
      'tile',
      'palette:#ffffff',
      world,
      [],
      () => low,
      [0, 1, 0],
      (q) => q,
      clay,
    )
  )
    throw new Error('Could not cap the basilica outline');
  const signed = r.reduce(
    (s, p, i) => s + p[0] * r[(i + 1) % r.length][1] - p[1] * r[(i + 1) % r.length][0],
    0,
  );
  for (let i = 0; i < r.length; i++) {
    if (i === 16 || i === 17) continue;
    const pts = [r[i], r[(i + 1) % r.length]];
    const f = plane(...(signed > 0 ? pts.reverse() : pts));
    panel(o, 'plaster', f, 0, f.length, foundation, low, 0, i % 4 === 0 ? gold : marigold);
    if (lod === 0 || f.length < 4.15) continue;
    panel(o, 'plaster', f, 0.024, f.length - 0.024, 0.13, 0.95, 0.052, ochre);
    const n = Math.max(1, Math.floor(f.length / 5.18));
    for (let j = 0; j < n; j++) {
      const u = ((j + 0.5) * f.length) / n;
      window(o, f, u, 5.05, 0.91, 1.64, lod, i > 7 && i < 12);
      if (lod > 1 && j < n - 1) {
        const v = ((j + 0.97) * f.length) / n;
        trim(o, 'plaster', f, v - 0.24, v + 0.24, 1.4, low - 0.08, 0.006, 0.23, clay);
      }
    }
    trim(o, 'limestone', f, 0.027, f.length - 0.027, low - 0.19, low + 0.047, -0.14, 0.17, cream);
  }
  doorway(o, lod);
}
function roundBell(o, f, y0, y1, lod, bell = false) {
  const u = f.length * 0.5,
    r = f.length * 0.283,
    h = y1 - y0;
  const y = y0 + Math.min(0.47, h * 0.21),
    rise = Math.min(r * 0.86, h * 0.47),
    spring = y1 - Math.min(0.47, h * 0.17) - rise;
  panel(o, 'plaster', f, 0, f.length, y0, y, 0, gold);
  panel(o, 'plaster', f, 0, u - r, y, y1, 0, gold);
  panel(o, 'plaster', f, u + r, f.length, y, y1, 0, gold);
  const arch = roundArch(r, [2, 4, 6, 11][lod]).map(([a, b]) => [a + u, (b * rise) / r + spring]);
  for (let j = 1; j < arch.length; j++) {
    const [a, b] = arch[j - 1],
      [c, d] = arch[j];
    quad4(o, 'plaster', f.P(a, b), f.P(c, d), f.P(c, y1), f.P(a, y1), gold);
    if (lod > 1) {
      quad4(
        o,
        'carved',
        f.P(a, b, 0.072),
        f.P(c, d, 0.072),
        f.P(c, d + 0.16, 0.18),
        f.P(a, b + 0.16, 0.18),
        cream,
      );
      if (lod === 3)
        quad4(o, 'limestone', f.P(a, b, -0.36), f.P(c, d, -0.36), f.P(c, d), f.P(a, b), stone);
    }
  }
  if (lod >= 2) {
    for (const x of [0.22, f.length - 0.22]) pier(o, f, x, y0 + 0.15, y1 - y0 - 0.26, 0.33, lod);
    if (bell) {
      const [a, , b] = f.P(u, 0, -0.63),
        q = r * 0.58;
      lathe(
        o,
        'metal',
        [a, b],
        [
          [y + 0.16, q, q],
          [y + 0.36, q * 0.88, q * 0.88],
          [y + 0.83, q * 0.63, q * 0.63],
          [y + 1.07, q * 0.37, q * 0.37],
          [y + 1.2, 0.07, 0.07],
        ],
        lod === 3 ? 12 : 8,
        bronze,
      );
    }
  }
}
function clock(o, f, u, y, r, lod) {
  const n = lod < 2 ? 10 : lod === 2 ? 18 : 28;
  const p = (a, R, d) => f.P(u + Math.cos(a) * R, y + Math.sin(a) * R, d);
  for (const [ratio, c, d] of [
    [1.17, stone, 0.05],
    [1.04, shadow, 0.09],
    [0.89, ivory, 0.11],
  ])
    fan(
      o,
      'shadow',
      Array.from({ length: n }, (_, i) => p((i * Math.PI * 2) / n, r * ratio, d)),
      c,
    );
  if (lod >= 2) {
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      line(o, 'metal', p(a, r * 0.65, 0.144), p(a, r * 0.79, 0.146), 0.035, shadow);
    }
    line(o, 'metal', p(0, 0, 0.151), p(1.31, r * 0.61, 0.151), 0.055, shadow);
    line(o, 'metal', p(0, 0, 0.155), p(2.7, r * 0.42, 0.155), 0.059, shadow);
  }
}

function bellTower(o, x, z, lod, tall) {
  const w = tall ? 3.28 : 3.64,
    depth = tall ? 3.82 : 3.96;
  const frame = rect(x - w, x + w, z - depth, z + depth);
  poly(o, 'plaster', frame, low - 0.04, tall ? 19.05 : 20.54, marigold);
  for (const f of faces(frame)) {
    if (lod > 0) {
      for (const p of [0.18, f.length - 0.18])
        panel(o, 'plaster', f, p - 0.133, p + 0.133, low - 0.02, tall ? 18.98 : 20.47, 0.071, clay);
      for (const y of [11.61, 17.76]) panel(o, 'carved', f, 0, f.length, y, y + 0.19, 0.132, cream);
    }
    if (!tall && f.normal[0] * south[0] + f.normal[1] * south[1] < -0.63)
      clock(o, f, f.length * 0.5, 18.2, 0.94, lod);
  }
  const upper = tall
    ? [
        [18.93, 23.12, 2.93],
        [23.5, 25.96, 2.34],
        [26.26, 27.76, 1.67],
      ]
    : [[20.47, 24.64, 1.89]];
  for (const [k, [lo, hi, r]] of upper.entries()) {
    const shape = rect(x - r, x + r, z - r, z + r);
    for (const f of faces(shape))
      roundBell(
        o,
        f,
        lo,
        hi,
        lod,
        k === 0 && f.normal[0] * south[0] + f.normal[1] * south[1] < -0.65,
      );
    box(
      o,
      'carved',
      [x - r - 0.18, x + r + 0.18, z - r - 0.18, z + r + 0.18],
      lo - 0.16,
      lo + 0.17,
      cream,
    );
    box(
      o,
      'carved',
      [x - r - 0.16, x + r + 0.16, z - r - 0.16, z + r + 0.16],
      hi - 0.11,
      hi + 0.26,
      cream,
    );
    if (lod > 1)
      for (const [a, b] of [
        [x - r, z - r],
        [x + r, z - r],
        [x - r, z + r],
        [x + r, z + r],
      ])
        urn(o, a, b, hi + 0.19, lod, 0.68);
  }
  const top = tall ? 27.89 : 24.77,
    r = tall ? 1.64 : 1.71;
  lat(
    o,
    'tile',
    x,
    z,
    lod === 0
      ? [
          [top, r],
          [top + 0.68, r * 0.77],
          [top + 1.03, 0.18],
        ]
      : [
          [top, r],
          [top + 0.26, r * 0.94],
          [top + 0.58, r * 0.77],
          [top + 0.83, r * 0.51],
          [top + 1.03, 0.18],
        ],
    lod === 0 ? 5 : 8,
    clay,
  );
  urn(o, x, z, top + 0.98, lod, 0.53);
  cross(o, x, z, top + 1.49, tall ? 0.62 : 0.89, lod);
}

function dome(o, x, z, r, y, drum, cap, lod, major) {
  const n = major ? [8, 12, 20, 28][lod] : [4, 8, 12, 16][lod],
    eave = y + drum;
  const form = ring(x, z, r, n);
  poly(o, 'plaster', form, y, eave, marigold, { top: false });
  if (lod > 0)
    for (const [i, f] of faces(form).entries()) {
      if (i % (lod === 3 ? 2 : 3) === 0)
        window(
          o,
          f,
          f.length * 0.5,
          y + 0.81,
          f.length * 0.43,
          Math.min(2.14, drum * 0.55),
          lod,
          true,
        );
      if (lod === 3) panel(o, 'carved', f, 0.03, 0.16, y + 0.25, eave - 0.1, 0.09, cream);
    }
  lat(
    o,
    'carved',
    x,
    z,
    [
      [eave - 0.11, r],
      [eave + 0.08, r * 1.035],
      [eave + 0.19, r],
    ],
    n,
    cream,
  );
  const levels =
    lod === 0
      ? [
          [eave + 0.18, r],
          [eave + cap * 0.72, r * 0.66],
          [eave + cap * 0.96, r * 0.19],
        ]
      : [
          [eave + 0.18, r],
          [eave + cap * 0.26, r * 0.96],
          [eave + cap * 0.53, r * 0.87],
          [eave + cap * 0.73, r * 0.68],
          [eave + cap * 0.9, r * 0.44],
          [eave + cap * 0.98, r * 0.19],
        ];
  lat(o, 'tile', x, z, levels, n, red);
  if (lod > 1) {
    for (const [a, b] of ring(x, z, 1, major ? 12 : 6)) {
      const d1 = a - x,
        d2 = b - z;
      path(
        o,
        'carved',
        levels.map(([ry, rr]) => P(x + d1 * (rr + 0.017), ry, z + d2 * (rr + 0.017))),
        major ? 0.08 : 0.055,
        cream,
      );
    }
  }
  const t = eave + cap * 0.98,
    r1 = r * 0.164;
  lat(
    o,
    'plaster',
    x,
    z,
    [
      [t - 0.08, r1 * 1.26],
      [t + 0.2, r1],
      [t + 1.42, r1],
      [t + 1.57, r1 * 0.74],
    ],
    lod === 0 ? 4 : lod > 1 ? 10 : 7,
    gold,
  );
  urn(o, x, z, t + 1.53, lod, 0.58);
  cross(o, x, z, t + 2.09, 0.78, lod);
}

function nave(o, lod) {
  box(o, 'plaster', [-9.44, 6.04, -16.71, 39.98], low - 0.03, 16.29, marigold, {
    topSlot: 'tile',
    topColor: clay,
  });
  box(o, 'plaster', [6.02, 18.97, 6.01, 27.89], low - 0.02, 13.65, gold, {
    topSlot: 'tile',
    topColor: clay,
  });
  box(o, 'plaster', [-19.35, -9.71, 4.09, 39.72], low - 0.03, 12.38, gold, {
    topSlot: 'tile',
    topColor: clay,
  });
  const f = plane([5.68, -19.917], [-5.1, -19.917]);
  trim(o, 'plaster', f, 0, f.length, low - 0.04, 14.17, -3.16, 0.049, marigold);
  if (lod) {
    const rim = plane([5.64, -20.04], [-5.074, -20.04]);
    for (const u of [0.32, rim.length - 0.32]) {
      const [a, , b] = rim.P(u, 0, 0.04);
      lathe(
        o,
        'carved',
        [a, b],
        [
          [14.04, 0.24, 0.24],
          [14.35, 0.255, 0.255],
          [14.48, 0.163, 0.163],
          [14.64, 0.168, 0.168],
          [14.82, 0.031, 0.031],
        ],
        lod === 3 ? 8 : 5,
        cream,
      );
    }
    const length = rim.length;
    trim(o, 'carved', rim, 0, length, 13.85, 14.16, -0.25, 0.075, cream);
    const faces = [plane([6.045, 39.9], [6.045, -15.9]), plane([-9.442, -15.9], [-9.442, 39.9])];
    for (const g of faces) {
      for (let i = 0; i < 8; i++)
        window(o, g, ((i + 0.5) * g.length) / 8, 13.4, 0.93, 1.7, lod, true);
      trim(o, 'carved', g, 0.04, g.length - 0.04, 16.12, 16.37, -0.16, 0.135, cream);
    }
  }
  dome(o, -1.73, 12.58, 6.33, 16.2, 3.15, 5.51, lod, true);
  dome(o, 12.34, 21.36, 3.77, 13.58, 1.15, 2.72, lod, false);
  if (lod > 0) dome(o, -13.79, 34.24, 2.63, 12.32, 1.06, 1.89, lod, false);
}
function build(o, lod) {
  shell(o, lod);
  nave(o, lod);
  bellTower(o, 9.38, -11.94, lod, true);
  bellTower(o, -10.27, -11.92, lod, false);
}
export const buildMaster = outward((o) => build(o, 3));
export const buildSkyline = outward((o) => build(o, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((o) => build(o, 1));
export const buildStreet = outward((o) => build(o, 2));
export const buildCloseup = outward((o) => build(o, 3));
