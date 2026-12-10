import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { readFileSync } from 'node:fs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  palette,
  face,
  edge,
  panel,
  arch,
  floorSampler,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url))),
  ground = floorSampler(site.groundGrid);
const C = palette({
  wall: 'd3c8a9',
  trim: 'ded8c6',
  ochre: 'b49b6d',
  niche: 'bdac82',
  base: 'b8b4a6',
  wood: '71513a',
  glass: '596768',
  roof: '91654b',
  dark: '444a45',
});
export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  stone: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.9 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.84 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.62 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.9 },
};
const W = 6.24,
  F = 18.92,
  B = -18.92,
  upper = 5.18,
  eave = 10.98;
const b = (o, s, x, y, z, X, Y, Z, c) => box(o, s, [x, y, z], [X, Y, Z], c);
function slab(o, s, w, left, right, low, high, d, c) {
  panel(o, s, w, left, right, low, high, d, c);
}
function line(o, s, w, a, b, width, d, c) {
  const u = b[0] - a[0],
    v = b[1] - a[1],
    l = Math.hypot(u, v),
    dx = ((-v / l) * width) / 2,
    dy = ((u / l) * width) / 2;
  face(
    o,
    s,
    [
      w.p(a[0] + dx, a[1] + dy, d),
      w.p(b[0] + dx, b[1] + dy, d),
      w.p(b[0] - dx, b[1] - dy, d),
      w.p(a[0] - dx, a[1] - dy, d),
    ],
    w.normal,
    c,
  );
}
function oval(o, w, x, y, rx, ry, lod) {
  const n = [8, 10, 18, 24][lod];
  face(
    o,
    'wall',
    Array.from({ length: n }, (_, i) =>
      w.p(
        x + rx * Math.cos((i * 2 * Math.PI) / n),
        y + ry * Math.sin((i * 2 * Math.PI) / n),
        0.025,
      ),
    ),
    w.normal,
    C.niche,
  );
  if (lod > 0)
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * Math.PI) / n,
        A = ((i + 1) * 2 * Math.PI) / n;
      face(
        o,
        'stone',
        [
          w.p(x + rx * Math.cos(a), y + ry * Math.sin(a), 0.08),
          w.p(x + rx * Math.cos(A), y + ry * Math.sin(A), 0.08),
          w.p(x + (rx + 0.085) * Math.cos(A), y + (ry + 0.085) * Math.sin(A), 0.11),
          w.p(x + (rx + 0.085) * Math.cos(a), y + (ry + 0.085) * Math.sin(a), 0.11),
        ],
        w.normal,
        C.trim,
      );
    }
}
function frame(o, w, x, low, high, width, lod, door = false) {
  slab(
    o,
    door ? 'wood' : 'metal',
    w,
    x - width / 2,
    x + width / 2,
    low,
    high,
    0.025,
    door ? C.wood : C.glass,
  );
  if (lod === 0) return;
  for (const u of [x - width / 2, x, x + width / 2])
    slab(o, 'wood', w, u - 0.035, u + 0.035, low, high, 0.07, C.wood);
  for (const y of [low, high, low + (high - low) * 0.52])
    slab(o, 'wood', w, x - width / 2, x + width / 2, y - 0.035, y + 0.035, 0.08, C.wood);
  if (door && lod > 1)
    for (const side of [-1, 1])
      for (let j = 0; j < 4; j++) {
        const yy = low + 0.15 + (j * (high - low - 0.3)) / 4;
        slab(
          o,
          'wood',
          w,
          x + (side * width) / 4 - width * 0.19,
          x + (side * width) / 4 + width * 0.19,
          yy,
          yy + (high - low - 0.3) / 4 - 0.1,
          0.045,
          C.wood.map((v) => v * 0.87),
        );
      }
  if (!door && lod > 1)
    for (let j = 1; j < 4; j++)
      slab(
        o,
        'wood',
        w,
        x - width / 2,
        x + width / 2,
        low + (j * (high - low)) / 4 - 0.015,
        low + (j * (high - low)) / 4 + 0.015,
        0.09,
        C.wood,
      );
}
function pediment(o, w, x, y, width, lod, broken) {
  slab(o, 'stone', w, x - width / 2 - 0.14, x + width / 2 + 0.14, y - 0.11, y + 0.04, 0.16, C.trim);
  const h = 0.55,
    tip = [x, y + h];
  if (!broken) {
    face(
      o,
      'wall',
      [w.p(x - width / 2, y, 0.09), w.p(x + width / 2, y, 0.09), w.p(x, y + h, 0.09)],
      w.normal,
      C.ochre,
    );
    line(o, 'stone', w, [x - width / 2 - 0.1, y + 0.03], tip, 0.1, 0.2, C.trim);
    line(o, 'stone', w, tip, [x + width / 2 + 0.1, y + 0.03], 0.1, 0.2, C.trim);
  } else {
    for (const side of [-1, 1]) {
      const a = [x + (side * width) / 2, y + 0.03],
        q = [x + side * 0.5, y + 0.48];
      line(o, 'stone', w, a, q, 0.1, 0.2, C.trim);
      if (lod > 1)
        line(o, 'stone', w, [a[0], a[1] - 0.12], [q[0], q[1] - 0.12], 0.045, 0.16, C.ochre);
    }
  }
}
function bay(o, w, x, lod, niche, lowerDoor = false, doorLow = 0.48) {
  // Rusticated lower openings and smooth upper order retain the photographed alternation.
  const width = lowerDoor ? 1.62 : 1.5,
    low = lowerDoor ? doorLow : 1.51,
    top = lowerDoor ? 3.47 : 4.32;
  frame(o, w, x, low, top, width, lod, lowerDoor);
  if (lod > 0) {
    for (const side of [-1, 1]) {
      const l = x + (side * width) / 2 + (side < 0 ? -0.28 : 0),
        r = l + 0.28;
      slab(o, 'stone', w, l, r, low - 0.1, top + 0.09, 0.11, C.ochre);
      if (lod > 1)
        for (let y = low + 0.17; y < top; y += 0.39)
          slab(o, 'stone', w, l, r, y, y + 0.028, 0.14, C.base);
    }
    slab(
      o,
      'stone',
      w,
      x - width / 2 - 0.32,
      x + width / 2 + 0.32,
      low - 0.12,
      low + 0.02,
      0.16,
      C.ochre,
    );
    if (lowerDoor) {
      for (let i = -2; i <= 2; i++) {
        const l = x + i * 0.32 - 0.16,
          r = l + 0.32,
          h = 0.33 + (2 - Math.abs(i)) * 0.17;
        face(
          o,
          'stone',
          [
            w.p(l, top, 0.12),
            w.p(r, top, 0.12),
            w.p(r * 1 + (r - x) * 0.08, top + h, 0.12),
            w.p(l + (l - x) * 0.08, top + h, 0.12),
          ],
          w.normal,
          C.ochre,
        );
      }
    } else
      for (let i = -2; i <= 2; i++)
        slab(
          o,
          'stone',
          w,
          x + i * 0.33 - 0.165,
          x + i * 0.33 + 0.165,
          top,
          top + 0.28,
          0.12,
          C.ochre,
        );
  }
  if (niche) {
    arch(
      o,
      w,
      x,
      5.72,
      8.14,
      0.58,
      0.58,
      0.025,
      lod,
      { inner: C.niche, trim: C.trim, width: 0.09 },
      { inner: 'wall', trim: 'stone' },
    );
    pediment(o, w, x, 8.97, 1.85, lod, false);
  } else {
    frame(o, w, x, 5.8, 8.1, 1.42, lod);
    if (lod > 0) {
      for (const side of [-1, 1])
        slab(
          o,
          'stone',
          w,
          x + side * 0.77 - 0.06,
          x + side * 0.77 + 0.06,
          5.69,
          8.29,
          0.12,
          C.trim,
        );
      for (const yy of [5.69, 8.23])
        slab(o, 'stone', w, x - 0.84, x + 0.84, yy, yy + 0.12, 0.17, C.trim);
    }
    pediment(o, w, x, 8.46, 2.05, lod, true);
    oval(o, w, x, 9.2, 0.52, 0.7, lod);
  }
}
function facade(o, w, count, lod, doors = [], floor = 0.48) {
  const spacing = w.length / count;
  for (let i = 0; i < count; i++)
    bay(o, w, (i + 0.5) * spacing, lod, i % 2 === 1, doors.includes(i), floor);
  if (lod > 0)
    for (let i = 0; i <= count; i++) {
      const x = i * spacing;
      for (const dx of [-0.18, 0.18]) {
        const u = Math.max(0.04, Math.min(w.length - 0.21, x + dx - 0.09));
        slab(o, 'wall', w, u, u + 0.18, 5.5, 10.18, 0.1, C.trim);
        slab(o, 'stone', w, u - 0.05, u + 0.23, 5.45, 5.6, 0.16, C.trim);
        for (const [y, d] of [
          [10.06, 0.13],
          [10.19, 0.17],
          [10.31, 0.22],
        ])
          slab(o, 'stone', w, u - 0.08, u + 0.26, y, y + 0.11, d, C.trim);
      }
    }
  for (const [y, Y, d] of [
    [4.93, 5.18, 0.04],
    [5.18, 5.43, 0.12],
    [10.39, 10.56, 0.14],
    [10.61, 10.95, 0.15],
    [10.99, 11.14, 0.3],
  ])
    slab(o, 'stone', w, 0, w.length, y, Y, d, C.trim);
  if (lod > 1) {
    for (let u = 0.2; u < w.length; u += 0.75) {
      slab(o, 'stone', w, u, u + 0.11, 10.64, 10.92, 0.18, C.trim);
      slab(o, 'stone', w, u + 0.17, u + 0.28, 10.64, 10.92, 0.18, C.trim);
    }
    for (const u of [0.16, w.length - 0.69])
      for (let y = 0.15; y < 4.92; y += 0.44)
        slab(o, 'stone', w, u, u + 0.54, y, y + 0.405, 0.13, C.ochre);
  }
}
function build(o, lod) {
  b(o, 'wall', -W, -1.95, B, W, 10.99, F, C.wall);
  // Continuous inset footing reaches the stock slope, without flattening the street.
  b(o, 'stone', -W - 0.018, -1.95, B - 0.018, W + 0.018, 0.82, F + 0.018, C.base);
  const front = edge([-W, F], [W, F], -1),
    rear = edge([W, B], [-W, B], -1),
    left = edge([-W, B], [-W, F], -1),
    right = edge([W, F], [W, B], -1);
  facade(o, front, 3, lod, [1], 1.02);
  facade(o, rear, 3, lod, [1], -1.0);
  facade(o, left, 9, lod, [], 0.02);
  facade(o, right, 9, lod, [4], 0.02);
  // Raised public entrance: three short steps and low accessible approach from the left side.
  b(o, 'stone', -1.0, -0.45, F - 0.02, 1.0, 1.02, F + 0.52, C.base);
  for (let i = 0; i < 3; i++) {
    const z = F + 0.52 + (2 - i) * 0.27;
    b(o, 'stone', -1.0, -0.45, z, 1.0, 0.58 + i * 0.22, z + 0.28, C.base);
  }
  if (lod > 0) {
    const z = F + 0.37,
      a = [-5.7, 0.46, z],
      q = [-1.02, 1.02, z];
    face(
      o,
      'metal',
      [
        [a[0], a[1], z - 0.4],
        [q[0], q[1], z - 0.4],
        [q[0], q[1], z + 0.4],
        [a[0], a[1], z + 0.4],
      ],
      [0, 1, 0],
      C.base,
    );
    for (const side of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        const x = a[0] + ((q[0] - a[0]) * i) / 4,
          y = a[1] + ((q[1] - a[1]) * i) / 4;
        beam(
          o,
          'metal',
          [x, y - 0.02, z + side * 0.4],
          [x, y + 0.92, z + side * 0.4],
          0.028,
          0.028,
          C.dark,
        );
      }
      beam(
        o,
        'metal',
        [a[0], a[1] + 0.92, z + side * 0.4],
        [q[0], q[1] + 0.92, z + side * 0.4],
        0.035,
        0.035,
        C.dark,
      );
    }
  }
  // Side central door has one contained threshold; rear exit follows the lower stock end.
  b(o, 'stone', W - 0.02, -0.3, -0.9, W + 0.35, 0.02, 0.9, C.base);
  b(o, 'stone', -0.87, -1.75, B - 0.28, 0.87, -1.0, B + 0.02, C.base);
  // Shallow hipped terracotta roof: photographed short facades have no masonry gable.
  const y = 11.15,
    h = 13.05,
    w = W + 0.22,
    z0 = B - 0.22,
    z1 = F + 0.22,
    r0 = z0 + w,
    r1 = z1 - w;
  face(
    o,
    'roof',
    [
      [-w, y, z0],
      [0, h, r0],
      [0, h, r1],
      [-w, y, z1],
    ],
    [-1, 1, 0],
    C.roof,
  );
  face(
    o,
    'roof',
    [
      [0, h, r0],
      [w, y, z0],
      [w, y, z1],
      [0, h, r1],
    ],
    [1, 1, 0],
    C.roof,
  );
  face(
    o,
    'roof',
    [
      [-w, y, z0],
      [w, y, z0],
      [0, h, r0],
    ],
    [0, 1, -1],
    C.roof,
  );
  face(
    o,
    'roof',
    [
      [-w, y, z1],
      [0, h, r1],
      [w, y, z1],
    ],
    [0, 1, 1],
    C.roof,
  );
  if (lod > 1) {
    for (let z = z0 + 0.16; z < z1 - 0.08; z += 0.32) {
      const d = Math.min(w, z - z0, z1 - z),
        xx = w - d,
        yy = y + ((h - y) * d) / w + 0.025;
      beam(o, 'roof', [-w, y + 0.025, z], [-xx, yy, z], 0.055, 0.065, C.roof);
      beam(o, 'roof', [xx, yy, z], [w, y + 0.025, z], 0.055, 0.065, C.roof);
      if (xx > 0.05) beam(o, 'roof', [-xx, yy, z], [xx, yy, z], 0.055, 0.065, C.roof);
    }
    beam(o, 'roof', [0, h + 0.05, r0], [0, h + 0.05, r1], 0.18, 0.15, C.roof);
  }
  if (lod > 0)
    for (const side of [-1, 1]) {
      beam(
        o,
        'metal',
        [side * (W + 0.23), 11.1, z0],
        [side * (W + 0.23), 11.1, z1],
        0.1,
        0.1,
        C.dark,
      );
      for (const z of [B + 0.2, F - 0.2])
        beam(
          o,
          'metal',
          [side * (W + 0.12), 11.0, z],
          [side * (W + 0.12), Math.min(0.1, ground([side * (W + 0.12), z]) + 0.03), z],
          0.065,
          0.065,
          C.dark,
        );
    }
  // Discrete iron tether rings along the lower decorated wall, reduced in the distant tiers.
  if (lod > 1) {
    for (const w of [front, rear, right])
      for (let u = 0.85; u < w.length; u += 2.12) {
        const cy = 1.18,
          n = 10;
        for (let i = 0; i < n; i++) {
          const a = (i * 2 * Math.PI) / n,
            A = ((i + 1) * 2 * Math.PI) / n;
          line(
            o,
            'metal',
            w,
            [u + 0.1 * Math.cos(a), cy + 0.14 * Math.sin(a)],
            [u + 0.1 * Math.cos(A), cy + 0.14 * Math.sin(A)],
            0.026,
            0.17,
            C.dark,
          );
        }
        line(o, 'metal', w, [u, cy + 0.1], [u + 0.13, cy + 0.36], 0.04, 0.18, C.dark);
      }
  }
}
export const buildSkyline = (o) => build(o, 0),
  buildDistrict = (o) => build(o, 1),
  buildStreet = (o) => build(o, 2),
  buildCloseup = (o) => build(o, 3),
  buildMaster = buildCloseup;
