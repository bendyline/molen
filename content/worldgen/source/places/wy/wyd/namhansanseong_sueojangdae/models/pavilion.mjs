import { readFileSync } from 'node:fs';
const inscription = JSON.parse(readFileSync(new URL('./plaque-geometry.json', import.meta.url)));
import { box, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  face,
  palette,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
export const surfaces = {
  wood: { slot: 'wall', graph: 'wood_plain', roughness: 0.9 },
  green: { slot: 'trim', graph: 'wood_plain', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'slate', roughness: 0.94 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.98 },
  rubble: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.99 },
  paint: { slot: 'trim', graph: 'plaster_lime', roughness: 0.93 },
};
const C = palette({
  red: 'ad6155',
  green: '71947d',
  deepGreen: '376857',
  pale: 'a9b49b',
  roof: '7c8485',
  stone: 'c6bfae',
  rubble: 'c2beb2',
  cream: 'd4c8a4',
  blue: '5186a6',
  yellow: 'bda24c',
  vermilion: 'b4644d',
  dark: '494943',
  inner: '654840',
});
const B = (o, a, b, role = 'wood', color = C.red) =>
    box(
      role === 'rubble'
        ? {
            addQuad(c, r, p, n, uv, t) {
              const u = Math.abs(n[1]) > 0.9 ? [1, 0, 0] : [n[2], 0, -n[0]],
                v = Math.abs(n[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0];
              o.addQuad(
                c,
                'metric:uv',
                p,
                n,
                p.map((q) => [
                  q.reduce((a, x, i) => a + x * u[i], 0) / 2.5,
                  q.reduce((a, x, i) => a + x * v[i], 0) / 2.5,
                ]),
                t,
              );
            },
          }
        : o,
      role,
      a,
      b,
      color,
    ),
  R = (o, a, b, w, d = w, role = 'green', color = C.green) => beam(o, role, a, b, w, d, color),
  P = (o, role, p, n, color) => face(o, role, p, n, color);
function circle(o, x, y, z, r, color, n = 12) {
  const points = Array.from({ length: n }, (_, i) => [
    x + r * Math.cos((i * 2 * Math.PI) / n),
    y + r * Math.sin((i * 2 * Math.PI) / n),
    z,
  ]);
  P(o, 'paint', points, [0, 0, Math.sign(z) || 1], color);
}
function badge(o, x, y, z, r, tier) {
  if (!tier) return;
  circle(o, x, y, z, r, C.yellow, tier > 1 ? 18 : 8);
  if (tier > 1) {
    for (let k = 0; k < 3; k++) {
      const color = [C.vermilion, C.blue, C.yellow][k],
        a = (k * Math.PI * 2) / 3;
      const p = [[x, y, z + Math.sign(z) * 0.006]];
      for (let i = 0; i <= 8; i++) {
        const q = a + ((i / 8) * Math.PI * 2) / 3;
        p.push([x + r * 0.92 * Math.cos(q), y + r * 0.92 * Math.sin(q), z + Math.sign(z) * 0.006]);
      }
      P(o, 'paint', p, [0, 0, Math.sign(z) || 1], color);
    }
  }
}
function roof(o, hx, hz, y, ix, iz, top, tier, upper = false) {
  const split = tier === 0 ? 1 : tier === 1 ? 2 : 4,
    ts = tier === 0 ? [0, 1] : [0, 0.25, 0.58, 1],
    corners = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ],
    rows = [];
  const point = (nx, nz, t) => [
    nx * (hx + (ix - hx) * t),
    y +
      (top - y) * t -
      0.2 * Math.sin(Math.PI * t) +
      0.46 * Math.pow(1 - t, 2) * Math.pow(Math.abs(nx * nz), 2),
    nz * (hz + (iz - hz) * t),
  ];
  for (const t of ts) {
    const row = [];
    for (let k = 0; k < 4; k++)
      for (let j = 0; j < split; j++) {
        const a = corners[k],
          b = corners[(k + 1) % 4],
          u = j / split;
        row.push(point(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, t));
      }
    rows.push(row);
  }
  for (let j = 0; j < rows.length - 1; j++)
    for (let k = 0; k < rows[j].length; k++) {
      const n = (k + 1) % rows[j].length,
        ps = [rows[j][k], rows[j][n], rows[j + 1][n], rows[j + 1][k]];
      P(o, 'roof', ps, [0, 1, 0], C.roof);
      P(
        o,
        'green',
        ps.map((p) => [p[0], p[1] - 0.16, p[2]]),
        [0, -1, 0],
        C.deepGreen,
      );
    }
  for (let k = 0; k < rows[0].length; k++) {
    const n = (k + 1) % rows[0].length,
      a = rows[0][k],
      b = rows[0][n];
    P(
      o,
      'green',
      [a, b, [b[0], b[1] - 0.17, b[2]], [a[0], a[1] - 0.17, a[2]]],
      [a[0] + b[0], 0, a[2] + b[2]],
      C.green,
    );
  }
  if (upper) {
    const a = [-ix, top + 1.35, 0],
      b = [ix, top + 1.35, 0],
      q = [
        [-ix, top, -iz],
        [ix, top, -iz],
        [ix, top, iz],
        [-ix, top, iz],
      ];
    P(o, 'roof', [q[0], q[1], b, a], [0, 1, -1], C.roof);
    P(o, 'roof', [q[3], q[2], b, a], [0, 1, 1], C.roof);
    P(o, 'green', [q[0], q[3], a], [-1, 0, 0], C.deepGreen);
    P(o, 'green', [q[1], q[2], b], [1, 0, 0], C.deepGreen);
    R(o, a, b, 0.17, 0.25, 'paint', C.cream);
    if (tier)
      for (const x of [-ix, ix]) {
        B(o, [x - 0.18, top + 1.28, -0.24], [x + 0.18, top + 1.72, 0.24], 'roof', C.roof);
        R(
          o,
          [x, top + 1.5, 0],
          [x + Math.sign(x) * 0.22, top + 1.88, 0],
          0.17,
          0.19,
          'roof',
          C.roof,
        );
      }
  }
  if (tier > 1) {
    for (let side = 0; side < 4; side++) {
      const a = corners[side],
        b = corners[(side + 1) % 4],
        width = (side % 2 ? hz : hx) * 2,
        N = Math.floor(width / (tier === 1 ? 1.25 : 0.46));
      for (let i = 0; i <= N; i++) {
        const u = i / N,
          nx = a[0] + (b[0] - a[0]) * u,
          nz = a[1] + (b[1] - a[1]) * u,
          p = point(nx, nz, 0),
          q = point(nx, nz, 0.63);
        R(
          o,
          [p[0], p[1] - 0.19, p[2]],
          [q[0], q[1] - 0.19, q[2]],
          tier === 1 ? 0.09 : 0.07,
          0.1,
          'green',
          C.green,
        );
        if (tier > 2) {
          const p2 = p.map((v, k) => (k === 1 ? v - 0.19 : v));
          tube(o, 'paint', p2, [p2[0] + nx * 0.035, p2[1], p2[2] + nz * 0.035], 0.06, C.cream, 6);
        }
      }
    }
  }
  if (tier > 1) {
    for (let side = 0; side < 4; side++) {
      const a = corners[side],
        b = corners[(side + 1) % 4],
        N = Math.floor(((side % 2 ? hz : hx) * 2) / (tier === 3 ? 0.31 : 0.85));
      for (let i = 0; i <= N; i++) {
        const u = i / N,
          nx = a[0] + (b[0] - a[0]) * u,
          nz = a[1] + (b[1] - a[1]) * u;
        for (let j = 0; j < ts.length - 1; j++) {
          const p = point(nx, nz, ts[j]),
            q = point(nx, nz, ts[j + 1]);
          p[1] += 0.025;
          q[1] += 0.025;
          tube(o, 'roof', p, q, tier === 3 ? 0.055 : 0.045, C.roof, 4);
        }
      }
    }
  }
  for (const side of [-1, 1]) {
    const samples = tier ? [0, 0.2, 0.4, 0.6, 0.8, 1] : [0, 1];
    for (let j = 0; j < samples.length - 1; j++) {
      const p = point(side, 1 - 2 * samples[j], 0),
        q = point(side, 1 - 2 * samples[j + 1], 0);
      R(o, [p[0], p[1] + 0.1, p[2]], [q[0], q[1] + 0.1, q[2]], 0.16, 0.19, 'paint', C.cream);
    }
    if (tier)
      for (const front of [-1, 1]) {
        const p = point(side, front, 0);
        R(
          o,
          [p[0], p[1] + 0.1, p[2]],
          [p[0] + side * 0.15, p[1] + 0.48, p[2] + front * 0.1],
          0.16,
          0.18,
          'roof',
          C.roof,
        );
      }
  }
}
function paintedBeam(o, a, b, y, role, tier) {
  const x = a[0] === b[0],
    width = x ? 0.22 : b[0] - a[0],
    depth = x ? b[1] - a[1] : 0.22;
  B(
    o,
    [a[0] - (x ? 0.11 : 0), y, a[1] - (x ? 0 : 0.11)],
    [a[0] + width - (x ? 0.11 : 0), y + 0.34, a[1] + depth - (x ? 0 : 0.11)],
    role,
    C.green,
  );
  if (tier)
    for (const h of [y + 0.055, y + 0.285])
      R(
        o,
        [a[0], h, a[1] + (x ? 0 : 0.13)],
        [b[0], h, b[1] + (x ? 0 : 0.13)],
        0.035,
        0.035,
        'paint',
        C.pale,
      );
}
function build(o, tier) {
  B(o, [-6.9, -1.5, -5.9], [6.9, 1.04, 5.9], 'rubble', C.rubble);
  B(o, [-7.0, 1.04, -6], [7.0, 1.2, 6], 'stone', C.stone);
  const stepCount = tier === 0 ? 3 : 7;
  for (let i = 0; i < stepCount; i++) {
    const bottom = -0.38 + (i * 1.58) / stepCount,
      top = -0.38 + ((i + 1) * 1.58) / stepCount,
      z = 8.9 - (i * 2.9) / stepCount;
    B(o, [-1.65, -0.55, 6], [1.65, top, z], 'stone', C.stone);
  }
  const xs = [-6, -3.6, -1.2, 1.2, 3.6, 6],
    zs = [-5, -2.5, 0, 2.5, 5],
    posts = [];
  for (const x of xs) for (const z of [-5, 5]) posts.push([x, z]);
  for (const x of [-6, 6]) for (const z of zs.slice(1, -1)) posts.push([x, z]);
  for (const [x, z] of posts) {
    tube(o, 'stone', [x, 1.2, z], [x, 1.82, z], 0.32, C.stone, tier ? 8 : 4);
    tube(o, 'wood', [x, 1.8, z], [x, 4.75, z], 0.21, C.red, tier > 1 ? 10 : 4);
  }
  // The photographed recessed timber backing leaves an open circulation ring.
  B(o, [-4.8, 1.2, -3.1], [4.8, 1.45, 3.1], 'wood', C.red);
  B(o, [-4.8, 1.45, -3.12], [4.8, 5.65, -2.96], 'wood', C.inner);
  for (const x of [-4.8, 4.65]) B(o, [x, 1.45, -3.05], [x + 0.15, 5.65, -1.1], 'wood', C.inner);
  B(o, [-4.8, 5.6, -3.1], [4.8, 5.78, 3.1], 'wood', C.inner);
  for (const x of tier ? [-4.8, -1.6, 1.6, 4.8] : [-4.8, 4.8])
    for (const z of [-3.1, 3.1])
      B(o, [x - 0.13, 1.45, z - 0.13], [x + 0.13, 6.15, z + 0.13], 'wood', C.red);
  if (tier) {
    for (const z of [-3.1, 3.1])
      for (const [a, b] of z > 0
        ? [
            [-4.8, -1.0],
            [1.0, 4.8],
          ]
        : [[-4.8, 4.8]]) {
        R(o, [a, 1.98, z], [b, 1.98, z], 0.1, 0.1, 'wood', C.red);
        for (const x of [a, b]) R(o, [x, 1.45, z], [x, 1.98, z], 0.09, 0.09, 'wood', C.red);
      }
    for (const x of [-4.8, 4.8]) R(o, [x, 1.98, -3.1], [x, 1.98, 3.1], 0.1, 0.1, 'wood', C.red);
  }
  for (const z of [-5, 5]) paintedBeam(o, [-6, z], [6, z], 4.15, 'green', tier);
  for (const x of [-6, 6]) paintedBeam(o, [x, -5], [x, 5], 4.15, 'green', tier);
  if (tier)
    for (const [x, z] of posts) {
      for (let k = 0; k < (tier === 1 ? 1 : 2); k++) {
        const yy = 4.4 + k * 0.23;
        B(
          o,
          [x - 0.42 - k * 0.14, yy, z - 0.21],
          [x + 0.42 + k * 0.14, yy + 0.15, z + 0.21],
          'green',
          k ? C.pale : C.green,
        );
        B(
          o,
          [x - 0.2, yy, z - 0.4 - k * 0.13],
          [x + 0.2, yy + 0.15, z + 0.4 + k * 0.13],
          'green',
          C.green,
        );
      }
      if (tier > 1)
        for (const sign of [-1, 1])
          R(o, [x, 3.95, z], [x + sign * 0.8, 4.5, z], 0.1, 0.13, 'green', C.green);
    }
  roof(o, 9, 8.55, 4.85, 5.05, 3.25, 6.15, tier, false);
  // Upper closed shutters, three front bays and two side bays.
  B(o, [-4.8, 5.95, -3.1], [4.8, 7.9, 3.1], 'green', C.green);
  const upXs = [-4.8, -1.6, 1.6, 4.8];
  for (const x of upXs)
    for (const z of [-3.1, 3.1])
      B(o, [x - 0.15, 5.9, z - 0.15], [x + 0.15, 8.25, z + 0.15], 'wood', C.red);
  for (const x of [-4.8, 4.8]) B(o, [x - 0.15, 5.9, -0.15], [x + 0.15, 8.25, 0.15], 'wood', C.red);
  for (const z of [-3.12, 3.12]) {
    paintedBeam(o, [-4.8, z], [4.8, z], 7.85, 'green', tier);
    if (tier) {
      for (const x of [-4, -2.4, -0.8, 0.8, 2.4, 4]) {
        B(o, [x - 0.67, 6.12, z - 0.035], [x + 0.67, 7.56, z + 0.035], 'green', C.green);
        badge(o, x, 6.82, z + Math.sign(z) * 0.06, 0.4, tier);
        for (const u of [x - 0.67, x + 0.67])
          R(
            o,
            [u, 6.12, z + Math.sign(z) * 0.08],
            [u, 7.56, z + Math.sign(z) * 0.08],
            0.045,
            0.045,
            'wood',
            C.red,
          );
      }
    }
  }
  for (const x of [-4.82, 4.82]) paintedBeam(o, [x, -3.1], [x, 3.1], 7.85, 'green', tier);
  roof(o, 6.65, 5.2, 8.15, 4.25, 1.2, 9.65, tier, true);
  // Plaque and bracket rosettes are original simplified painted forms, not copied calligraphy.
  if (tier) {
    B(o, [-2.05, 7.15, 3.2], [2.05, 7.95, 3.3], 'wood', C.red);
    B(o, [-1.96, 7.22, 3.3], [1.96, 7.88, 3.32], 'paint', C.cream);
    for (const x of [-5.8, -3.6, -1.2, 1.2, 3.6, 5.8]) {
      circle(o, x, 4.49, 5.15, 0.13, C.yellow, 8);
      if (tier > 1) circle(o, x, 4.49, 5.16, 0.055, C.vermilion, 8);
    }
  }
  if (tier > 1) {
    const res = tier > 2 ? 40 : 24;
    for (const [i, ch] of [...inscription.front].entries())
      for (const [a, b, c, d] of inscription.glyphs[res][ch]) {
        const x = 1.55 - i * 1.02;
        P(
          o,
          'paint',
          [
            [x - 0.7 / 2 + (a / res) * 0.7, 7.83 - (b / res) * 0.57, 3.328],
            [x - 0.7 / 2 + (c / res) * 0.7, 7.83 - (b / res) * 0.57, 3.328],
            [x - 0.7 / 2 + (c / res) * 0.7, 7.83 - (d / res) * 0.57, 3.328],
            [x - 0.7 / 2 + (a / res) * 0.7, 7.83 - (d / res) * 0.57, 3.328],
          ],
          [0, 0, 1],
          C.dark,
        );
      }
  }
  if (tier > 2) {
    for (const z of [-4.94, 4.94])
      for (let x = -5.85; x < 6; x += 0.65) {
        B(o, [x - 0.2, 4.62, z - 0.04], [x + 0.2, 4.69, z + 0.04], 'paint', C.pale);
      }
    for (const x of [-5.94, 5.94])
      for (let z = -4.7; z < 4.8; z += 0.65)
        B(o, [x - 0.04, 4.62, z - 0.2], [x + 0.04, 4.69, z + 0.2], 'paint', C.pale);
  }
}
export const buildSkyline = (o) => build(o, 0);
export const buildDistrict = (o) => build(o, 1);
export const buildStreet = (o) => build(o, 2);
export const buildCloseup = (o) => build(o, 3);
export const buildMaster = buildCloseup;
