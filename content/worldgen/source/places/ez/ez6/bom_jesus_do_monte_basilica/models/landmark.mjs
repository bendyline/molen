import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  gableRoof,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  walls: { slot: 'wall', graph: 'plaster_lime', roughness: 0.97 },
  granite: { slot: 'trim', graph: 'stone_granite', roughness: 0.96 },
  base: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.97 },
  clay: { slot: 'roof', graph: 'tile_flat', roughness: 0.92 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.78, metallic: 0.14 },
  glazing: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Dark chapel glass and shutters',
    roughness: 0.72,
  },
};
const white = rgb('e3ded0'),
  plaster = rgb('d9d5c9'),
  granite = rgb('a69980'),
  mold = rgb('b9aa8c');
const old = rgb('827961'),
  light = rgb('c2b69c'),
  dark = rgb('615e50'),
  bell = rgb('775f44');
const clay = ['995f44', '965d49', 'a2694d', '995e48', '97634e'].map(rgb);
const pane = rgb('657076'),
  door = rgb('624843'),
  iron = rgb('494c46'),
  shade = rgb('3c4140');
const { east, south } = site.axes;
const world = ([x, y, z]) => [east[0] * x + south[0] * z, y, east[1] * x + south[1] * z];
const xz = (x, z) => {
  const [u, , v] = world([x, 0, z]);
  return [u, v];
};
const rect = (x0, x1, z0, z1) =>
  [
    [x0, z0],
    [x0, z1],
    [x1, z1],
    [x1, z0],
  ].map(([x, z]) => xz(x, z));
const slab = (o, s, r, a, b, c) => extrude(withFootprintCaps(o), s, r, a, b, c, { bottom: true });
const box = (o, s, f, u, v, a, b, d, e, c) => fbox(o, s, f, u, v, a, b, d, e, c, { bottom: true });
const face = (x0, z0, x1, z1) => wallFace(xz(x0, z0), xz(x1, z1));
const panel = (o, s, f, a, b, c, d, e, t) =>
  quad4(o, s, f.P(a, c, e), f.P(b, c, e), f.P(b, d, e), f.P(a, d, e), t);
const mix = (a, b, t) => a + (b - a) * t;
const ground = site.deck,
  west = site.stairs.front,
  F = face(west, -12.286, west, 11.868);

function plinth(out, level) {
  slab(out, 'base', site.outline, -1.6, ground, granite);
  const mid = F.length * 0.5,
    half = site.stairs.width * 0.5,
    run = west - site.stairs.toe;
  const toe = site.stairs.grade - site.terrainDatum,
    count = [3, 5, 8, 8][level];
  for (let i = 0; i < count; i++) {
    const a = run * (1 - i / count),
      b = run * (1 - (i + 1) / count) - 0.02,
      y = mix(toe, ground, (i + 1) / count);
    box(out, 'base', F, mid - half, mid + half, toe - 0.076, y, b, a, i % 3 === 1 ? mold : granite);
  }
}

function windows(out, f, u, y, w, h, level, head = 'flat', color = pane) {
  opening(out, f, u, y, w, h, {
    head,
    glassSlot: 'glazing',
    frameSlot: 'granite',
    glass: color,
    frame: mold,
    frameWidth: level < 2 ? 0.0 : 0.12,
    frameDepth: 0.16,
    sill: level > 0,
    mullions: level > 1 && color === pane ? (w < 1.5 ? 1 : 2) : 0,
    transoms: level > 2 && color === pane ? 3 : 0,
    mullionColor: old,
    d: 0.031,
  });
  if (level < 2 || head !== 'flat') return;
  panel(
    out,
    'granite',
    f,
    u - w / 2 - 0.21,
    u + w / 2 + 0.21,
    y + h + 0.11,
    y + h + 0.26,
    0.166,
    mold,
  );
}

function sideDetail(out, f, level, lo, hi) {
  if (level === 0) return;
  const n = Math.max(2, Math.floor(f.length / 5.08)),
    bay = f.length / n;
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) * bay;
    windows(out, f, u, lo, Math.min(1.54, bay * 0.45), 2.51, level);
    windows(out, f, u, lo + 4.61, Math.min(1.48, bay * 0.44), 2.4, level);
  }
  for (let i = 0; i <= n; i++) {
    const u = i * bay;
    box(
      out,
      'granite',
      f,
      u - 0.114,
      u + 0.114,
      0.37,
      hi - 0.26,
      -0.012,
      0.18,
      i % 2 ? granite : old,
    );
    if (level > 1)
      for (let y = 1.55; y < hi - 1; y += 1.9)
        box(out, 'granite', f, u - 0.18, u + 0.18, y, y + 0.21, -0.022, 0.23, granite);
  }
  box(out, 'granite', f, -0.14, f.length + 0.13, hi - 0.61, hi + 0.03, -0.02, 0.23, mold);
}

