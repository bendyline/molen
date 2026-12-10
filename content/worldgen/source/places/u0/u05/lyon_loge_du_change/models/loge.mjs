import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { readFileSync } from 'node:fs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { beam as solidBeam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  palette,
  face,
  ring,
  arch,
  plane,
  floorSampler,
  edge,
  panel,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
let activeLod = 3;
function beam(o, slot, a, b, w, d, c) {
  if (activeLod === 1 && Math.abs(a[2] - b[2]) < 0.001) {
    const n = Math.hypot(b[0] - a[0], b[1] - a[1]),
      dx = (-(b[1] - a[1]) * w) / n / 2,
      dy = ((b[0] - a[0]) * w) / n / 2;
    face(
      o,
      slot,
      [
        [a[0] + dx, a[1] + dy, a[2]],
        [b[0] + dx, b[1] + dy, b[2]],
        [b[0] - dx, b[1] - dy, b[2]],
        [a[0] - dx, a[1] - dy, a[2]],
      ],
      [0, 0, 1],
      c,
    );
    return;
  }
  solidBeam(o, slot, a, b, w, d, c);
}
const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url))),
  ground = floorSampler(site.groundGrid);
const C = palette({
  wall: 'd8cdb4',
  lower: 'c7ada0',
  trim: 'e0d7c3',
  door: '7e8f91',
  glass: '35474e',
  roof: 'a37457',
  metal: '333b3b',
  dial: 'e5e0d2',
  rear: 'c4b9a4',
});
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.91 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.86 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.9 },
};
function extrude(o, slot, p, z, Z, color) {
  const tri = earcut(p.flat());
  for (let i = 0; i < tri.length; i += 3)
    for (const [depth, sign] of [
      [z, -1],
      [Z, 1],
    ])
      face(
        o,
        slot,
        tri.slice(i, i + 3).map((k) => [p[k][0], p[k][1], depth]),
        [0, 0, sign],
        color,
      );
  for (let i = 0; i < p.length; i++) {
    const a = p[i],
      b = p[(i + 1) % p.length];
    face(
      o,
      slot,
      [
        [a[0], a[1], z],
        [b[0], b[1], z],
        [b[0], b[1], Z],
        [a[0], a[1], Z],
      ],
      [b[1] - a[1], a[0] - b[0], 0],
      color,
    );
  }
}
const W = 10.72,
  F = 12.59,
  B = -12.6,
  PF = 14.0,
  Y = 1.52,
  centers = [-8.32, -4.16, 0, 4.16, 8.32];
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
const disc = (o, s, x, y, z, r, n, c) =>
  face(
    o,
    s,
    Array.from({ length: n }, (_, i) => [
      x + r * Math.cos((i * 2 * Math.PI) / n),
      y + r * Math.sin((i * 2 * Math.PI) / n),
      z,
    ]),
    [0, 0, 1],
    c,
  );
