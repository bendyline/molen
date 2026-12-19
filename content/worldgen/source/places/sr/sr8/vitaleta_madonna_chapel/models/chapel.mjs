import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { readFileSync } from 'node:fs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  palette,
  face,
  cap,
  edge,
  arch,
  floorSampler,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url))),
  ground = floorSampler(site.groundGrid);
const C = palette({
  front: 'd1cbbd',
  trim: 'd9d2c0',
  rubble: 'c4b395',
  roof: 'ad9274',
  wood: '4d3c29',
  metal: '464744',
  glass: '414854',
  interior: '9c927c',
});
export const surfaces = {
  front: { slot: 'wall', graph: 'stone_travertine', roughness: 0.88 },
  rubble: { slot: 'wall', graph: 'stone_drywall', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.91 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.86 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.58 },
};
const b = (o, s, x, y, z, X, Y, Z, c) => box(o, s, [x, y, z], [X, Y, Z], c),
  W = site.width / 2,
  F = 6.62,
  A = -3.27,
  R = 3.35,
  base = 0.5,
  eave = 7.16,
  ridge = 8.83;
function rectFace(o, slot, x, X, y, Y, z, c) {
  face(
    o,
    slot,
    [
      [x, y, z],
      [X, y, z],
      [X, Y, z],
      [x, Y, z],
    ],
    [0, 0, 1],
    c,
  );
}
function circle(o, slot, cx, cy, z, r, n, c) {
  face(
    o,
    slot,
    Array.from({ length: n }, (_, i) => [
      cx + r * Math.cos((i * 2 * Math.PI) / n),
      cy + r * Math.sin((i * 2 * Math.PI) / n),
      z,
    ]),
    [0, 0, 1],
    c,
  );
}
function ring(o, cx, cy, z, r, t, n) {
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n,
      A = ((i + 1) * 2 * Math.PI) / n,
      p = (q, R) => [cx + R * Math.cos(q), cy + R * Math.sin(q), z];
    face(o, 'front', [p(a, r), p(A, r), p(A, r + t), p(a, r + t)], [0, 0, 1], C.trim);
  }
}
function apse(o, lod) {
  const n = [6, 10, 18, 24][lod],
    p = (a, r, y) => [r * Math.sin(a), y, A - r * Math.cos(a)];
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / n,
      Aa = -Math.PI / 2 + ((i + 1) * Math.PI) / n,
      normal = [Math.sin((a + Aa) / 2), 0, -Math.cos((a + Aa) / 2)],
      g = (q) => Math.min(ground([q[0], q[2]]) - 0.24, -0.3);
    let u = p(a, R, 0),
      v = p(Aa, R, 0);
    face(
      o,
      'rubble',
      [[u[0], g(u), u[2]], [v[0], g(v), v[2]], p(Aa, R, 5.55), p(a, R, 5.55)],
      normal,
      C.rubble,
    );
    face(
      o,
      'roof',
      [p(a, R + 0.12, 5.64), p(Aa, R + 0.12, 5.64), [0, 6.94, A]],
      [0, 1, -0.4],
      C.roof,
    );
    face(
      o,
      'front',
      [p(a, R + 0.03, 0.42), p(Aa, R + 0.03, 0.42), p(Aa, R + 0.03, 0.58), p(a, R + 0.03, 0.58)],
      normal,
      C.trim,
    );
    face(
      o,
      'front',
      [p(a, R + 0.02, 5.48), p(Aa, R + 0.02, 5.48), p(Aa, R + 0.02, 5.61), p(a, R + 0.02, 5.61)],
      normal,
      C.trim,
    );
    if (lod > 1) beam(o, 'roof', p(a, R + 0.14, 5.68), [0, 6.99, A], 0.07, 0.06, C.roof);
  }
  // Small rear service door sits at the unchanged rear grade; no unverified interior is modeled.
  b(o, 'front', -0.53, 0.29, A - R - 0.13, 0.53, 0.37, A - R + 0.05, C.trim);
  b(o, 'wood', -0.42, 0.38, A - R - 0.024, 0.42, 2.28, A - R + 0.07, C.wood);
  for (const x of [-0.52, 0.44])
    b(o, 'front', x, 0.31, A - R - 0.065, x + 0.08, 2.38, A - R + 0.1, C.trim);
  b(o, 'front', -0.52, 2.28, A - R - 0.065, 0.52, 2.4, A - R + 0.1, C.trim);
}
function bellwall(o, lod) {
  const low = 8.64,
    top = 10.18,
    z = -2.7,
    th = 0.29,
    n = [4, 6, 9, 12][lod],
    span = 1.36,
    rx = 0.37,
    sy = 9.6,
    by = 8.99;
  // Three solid piers and two genuinely open round-headed bell apertures.
  for (const [x, X] of [
    [-span, -0.93],
    [-0.19, 0.19],
    [0.93, span],
  ])
    b(o, 'rubble', x, low, z - th, X, top, z + th, C.rubble);
  for (const cx of [-0.56, 0.56]) {
    b(o, 'rubble', cx - rx, low, z - th, cx + rx, by, z + th, C.rubble);
    for (let i = 0; i < n; i++) {
      const a = (i * Math.PI) / n,
        Aa = ((i + 1) * Math.PI) / n,
        x = cx + rx * Math.cos(a),
        X = cx + rx * Math.cos(Aa),
        y = sy + rx * Math.sin(a),
        Y = sy + rx * Math.sin(Aa);
      for (const side of [-1, 1])
        face(
          o,
          'rubble',
          [
            [x, y, z + side * th],
            [X, Y, z + side * th],
            [X, top, z + side * th],
            [x, top, z + side * th],
          ],
          [0, 0, side],
          C.rubble,
        );
      face(
        o,
        'rubble',
        [
          [x, y, z - th],
          [X, Y, z - th],
          [X, Y, z + th],
          [x, y, z + th],
        ],
        [-Math.cos((a + Aa) / 2), -Math.sin((a + Aa) / 2), 0],
        C.rubble,
      );
    }
    if (lod > 0) {
      beam(o, 'wood', [cx, sy - 0.06, z], [cx, 9.23, z], 0.06, 0.06, C.wood);
      const r = 0.19;
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4,
          Aa = ((i + 1) * Math.PI) / 4;
        face(
          o,
          'metal',
          [
            [cx + r * Math.cos(a), 9.16, z + r * Math.sin(a)],
            [cx + r * Math.cos(Aa), 9.16, z + r * Math.sin(Aa)],
            [cx + 0.1 * Math.cos(Aa), 9.42, z + 0.1 * Math.sin(Aa)],
            [cx + 0.1 * Math.cos(a), 9.42, z + 0.1 * Math.sin(a)],
          ],
          [Math.cos(a), 0.1, Math.sin(a)],
          C.metal,
        );
      }
    }
  }
  for (const side of [-1, 1])
    face(
      o,
      'rubble',
      [
        [-span, top, z + side * th],
        [span, top, z + side * th],
        [0, 10.47, z + side * th],
      ],
      [0, 0, side],
      C.rubble,
    );
  for (const side of [-1, 1])
    beam(o, 'front', [side * (span + 0.08), top + 0.02, z], [0, 10.5, z], 0.14, 0.78, C.trim);
}
function build(o, lod) {
  // Building envelope follows the exact mapped chapel; the rounded apse stays within its generalized east end.
  for (const x of [-W, W - 0.35]) b(o, 'rubble', x, -0.4, A, x + 0.35, eave, F, C.rubble);
  // The two wall cheeks and lintel leave the photographed front door genuinely open.
  for (const [x, X] of [
    [-W, -0.84],
    [0.84, W],
  ])
    b(o, 'front', x, -0.45, F - 0.32, X, 7.48, F, C.front);
  b(o, 'front', -0.84, 3.56, F - 0.32, 0.84, 7.48, F, C.front);
  // Shallow visible vestibule: floor, darkened side reveals and back plane; not an invented full interior.
  b(o, 'front', -1.05, 0.3, F - 1.55, 1.05, 0.5, F + 0.16, C.trim);
  b(o, 'rubble', -1.05, 0.5, F - 1.55, -0.84, 3.55, F - 0.31, C.interior);
  b(o, 'rubble', 0.84, 0.5, F - 1.55, 1.05, 3.55, F - 0.31, C.interior);
  b(o, 'wood', -0.84, 0.5, F - 1.58, 0.84, 3.53, F - 1.55, C.wood);
  for (const side of [-1, 1])
    b(
      o,
      'wood',
      side < 0 ? -0.82 : 0.75,
      0.51,
      F - 0.9,
      side < 0 ? -0.75 : 0.82,
      3.48,
      F - 0.34,
      C.wood,
    );
  // Photographed low stone foot and three short central steps, with an inset foundation buried in the unchanged grade.
  for (const [x, X] of [
    [-W, -0.87],
    [0.87, W],
  ])
    b(o, 'front', x - 0.06, -0.45, F - 0.05, X + 0.06, 0.48, F + 0.12, C.trim);
  for (const side of [-1, 1])
    b(
      o,
      'front',
      side < 0 ? -W - 0.025 : W - 0.35,
      -0.4,
      A,
      side < 0 ? -W + 0.35 : W + 0.025,
      0.53,
      F,
      C.trim,
    );
  for (let i = 0; i < 3; i++) {
    const z = F + 0.18 + (2 - i) * 0.35,
      y = 0.16 * (i + 1);
    b(o, 'front', -1.35, Math.min(-0.2, ground([-1.35, z]) - 0.18), z, 1.35, y, z + 0.38, C.trim);
  }
  // Front classical order: corner pilasters, door surround, entablature, pediment and iron cross.
  for (const x of [-W, W - 0.57]) {
    b(o, 'front', x, 0.5, F + 0.025, x + 0.57, 6.69, F + 0.13, C.trim);
    b(o, 'front', x - 0.1, 0.44, F + 0.02, x + 0.67, 0.74, F + 0.2, C.trim);
    b(o, 'front', x - 0.11, 6.64, F + 0.02, x + 0.68, 6.85, F + 0.23, C.trim);
  }
  for (const x of [-1.03, 0.87]) b(o, 'front', x, 0.47, F + 0.01, x + 0.16, 3.75, F + 0.18, C.trim);
  b(o, 'front', -1.08, 3.56, F + 0.015, 1.08, 3.77, F + 0.21, C.trim);
  b(o, 'front', -1.26, 4.12, F + 0.01, 1.26, 4.25, F + 0.27, C.trim);
  for (const [y, Y, d] of [
    [6.84, 6.99, 0.21],
    [7.01, 7.2, 0.16],
    [7.2, 7.58, 0.13],
    [7.58, 7.77, 0.27],
  ])
    b(o, 'front', -W - 0.08, y, F - 0.33, W + 0.08, Y, F + d, C.trim);
  face(
    o,
    'front',
    [
      [-W - 0.08, 7.77, F + 0.1],
      [W + 0.08, 7.77, F + 0.1],
      [0, 9.42, F + 0.1],
    ],
    [0, 0, 1],
    C.front,
  );
  for (const side of [-1, 1]) {
    face(
      o,
      'front',
      [
        [side * W, 7.48, F - 0.32],
        [side * W, 7.48, F + 0.1],
        [0, 9.42, F + 0.1],
        [0, 9.42, F - 0.32],
      ],
      [side, 0.4, 0],
      C.front,
    );
    beam(o, 'front', [side * (W + 0.17), 7.79, F + 0.14], [0, 9.51, F + 0.14], 0.2, 0.3, C.trim);
  }
  circle(o, 'metal', 0, 5.34, F + 0.024, 0.47, [12, 18, 24, 32][lod], C.glass);
  ring(o, 0, 5.34, F + 0.055, 0.48, 0.14, [12, 18, 24, 32][lod]);
  beam(o, 'metal', [0, 9.49, F + 0.12], [0, 10.45, F + 0.12], 0.045, 0.05, C.metal);
  beam(o, 'metal', [-0.29, 10.1, F + 0.12], [0.29, 10.1, F + 0.12], 0.045, 0.05, C.metal);
  // Main tiled gable has closed end faces and a separate lower half-conical apse roof.
  for (const side of [-1, 1]) {
    face(
      o,
      'roof',
      [
        [side * (W + 0.13), eave + 0.04, A - 0.1],
        [side * (W + 0.13), eave + 0.04, F - 0.25],
        [0, ridge, F - 0.25],
        [0, ridge, A - 0.1],
      ],
      [side * 0.4, 1, 0],
      C.roof,
    );
    face(
      o,
      'rubble',
      [
        [side * W, eave, A],
        [0, ridge, A],
        [0, eave, A],
      ],
      [0, 0, -1],
      C.rubble,
    );
  }
  b(o, 'rubble', -W, 5.5, A - 0.18, W, eave, A + 0.18, C.rubble);
  apse(o, lod);
  bellwall(o, lod);
  for (const side of [-1, 1]) {
    const wall = edge([side * W, 2.5], [side * W, -2.2], side > 0 ? -1 : 1);
    arch(
      o,
      wall,
      3.25,
      3.1,
      4.5,
      0.39,
      0.52,
      0.025,
      lod,
      { inner: C.glass, trim: C.trim, width: 0.13 },
      { inner: 'metal', trim: 'front' },
    );
  }
  if (lod > 0) {
    for (const side of [-1, 1])
      beam(
        o,
        'front',
        [side * (W - 0.22), 7.94, F + 0.27],
        [0, 9.31, F + 0.27],
        0.09,
        0.08,
        C.trim,
      );
    // Small central pediment relief is geometric and deliberately carries no invented letters.
    face(
      o,
      'front',
      [
        [-0.22, 8.12, F + 0.115],
        [0.22, 8.12, F + 0.115],
        [0.18, 8.71, F + 0.115],
        [0, 8.88, F + 0.115],
        [-0.18, 8.71, F + 0.115],
      ],
      [0, 0, 1],
      C.trim,
    );
    for (const y of [3.72, 3.9])
      b(o, 'front', -1.02, y, F + 0.02, 1.02, y + 0.05, F + 0.16, C.trim);
    beam(o, 'metal', [0, 0.65, F + 0.15], [0, 1.17, F + 0.15], 0.035, 0.04, C.metal);
    for (const x of [-0.6, -0.3, 0.3, 0.6])
      beam(o, 'metal', [x, 0.6, F + 0.15], [x, 1.1, F + 0.15], 0.025, 0.03, C.metal);
    beam(o, 'metal', [-0.82, 1.11, F + 0.15], [0.82, 1.11, F + 0.15], 0.035, 0.04, C.metal);
  }
  if (lod > 1) {
    // Individually separated pale facade blocks reuse one neutral travertine graph; no copied image maps.
    for (let row = 0; row < 12; row++) {
      const y = 0.85 + row * 0.47,
        Y = y + 0.455;
      for (let col = 0; col < 8; col++) {
        const x = -W + 0.62 + col * 0.69 + (row % 2) * 0.345,
          X = Math.min(x + 0.67, W - 0.6);
        if (X <= x || (x < -0.98 && X > -0.98) || (x < 0.98 && X > 0.98)) continue;
        const mid = (x + X) / 2;
        if ((Math.abs(mid) < 1.1 && y < 4.3) || Math.hypot(mid, y + 0.22 - 5.34) < 0.76) continue;
        const tint = C.front.map((v) => v * (0.965 + ((row * 7 + col * 11) % 9) * 0.008));
        rectFace(o, 'front', x, X, y, Math.min(Y, 6.65), F + 0.006, tint);
      }
    }
    // Raised tapered tile runs remain comfortably inside the street budget.
    for (let j = 0; j < 26; j++) {
      const z = A + (j * (F - A)) / 26;
      for (const side of [-1, 1])
        beam(
          o,
          'roof',
          [side * (W + 0.11), eave + 0.07, z],
          [0, ridge + 0.055, z],
          0.075,
          0.065,
          C.roof,
        );
    }
    for (let i = 0; i < 14; i++) {
      const z = A + (i * (F - A)) / 14;
      beam(o, 'roof', [0, ridge + 0.06, z], [0, ridge + 0.06, z + (F - A) / 14], 0.2, 0.15, C.roof);
    }
  }
}
export const buildSkyline = outward((o) => build(o, 0)),
  buildDistrict = outward((o) => build(o, 1)),
  buildStreet = outward((o) => build(o, 2)),
  buildCloseup = outward((o) => build(o, 3)),
  buildMaster = buildCloseup;
