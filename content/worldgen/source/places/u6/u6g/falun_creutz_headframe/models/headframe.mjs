import { box, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  face,
  palette,
  edge,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
export const surfaces = {
  wall: { slot: 'wall', graph: 'wood_board_batten', roughness: 0.96 },
  shutter: { slot: 'door', graph: 'wood_vertical', roughness: 0.95 },
  roof: { slot: 'roof', graph: 'wood_plain', roughness: 0.98 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.94 },
  stone: { slot: 'foundation', graph: 'stone_basalt_raw', roughness: 0.98 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.82, metallic: 0.45 },
};
const C = palette({
  red: 'a74d3f',
  trim: '985041',
  shutter: '575551',
  roof: '706455',
  timber: '75685a',
  stone: '999488',
  iron: '585a56',
  vane: '77786b',
});
const block = (o, a, b, slot = 'timber', color = C.trim) => box(o, slot, a, b, color),
  rod = (o, a, b, width, depth = width, slot = 'timber', color = C.trim) =>
    beam(o, slot, a, b, width, depth, color);
const ring = (r, y) => [
    [-r, y, -r],
    [-r, y, r],
    [r, y, r],
    [r, y, -r],
  ],
  square = (r) => [
    [-r, -r],
    [r, -r],
    [r, r],
    [-r, r],
  ];
function panel(o, w, slot, u0, u1, y0, y1, d, color) {
  face(o, slot, [w.p(u0, y0, d), w.p(u1, y0, d), w.p(u1, y1, d), w.p(u0, y1, d)], w.normal, color);
}
function extrusion(o, w, u0, u1, low, high, d, slot = 'timber', color = C.trim) {
  const a = w.p(u0, low, 0),
    b = w.p(u1, low, 0),
    c = w.p(u1, high, 0),
    e = w.p(u0, high, 0),
    aa = w.p(u0, low, d),
    bb = w.p(u1, low, d),
    cc = w.p(u1, high, d),
    ee = w.p(u0, high, d),
    along = [w.p(1, 0)[0] - w.p(0, 0)[0], 0, w.p(1, 0)[2] - w.p(0, 0)[2]];
  for (const [p, n] of [
    [[aa, bb, cc, ee], w.normal],
    [[a, e, c, b], w.normal.map((v) => -v)],
    [
      [e, ee, cc, c],
      [0, 1, 0],
    ],
    [
      [a, b, bb, aa],
      [0, -1, 0],
    ],
    [[a, aa, ee, e], along.map((v) => -v)],
    [[b, c, cc, bb], along],
  ])
    face(o, slot, p, n, color);
}
function shutter(o, w, u, width, bottom, top, tier) {
  const r = width / 2,
    spring = top - r,
    n = [4, 6, 10, 14][tier],
    p = [
      [u - r, bottom],
      [u + r, bottom],
      [u + r, spring],
    ];
  for (let i = 1; i <= n; i++) {
    const a = (i * Math.PI) / n;
    p.push([u + r * Math.cos(a), spring + r * Math.sin(a)]);
  }
  face(
    o,
    'shutter',
    p.map(([x, y]) => w.p(x, y, 0.022)),
    w.normal,
    C.shutter,
  );
  if (tier) {
    for (const v of [u - r - 0.04, u + r + 0.04])
      panel(o, w, 'timber', v - 0.06, v + 0.06, bottom, spring, 0.045, C.trim);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI,
        b = ((i + 1) / n) * Math.PI;
      face(
        o,
        'timber',
        [
          [u + r * Math.cos(a), spring + r * Math.sin(a)],
          [u + r * Math.cos(b), spring + r * Math.sin(b)],
          [u + (r + 0.11) * Math.cos(b), spring + (r + 0.11) * Math.sin(b)],
          [u + (r + 0.11) * Math.cos(a), spring + (r + 0.11) * Math.sin(a)],
        ].map(([x, y]) => w.p(x, y, 0.045)),
        w.normal,
        C.trim,
      );
    }
  }
  if (tier > 1) {
    for (let v = u - r + 0.16; v < u + r - 0.08; v += 0.22) {
      const upper = spring + Math.sqrt(Math.max(0, r * r - (v - u) * (v - u)));
      extrusion(
        o,
        w,
        v - 0.018,
        v + 0.018,
        bottom + 0.02,
        upper - 0.03,
        0.05,
        'shutter',
        C.shutter,
      );
    }
    panel(
      o,
      w,
      'iron',
      u - r,
      u + r,
      bottom + (spring - bottom) * 0.36,
      bottom + (spring - bottom) * 0.36 + 0.045,
      0.065,
      C.iron,
    );
  }
}
function roof(o, lower, upper, y, rise, tier) {
  loft(o, 'roof', [ring(lower, y), ring(upper, y + rise)], C.roof, {
    capBottom: true,
    capTop: true,
  });
  if (tier)
    for (let j = 0; j < 4; j++) {
      const a = ring(lower, y)[j],
        b = ring(lower, y)[(j + 1) % 4];
      rod(o, a, b, 0.11, 0.1, 'roof', C.roof);
    }
  if (tier > 1) {
    const N = Math.floor((lower * 2) / (tier === 3 ? 0.25 : 0.45));
    for (let side = 0; side < 4; side++) {
      const a = ring(lower, y)[side],
        b = ring(lower, y)[(side + 1) % 4],
        c = ring(upper, y + rise)[side],
        d = ring(upper, y + rise)[(side + 1) % 4];
      for (let k = 1; k < N; k++) {
        const t = k / N,
          p = a.map((v, i) => v * (1 - t) + b[i] * t),
          q = c.map((v, i) => v * (1 - t) + d[i] * t);
        p[1] += 0.018;
        q[1] += 0.018;
        rod(o, p, q, 0.025, 0.025, 'roof', C.roof);
      }
    }
  }
}
function upperWall(o, w, low, high, tier) {
  const center = w.length / 2,
    r = 0.66,
    bottom = low + 0.12,
    spring = high - 0.45 - r,
    n = [4, 6, 10, 14][tier],
    thick = 0.18;
  const wallpart = (u0, u1, y0, y1) => {
    panel(o, w, 'wall', u0, u1, y0, y1, 0, C.red);
    panel(o, w, 'wall', u0, u1, y0, y1, -thick, C.red);
  };
  wallpart(0, center - r, low, high);
  wallpart(center + r, w.length, low, high);
  wallpart(center - r, center + r, low, bottom);
  face(
    o,
    'wall',
    [
      w.p(center - r, bottom, 0),
      w.p(center - r, bottom, -thick),
      w.p(center - r, spring, -thick),
      w.p(center - r, spring, 0),
    ],
    [w.p(1, 0)[0] - w.p(0, 0)[0], 0, w.p(1, 0)[2] - w.p(0, 0)[2]],
    C.red,
  );
  face(
    o,
    'wall',
    [
      w.p(center + r, bottom, 0),
      w.p(center + r, spring, 0),
      w.p(center + r, spring, -thick),
      w.p(center + r, bottom, -thick),
    ],
    [w.p(0, 0)[0] - w.p(1, 0)[0], 0, w.p(0, 0)[2] - w.p(1, 0)[2]],
    C.red,
  );
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI,
      b = ((i + 1) / n) * Math.PI,
      ua = center + r * Math.cos(a),
      ub = center + r * Math.cos(b),
      ya = spring + r * Math.sin(a),
      yb = spring + r * Math.sin(b);
    for (const depth of [0, -thick])
      face(
        o,
        'wall',
        [w.p(ua, ya, depth), w.p(ub, yb, depth), w.p(ub, high, depth), w.p(ua, high, depth)],
        depth ? w.normal.map((v) => -v) : w.normal,
        C.red,
      );
    face(
      o,
      'wall',
      [w.p(ua, ya, 0), w.p(ua, ya, -thick), w.p(ub, yb, -thick), w.p(ub, yb, 0)],
      [0, -1, 0],
      C.red,
    );
  }
  if (tier)
    for (const y of [bottom + 0.55, bottom + 1.2])
      rod(o, w.p(center - r, y, -0.22), w.p(center + r, y, -0.22), 0.06, 0.07, 'iron', C.iron);
}
function build(o, tier) {
  const lower = -0.65;
  loft(o, 'stone', [ring(5.48, lower), ring(5.48, 0.14)], C.stone);
  for (const [r, low, high] of [
    [5.5, 0.12, 5],
    [3.75, 5.5, 9],
  ]) {
    const p = square(r);
    for (let side = 0; side < 4; side++) {
      const w = edge(p[side], p[(side + 1) % 4]);
      panel(o, w, 'wall', 0, w.length, low, high, 0, C.red);
      for (const t of [0.26, 0.74])
        shutter(o, w, w.length * t, r > 4 ? 2.65 : 1.85, low + 0.04, high - 0.3, tier);
      if (tier) {
        for (const y of [low + 0.12, high - 0.12])
          extrusion(o, w, 0, w.length, y - 0.065, y + 0.065, 0.1);
        const y = high - (r > 4 ? 1.6 : 1.3),
          radius = (r > 4 ? 2.65 : 1.85) / 2;
        for (const [a, b] of [
          [0, w.length * 0.26 - radius],
          [w.length * 0.26 + radius, w.length * 0.74 - radius],
          [w.length * 0.74 + radius, w.length],
        ])
          extrusion(o, w, a, b, y - 0.065, y + 0.065, 0.1);
        for (const v of [0.1, w.length - 0.1]) extrusion(o, w, v - 0.06, v + 0.06, low, high, 0.1);
      }
      if (tier > 2) {
        for (let u = 0.3; u < w.length; u += 0.36) {
          const within = [0.26, 0.74].some(
            (t) => Math.abs(u - w.length * t) < (r > 4 ? 1.43 : 1.02),
          );
          if (!within) extrusion(o, w, u - 0.025, u + 0.025, low, high, 0.05);
        }
      }
    }
  }
  roof(o, 6.5, 3.75, 5.02, 0.48, tier);
  roof(o, 4.35, 1.95, 9.02, 0.48, tier);
  const p = square(1.95);
  for (let side = 0; side < 4; side++) {
    const w = edge(p[side], p[(side + 1) % 4]);
    upperWall(o, w, 9.5, 12.6, tier);
    if (tier) {
      for (const y of [9.55, 12.5]) extrusion(o, w, 0, w.length, y - 0.06, y + 0.06, 0.09);
      for (const [a, b] of [
        [0, w.length / 2 - 0.66],
        [w.length / 2 + 0.66, w.length],
      ])
        extrusion(o, w, a, b, 11.39, 11.51, 0.09);
    }
  }
  // The top lantern is genuinely open, with narrow structural cross members and alarm bell.
  if (tier) {
    for (const z of [-1.65, 1.65]) rod(o, [-1.65, 9.68, z], [1.65, 9.68, z], 0.16, 0.16);
    for (const x of [-1.65, 1.65]) rod(o, [x, 9.68, -1.65], [x, 12.4, -1.65], 0.16, 0.16);
    rod(o, [-1.7, 12.25, 0], [1.7, 12.25, 0], 0.14, 0.14);
    tube(o, 'iron', [0, 11.55, 0], [0, 12.25, 0], 0.025, C.iron, 6);
    loft(
      o,
      'iron',
      [
        [
          [0, 11.55, -0.09],
          [-0.09, 11.55, 0],
          [0, 11.55, 0.09],
          [0.09, 11.55, 0],
        ],
        [
          [0, 11.23, -0.23],
          [-0.23, 11.23, 0],
          [0, 11.23, 0.23],
          [0.23, 11.23, 0],
        ],
      ],
      C.iron,
    );
  }
  roof(o, 2.45, 0.13, 12.62, 0.53, tier);
  tube(o, 'iron', [0, 13.1, 0], [0, 16.8, 0], tier ? 0.035 : 0.055, C.iron, tier > 1 ? 8 : 4);
  if (tier) {
    rod(o, [-1.25, 16.25, 0], [0.55, 16.25, 0], 0.03, 0.03, 'iron', C.iron);
    face(
      o,
      'iron',
      [
        [-1.25, 16.23, -0.018],
        [-0.65, 16.38, -0.018],
        [-0.08, 16.38, -0.018],
        [-0.08, 16.12, -0.018],
        [-0.72, 16.1, -0.018],
        [-1.23, 15.98, -0.018],
      ],
      [0, 0, -1],
      C.vane,
    );
    face(
      o,
      'iron',
      [
        [-1.25, 16.23, 0.018],
        [-0.65, 16.38, 0.018],
        [-0.08, 16.38, 0.018],
        [-0.08, 16.12, 0.018],
        [-0.72, 16.1, 0.018],
        [-1.23, 15.98, 0.018],
      ],
      [0, 0, 1],
      C.vane,
    );
  }
  // Short north loading platform, separated from the independent long pump-rod installation.
  block(o, [-1.6, 0.1, 5.5], [1.6, 2.4, 5.85], 'wall', C.red);
  block(o, [-1.75, 2.4, 5.45], [1.75, 2.58, 6.6], 'roof', C.timber);
  if (tier) {
    for (const x of [-1.3, 1.3]) rod(o, [x, 0.1, 6.3], [x, 2.4, 6.3], 0.18, 0.2);
    rod(o, [-1.3, 0.15, 6.32], [1.3, 2.35, 6.32], 0.14, 0.16);
    for (const x of [-1.65, 1.65])
      rod(o, [x, 2.6, 6.45], [x, 3.35, 6.45], 0.045, 0.045, 'iron', C.iron);
    rod(o, [-1.65, 3.35, 6.45], [1.65, 3.35, 6.45], 0.045, 0.045, 'iron', C.iron);
  }
  if (tier > 1) {
    for (const x of [-1.2, -0.6, 0, 0.6, 1.2])
      block(o, [x - 0.055, 2.29, 5.5], [x + 0.055, 2.42, 6.62], 'roof', C.timber);
  }
}
export const buildSkyline = (o) => build(o, 0);
export const buildDistrict = (o) => build(o, 1);
export const buildStreet = (o) => build(o, 2);
export const buildCloseup = (o) => build(o, 3);
export const buildMaster = buildCloseup;