function ringFace(o, slot, x, y, z, r, t, n, c, start = 0, end = 2 * Math.PI) {
  for (let i = 0; i < n; i++) {
    const a = start + (i * (end - start)) / n,
      A = start + ((i + 1) * (end - start)) / n,
      p = (q, R) => [x + R * Math.cos(q), y + R * Math.sin(q), z];
    face(o, slot, [p(a, r), p(A, r), p(A, r + t), p(a, r + t)], [0, 0, 1], c);
  }
}
function baluster(o, x, y, z, h, lod) {
  if (lod === 0) return;
  if (lod === 1) {
    const p = [
      [-0.07, 0],
      [-0.11, h * 0.2],
      [-0.045, h * 0.5],
      [-0.1, h * 0.78],
      [-0.06, h],
    ];
    for (let i = 0; i < 4; i++)
      face(
        o,
        'stone',
        [
          [x + p[i][0], y + p[i][1], z],
          [x - p[i][0], y + p[i][1], z],
          [x - p[i + 1][0], y + p[i + 1][1], z],
          [x + p[i + 1][0], y + p[i + 1][1], z],
        ],
        [0, 0, 1],
        C.trim,
      );
    return;
  }
  const n = 6;
  ring(
    o,
    'stone',
    [x, z],
    [
      [y, 0.072],
      [y + h * 0.17, 0.12],
      [y + h * 0.4, 0.055],
      [y + h * 0.76, 0.11],
      [y + h, 0.07],
    ],
    n,
    C.trim,
  );
}
function balustrade(o, left, right, y, z, h, lod, count) {
  b(o, 'stone', left, y - 0.07, z - 0.12, right, y + 0.035, z + 0.12, C.trim);
  b(o, 'stone', left, y + h, z - 0.14, right, y + h + 0.095, z + 0.14, C.trim);
  if (lod === 0) {
    front(o, 'metal', left, right, y + 0.04, y + h, z - 0.08, C.glass);
    return;
  }
  for (let i = 0; i < count; i++)
    baluster(o, left + ((i + 0.5) * (right - left)) / count, y + 0.03, z, h - 0.02, lod);
}
function clock(o, x, lod, calendar) {
  const y = 16.42,
    r = 0.84,
    n = [6, 8, 20, 28][lod];
  extrude(
    o,
    'stone',
    Array.from({ length: n + 1 }, (_, i) => [
      x + 1.58 * Math.cos((i * Math.PI) / n),
      y + 1.58 * Math.sin((i * Math.PI) / n),
    ]),
    F - 0.31,
    F + 0.04,
    C.wall,
  );
  b(o, 'stone', x - 1.9, 15.15, F - 0.3, x + 1.9, 16.55, F + 0.1, C.wall);
  disc(o, 'stone', x, y, F + 0.14, r + 0.23, n, C.trim);
  disc(o, 'metal', x, y, F + 0.165, r, n, C.dial);
  ringFace(o, 'stone', x, y, F + 0.18, r, 0.085, n, C.trim);
  ringFace(o, 'stone', x, y, F + 0.08, 1.15, 0.24, n, C.trim, 0, Math.PI);
  ringFace(o, 'stone', x, y, F + 0.1, 1.45, 0.13, n, C.trim, 0, Math.PI);
  if (lod > 0) {
    for (let i = 0; i < (calendar ? 12 : 12); i++) {
      const a = (i * 2 * Math.PI) / 12,
        rr = r * 0.8,
        rrr = r * 0.64;
      beam(
        o,
        'metal',
        [x + rr * Math.sin(a), y + rr * Math.cos(a), F + 0.19],
        [x + rrr * Math.sin(a), y + rrr * Math.cos(a), F + 0.19],
        0.032,
        0.02,
        C.metal,
      );
    }
    if (calendar) {
      ringFace(o, 'metal', x, y, F + 0.19, 0.38, 0.018, n, C.metal);
      for (let i = 0; i < 6; i++)
        front(
          o,
          'metal',
          x - 0.24 + i * 0.08,
          x - 0.21 + i * 0.08,
          y - 0.08,
          y + 0.07,
          F + 0.2,
          C.metal,
        );
    } else {
      beam(o, 'metal', [x, y, F + 0.2], [x - 0.4, y + 0.28, F + 0.2], 0.05, 0.02, C.metal);
      beam(o, 'metal', [x, y, F + 0.21], [x + 0.2, y + 0.53, F + 0.21], 0.04, 0.02, C.metal);
    }
  }
}
function shield(o, lod) {
  b(o, 'stone', -1.68, 15.12, F - 0.3, 1.68, 16.7, F + 0.12, C.wall);
  const p = [
    [-1.35, 16.65],
    [-0.92, 17.1],
    [-0.7, 18.2],
    [-0.88, 18.52],
    [0, 18.85],
    [0.88, 18.52],
    [0.7, 18.2],
    [0.92, 17.1],
    [1.35, 16.65],
  ];
  extrude(o, 'stone', p, F - 0.26, F + 0.2, C.trim);
  if (lod > 0) {
    front(o, 'stone', -0.42, 0.42, 17.39, 17.69, F + 0.24, C.wall);
    for (let i = 0; i < 2; i++)
      b(o, 'stone', -0.36 + i * 0.5, 17.74, F + 0.22, -0.18 + i * 0.5, 17.94, F + 0.31, C.trim);
    for (const side of [-1, 1])
      beam(
        o,
        'stone',
        [side * 0.69, 17.08, F + 0.26],
        [side * 0.65, 18.3, F + 0.26],
        0.09,
        0.1,
        C.wall,
      );
  }
  if (lod > 1)
    for (const side of [-1, 1])
      for (let k = 0; k < 3; k++)
        ringFace(
          o,
          'stone',
          side * (0.9 + k * 0.23),
          16.84 - k * 0.09,
          F + 0.25,
          0.12,
          0.06,
          8,
          C.trim,
        );
}
function archDoor(o, x, lod) {
  const z = F + 0.015,
    rx = 1.34,
    spring = 4.47,
    top = 6.02;
  arch(
    o,
    plane(z, 1),
    x,
    Y,
    spring,
    rx,
    1.22,
    0,
    lod,
    { inner: C.glass, trim: C.lower, width: 0.18 },
    { inner: 'metal', trim: 'stone' },
  );
  front(o, 'wood', x - rx, x + rx, Y + 0.03, spring - 0.04, z + 0.045, C.door);
  if (lod > 0) {
    for (const d of [-1, 1]) {
      const l = x + d * 0.66;
      front(
        o,
        'wood',
        l - 0.51,
        l + 0.51,
        Y + 0.38,
        4.1,
        z + 0.065,
        C.door.map((v) => v * 0.94),
      );
      for (const X of [l - 0.54, l + 0.54])
        b(o, 'wood', X, Y + 0.35, z + 0.06, X + 0.045, 4.13, z + 0.1, C.door);
      for (const y of [Y + 0.35, 4.1])
        b(o, 'wood', l - 0.54, y, z + 0.06, l + 0.585, y + 0.045, z + 0.1, C.door);
    }
    beam(o, 'wood', [x, Y + 0.04, z + 0.1], [x, spring, z + 0.1], 0.045, 0.04, C.door);
    for (let i = 0; i <= 8; i++) {
      const a = (i * Math.PI) / 8;
      beam(
        o,
        'wood',
        [x, spring, z + 0.1],
        [x + rx * Math.cos(a), spring + 1.22 * Math.sin(a), z + 0.1],
        0.045,
        0.045,
        C.door,
      );
    }
    ringFace(o, 'wood', x, spring, z + 0.105, 0.62, 0.045, 8, C.door, 0, Math.PI);
    b(o, 'stone', x - 0.17, 5.67, F + 0.1, x + 0.17, 6.07, F + 0.35, C.trim);
  }
}
function upperBay(o, x, lod) {
  if (lod === 0) {
    front(o, 'metal', x - 1.13, x + 1.13, 8.01, 12.68, F + 0.02, C.glass);
    b(o, 'stone', x - 1.4, 12.7, F + 0.01, x + 1.4, 12.9, F + 0.24, C.trim);
    return;
  }
  front(o, 'metal', x - 1.13, x + 1.13, 8.01, 12.68, F + 0.02, C.glass);
  for (const X of [x - 1.3, x + 1.2])
    b(o, 'stone', X, 7.9, F + 0.01, X + 0.1, 12.9, F + 0.18, C.trim);
  for (const y of [7.95, 12.7])
    b(o, 'stone', x - 1.3, y, F + 0.01, x + 1.3, y + 0.16, F + 0.24, C.trim);
  b(o, 'stone', x - 1.62, 13.35, F + 0.01, x + 1.62, 13.52, F + 0.4, C.trim);
  if (lod > 0) {
    for (const X of [x - 1.1, x, x + 1.1])
      beam(o, 'wood', [X, 8.03, F + 0.06], [X, 12.65, F + 0.06], 0.065, 0.05, C.door);
    for (const y of [10.94, 11.07, 11.8])
      b(o, 'wood', x - 1.1, y, F + 0.04, x + 1.1, y + 0.05, F + 0.095, C.door);
    for (const dx of [-0.55, 0.55])
      beam(o, 'wood', [x + dx, 8.03, F + 0.07], [x + dx, 12.65, F + 0.07], 0.035, 0.03, C.door);
    if (lod > 1)
      for (const y of [8.55, 9.12, 9.7, 10.25, 10.8])
        b(o, 'wood', x - 1.1, y, F + 0.065, x + 1.1, y + 0.035, F + 0.095, C.door);
    for (const side of [-1, 1])
      b(
        o,
        'stone',
        x + side * 1.35 - 0.09,
        13.02,
        F + 0.01,
        x + side * 1.35 + 0.09,
        13.35,
        F + 0.3,
        C.trim,
      );
  }
  balustrade(o, x - 1.3, x + 1.3, 7.72, F + 0.39, 0.64, lod, lod === 1 ? 6 : 9);
}
function build(o, lod) {
  activeLod = lod;
  // The rear hall is contained by the exact owner's generalised polygon; no neighbouring building is replaced.
  b(o, 'plaster', -10.32, -0.8, B, 10.32, 13.7, F - 0.45, C.rear);
  // Facade substrate and lower rose-beige rusticated storey.
  b(o, 'stone', -W, -0.75, F - 0.6, W, 7.11, F, C.lower);
  b(o, 'stone', -W, 7.12, F - 0.6, W, 14.55, F, C.wall);
  // Raised perron and the photographed single broad central flight, founded in unchanged grade.
  b(o, 'stone', -W, -0.75, F - 0.02, W, Y, PF, C.trim);
  for (let i = 0; i < 9; i++) {
    const z = PF + (8 - i) * 0.28,
      y = Y - (8 - i) * 0.17;
    b(o, 'stone', -5.45, -0.75, z, 5.45, y, z + 0.3, C.trim);
  }
  for (const x of centers) archDoor(o, x, lod);
  for (const x of [-10.35, -6.24, -2.08, 2.08, 6.24, 10.35]) {
    b(o, 'stone', x - 0.28, Y, F + 0.02, x + 0.28, 5.92, F + 0.2, C.lower);
    b(o, 'stone', x - 0.36, 5.88, F + 0.02, x + 0.36, 6.07, F + 0.3, C.trim);
    if (lod > 1)
      for (let y = Y + 0.5; y < 5.8; y += 0.43)
        b(
          o,
          'stone',
          x - 0.28,
          y,
          F + 0.205,
          x + 0.28,
          y + 0.014,
          F + 0.21,
          C.lower.map((v) => v * 0.86),
        );
  }
  for (const [y, Yy, d] of [
    [6.12, 6.26, 0.28],
    [6.3, 6.96, 0.15],
    [7, 7.2, 0.36],
    [7.22, 7.43, 0.48],
    [14.05, 14.22, 0.28],
    [14.23, 14.8, 0.25],
    [14.83, 15.04, 0.5],
    [15.05, 15.2, 0.6],
  ])
    b(o, 'stone', -W - 0.12, y, F - 0.5, W + 0.12, Yy, F + d, C.trim);
  for (const x of centers) upperBay(o, x, lod);
  // Six engaged Ionic columns. Capitals, volutes and modillions are geometric, not baked photographs.
  for (const x of [-10.35, -6.24, -2.08, 2.08, 6.24, 10.35]) {
    if (lod === 0) b(o, 'stone', x - 0.22, 7.56, F + 0.05, x + 0.22, 13.96, F + 0.3, C.trim);
    else {
      ring(
        o,
        'stone',
        [x, F + 0.12],
        [
          [7.5, 0.35],
          [7.68, 0.34],
          [7.79, 0.27],
          [13.55, 0.23],
          [13.64, 0.34],
          [13.87, 0.36],
        ],
        lod === 1 ? 6 : 10,
        C.trim,
      );
      b(o, 'stone', x - 0.42, 13.85, F - 0.1, x + 0.42, 14.02, F + 0.53, C.trim);
      for (const dx of [-0.28, 0.28])
        ringFace(o, 'stone', x + dx, 13.83, F + 0.56, 0.09, 0.05, 8, C.trim);
    }
  }
  if (lod > 0)
    for (let i = 0; i < (lod === 1 ? 20 : 26); i++) {
      const x = -W + 0.2 + (i * (2 * W - 0.4)) / (lod === 1 ? 19 : 25);
      b(o, 'stone', x - 0.11, 14.31, F + 0.22, x + 0.11, 14.73, F + 0.5, C.trim);
    }
  // Pierced roof parapet, independently legible paired clock crowns and central city shield.
  balustrade(o, -6.15, -1.7, 15.24, F + 0.02, 0.94, lod, lod === 1 ? 8 : 12);
  balustrade(o, 1.7, 6.15, 15.24, F + 0.02, 0.94, lod, lod === 1 ? 8 : 12);
  clock(o, -8.3, lod, true);
  clock(o, 8.3, lod, false);
  shield(o, lod);
  // Rear tile roof with a low hipped outline behind the tall stone screen, corroborated by rooftop daylight photo.
  const z0 = B - 0.08,
    z1 = F - 0.5,
    h = 13.8,
    r = 16.05,
    w = 10.46;
  face(
    o,
    'roof',
    [
      [-w, h, z0],
      [w, h, z0],
      [6.8, r, z0 + 4.2],
      [-6.8, r, z0 + 4.2],
    ],
    [0, 1, -1],
    C.roof,
  );
  face(
    o,
    'roof',
    [
      [-w, h, z1],
      [-w, h, z0],
      [-6.8, r, z0 + 4.2],
      [-6.8, r, z1 - 4.2],
    ],
    [-1, 1, 0],
    C.roof,
  );
  face(
    o,
    'roof',
    [
      [w, h, z0],
      [w, h, z1],
      [6.8, r, z1 - 4.2],
      [6.8, r, z0 + 4.2],
    ],
    [1, 1, 0],
    C.roof,
  );
  face(
    o,
    'roof',
    [
      [w, h, z1],
      [-w, h, z1],
      [-6.8, r, z1 - 4.2],
      [6.8, r, z1 - 4.2],
    ],
    [0, 1, 1],
    C.roof,
  );
  face(
    o,
    'roof',
    [
      [-6.8, r, z0 + 4.2],
      [6.8, r, z0 + 4.2],
      [6.8, r, z1 - 4.2],
      [-6.8, r, z1 - 4.2],
    ],
    [0, 1, 0],
    C.roof,
  );
  // Narrow side returns repeat the photographed classical bands; rear hall remains plain, with only high windows.
  for (const side of [-1, 1]) {
    const w = edge([side * W, F - 0.6], [side * W, 3], side > 0 ? -1 : 1);
    for (const [y, Yy] of [
      [6.12, 6.3],
      [7, 7.4],
      [14.05, 14.22],
      [14.8, 15.14],
    ])
      panel(o, 'stone', w, 0, w.length, y, Yy, 0.04, C.trim);
    const high = edge([side * 10.34, 1], [side * 10.34, B + 1], side > 0 ? -1 : 1);
    for (const u of [3, 8]) {
      panel(o, 'metal', high, u - 0.65, u + 0.65, 9.2, 12.1, 0.01, C.glass);
      if (lod > 0)
        for (const yy of [9.2, 10.6, 12.1])
          panel(o, 'wood', high, u - 0.68, u + 0.68, yy, yy + 0.055, 0.04, C.door);
    }
  }
  if (lod > 0) {
    // Dark X-pattern perron guard with central stair opening; independent municipal lamps are not included.
    for (const [left, right] of [
      [-W, -5.5],
      [5.5, W],
    ]) {
      for (let i = 0; i <= 5; i++) {
        const x = left + ((right - left) * i) / 5;
        beam(o, 'metal', [x, Y, PF + 0.03], [x, Y + 0.94, PF + 0.03], 0.035, 0.035, C.metal);
      }
      beam(
        o,
        'metal',
        [left, Y + 0.94, PF + 0.03],
        [right, Y + 0.94, PF + 0.03],
        0.05,
        0.05,
        C.metal,
      );
      for (let i = 0; i < 5; i++) {
        const x = left + ((right - left) * i) / 5,
          X = left + ((right - left) * (i + 1)) / 5;
        beam(o, 'metal', [x, Y + 0.06, PF + 0.03], [X, Y + 0.89, PF + 0.03], 0.025, 0.025, C.metal);
        beam(o, 'metal', [X, Y + 0.06, PF + 0.03], [x, Y + 0.89, PF + 0.03], 0.025, 0.025, C.metal);
      }
    }
  }
  if (lod > 1) {
    for (const side of [-1, 1])
      for (let y = Y + 0.15; y < 6; y += 0.45)
        b(o, 'stone', side * W - 0.21, y, F - 0.01, side * W + 0.21, y + 0.25, F + 0.24, C.trim);
    for (let i = 0; i < 22; i++) {
      const x = -10 + i * 0.95;
      beam(o, 'roof', [x, 13.86, z0], [x * 0.65, 16.09, z0 + 4.2], 0.055, 0.06, C.roof);
      beam(o, 'roof', [x, 13.86, z1], [x * 0.65, 16.09, z1 - 4.2], 0.055, 0.06, C.roof);
    }
  }
}
export const buildSkyline = (o) => build(o, 0),
  buildDistrict = (o) => build(o, 1),
  buildStreet = (o) => build(o, 2),
  buildCloseup = (o) => build(o, 3),
  buildMaster = buildCloseup;
