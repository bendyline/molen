import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  white: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  foundation: { slot: 'wall', graph: 'stone_drywall', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.92, metallic: 0.05 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.91 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.81 },
  panes: { slot: 'window', graph: 'window_punched', roughness: 0.74, alphaMode: 'OPAQUE' },
};
const {
  primary: b,
  porch,
  axes: { along, across },
} = site;
const X = (b.x0 + b.x1) * 0.5,
  Z = (b.z0 + b.z1) * 0.5,
  PX = (porch.x0 + porch.x1) * 0.5;
const xy = ([u, v]) => [u * along[0] + v * across[0], u * along[1] + v * across[1]];
const P = (u, v, y) => {
  const [x, z] = xy([u, v]);
  return [x, y, z];
};
const lime = rgb('d4d1bd'),
  pale = rgb('dcd4bf'),
  sill = rgb('bfbba7'),
  chalk = rgb('ddd9c8');
const stone = rgb('978d7b'),
  soot = rgb('3c3d35'),
  black = rgb('30332d'),
  gray = rgb('8f9586'),
  brown = rgb('8b6540'),
  ochre = rgb('a0784e'),
  glass = rgb('646c66');
const hair = ['535753', '4d504c', '565854', '525552', '565a55'].map(rgb);
const ring = (x0, x1, z0, z1) =>
  [
    [x0, z0],
    [x0, z1],
    [x1, z1],
    [x1, z0],
  ].map(xy);
const panel = (out, slot, F, l, r, y0, y1, color, d = 0) =>
  quad4(out, slot, F.P(l, y0, d), F.P(r, y0, d), F.P(r, y1, d), F.P(l, y1, d), color);
const faces = (x0, x1, z0, z1) => {
  const R = outwardRing(ring(x0, x1, z0, z1));
  return R.map((p, i) => wallFace(p, R[(i + 1) % R.length]));
};
function box(out, role, x0, x1, z0, z1, y0, y1, color) {
  const R = outwardRing(ring(x0, x1, z0, z1));
  extrude(out, role, R, y0, y1, color, { top: false });
  fan(
    out,
    role,
    R.map(([x, z]) => [x, y1, z]),
    color,
  );
}

