import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import {
  beam,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  palette,
  face,
  ring,
  arch,
  plane,
  edge,
  panel,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
const C = palette({
  wall: 'cec1a6',
  trim: 'dfd7c6',
  base: 'afa48e',
  white: 'e9ece4',
  glass: '33464c',
  copper: '62a18c',
  upper: '71605c',
  dark: '3e4846',
  statue: 'a29c89',
  gold: 'b9a26b',
});
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.88 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.8 },
  metal: { slot: 'roof', graph: 'metal_painted', roughness: 0.72 },
  glass: { slot: 'trim', graph: 'metal_painted', roughness: 0.35 },
};
const W = 9.64,
  F = 5.94,
  B = -5.96,
  Y = 1.53,
  E = 9.78;
const b = (o, s, x, y, z, X, Y, Z, c) => box(o, s, [x, y, z], [X, Y, Z], c),
  front = (o, s, x, X, y, Y, z, c) =>
    face(
      o,
      s,
      [
        [x, y, z],
        [X, y, z],
        [X, Y, z],
        [x, Y, z],
      ],
      [0, 0, 1],
      c,
    );
function extrusion(o, slot, p, z, Z, c) {
  const t = earcut(p.flat());
  for (let i = 0; i < t.length; i += 3)
    for (const [d, n] of [
      [z, -1],
      [Z, 1],
    ])
      face(
        o,
        slot,
        t.slice(i, i + 3).map((k) => [p[k][0], p[k][1], d]),
        [0, 0, n],
        c,
      );
  for (let i = 0; i < p.length; i++) {
    const a = p[i],
      q = p[(i + 1) % p.length];
    face(
      o,
      slot,
      [
        [...a, z],
        [...q, z],
        [...q, Z],
        [...a, Z],
      ],
      [q[1] - a[1], a[0] - q[0], 0],
      c,
    );
  }
}
function arc(o, slot, x, y, z, r, ry, t, n, c, start = 0, end = Math.PI) {
  for (let i = 0; i < n; i++) {
    const a = start + ((end - start) * i) / n,
      A = start + ((end - start) * (i + 1)) / n,
      p = (u, R, H) => [x + R * Math.cos(u), y + H * Math.sin(u), z];
    face(
      o,
      slot,
      [p(a, r, ry), p(A, r, ry), p(A, r + t, ry + t), p(a, r + t, ry + t)],
      [0, 0, 1],
      c,
    );
  }
}
function disk(o, slot, x, y, z, rx, ry, n, c) {
  face(
    o,
    slot,
    Array.from({ length: n }, (_, i) => [
      x + rx * Math.cos((i * 2 * Math.PI) / n),
      y + ry * Math.sin((i * 2 * Math.PI) / n),
      z,
    ]),
    [0, 0, 1],
    c,
  );
}
function win(
  o,
  w,
  x,
  y,
  width,
  height,
  lod,
  { c = C.white, shutter = false, ornate = false } = {},
) {
  panel(
    o,
    shutter ? 'wood' : 'glass',
    w,
    x - width / 2,
    x + width / 2,
    y,
    y + height,
    0.025,
    shutter ? c : C.glass,
  );
  if (lod === 0) return;
  for (const X of [x - width / 2 - 0.1, x + width / 2])
    panel(o, 'stone', w, X, X + 0.1, y - 0.08, y + height + 0.1, 0.045, C.trim);
  for (const yy of [y - 0.1, y + height])
    panel(o, 'stone', w, x - width / 2 - 0.13, x + width / 2 + 0.13, yy, yy + 0.11, 0.06, C.trim);
  for (const X of [x - width / 2, x, x + width / 2])
    panel(o, 'wood', w, X - 0.035, X + 0.035, y, y + height, 0.08, c);
  for (const yy of [y, y + height * 0.56, y + height])
    panel(o, 'wood', w, x - width / 2, x + width / 2, yy - 0.035, yy + 0.035, 0.09, c);
  if (lod > 1 && !shutter) {
    for (const X of [x - width / 4, x + width / 4])
      panel(o, 'wood', w, X - 0.018, X + 0.018, y, y + height, 0.1, c);
    for (let i = 1; i < 6; i++) {
      const yy = y + (height * i) / 6;
      panel(o, 'wood', w, x - width / 2, x + width / 2, yy - 0.018, yy + 0.018, 0.1, c);
    }
  }
  if (ornate) {
    panel(
      o,
      'stone',
      w,
      x - width / 2 - 0.3,
      x + width / 2 + 0.3,
      y + height + 0.3,
      y + height + 0.44,
      0.2,
      C.trim,
    );
    if (lod > 1) {
      for (const s of [-1, 1])
        panel(
          o,
          'stone',
          w,
          x + s * (width / 2 + 0.17) - 0.07,
          x + s * (width / 2 + 0.17) + 0.07,
          y + height + 0.12,
          y + height + 0.34,
          0.17,
          C.wall,
        );
    }
  }
}
function balustrade(o, left, right, y, z, h, lod, slot = 'stone', color = C.trim) {
  b(o, slot, left, y - 0.1, z - 0.13, right, y, z + 0.13, color);
  b(o, slot, left, y + h, z - 0.16, right, y + h + 0.12, z + 0.16, color);
  if (lod === 0) return;
  const count = Math.ceil((right - left) / 0.33);
  for (let i = 0; i < count; i++) {
    const x = left + ((i + 0.5) * (right - left)) / count;
    if (lod === 1) front(o, slot, x - 0.055, x + 0.055, y, y + h, z, color);
    else
      ring(
        o,
        slot,
        [x, z],
        [
          [y, 0.065],
          [y + 0.12, 0.1],
          [y + h * 0.52, 0.045],
          [y + h * 0.83, 0.09],
          [y + h, 0.06],
        ],
        6,
        color,
      );
  }
}
function statue(o, x, y, z, lod, raised = false) {
  if (lod < 2) return;
  const c = C.statue;
  ring(
    o,
    'stone',
    [x, z],
    [
      [y, 0.2],
      [y + 0.13, 0.23],
      [y + 0.9, 0.28],
      [y + 1.25, 0.2],
    ],
    6,
    c,
  );
  sphere(o, 'stone', [x, y + 1.5, z], [0.17, 0.21, 0.16], c, 8, 5);
  for (const side of [-1, 1]) {
    beam(
      o,
      'stone',
      [x + side * 0.11, y + 0.1, z],
      [x + side * 0.13, y - 0.22, z + 0.1],
      0.13,
      0.12,
      c,
    );
    beam(
      o,
      'stone',
      [x + side * 0.2, y + 1.13, z],
      [x + side * 0.48, y + (raised && side > 0 ? 1.7 : 0.75), z + 0.04],
      0.13,
      0.13,
      c,
    );
  }
  b(o, 'stone', x - 0.28, y - 0.32, z - 0.25, x + 0.28, y - 0.22, z + 0.24, c);
}
function archDoor(o, x, z, lod, upper = false) {
  const base = upper ? 5.3 : Y,
    spring = upper ? 7.65 : 3.7,
    rx = upper ? 0.78 : 0.91,
    ry = upper ? 0.85 : 0.91;
  arch(
    o,
    plane(z, 1),
    x,
    base,
    spring,
    rx,
    ry,
    0,
    lod,
    { inner: upper ? C.glass : C.white, trim: C.trim, width: 0.17 },
    { inner: upper ? 'glass' : 'wood', trim: 'stone' },
  );
  if (lod > 0) {
    front(o, 'wood', x - 0.035, x + 0.035, base, spring, z + 0.1, C.white);
    if (upper) {
      for (const X of [x - rx, x + rx])
        front(o, 'wood', X - 0.03, X + 0.03, base, spring, z + 0.11, C.white);
      front(o, 'wood', x - rx, x + rx, 6.5, 6.57, z + 0.12, C.white);
      for (let i = 0; i <= 6; i++) {
        const a = (i * Math.PI) / 6;
        beam(
          o,
          'wood',
          [x, spring, z + 0.11],
          [x + rx * Math.cos(a), spring + ry * Math.sin(a), z + 0.11],
          0.035,
          0.03,
          C.white,
        );
      }
    } else
      for (const s of [-1, 1]) {
        const X = x + s * 0.44;
        for (const yy of [base + 0.22, base + 1.23])
          front(o, 'wood', X - 0.3, X + 0.3, yy, yy + 0.92, z + 0.04, C.trim);
      }
  }
}
function pediment(o, x, lod) {
  const width = 3.12,
    y = 10.0,
    n = [5, 8, 16, 20][lod],
    p = Array.from({ length: n + 1 }, (_, i) => [
      x + width * Math.cos((i * Math.PI) / n),
      y + 1.63 * Math.sin((i * Math.PI) / n),
    ]);
  extrusion(o, 'stone', p, F - 0.2, F + 0.34, C.trim);
  arc(o, 'stone', x, y, F + 0.38, width, 1.63, 0.16, n, C.base);
  b(o, 'stone', x - width - 0.2, y - 0.14, F - 0.2, x + width + 0.2, y + 0.04, F + 0.55, C.trim);
  if (lod > 0) {
    disk(o, 'stone', x, y + 0.66, F + 0.39, 0.43, 0.54, 12, C.wall);
    arc(o, 'stone', x, y + 0.66, F + 0.43, 0.46, 0.57, 0.07, 12, C.trim, 0, 2 * Math.PI);
    b(o, 'stone', x - 0.26, y + 1.2, F + 0.42, x + 0.26, y + 1.38, F + 0.56, C.gold);
    for (const side of [-1, 1])
      for (let j = 0; j < (lod > 1 ? 5 : 2); j++) {
        const X = x + side * (0.65 + j * 0.26),
          Y = y + 0.48 + 0.12 * Math.sin(j * 0.8);
        disk(o, 'stone', X, Y, F + 0.42, 0.11, 0.09, 6, C.base);
      }
  }
  if (lod > 1) for (const side of [-1, 1]) statue(o, x + side * 2.15, y + 1.2, F - 0.25, lod, true);
}
function hipped(o, wx, wz, y, xx, zz, Y, color) {
  face(
    o,
    'metal',
    [
      [-wx, y, wz],
      [wx, y, wz],
      [xx, Y, zz],
      [-xx, Y, zz],
    ],
    [0, 1, 1],
    color,
  );
  face(
    o,
    'metal',
    [
      [wx, y, -wz],
      [-wx, y, -wz],
      [-xx, Y, -zz],
      [xx, Y, -zz],
    ],
    [0, 1, -1],
    color,
  );
  face(
    o,
    'metal',
    [
      [-wx, y, -wz],
      [-wx, y, wz],
      [-xx, Y, zz],
      [-xx, Y, -zz],
    ],
    [-1, 1, 0],
    color,
  );
  face(
    o,
    'metal',
    [
      [wx, y, wz],
      [wx, y, -wz],
      [xx, Y, -zz],
      [xx, Y, zz],
    ],
    [1, 1, 0],
    color,
  );
}
function dormer(o, x, z, lod) {
  b(o, 'metal', x - 0.67, 10.1, z - 0.9, x + 0.67, 12.22, z, C.copper);
  arch(
    o,
    plane(z + 0.02, 1),
    x,
    10.27,
    11.83,
    0.48,
    0.29,
    0,
    lod,
    { inner: C.glass, trim: C.copper, width: 0.16 },
    { inner: 'glass', trim: 'metal' },
  );
  if (lod > 0) {
    for (const X of [x - 0.48, x, x + 0.48])
      front(o, 'wood', X - 0.025, X + 0.025, 10.29, 11.95, z + 0.13, C.white);
    for (const yy of [10.32, 10.8, 11.3, 11.82])
      front(o, 'wood', x - 0.48, x + 0.48, yy, yy + 0.04, z + 0.14, C.white);
    arc(o, 'metal', x, 11.83, z + 0.17, 0.64, 0.46, 0.09, 10, C.copper);
  }
  face(
    o,
    'metal',
    [
      [x - 0.82, 12.23, z + 0.05],
      [x + 0.82, 12.23, z + 0.05],
      [x + 0.65, 12.45, z - 0.9],
      [x - 0.65, 12.45, z - 0.9],
    ],
    [0, 1, 0],
    C.copper,
  );
}
function build(o, lod) {
  // Complete stock owner's rectangle, with the photograph-signed western central recess.
  b(o, 'stone', -W, -0.55, B, W, E, 5.48, C.wall);
  b(o, 'stone', -W, -0.55, 5.48, -3.55, E, F, C.wall);
  b(o, 'stone', 3.55, -0.55, 5.48, W, E, F, C.wall);
  b(o, 'stone', -W, -0.55, B, W, 1.18, 5.49, C.base);
  // Only the directly attached entrance flight; the broad lower formal terrace remains separate.
  b(o, 'stone', -3.48, -0.45, 5.44, 3.48, Y, 6.65, C.trim);
  for (let i = 0; i < 9; i++) {
    const z = 6.65 + (8 - i) * 0.29,
      top = Y - (8 - i) * 0.17;
    b(o, 'stone', -4.5, -0.45, z, 4.5, top, z + 0.3, C.base);
  }
  for (const side of [-1, 1]) {
    b(
      o,
      'stone',
      side < 0 ? -4.72 : 4.5,
      -0.45,
      6.5,
      side < 0 ? -4.5 : 4.72,
      Y + 0.05,
      6.98,
      C.trim,
    );
  }
  const fw = plane(F + 0.01, 1),
    cw = plane(5.49, 1),
    rear = plane(B - 0.02, -1);
  for (const side of [-1, 1]) {
    const x = side * 6.62;
    win(o, fw, x, 1.9, 1.48, 2.2, lod);
    win(o, fw, x, 5.76, 1.72, 2.8, lod, { ornate: true });
    win(o, fw, x, 0.18, 0.62, 0.71, lod);
  }
  archDoor(o, 0, 5.5, lod);
  archDoor(o, 0, 5.5, lod, true);
  for (const x of [-2.45, 2.45]) {
    win(o, cw, x, 1.91, 1.13, 2.1, lod, { shutter: true });
    arch(
      o,
      plane(5.515, 1),
      x,
      5.28,
      7.41,
      0.63,
      0.66,
      0,
      lod,
      { inner: C.base, trim: C.trim, width: 0.13 },
      { inner: 'stone', trim: 'stone' },
    );
    statue(o, x, 5.53, 5.64, lod);
  }
  // Molded horizontal order, recessed rustication and paired upper columns.
  for (const [y, Yy, d] of lod === 0
    ? [
        [1.19, 1.33, 0.11],
        [5.13, 5.28, 0.34],
        [9.57, 9.8, 0.44],
      ]
    : [
        [1.19, 1.33, 0.11],
        [4.61, 4.76, 0.15],
        [4.82, 5.1, 0.24],
        [5.13, 5.28, 0.34],
        [8.96, 9.14, 0.16],
        [9.28, 9.46, 0.28],
        [9.57, 9.8, 0.44],
      ]) {
    b(o, 'stone', -W - 0.08, y, B - 0.1, W + 0.08, Yy, 5.49 + d, C.trim);
    for (const [l, r] of [
      [-W, -3.55],
      [3.55, W],
    ])
      b(o, 'stone', l, y, 5.49, r, Yy, F + d, C.trim);
  }
  // Above blocks are bands only; windows sit clear of them.
  if (lod > 0)
    for (let y = 1.65; y < 4.6; y += 0.39) {
      for (const [l, r] of [
        [-W, -3.55],
        [3.55, W],
      ])
        front(o, 'stone', l, r, y, y + 0.025, F + 0.025, C.base);
      front(o, 'stone', -3.55, 3.55, y, y + 0.025, 5.505, C.base);
      for (const s of [-1, 1]) {
        const w = edge([s * W, F], [s * W, B], s > 0 ? -1 : 1);
        panel(o, 'stone', w, 0, w.length, y, y + 0.025, 0.025, C.base);
      }
    }
  for (const x of lod === 0
    ? [-9.13, -4.03, 4.03, 9.13]
    : [-9.13, -8.7, -4.46, -4.03, 4.03, 4.46, 8.7, 9.13]) {
    if (lod < 2) b(o, 'stone', x - 0.11, 5.29, F + 0.02, x + 0.11, 8.94, F + 0.19, C.trim);
    else {
      ring(
        o,
        'stone',
        [x, F + 0.1],
        [
          [5.31, 0.17],
          [5.48, 0.2],
          [5.6, 0.14],
          [8.63, 0.12],
          [8.82, 0.2],
        ],
        8,
        C.trim,
      );
      b(o, 'stone', x - 0.24, 8.8, F - 0.05, x + 0.24, 8.99, F + 0.37, C.trim);
    }
  }
  for (const x of lod === 0 ? [] : [-3.35, -1.2, 1.2, 3.35]) {
    b(o, 'stone', x - 0.1, 5.3, 5.49, x + 0.1, 8.97, 5.66, C.trim);
    if (lod > 0) b(o, 'stone', x - 0.18, 8.79, 5.48, x + 0.18, 8.97, 5.79, C.trim);
  }
  // Two compact columns support the entrance balcony, not an unsupported shelf.
  for (const x of [-1.17, 1.17]) {
    if (lod === 0) b(o, 'stone', x - 0.14, Y, 5.7, x + 0.14, 4.65, 6.02, C.trim);
    else
      ring(
        o,
        'stone',
        [x, 5.91],
        [
          [Y, 0.24],
          [Y + 0.16, 0.25],
          [Y + 0.28, 0.17],
          [4.39, 0.14],
          [4.58, 0.24],
        ],
        8,
        C.trim,
      );
  }
  b(o, 'stone', -1.62, 4.58, 5.46, 1.62, 4.79, 6.46, C.trim);
  b(o, 'stone', -1.54, 4.79, 5.46, 1.54, 5.08, 6.38, C.wall);
  balustrade(o, -1.45, 1.45, 5.1, 6.22, 0.64, lod);
  // Short side walls: three window axes; east return retains five regular axes with photographed order.
  for (const side of [-1, 1]) {
    const w = edge([side * W, F - 0.28], [side * W, B + 0.28], side > 0 ? -1 : 1);
    for (const u of [2.0, 5.7, 9.35]) {
      win(o, w, u, 1.89, 1.36, 2.2, lod);
      win(o, w, u, 5.76, 1.58, 2.8, lod, { ornate: true });
      win(o, w, u, 0.19, 0.62, 0.7, lod);
    }
    if (lod > 0)
      for (const u of [0.2, 3.8, 7.5, 11.1])
        panel(o, 'stone', w, u - 0.13, u + 0.13, 5.3, 8.98, 0.08, C.trim);
  }
  for (const x of [-7.35, -3.7, 0, 3.7, 7.35]) {
    win(o, rear, x, 1.89, 1.38, 2.2, lod);
    win(o, rear, x, 5.76, 1.58, 2.8, lod, { ornate: true });
  }
  // Distinctive double-pitched copper roof: verdigris steep skirt, weathered brown upper hip.
  hipped(o, 9.94, 6.32, 9.8, 8.3, 4.72, 12.98, C.copper);
  hipped(o, 8.3, 4.72, 12.98, 5.8, 0.26, 14.8, C.upper);
  b(o, 'metal', -5.8, 14.77, -0.27, 5.8, 14.84, 0.27, C.upper);
  if (lod > 1) {
    for (let x = -9.2; x <= 9.3; x += 0.68) {
      const X = (x * 8.3) / 9.94;
      for (const side of [-1, 1])
        beam(o, 'metal', [x, 9.83, side * 6.35], [X, 13.01, side * 4.74], 0.025, 0.025, C.dark);
    }
    for (let z = -5.8; z < 5.9; z += 0.68)
      for (const side of [-1, 1])
        beam(
          o,
          'metal',
          [side * 9.97, 9.84, z],
          [side * 8.33, 13.02, (z * 4.72) / 6.32],
          0.025,
          0.025,
          C.dark,
        );
  }
  for (const x of [-2.36, 0, 2.36]) dormer(o, x, 5.91, lod);
  balustrade(o, -3.55, 3.55, 9.89, 6.0, 0.51, lod, 'metal', C.copper);
  for (const x of [-6.62, 6.62]) pediment(o, x, lod);
  // Both masonry chimneys are closed solids, with stepped caps and engraved-band relief simplified.
  for (const x of [-3.35, 3.35]) {
    b(o, 'stone', x - 0.58, 13.4, -0.49, x + 0.58, 15.91, 0.49, C.wall);
    for (const [y, w] of [
      [15.55, 0.65],
      [15.79, 0.73],
      [15.98, 0.78],
    ])
      b(o, 'stone', x - w, y, -w * 0.79, x + w, y + 0.16, w * 0.79, C.trim);
    if (lod > 1)
      for (let y = 13.7; y < 15.6; y += 0.48)
        front(o, 'stone', x - 0.58, x + 0.58, y, y + 0.025, 0.5, C.base);
  }
  // Round dormer on each long roof slope; western upper facade is directly photographed.
  for (const side of [-1, 1]) {
    const z = side * 3.75,
      w = plane(z, side);
    panel(o, 'metal', w, -0.66, 0.66, 13.05, 14.08, 0.01, C.copper);
    if (side > 0) {
      disk(o, 'glass', 0, 13.6, z + 0.04, 0.43, 0.48, 16, C.glass);
      arc(o, 'metal', 0, 13.6, z + 0.07, 0.44, 0.49, 0.11, 16, C.copper, 0, 2 * Math.PI);
      if (lod > 0) {
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          beam(
            o,
            'wood',
            [0, 13.6, z + 0.09],
            [0.42 * Math.cos(a), 13.6 + 0.46 * Math.sin(a), z + 0.09],
            0.025,
            0.03,
            C.white,
          );
        }
      }
    } else win(o, w, 0, 13.17, 0.76, 0.85, lod, { c: C.white });
  }
}
export const buildSkyline = layered((o) => build(o, 0)),
  buildDistrict = layered((o) => build(o, 1)),
  buildStreet = layered((o) => build(o, 2)),
  buildCloseup = layered((o) => build(o, 3)),
  buildMaster = buildCloseup;