function rosette(out, f, u, y, r, level) {
  const n = level === 0 ? 8 : level === 3 ? 20 : 12;
  const P = (i, s, d) =>
    f.P(u + s * Math.cos((i * 2 * Math.PI) / n), y + s * Math.sin((i * 2 * Math.PI) / n), d);
  for (let i = 0; i < n; i++) {
    tri(out, 'glazing', f.P(u, y, 0.041), P(i, r, 0.041), P(i + 1, r, 0.041), shade);
    quad4(
      out,
      'granite',
      P(i, r * 0.92, 0.083),
      P(i, r * 1.17, 0.083),
      P(i + 1, r * 1.17, 0.083),
      P(i + 1, r * 0.92, 0.083),
      mold,
    );
  }
  if (level >= 2)
    for (let i = 0; i < n; i += Math.floor(n / 4))
      beam(out, 'granite', f.P(u, y, 0.097), P(i, r, 0.097), 0.055, 0.066, mold);
}

function facadeFront(out, level) {
  const yE = 16.34,
    ridge = 19.53,
    w = 5.96,
    c = F.length / 2;
  slab(out, 'walls', rect(west, -21.18, -5.96, 5.64), ground, yE, white);
  box(out, 'granite', F, 0, F.length, 0.38, 0.88, -0.018, 0.19, old);
  windows(out, F, c, ground + 0.12, 3.55, 5.39, level, 'flat', door);
  if (level >= 2) {
    panel(out, 'glazing', F, c - 0.036, c + 0.036, ground + 0.14, 5.74, 0.044, shade);
    for (const sign of [-1, 1]) {
      const u = c + sign * 1.87;
      box(out, 'granite', F, u - 0.17, u + 0.17, ground + 0.17, 5.98, 0.015, 0.23, mold);
    }
    box(out, 'granite', F, c - 2.12, c + 2.12, 5.76, 6.02, 0.016, 0.37, mold);
  }
  for (const z of [-3.81, 3.81]) {
    windows(out, F, c + z, 2.3, 1.61, 3.55, level, 'round', shade);
    if (level >= 1) {
      const p = F.P(c + z, 2.31, 0.147);
      statue(out, [p[0], p[2]], 2.32, 2.28, level);
    }
    if (level >= 2) {
      const u = c + z;
      const p = [F.P(u - 1.16, 6.03, 0.29), F.P(u + 1.16, 6.03, 0.29), F.P(u, 6.77, 0.28)];
      tri(out, 'granite', ...p, granite);
      beamPath(out, 'granite', [p[0], p[2], p[1]], 0.123, 0.166, mold);
      box(out, 'granite', F, u - 1.11, u + 1.11, 5.93, 6.09, 0.01, 0.33, mold);
    }
  }
  for (const z of [-3.72, 0, 3.71])
    windows(out, F, c + z, 10.23, z === 0 ? 2.08 : 1.55, z === 0 ? 3.86 : 3.34, level, 'round');
  const triangle = [F.P(c - w, yE, 0.022), F.P(c + w, yE, 0.022), F.P(c, ridge, 0.022)];
  tri(out, 'granite', ...triangle, granite);
  const inside = [
    F.P(c - w + 0.88, yE + 0.28, 0.038),
    F.P(c + w - 0.88, yE + 0.28, 0.038),
    F.P(c, ridge - 0.48, 0.038),
  ];
  tri(out, 'walls', ...inside, white);
  if (level === 0) return;
  beamPath(
    out,
    'granite',
    [triangle[0], triangle[2], triangle[1]].map(([x, y, z]) => [x, y + 0.07, z]),
    0.32,
    0.38,
    mold,
  );
  for (const [j, u] of [c - 6.17, c - 2.28, c + 2.28, c + 6.13].entries()) {
    for (const [a, b, width] of [
      [0.54, 7.85, 0.88],
      [8.18, 15.9, 0.69],
    ]) {
      box(out, 'granite', F, u - width * 0.33, u + width * 0.33, a, b, -0.026, 0.24, granite);
      box(out, 'granite', F, u - width * 0.61, u + width * 0.61, a, a + 0.37, -0.038, 0.39, mold);
      box(
        out,
        'granite',
        F,
        u - width * 0.68,
        u + width * 0.68,
        b - 0.36,
        b + 0.105,
        -0.045,
        0.47,
        mold,
      );
    }
    if (level > 1) {
      const p = F.P(u, 8.16, 0.51);
      statue(out, [p[0], p[2]], 8.38, 2.08 + (j % 2) * 0.25, level);
    }
  }
  for (const [y, w] of [
    [7.85, 0.38],
    [8.27, 0.16],
    [15.87, 0.45],
    [16.31, 0.19],
  ])
    box(out, 'granite', F, 0.019, F.length - 0.008, y, y + w, -0.028, 0.49, mold);
  if (level >= 2) {
    rosette(out, F, c, 16.66, 0.51, level);
    const n = 32;
    for (let i = 1; i < n; i++) {
      const m = mix(c - 5.86, c + 5.86, i / n);
      box(out, 'granite', F, m - 0.045, m + 0.045, 8.22, 9.03, 0.37, 0.54, mold);
    }
    box(out, 'granite', F, c - 5.98, c + 5.98, 8.99, 9.12, 0.31, 0.6, mold);
  }
  cross(out, [-27.09, ridge, 0], 0.68, 1.28);
}