function sash(out, F, mid, y, w, h, tier, { door = false } = {}) {
  const l = mid - w * 0.5,
    r = l + w;
  panel(out, 'iron', F, l - 0.062, r + 0.062, y - 0.04, y + h + 0.044, soot, 0.02);
  panel(out, 'panes', F, l, r, y, y + h, glass, 0.038);
  if (tier === 0) return;
  for (const x of [l, mid, r])
    fbox(out, 'wood', F, x - 0.029, x + 0.029, y - 0.04, y + h + 0.04, 0.02, 0.076, pale);
  if (tier === 1) {
    const rows = door ? 3 : 2;
    for (let i = 1; i <= rows; i++) {
      const y1 = y + (i * h) / (rows + 1);
      panel(out, 'wood', F, l, r, y1 - 0.032, y1 + 0.032, pale, 0.067);
    }
    return;
  }
  const n = door ? 4 : 3;
  for (let j = 0; j <= n; j++) {
    const p = y + (h * j) / n;
    fbox(out, 'wood', F, l, r, p - 0.024, p + 0.024, 0.026, 0.074, pale);
  }
  fbox(out, 'trim', F, l - 0.085, r + 0.085, y - 0.1, y - 0.02, -0.018, 0.103, sill);
  if (tier > 1)
    fbox(out, 'trim', F, l - 0.09, r + 0.09, y + h + 0.037, y + h + 0.12, -0.015, 0.077, sill);
}
function elevations(out, tier) {
  const R = faces(b.x0, b.x1, b.z0, b.z1);
  box(out, 'foundation', b.x0, b.x1, b.z0, b.z1, b.base, 0.34, stone);
  const d = PX - b.x0;
  for (const [i, F] of R.entries()) {
    panel(out, 'white', F, 0, F.length, 0.313, b.eave, i === 3 ? chalk : lime);
    const long = i === 1 || i === 3;
    const rows = long
      ? i === 1
        ? [-9.85, -6.03, -2.84, 0, 3.15, 6.58, 9.36].map((v) => d + v)
        : [2.3, 5.82, 9.07, 12.55, 16.34, 20.17, 23]
      : [2.83, 7.26];
    for (const [j, u] of rows.entries()) {
      if (i === 1 && j === 3) {
        sash(out, F, u, 3.6, 1.13, 2.03, tier, { door: true });
        continue;
      }
      for (const [y, h] of [
        [0.73, 1.42],
        [3.8, 1.48],
      ])
        sash(out, F, u, y, 1.29, h, tier);
    }
    if (tier > 0) {
      fbox(out, 'trim', F, 0, F.length, 5.92, 6.17, -0.04, 0.16, sill);
      fbox(out, 'trim', F, 0, F.length, 6.14, 6.28, -0.04, 0.233, pale);
    }
    const pilasters = long
      ? [
          0.36,
          F.length * 0.226,
          F.length * 0.414,
          F.length * 0.61,
          F.length * 0.803,
          F.length - 0.35,
        ]
      : [0.34, F.length - 0.34];
    for (const u of pilasters) panel(out, 'white', F, u - 0.16, u + 0.16, 0.38, 5.98, pale, 0.012);
  }
}
function mansard(out, tier) {
  const s = [
    [b.eave + 0.005, (b.x1 - b.x0) * 0.5 + 0.29, (b.z1 - b.z0) * 0.5 + 0.29],
    [8.37, 11.34, 3.64],
    [b.ridge, 10.08, 0.022],
  ];
  const corners = ([y, u, v]) => [
    P(X - u, Z - v, y),
    P(X - u, Z + v, y),
    P(X + u, Z + v, y),
    P(X + u, Z - v, y),
  ];
  for (let j = 0; j < s.length - 1; j++) {
    const lo = corners(s[j]),
      hi = corners(s[j + 1]);
    for (let i = 0; i < 4; i++) {
      const k = (i + 1) % 4;
      quad4(out, 'roof', lo[i], lo[k], hi[k], hi[i], hair[j]);
      if (tier < 2) continue;
      const count = Math.round(
        Math.hypot(lo[k][0] - lo[i][0], lo[k][2] - lo[i][2]) / (tier === 2 ? 1.14 : 0.58),
      );
      for (let n = 1; n < count; n++) {
        const p = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t + (i === 1 ? 0.033 : 0));
        beam(
          out,
          'roof',
          p(lo[i], lo[k], n / count),
          p(hi[i], hi[k], n / count),
          tier === 2 ? 0.037 : 0.047,
          0.028,
          hair[n % hair.length],
        );
      }
    }
  }
  beam(
    out,
    'roof',
    P(X - 10.11, Z, b.ridge + 0.015),
    P(X + 10.11, Z, b.ridge + 0.015),
    0.122,
    0.11,
    hair[0],
  );
  if (tier > 0) {
    const y = 8.37;
    for (const z of [Z - 3.64, Z + 3.64])
      beam(out, 'iron', P(X - 11.34, z, y), P(X + 11.34, z, y), 0.045, 0.061, soot);
  }
  const e = [
    [-6.19, 0.81],
    [5.94, 0.83],
    [-0.51, -1.43],
  ];
  for (const [u, v] of e) {
    const x = X + u,
      z = Z + v;
    box(out, 'white', x - 0.37, x + 0.37, z - 0.37, z + 0.37, 9.37, 11.04, lime);
    box(out, 'trim', x - 0.44, x + 0.44, z - 0.43, z + 0.43, 10.99, 11.16, pale);
    box(out, 'iron', x - 0.29, x + 0.29, z - 0.3, z + 0.3, 11.13, 11.39, soot);
  }
}
function porchAndBalcony(out, tier) {
  const { x0, x1, z0, z1 } = porch;
  for (let j = 0; j < 3; j++)
    box(
      out,
      'foundation',
      x0 + 0.2 + j * 0.13,
      x1 - 0.2 - j * 0.13,
      z0 + 0.25,
      z1 + 0.036 - j * 0.25,
      -0.2,
      0.13 + j * 0.132,
      stone,
    );
  const wall = facade(xy([PX, b.z1 + 0.008]), along);
  panel(out, 'wood', wall, -1.04, 1.04, 0.29, 3.16, brown, 0.026);
  for (const x of [-0.73, 0, 0.73])
    fbox(out, 'wood', wall, x - 0.04, x + 0.04, 0.29, 3.17, 0.014, 0.06, ochre);
  fbox(out, 'trim', wall, -1.15, 1.15, 3.02, 3.21, 0.01, 0.11, sill);
  for (const x of [x0 + 0.43, x1 - 0.45]) {
    const z = z1 - 0.42;
    box(out, 'trim', x - 0.22, x + 0.22, z - 0.22, z + 0.22, 0.16, 0.46, sill);
    box(out, 'trim', x - 0.147, x + 0.147, z - 0.153, z + 0.153, 0.41, 3.19, pale);
    box(out, 'trim', x - 0.235, x + 0.235, z - 0.24, z + 0.24, 3.13, 3.29, limestoneTone());
  }
  box(out, 'trim', x0 + 0.16, x1 - 0.15, z0, z1 - 0.18, 3.18, 3.48, sill);
  box(out, 'trim', x0 + 0.1, x1 - 0.1, z0, z1 - 0.16, 3.42, 3.57, pale);
  const railZ = z1 - 0.24;
  const l = x0 + 0.22,
    r = x1 - 0.21;
  for (const y of [3.64, 4.43]) {
    beam(out, 'iron', P(l, railZ, y), P(r, railZ, y), 0.06, 0.067, soot);
    for (const x of [l, r])
      beam(out, 'iron', P(x, railZ, y), P(x, z0 + 0.22, y), 0.06, 0.067, soot);
  }
  const n = [4, 8, 14, 18][tier];
  for (let i = 0; i <= n; i++) {
    const x = l + ((r - l) * i) / n;
    beam(out, 'iron', P(x, railZ, 3.55), P(x, railZ, 4.455), 0.032, 0.04, black);
  }
  if (tier > 0)
    for (const x of [l, r])
      for (let i = 1; i <= 8; i++) {
        const z = railZ + ((z0 + 0.22 - railZ) * i) / 8;
        beam(out, 'iron', P(x, z, 3.55), P(x, z, 4.455), 0.027, 0.034, black);
      }
}
const limestoneTone = () => rgb('c9c3af');
function clockface(out, F, y, tier) {
  const count = [12, 16, 24, 36][tier];
  const circle = (slot, r, d, c) => {
    for (let j = 0; j < count; j++) {
      const a = (Math.PI * 2 * j) / count,
        b = (Math.PI * 2 * (j + 1)) / count;
      tri(
        out,
        slot,
        F.P(0, y, d),
        F.P(r * Math.cos(a), y + r * Math.sin(a), d),
        F.P(r * Math.cos(b), y + r * Math.sin(b), d),
        c,
      );
    }
  };
  circle('trim', 0.85, 0.083, sill);
  circle('iron', 0.757, 0.091, black);
  circle('trim', 0.713, 0.103, chalk);
  if (tier === 0) return;
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    beam(
      out,
      'iron',
      F.P(0.52 * Math.cos(a), y + 0.52 * Math.sin(a), 0.119),
      F.P(0.625 * Math.cos(a), y + 0.625 * Math.sin(a), 0.119),
      0.025,
      0.025,
      black,
    );
  }
  beam(out, 'iron', F.P(-0.04, y - 0.036, 0.142), F.P(0.393, y + 0.24, 0.142), 0.033, 0.021, black);
  beam(out, 'iron', F.P(0.03, y - 0.024, 0.142), F.P(-0.09, y + 0.461, 0.142), 0.031, 0.021, black);
}
function clockhouse(out, tier) {
  const front = facade(xy([PX, Z + 4.66]), along);
  fbox(out, 'white', front, -1.37, 1.37, 7.12, 8.14, -0.86, 0.029, lime);
  fbox(out, 'trim', front, -1.52, 1.52, 8.07, 8.21, -0.98, 0.105, sill);
  for (const side of [-1, 1]) {
    const l = side * 0.98;
    fbox(out, 'trim', front, l - 0.126, l + 0.126, 7.15, 8.02, -0.05, 0.086, pale);
  }
  const paint = (y, u) => front.P(u, y, 0.063);
  tri(out, 'white', paint(8.07, -1.42), paint(8.07, 1.42), paint(8.89, 0), chalk);
  beam(out, 'roof', paint(8.14, -1.5), paint(8.95, 0), 0.134, 0.19, hair[0]);
  beam(out, 'roof', paint(8.95, 0), paint(8.14, 1.5), 0.134, 0.19, hair[0]);
  quad4(
    out,
    'roof',
    front.P(-1.53, 8.09, 0.154),
    front.P(0, 8.94, 0.154),
    front.P(0, 9.11, -1.29),
    front.P(-1.53, 8.23, -1.29),
    hair[0],
  );
  quad4(
    out,
    'roof',
    front.P(0, 8.94, 0.154),
    front.P(1.53, 8.09, 0.154),
    front.P(1.53, 8.23, -1.29),
    front.P(0, 9.11, -1.29),
    hair[0],
  );
  clockface(out, front, 8.12, tier);
  const p = xy([PX, Z + 0.14]);
  box(out, 'trim', PX - 0.53, PX + 0.53, Z - 0.4, Z + 0.68, 10.19, 10.5, sill);
  for (const [x, z] of [
    [-0.35, -0.27],
    [-0.35, 0.57],
    [0.35, -0.27],
    [0.35, 0.57],
  ])
    box(
      out,
      'white',
      PX + x - 0.092,
      PX + x + 0.092,
      Z + z - 0.095,
      Z + z + 0.095,
      10.5,
      11.49,
      chalk,
    );
  lathe(
    out,
    'iron',
    p,
    [
      [10.63, 0.24, 0.24],
      [10.79, 0.29, 0.29],
      [11.15, 0.18, 0.18],
    ],
    8,
    soot,
  );
  lathe(
    out,
    'roof',
    p,
    [
      [11.42, 0.67, 0.63],
      [11.59, 0.56, 0.55],
      [11.98, 0.028, 0.02],
    ],
    8,
    hair[0],
  );
  if (tier > 0)
    lathe(
      out,
      'iron',
      p,
      [
        [11.97, 0.029, 0.029],
        [12.17, 0.026, 0.026],
      ],
      5,
      black,
    );
}
function rearDormer(out, tier) {
  const roof = facade(
    xy([X - 0.25, Z - 4.22]),
    along.map((x) => -x),
  );
  fbox(out, 'roof', roof, -1.02, 1.02, 7.53, 8.63, -0.89, 0.13, hair[2]);
  const openingFace = facade(
    xy([X - 0.25, Z - 4.36]),
    along.map((x) => -x),
  );
  sash(out, openingFace, 0, 7.67, 1.12, 0.85, tier);
  const a = roof.P(-1.01, 8.59, 0.22),
    b = roof.P(1.01, 8.59, 0.22),
    c = roof.P(0.0, 9.08, 0.22);
  tri(out, 'roof', a, b, c, hair[1]);
  quad4(out, 'roof', a, c, roof.P(0, 9.14, -1.11), roof.P(-1.01, 8.75, -1.11), hair[0]);
  quad4(out, 'roof', c, b, roof.P(1.01, 8.75, -1.11), roof.P(0, 9.14, -1.11), hair[0]);
}
function build(out, tier) {
  elevations(out, tier);
  mansard(out, tier);
  porchAndBalcony(out, tier);
  clockhouse(out, tier);
  rearDormer(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
