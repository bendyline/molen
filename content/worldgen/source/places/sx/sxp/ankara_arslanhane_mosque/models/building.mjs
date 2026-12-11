import {
  abox,
  fbox,
  quad4,
  tri,
  facade,
  opening,
  lathe,
  rgb,
  outwardRing,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import { parts } from './outline-data.mjs';

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_drywall', roughness: 0.95 },
  dressed: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.91 },
  pale: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.88 },
  brick: { slot: 'wall', graph: 'brick_longformat', roughness: 0.91 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.72, metallic: 0.35 },
  ceramic: { slot: 'trim', graph: 'tile_mosaic', roughness: 0.7 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4, metallic: 0.08 },
};
const W = rgb('d0c6b7'),
  A = rgb('a99a8b'),
  P = rgb('d2cbbb'),
  B = rgb('c3aa96'),
  T = rgb('59534a'),
  R = rgb('69746e'),
  D = rgb('4b3a2c'),
  G = rgb('414a46'),
  C = rgb('7b9d94');
function cap(out, slot, ring, y, color) {
  const ids = earcut(ring.flat(), [], 2);
  for (let i = 0; i < ids.length; i += 3) {
    const p = ids.slice(i, i + 3).map((n) => [ring[n][0], y, ring[n][1]]);
    const cross =
      (p[1][2] - p[0][2]) * (p[2][0] - p[0][0]) - (p[1][0] - p[0][0]) * (p[2][2] - p[0][2]);
    if (cross < 0) [p[1], p[2]] = [p[2], p[1]];
    tri(out, slot, ...p, color);
  }
}
function extrude(out, slot, ring, low, high, color) {
  const r = outwardRing(ring);
  for (let i = 0; i < r.length; i++) {
    const a = r[i],
      b = r[(i + 1) % r.length];
    const ps = [
      [a[0], low, a[1]],
      [b[0], low, b[1]],
      [b[0], high, b[1]],
      [a[0], high, a[1]],
    ];
    if (slot === 'rubble') {
      const F = wallFace(a, b),
        u = F.length * 2.5;
      out.addQuad(
        slot,
        'metric:uv',
        ps,
        [F.normal[0], 0, F.normal[1]],
        [
          [0, low * 2.5],
          [u, low * 2.5],
          [u, high * 2.5],
          [0, high * 2.5],
        ],
        color,
      );
    } else quad4(out, slot, ...ps, color);
  }
  cap(out, slot, ring, high, color);
}
function roof(out, tier) {
  const x0 = -13.12,
    x1 = 13.12,
    z0 = -14.85,
    z1 = 14.85,
    e = 9.0,
    h = 12.5,
    rz = 2.2;
  quad4(out, 'timber', [x0, e, z0], [x1, e, z0], [x1, e, z1], [x0, e, z1], T);
  tri(out, 'roof', [x0, e, z1], [x1, e, z1], [0, h, rz], R);
  quad4(out, 'roof', [x0, e, z0], [x0, e, z1], [0, h, rz], [0, h, -rz], R);
  tri(out, 'roof', [x0, e, z0], [0, h, -rz], [x1, e, z0], R);
  quad4(out, 'roof', [x1, e, z1], [x1, e, z0], [0, h, -rz], [0, h, rz], R);
  if (tier >= 2) {
    const roofY = (x, z) =>
      e + (h - e) * Math.min(1 - Math.abs(x) / 13.12, (14.85 - Math.abs(z)) / (14.85 - rz));
    const stripe = (a, b, col) => {
      const ps = [a, [a[0] + 0.025, a[1]], [b[0] + 0.025, b[1]], b].map(([x, z]) => [
        x,
        roofY(x, z) + 0.025,
        z,
      ]);
      const v = ps[1].map((x, i) => x - ps[0][i]),
        q = ps[2].map((x, i) => x - ps[0][i]);
      if (v[2] * q[0] - v[0] * q[2] < 0) ps.reverse();
      quad4(out, 'roof', ...ps, col);
    };
    for (let x = -12.6; x <= 12.6; x += 0.65) {
      const join = rz + ((14.85 - rz) * Math.abs(x)) / 13.12;
      for (const [a, b] of [
        [-14.85, -join],
        [-join, join],
        [join, 14.85],
      ])
        stripe([x, a], [x, b], rgb('7b847d'));
    }
  }
  for (const [a, b] of [
    [
      [x0, z0],
      [x1, z0],
    ],
    [
      [x1, z0],
      [x1, z1],
    ],
    [
      [x1, z1],
      [x0, z1],
    ],
    [
      [x0, z1],
      [x0, z0],
    ],
  ]) {
    const F = wallFace(a, b);
    fbox(out, 'timber', F, 0, F.length, e - 0.18, e, 0, 0.07, T);
  }
}
function portal(out, tier, F, u, y, width, primary) {
  const h = primary ? 5.45 : 4.05,
    w = width + 1.5;
  fbox(out, 'pale', F, u - w / 2, u + w / 2, y, y + h, 0, 0.28, P);
  opening(out, F, u, y + 0.12, width, 2.55, {
    head: 'round',
    glassSlot: 'timber',
    frameSlot: 'pale',
    glass: D,
    frame: P,
    frameWidth: 0.13,
    frameDepth: 0.48,
    d: 0.31,
    sill: false,
  });
  if (primary) {
    opening(out, F, u, y + 2.55, width + 0.15, 2.2, {
      head: 'pointed',
      rise: 2.05,
      glassSlot: 'pale',
      frameSlot: 'pale',
      glass: rgb('a99d85'),
      frame: P,
      frameWidth: 0.15,
      frameDepth: 0.46,
      d: 0.31,
      sill: false,
    });
    if (tier >= 2)
      for (let row = 0; row < 5; row++) {
        const count = 6 - row,
          yy = y + 2.65 + row * 0.31;
        for (let i = 0; i < count; i++) {
          const xx = u + (i - (count - 1) / 2) * 0.32;
          tri(
            out,
            'pale',
            F.P(xx - 0.2, yy, 0.48),
            F.P(xx + 0.2, yy, 0.48),
            F.P(xx, yy + 0.3, 0.34),
            i % 2 ? P : rgb('beb5a2'),
          );
        }
      }
  }
  if (tier)
    for (const yy of [y + h - 0.28, y + h - 0.1])
      fbox(out, 'pale', F, u - w / 2 - 0.1, u + w / 2 + 0.1, yy, yy + 0.09, 0.25, 0.48, P);
  if (tier >= 2) {
    fbox(out, 'timber', F, u - 0.025, u + 0.025, y + 0.15, y + 2.2, 0.35, 0.4, T);
    for (const xx of [u - width * 0.25, u + width * 0.25])
      for (const yy of [y + 0.5, y + 1.35])
        fbox(
          out,
          'timber',
          F,
          xx - width * 0.18,
          xx + width * 0.18,
          yy,
          yy + 0.5,
          0.35,
          0.39,
          rgb('614c36'),
        );
  }
}
function minaret(out, tier) {
  const ring = parts[1].outline,
    center = [0, 1].map((k) => ring.reduce((s, p) => s + p[k], 0) / ring.length),
    [x, z] = center,
    n = [8, 12, 20, 28][tier];
  const lat = (slot, rows, col, sides = n) =>
    lathe(
      out,
      slot,
      center,
      rows.map(([y, r]) => [y, r, r]),
      sides,
      col,
    );
  abox(out, 'dressed', [x - 2.08, -4.1, z - 2.08], [x + 2.08, 8.65, z + 2.08], A);
  lat(
    'brick',
    [
      [8.65, 2.22],
      [9.0, 2.22],
      [10.25, 1.92],
      [12.6, 1.92],
      [13.15, 1.58],
    ],
    B,
    8,
  );
  lat(
    'brick',
    [
      [13.15, 1.58],
      [25.8, 1.26],
    ],
    B,
  );
  lat(
    'pale',
    [
      [25.8, 1.26],
      [26.1, 1.52],
      [26.35, 1.78],
      [26.52, 1.93],
      [26.66, 1.93],
    ],
    P,
  );
  lat(
    'pale',
    [
      [26.66, 1.93],
      [27.64, 1.93],
      [27.76, 2.0],
    ],
    P,
  );
  lat(
    'brick',
    [
      [27.76, 0.85],
      [31.1, 0.75],
    ],
    B,
  );
  lat(
    'roof',
    [
      [31.1, 0.96],
      [31.28, 0.96],
      [35.65, 0.05],
    ],
    R,
  );
  lat(
    'pale',
    [
      [35.65, 0.07],
      [35.9, 0.15],
      [36.1, 0.08],
      [36.6, 0.025],
    ],
    rgb('b7a77a'),
  );
  if (tier) {
    for (const y of [3.8, 6.6, 8.3])
      for (const [O, V] of [
        [
          [x - 2.08, z + 2.08],
          [1, 0],
        ],
        [
          [x + 2.08, z + 2.08],
          [0, -1],
        ],
        [
          [x + 2.08, z - 2.08],
          [-1, 0],
        ],
        [
          [x - 2.08, z - 2.08],
          [0, 1],
        ],
      ])
        fbox(out, 'pale', facade(O, V), 0, 4.16, y, y + 0.12, 0, 0.055, P);
    lat(
      'ceramic',
      [
        [12.55, 1.94],
        [12.81, 1.94],
      ],
      C,
      8,
    );
    for (let i = 0; i < 8; i++) {
      const a = (2 * Math.PI * i) / 8,
        F = facade([x + 1.79 * Math.cos(a), z + 1.79 * Math.sin(a)], [-Math.sin(a), Math.cos(a)]);
      opening(out, F, 0, 10.6, 0.76, 1.47, {
        head: 'pointed',
        glassSlot: 'brick',
        frameSlot: 'pale',
        glass: rgb('94705b'),
        frame: P,
        frameWidth: 0.06,
        frameDepth: 0.035,
        d: 0.01,
        sill: false,
      });
    }
    for (let i = 0; i < n; i++) {
      const a = (2 * Math.PI * i) / n,
        F = facade([x + 1.95 * Math.cos(a), z + 1.95 * Math.sin(a)], [-Math.sin(a), Math.cos(a)]);
      fbox(out, 'pale', F, -0.032, 0.032, 26.7, 27.65, 0, 0.045, rgb('b6ae9d'));
    }
  }
  if (tier >= 2) {
    for (const y of [14.2, 18.5, 23.1])
      lat(
        'ceramic',
        [
          [y, 1.58 - (y - 13.15) * 0.025],
          [y + 0.09, 1.58 - (y - 13.15) * 0.025],
        ],
        C,
      );
    for (const s of [-1, 1]) {
      const F = facade([x, z + s * 2.09], [s, 0]);
      for (let i = -1; i <= 1; i++)
        fbox(out, 'pale', F, i * 0.95 - 0.28, i * 0.95 + 0.28, 4.7, 5.06, 0, 0.05, P);
    }
  }
}
function mosque(out, tier) {
  extrude(out, 'rubble', parts[0].outline, -4.1, 9, W);
  const points = parts[0].outline,
    F = (a, b) =>
      facade(
        a.map((v, i) => (v + b[i]) / 2),
        b.map((v, i) => v - a[i]),
      );
  const north = F(points[1], points[0]),
    west = F(points[0], points[3]),
    east = F(points[2], points[1]),
    south = F(points[3], points[2]);
  for (const [F, len, face] of [
    [north, 25.55, 'north'],
    [west, 28.72, 'west'],
    [east, 28.72, 'east'],
    [south, 25.55, 'south'],
  ]) {
    for (const y of [3.65, 5.65, 7.65, 8.85])
      fbox(out, 'timber', F, -len / 2, len / 2, y, y + 0.14, -0.1, 0.08, T);
    const centers =
      face === 'north' ? [-9, 0, 9] : face === 'south' ? [-8, -2.7, 2.7, 8] : [-10, -5, 5, 10];
    for (const u of centers) {
      const y = face === 'north' ? 5.6 : 5.6;
      if (tier)
        opening(out, F, u, y, 1.05, 1.65, {
          glassSlot: 'glass',
          frameSlot: 'timber',
          glass: G,
          frame: T,
          frameWidth: 0.13,
          frameDepth: 0.12,
          mullions: tier >= 2 ? 1 : 0,
          transoms: tier >= 2 ? 1 : 0,
        });
      else
        quad4(
          out,
          'timber',
          F.P(u - 0.55, y, 0.15),
          F.P(u + 0.55, y, 0.15),
          F.P(u + 0.55, y + 1.65, 0.15),
          F.P(u - 0.55, y + 1.65, 0.15),
          T,
        );
    }
    if (tier >= 2) {
      for (const u of [-len / 2 + 0.24, len / 2 - 0.24])
        for (let y = -2; y < 8.7; y += 0.55)
          fbox(out, 'pale', F, u - 0.24, u + 0.24, y, y + 0.47, -0.03, 0.035, P);
      for (let u = -len / 2 + 2; u < len / 2 - 1; u += 5.4)
        fbox(out, 'roof', F, u - 0.035, u + 0.035, -3.7, 8.9, 0, 0.12, rgb('555f59'));
    }
  }
  portal(out, tier, north, -1.8, 3.35, 1.8, true);
  portal(out, tier, west, 0, 2.6, 1.8, false);
  portal(out, tier, east, 0, 0.15, 1.6, false);
  for (const [F, u, y, count] of [
    [north, -1.8, 3.35, 3],
    [west, 0, 2.6, 2],
    [east, 0, 0.15, 2],
  ])
    for (let j = 0; j < count; j++)
      fbox(
        out,
        'pale',
        F,
        u - 1.2,
        u + 1.2,
        -4.1,
        y - 0.18 * j,
        0.25 + j * 0.23,
        0.49 + j * 0.23,
        P,
      );
  roof(out, tier);
  minaret(out, tier);
}
export const buildSkyline = (out) => mosque(out, 0);
export const buildDistrict = (out) => mosque(out, 1);
export const buildStreet = (out) => mosque(out, 2);
export const buildCloseup = (out) => mosque(out, 3);
export const buildMaster = buildCloseup;