function statue(out, center, y, h, level) {
  const prof = [
    [0, 0.145],
    [0.12, 0.17],
    [0.44, 0.125],
    [0.62, 0.094],
    [0.71, 0.114],
    [0.795, 0.058],
    [0.9, 0.053],
    [1, 0],
  ];
  const sides = level === 3 ? 12 : 7;
  lathe(
    out,
    'granite',
    center,
    prof.map(([t, r]) => [y + t * h, h * r, h * r * 0.79]),
    sides,
    light,
  );
  if (level < 2) return;
  for (const s of [-1, 1]) {
    beamPath(
      out,
      'granite',
      [
        [center[0] + s * 0.205, y + h * 0.67, center[1]],
        [center[0] + s * 0.31, y + h * 0.48, center[1] - 0.08],
        [center[0] + s * 0.224, y + h * 0.54, center[1] - 0.21],
      ],
      0.16,
      0.14,
      mold,
    );
  }
}

function cross(out, [x, y, z], w, h) {
  beam(out, 'bronze', world([x, y, z]), world([x, y + h, z]), 0.065, 0.063, iron);
  beam(
    out,
    'bronze',
    world([x, y + h * 0.68, z - w]),
    world([x, y + h * 0.68, z + w]),
    0.057,
    0.058,
    iron,
  );
}

function bellWall(out, f, level) {
  const y = 19.02,
    spring = 23.03,
    top = 26.2,
    c = f.length * 0.5,
    radius = 1.46;
  const hole = roundArch(radius, level === 0 ? 2 : level === 1 ? 5 : 12).map(([x, h]) => [
    c + x,
    spring + h,
  ]);
  for (const [a, b] of [
    [0, c - radius],
    [c + radius, f.length],
  ])
    box(out, 'granite', f, a, b, y, top, -0.39, 0, granite);
  box(out, 'granite', f, c - radius, c + radius, y, y + 0.89, -0.39, 0.015, granite);
  for (let i = 0; i < hole.length - 1; i++) {
    const [a, b] = hole[i],
      [c, d] = hole[i + 1];
    quad4(out, 'granite', f.P(a, b, 0), f.P(c, d, 0), f.P(c, top, 0), f.P(a, top, 0), granite);
    quad4(out, 'granite', f.P(c, d, 0), f.P(a, b, 0), f.P(a, b, -0.43), f.P(c, d, -0.43), old);
    if (level > 1)
      quad4(
        out,
        'granite',
        f.P(a, b, 0.13),
        f.P(c, d, 0.13),
        f.P(c, d + 0.17, 0.088),
        f.P(a, b + 0.17, 0.088),
        mold,
      );
  }
  if (level === 0) return;
  for (const a of [0.27, f.length - 0.27])
    box(out, 'granite', f, a - 0.2, a + 0.2, 19.1, 25.9, -0.035, 0.21, light);
  box(out, 'granite', f, 0.09, f.length - 0.09, 25.5, 25.83, -0.015, 0.28, mold);
  box(out, 'granite', f, 0.03, f.length - 0.03, 19.78, 20.02, -0.013, 0.2, mold);
}

