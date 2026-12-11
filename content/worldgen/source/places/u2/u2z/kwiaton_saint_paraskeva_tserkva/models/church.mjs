import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { readFileSync } from 'node:fs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import {
  beam,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  palette,
  face,
  cap,
  edge,
  panel,
  ring,
  floorSampler,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url))),
  ground = floorSampler(site.groundGrid);
const C = palette({
  wood: 'a17d53',
  warm: 'b28c62',
  dark: '544533',
  roof: '8d8b7f',
  trim: '6b5140',
  pale: 'c2b8a2',
  glass: '344746',
  metal: '666b66',
  base: '8d8c7e',
});
export const surfaces = {
  wall: { slot: 'wall', graph: 'wood_painted_shingle', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'wood_painted_shingle', roughness: 0.9 },
  trim: { slot: 'trim', graph: 'wood_plain', roughness: 0.8 },
  stone: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.9 },
  glass: { slot: 'trim', graph: 'metal_painted', roughness: 0.4 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.55 },
};
const rect = (x, z) => [
    [-x, -z],
    [x, -z],
    [x, z],
    [-x, z],
  ],
  b = (o, s, x, y, z, X, Y, Z, c) => box(o, s, [x, y, z], [X, Y, Z], c);
function loft(o, s, z, profiles, c) {
  const [bottomY, bottomX, bottomZ] = profiles[0];
  face(
    o,
    s,
    rect(bottomX, bottomZ).map(([x, Z]) => [x, bottomY, z + Z]),
    [0, -1, 0],
    c,
  );
  for (let j = 1; j < profiles.length; j++) {
    const [a, x, q] = profiles[j - 1],
      [A, X, Q] = profiles[j],
      low = rect(x, q),
      high = rect(X, Q);
    for (let i = 0; i < 4; i++) {
      const n = edge(low[i], low[(i + 1) % 4]).normal;
      face(
        o,
        s,
        [
          [low[i][0], a, z + low[i][1]],
          [low[(i + 1) % 4][0], a, z + low[(i + 1) % 4][1]],
          [high[(i + 1) % 4][0], A, z + high[(i + 1) % 4][1]],
          [high[i][0], A, z + high[i][1]],
        ],
        [n[0], 0.5, n[2]],
        c,
      );
    }
  }
  const [a, x, q] = profiles.at(-1);
  cap(
    o,
    s,
    rect(x, q).map(([x, Z]) => [x, Z + z]),
    a,
    c,
  );
}
function crosses(o, z, y, lod) {
  beam(o, 'metal', [0, y, z], [0, y + 1.35, z], 0.055, 0.055, C.metal);
  beam(o, 'metal', [-0.4, y + 0.88, z], [0.4, y + 0.88, z], 0.045, 0.045, C.metal);
  if (lod > 0) {
    beam(o, 'metal', [-0.23, y + 1.15, z], [0.23, y + 1.15, z], 0.035, 0.035, C.metal);
    beam(o, 'metal', [-0.22, y + 0.45, z + 0.1], [0.22, y + 0.55, z - 0.1], 0.03, 0.03, C.metal);
    for (const x of [-0.35, 0.35])
      for (const s of [-1, 1])
        beam(o, 'metal', [x, y + 0.88, z], [x + s * 0.07, y + 0.99, z], 0.025, 0.025, C.metal);
  }
}
function bulb(o, z, y, r, lod) {
  const n = lod === 0 ? 6 : lod === 1 ? 8 : 16;
  ring(
    o,
    'roof',
    [0, z],
    [
      [y, r * 0.3],
      [y + 0.22 * r, r * 0.55],
      [y + 0.45 * r, r * 0.93],
      [y + 0.78 * r, r],
      [y + 1.12 * r, r * 0.9],
      [y + 1.5 * r, r * 0.61],
      [y + 1.8 * r, r * 0.4],
      [y + 1.9 * r, r * 0.38],
    ],
    n,
    C.roof,
  );
  ring(
    o,
    'wall',
    [0, z],
    [
      [y + 1.9 * r, r * 0.38],
      [y + 2.06 * r, r * 0.44],
      [y + 2.75 * r, r * 0.41],
    ],
    n,
    C.warm,
  );
  ring(
    o,
    'roof',
    [0, z],
    [
      [y + 2.72 * r, r * 0.58],
      [y + 2.94 * r, r * 0.38],
      [y + 3.04 * r, r * 0.16],
      [y + 3.22 * r, r * 0.18],
      [y + 3.42 * r, r * 0.31],
      [y + 3.62 * r, r * 0.29],
      [y + 3.86 * r, r * 0.14],
      [y + 4.03 * r, r * 0.035],
    ],
    n,
    C.roof,
  );
  crosses(o, z, y + 4.03 * r, lod);
  if (lod > 1) {
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4,
        x = Math.cos(a) * r * 0.43,
        Z = z + Math.sin(a) * r * 0.43;
      beam(o, 'trim', [x, y + 2.12 * r, Z], [x, y + 2.69 * r, Z], 0.07, 0.07, C.pale);
    }
    for (let j = 1; j < 5; j++)
      ring(
        o,
        'trim',
        [0, z],
        [
          [y + (2.17 + j * 0.1) * r, r * 0.425],
          [y + (2.2 + j * 0.1) * r, r * 0.425],
        ],
        n,
        C.dark,
      );
  }
}
function roofCourses(o, z, profiles, lod) {
  if (lod < 2) return;
  for (let j = 1; j < profiles.length; j++) {
    const [a, x, q] = profiles[j - 1],
      [A, X, Q] = profiles[j],
      n = Math.max(1, Math.round((A - a) / 0.24));
    for (let k = 1; k < n; k++) {
      const t = k / n,
        Y = a + (A - a) * t,
        rx = x + (X - x) * t,
        rz = q + (Q - q) * t;
      const outline = rect(rx, rz);
      for (let i = 0; i < 4; i++)
        beam(
          o,
          'trim',
          [outline[i][0], Y, z + outline[i][1]],
          [outline[(i + 1) % 4][0], Y, z + outline[(i + 1) % 4][1]],
          0.022,
          0.022,
          C.dark,
        );
    }
  }
}
function fringe(o, z, y, x, q, lod) {
  if (lod < 1) return;
  const r = rect(x, q);
  for (let i = 0; i < 4; i++) {
    const w = edge(r[i], r[(i + 1) % 4]),
      n = Math.floor(w.length / (lod > 1 ? 0.19 : 0.8));
    for (let k = 0; k < n; k++) {
      const u = ((k + 0.5) * w.length) / n,
        p = w.p(u, y, 0.015);
      b(
        o,
        'trim',
        p[0] - 0.045,
        y,
        p[2] + z - 0.045,
        p[0] + 0.045,
        y + 0.25,
        p[2] + z + 0.045,
        k % 4 === 0 ? C.warm : C.wood,
      );
    }
  }
}
function window(o, z, x, y, lod, side) {
  const norm = [side, 0, 0],
    wall = { normal: norm, p: (u, Y, d = 0) => [side * (x + d), Y, z + u] },
    half = 0.42;
  panel(o, 'glass', wall, -half, half, y, y + 1.38, 0.022, C.glass);
  if (lod === 0) return;
  for (const u of [-half - 0.06, half + 0.06])
    beam(o, 'trim', wall.p(u, y - 0.08, 0.06), wall.p(u, y + 1.46, 0.06), 0.12, 0.14, C.trim);
  for (const Y of [y - 0.08, y + 1.46])
    beam(
      o,
      'trim',
      wall.p(-half - 0.13, Y, 0.06),
      wall.p(half + 0.13, Y, 0.06),
      0.12,
      0.16,
      C.trim,
    );
  beam(o, 'metal', wall.p(0, y, 0.065), wall.p(0, y + 1.38, 0.065), 0.035, 0.035, C.pale);
  for (let i = 1; i < 4; i++)
    beam(
      o,
      'metal',
      wall.p(-half, y + i * 0.345, 0.065),
      wall.p(half, y + i * 0.345, 0.065),
      0.035,
      0.035,
      C.pale,
    );
}
function build(o, lod) {
  const outline = site.outline;
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i],
      v = outline[(i + 1) % outline.length],
      w = edge(a, v);
    face(
      o,
      'stone',
      [
        [a[0], ground(a) - 0.15, a[1]],
        [v[0], ground(v) - 0.15, v[1]],
        [v[0], 0.22, v[1]],
        [a[0], 0.22, a[1]],
      ],
      w.normal,
      C.base,
    );
  }
  cap(o, 'stone', outline, 0.22, C.base);
  // Three independently proportioned chambers follow the exact mapped returns.
  b(o, 'wall', -3.25, 0.22, -7.3, 3.25, 3.55, -4.35, C.wood);
  b(o, 'wall', -3.72, 0.22, -4.4, 3.58, 4.15, 1.4, C.warm);
  loft(
    o,
    'wall',
    4.2,
    [
      [0.22, 3.15, 3.12],
      [1.6, 3.13, 3.1],
      [12.2, 2.46, 2.43],
    ],
    C.roof,
  );
  // Low sloped shingled skirts hide the protected log feet, not the surrounding churchyard.
  for (const [x, z, Z] of [
    [3.28, -5.83, 1.5],
    [3.78, -1.5, 2.94],
    [3.22, 4.2, 3.16],
  ])
    loft(
      o,
      'roof',
      z,
      [
        [0.2, x + 0.25, Z + 0.25],
        [0.67, x, Z],
      ],
      C.roof,
    );
  const sanctuary = [
      [3.55, 3.6, 1.8],
      [4.8, 2.45, 1.28],
      [5.22, 2.45, 1.28],
      [6.65, 0.77, 0.67],
    ],
    nave = [
      [4.15, 4.05, 3.22],
      [5.88, 3.05, 2.22],
      [6.35, 3.05, 2.22],
      [8.15, 1.94, 1.4],
      [8.65, 1.94, 1.4],
      [10.3, 0.68, 0.65],
    ],
    tower = [
      [14.08, 3.07, 3.04],
      [14.32, 3.07, 3.04],
      [15.75, 0.9, 0.9],
    ];
  loft(o, 'roof', -5.85, sanctuary, C.roof);
  loft(o, 'roof', -1.45, nave, C.roof);
  loft(
    o,
    'wall',
    4.2,
    [
      [12.16, 2.76, 2.73],
      [14.08, 2.76, 2.73],
    ],
    C.pale,
  );
  loft(o, 'roof', 4.2, tower, C.roof);
  bulb(o, -5.85, 6.65, 1.0, lod);
  bulb(o, -1.45, 10.3, 1.35, lod);
  bulb(o, 4.2, 15.75, 1.65, lod);
  if (lod > 0) {
    for (const [z, p] of [
      [-5.85, sanctuary],
      [-1.45, nave],
      [4.2, tower],
    ])
      roofCourses(o, z, p, lod);
    fringe(o, -5.85, 4.83, 2.45, 1.28, lod);
    fringe(o, -1.45, 5.91, 3.05, 2.22, lod);
    fringe(o, -1.45, 8.18, 1.94, 1.4, lod);
    for (const y of [12.2, 13.5, 14.07])
      for (let i = 0; i < 4; i++) {
        const r = rect(2.8, 2.77);
        beam(
          o,
          'trim',
          [r[i][0], y, r[i][1] + 4.2],
          [r[(i + 1) % 4][0], y, r[(i + 1) % 4][1] + 4.2],
          0.1,
          0.13,
          C.dark,
        );
      }
    for (let i = 0; i < 4; i++) {
      const r = rect(2.8, 2.77),
        w = edge(r[i], r[(i + 1) % 4]);
      for (let j = 0; j < (lod > 1 ? 22 : 8); j++) {
        const p = w.p((j * w.length) / (lod > 1 ? 22 : 8), 12.35, 0.025);
        beam(
          o,
          'trim',
          [p[0], 12.35, p[2] + 4.2],
          [p[0], 13.42, p[2] + 4.2],
          0.065,
          0.07,
          j % 3 === 0 ? C.wood : C.dark,
        );
      }
    }
  }
  for (const side of [-1, 1]) {
    window(o, -5.85, 3.255, 1.48, lod, side);
    for (const z of [-3.0, -0.1]) window(o, z, side < 0 ? 3.725 : 3.585, 1.95, lod, side);
  }
  // Directly attached northeast door: no independent churchyard gate, fence or stairs.
  b(o, 'trim', -0.65, 0.51, 7.325, 0.65, 2.48, 7.37, C.dark);
  b(o, 'trim', -0.77, 0.48, 7.3, -0.64, 2.63, 7.4, C.trim);
  b(o, 'trim', 0.64, 0.48, 7.3, 0.77, 2.63, 7.4, C.trim);
  b(o, 'trim', -0.77, 2.48, 7.3, 0.77, 2.63, 7.4, C.trim);
  b(o, 'stone', -0.85, 0.02, 7.25, 0.85, 0.5, 7.55, C.base);
  if (lod > 1) {
    for (let j = 0; j < 6; j++)
      b(o, 'trim', -0.58 + j * 0.19, 0.56, 7.37, -0.565 + j * 0.19, 2.42, 7.385, C.wood);
    beam(o, 'metal', [0.34, 1.28, 7.39], [0.34, 1.47, 7.39], 0.045, 0.045, C.metal);
    // Explicit narrow course shadow lines and a few visible board edges make close-scale timber legible.
    for (const [z, q, x, top] of [
      [-5.85, 1.45, 3.26, 3.5],
      [-1.5, 2.88, 3.73, 4.1],
    ])
      for (const side of [-1, 1])
        for (let j = 1; j < Math.floor(top / 0.6); j++) {
          const y = 0.22 + j * 0.6;
          beam(o, 'trim', [side * x, y, z - q], [side * x, y, z + q], 0.025, 0.035, C.dark);
        }
    for (let j = 1; j < 20; j++) {
      const y = 0.6 + j * 0.57,
        rx = 3.15 + ((2.46 - 3.15) * (y - 0.22)) / 11.98,
        rz = 3.12 + ((2.43 - 3.12) * (y - 0.22)) / 11.98;
      for (let i = 0; i < 4; i++) {
        const r = rect(rx, rz);
        beam(
          o,
          'trim',
          [r[i][0], y, r[i][1] + 4.2],
          [r[(i + 1) % 4][0], y, r[(i + 1) % 4][1] + 4.2],
          0.025,
          0.035,
          C.dark,
        );
      }
    }
  }
}
export const buildSkyline = (o) => build(o, 0),
  buildDistrict = (o) => build(o, 1),
  buildStreet = (o) => build(o, 2),
  buildCloseup = (o) => build(o, 3),
  buildMaster = buildCloseup;