function bellTower(out, z, level) {
  const x = -24.31,
    r = 3.23,
    ring = rect(x - r, x + r, z - r, z + r);
  slab(out, 'walls', ring, ground, 19.04, plaster);
  const faces = ring.map((p, i) => wallFace(p, ring[(i + 1) % ring.length]));
  for (const f of faces) bellWall(out, f, level);
  const sideF = faces[0];
  for (const [y, h, w] of [
    [2.24, 3.58, 1.51],
    [10.27, 3.38, 1.52],
    [16.16, 1.37, 1.64],
  ])
    windows(out, sideF, sideF.length / 2, y, w, h, level);
  const center = xz(x, z);
  if (level === 0) {
    lathe(
      out,
      'granite',
      center,
      [
        [26.17, 3.7, 3.7],
        [27.2, 3.05, 3.05],
        [29.9, 1.78, 1.78],
        [31.2, 0.79, 0.79],
        [33.16, 0, 0],
      ],
      6,
      granite,
      { rotation: Math.PI / 8 },
    );
    return;
  }
  for (const f of level === 1 ? faces.slice(0, 1) : faces)
    for (const [a, b] of [
      [ground, 7.8],
      [8.19, 15.94],
      [16.24, 18.95],
    ])
      for (const u of [0.22, f.length - 0.23])
        box(out, 'granite', f, u - 0.21, u + 0.21, a, b, -0.042, 0.21, granite);
  for (const [y, t, e] of [
    [15.94, 16.25, 0.33],
    [18.81, 19.1, 0.23],
    [26.01, 26.32, 0.42],
    [26.34, 26.57, 0.28],
  ]) {
    const m = r + e;
    slab(out, 'granite', rect(x - m, x + m, z - m, z + m), y, t, mold);
  }
  const crown = [
    [26.52, 3.49],
    [27.02, 3.29],
    [27.58, 2.78],
    [28.04, 2.61],
    [28.58, 2.49],
    [29.3, 2.03],
    [29.85, 1.28],
    [30.41, 1.13],
    [30.77, 0.71],
    [31.43, 0.55],
    [32.44, 0],
  ];
  lathe(
    out,
    'granite',
    center,
    crown.map(([y, r]) => [y, r, r]),
    [8, 8, 12, 24][level],
    granite,
    { rotation: Math.PI / 8 },
  );
  cross(out, [x, 32.41, z], 0.32, 1.01);
  const bellProfile = [
    [21.38, 1],
    [21.49, 1.0],
    [21.9, 0.76],
    [22.28, 0.61],
    [22.83, 0.55],
    [23.14, 0.35],
    [23.25, 0.3],
  ];
  lathe(
    out,
    'bronze',
    center,
    bellProfile.map(([a, r]) => [a, r, r]),
    level === 3 ? 18 : level === 2 ? 10 : 6,
    bell,
    { capBottom: false },
  );
  beam(
    out,
    'bronze',
    [center[0], 22.87, center[1]],
    [center[0], 25.44, center[1]],
    0.115,
    0.13,
    iron,
  );
  for (const dx of level === 1 ? [-2.63] : [-2.63, 2.63])
    for (const dz of [-2.62, 2.62]) urn(out, xz(x + dx, z + dz), 26.66, 2.35, level);
}

function urn(out, center, y, h, level) {
  const profile = [
    [0, 0.29],
    [0.2, 0.27],
    [0.22, 0.103],
    [0.34, 0.126],
    [0.42, 0.19],
    [0.53, 0.24],
    [0.67, 0.16],
    [0.79, 0.074],
    [1, 0],
  ];
  lathe(
    out,
    'granite',
    center,
    profile.map(([a, b]) => [y + h * a, h * b, h * b]),
    level === 3 ? 12 : 6,
    mold,
  );
}

function roof(out, a, b, width, yE, ridge, level) {
  gableRoof(out, 'clay', xz(a[0], a[1]), xz(b[0], b[1]), width, yE, ridge, clay[0], {
    overhang: 0.23,
    endSlot: 'walls',
    endColor: plaster,
  });
  if (level >= 1)
    beam(
      out,
      'granite',
      world([a[0], ridge + 0.05, a[1]]),
      world([b[0], ridge + 0.05, b[1]]),
      0.205,
      0.175,
      mold,
    );
  if (level < 2) return;
  const [dx, dz] = [b[0] - a[0], b[1] - a[1]],
    len = Math.hypot(dx, dz),
    wx = -dz / len,
    wz = dx / len;
  const count = Math.ceil(len / (level === 3 ? 0.34 : 0.94));
  for (let i = 0; i <= count; i++) {
    const f = i / count,
      x = mix(a[0], b[0], f),
      z = mix(a[1], b[1], f);
    for (const sign of [-1, 1]) {
      const t = width * 0.5 * sign;
      beam(
        out,
        'clay',
        world([x + wx * t, yE + 0.033, z + wz * t]),
        world([x, ridge + 0.033, z]),
        0.071,
        0.07,
        clay[(i + 2) % clay.length],
      );
    }
  }
}

function drum(out, level) {
  const ctr = xz(2.46, 0.12),
    n = 8,
    r = 6.8;
  const ring = outwardRing(
    Array.from({ length: n }, (_, i) =>
      xz(
        2.46 + r * Math.cos(((i + 0.5) * Math.PI) / 4),
        0.12 + r * Math.sin(((i + 0.5) * Math.PI) / 4),
      ),
    ),
  );
  slab(out, 'granite', ring, 15.38, 23.38, granite);
  const cap = [
    [23.31, 7.06],
    [23.63, 7.16],
    [25.67, 1.7],
    [26.16, 0],
  ];
  lathe(
    out,
    'clay',
    ctr,
    cap.map(([y, r]) => [y, r, r]),
    8,
    clay[2],
    { rotation: Math.atan2(east[1], east[0]) + Math.PI / 8 },
  );
  if (level === 0) return;
  for (const [i, p] of ring.entries()) {
    const f = wallFace(p, ring[(i + 1) % n]),
      u = f.length * 0.5;
    if (i % 2 === 0) rosette(out, f, u, 20.34, 1.03, level);
    else windows(out, f, u, 18.63, 1.42, 2.95, level, 'round');
    if (level >= 2)
      for (const a of [0.16, f.length - 0.16])
        box(out, 'granite', f, a - 0.09, a + 0.09, 17.16, 23.48, -0.015, 0.22, mold);
    if (level >= 2) urn(out, p, 23.38, 1.71, level);
  }
  urn(out, ctr, 25.78, 2.05, level);
}

function body(out, level) {
  slab(out, 'walls', site.outline, ground, 6.62, white);
  slab(out, 'walls', rect(west, 8.32, -11.93, 11.97), ground, 13.43, white);
  const n = site.footprint.slice(17, 24).map(([x, z]) => xz(x, z));
  const s = site.footprint.slice(8, 15).map(([x, z]) => xz(x, z));
  slab(out, 'walls', outwardRing([...n, xz(8.32, -9.1), xz(-2.23, -9.1)]), ground, 12.64, white);
  slab(out, 'walls', outwardRing([...s, xz(-2.23, 9.1), xz(8.32, 9.1)]), ground, 12.64, white);
  const apse = site.footprint.slice(0, 8).map(([x, z]) => xz(x, z));
  slab(out, 'walls', outwardRing(apse), ground, 11.43, white);
  for (const f of [face(8.31, -11.93, west, -11.93), face(west, 11.97, 8.31, 11.97)])
    sideDetail(out, f, level, 3.15, 13.47);
  for (const f of [
    face(-1.92, 16.96, 5.1, 16.96),
    face(5.02, -16.67, -1.61, -16.67),
    face(8.34, 7.16, 24.82, 7.16),
    face(24.82, -6.86, 8.34, -6.86),
  ])
    sideDetail(out, f, level, 2.36, 11.68);
  roof(out, [west + 0.2, 0.03], [8.48, 0.11], 23.86, 13.48, 17.89, level);
  roof(out, [3.04, -16.54], [3.07, 16.92], 10.52, 12.6, 17.05, level);
  roof(out, [8.16, 0.14], [27.39, 0.14], 13.73, 11.49, 14.38, level);
  if (level > 1) {
    for (const [x, z] of [
      [-0.82, -16.41],
      [7.05, -14.55],
      [-0.66, 16.71],
      [7.07, 14.27],
      [25.23, -5.9],
      [25.27, 5.96],
    ])
      urn(out, xz(x, z), 12.14, 1.36, level);
  }
}

function build(out, level) {
  plinth(out, level);
  body(out, level);
  facadeFront(out, level);
  bellTower(out, -8.83, level);
  bellTower(out, 8.58, level);
  drum(out, level);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
