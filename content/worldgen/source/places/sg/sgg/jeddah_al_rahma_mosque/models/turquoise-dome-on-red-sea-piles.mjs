/** White pile-supported prayer hall and turquoise dome off the North Corniche. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.9 },
  plaster: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.81 },
  roof: { graph: 'metal_painted', slot: 'roof', metallic: 0.29, roughness: 0.56 },
  trim: { graph: 'metal_painted', slot: 'trim', metallic: 0.34, roughness: 0.59 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'shaded mosque windows and arches',
    slot: 'window',
    metallic: 0.1,
    roughness: 0.35,
  },
};
const cream = [0.86, 0.85, 0.8],
  pale = [0.83, 0.83, 0.79],
  shadow = [0.68, 0.7, 0.66],
  stone = [0.7, 0.72, 0.7];
const teal = [0.27, 0.62, 0.6],
  green = [0.33, 0.58, 0.56],
  slate = [0.31, 0.42, 0.43];
const cap = [0.67, 0.6, 0.44];
const axes = [
  [0, 1],
  [1, 0],
  [0, -1],
  [-1, 0],
];
const tint = (c, f) => c.map((v) => v * f);
function face(out, key, pts, dir, color) {
  const n = normalFor(...pts.slice(0, 3));
  const p = n.reduce((sum, v, i) => sum + v * dir[i], 0) >= 0 ? pts : [...pts].reverse();
  if (p.length === 3)
    out.addTriangle(
      key,
      'palette:#ffffff',
      p,
      normalFor(...p),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  else quad(out, key, p, normalFor(...p.slice(0, 3)), color);
}
function pierDeck(out, tier) {
  box(out, 'base', [-24.5, 2.14, -24.8], [24.5, 2.9, 24.2], stone);
  box(out, 'plaster', [-24.59, 2.9, -24.9], [24.59, 3.14, 24.3], cream);
  const x = tier === 0 ? [-21, 21] : [-21, -14, -7, 0, 7, 14, 21];
  const z = tier === 0 ? [-21, 20] : [-21, -13, -4, 5, 14, 20];
  for (const u of x)
    for (const w of z)
      box(out, 'base', [u - 0.47, 0, w - 0.47], [u + 0.47, 2.24, w + 0.47], shadow);
  box(out, 'base', [-3.76, 2.12, 23.8], [3.76, 3.0, 43.1], stone);
  for (const w of tier === 0 ? [27, 40.3] : [26, 33.2, 40.3])
    for (const u of [-2.72, 2.72])
      box(out, 'base', [u - 0.39, 0, w - 0.39], [u + 0.39, 2.19, w + 0.39], shadow);
  for (const u of [-3.59, 3.59]) {
    box(out, 'plaster', [u - 0.16, 2.95, 23.9], [u + 0.16, 3.95, 43.06], cream);
    if (tier > 0) box(out, 'plaster', [u - 0.21, 3.94, 23.88], [u + 0.21, 4.06, 43.13], cream);
  }
}
function arcade(out, dir, along, z, wide, spring, rise, tier) {
  const [dx, dz] = dir;
  const outward = [dx, 0, dz];
  const p = (u, y, v) => [dz * (along + u) + dx * (z + v), y, dz * (z + v) - dx * (along + u)];
  const arch = (a, r, extra, depth) =>
    p(-r * Math.cos(a), spring + (rise + extra) * Math.sin(a), depth);
  const segments = [3, 5, 10][tier],
    high = spring + rise + 0.38;
  for (let j = 0; j < segments; j++) {
    const a = (j * Math.PI) / segments,
      b = ((j + 1) * Math.PI) / segments;
    const nearA = arch(a, wide, 0, 0),
      nearB = arch(b, wide, 0, 0);
    if (tier > 0)
      face(
        out,
        'plaster',
        [nearA, nearB, arch(b, wide + 0.08, 0.13, 0), arch(a, wide + 0.08, 0.13, 0)],
        outward,
        cream,
      );
    const upperA = tier === 0 ? nearA : arch(a, wide + 0.08, 0.13, 0),
      upperB = tier === 0 ? nearB : arch(b, wide + 0.08, 0.13, 0);
    face(
      out,
      'plaster',
      [upperA, upperB, [upperB[0], high, upperB[2]], [upperA[0], high, upperA[2]]],
      outward,
      pale,
    );
    if (tier > 0)
      face(
        out,
        'plaster',
        [nearA, nearB, arch(b, wide, 0, -0.19), arch(a, wide, 0, -0.19)],
        [0, -1, 0],
        shadow,
      );
  }
  for (const u of [-wide - 0.16, wide + 0.16]) {
    const [x, , z] = p(u, 3.1, -0.09);
    box(out, 'plaster', [x - 0.15, 3.02, z - 0.15], [x + 0.15, high, z + 0.15], cream);
  }
}
function hall(out, tier) {
  box(out, 'plaster', [-15.98, 3.12, -16.6], [15.98, 12.52, 10.2], cream);
  box(out, 'plaster', [-16.48, 12.4, -16.96], [16.48, 13.01, 10.47], cream);
  const count = [4, 7, 11][tier];
  const positions = Array.from({ length: count }, (_, i) => ((i + 0.5) * 29) / count - 14.5);
  for (const d of axes) {
    const dist = d[0] !== 0 ? 16.0 : d[1] > 0 ? 10.21 : 16.61;
    const [dx, dz] = d;
    const p = (x, y, z) => [dz * x + dx * z, y, dz * z - dx * x];
    for (const u of positions.filter((x) => d[0] === 0 || Math.abs(x) < 12)) {
      const w = tier === 0 ? 0.57 : 0.63;
      const depth = dist + 0.017;
      const across = (x, y) => p(u + x, y, depth);
      face(
        out,
        'glass',
        [across(-w, 5.39), across(w, 5.39), across(w, 9.17), across(-w, 9.17)],
        [dx, 0, dz],
        slate,
      );
    }
  }
  const edge = [18.15, 20.96, 18.15, 22.6];
  for (const [i, d] of axes.entries()) {
    const count = [3, 6, 10][tier];
    for (let j = 0; j < count; j++) {
      const u = ((j + 0.5) * 38.8) / count - 19.4;
      arcade(out, d, u, edge[i], (38.8 / count - 0.42) / 2, 5.01, 1.03, tier);
    }
    const [dx, dz] = d,
      x = dx * edge[i],
      z = dz * edge[i];
    const [hx, hz] = dx === 0 ? [19.81, 0.4] : [0.4, 19.81];
    box(out, 'plaster', [x - hx, 6.36, z - hz], [x + hx, 6.57, z + hz], cream);
  }
}
function mainDome(out, tier) {
  const z = -3.62;
  const rings = [
    [12.93, 10.63, 10.63, 'plaster', cream],
    [13.85, 9.91, 9.91, 'plaster', cream],
    [14.34, 9.35, 9.35, 'roof', teal],
    [15.65, 9.32, 9.32, 'roof', teal],
    [17.52, 8.77, 8.77, 'roof', teal],
    [19.16, 7.84, 7.84, 'roof', green],
    [20.66, 6.21, 6.21, 'roof', teal],
    [21.82, 4.25, 4.25, 'roof', green],
    [22.46, 2.08, 2.08, 'roof', teal],
    [22.67, 0.25, 0.25, 'roof', teal],
    [23.53, 0.061, 0.061, 'trim', cap],
  ];
  profile(out, tier === 0 ? [0, 2, 4, 6, 8, 10].map((i) => rings[i]) : rings, [12, 26, 54][tier], [
    0,
    z,
  ]);
  for (const [i, [dx, dz]] of axes.entries()) {
    const count = tier === 2 ? 13 : tier === 1 ? 7 : 3;
    for (let j = 0; j < count; j++) {
      const u = ((j + 0.5) * 30) / count - 15;
      const edge = i === 2 ? 15.9 : i === 0 ? 9.89 : 15.65;
      const x = dz * u + dx * edge,
        zz = dz * edge - dx * u;
      const h = 13.01;
      const mini = [
        [h, 0.42, 0.42, 'plaster', cream],
        [h + 0.22, 0.42, 0.42, 'plaster', cream],
        [h + 0.53, 0.27, 0.27, 'roof', cream],
        [h + 0.67, 0.046, 0.046, 'roof', cream],
      ];
      profile(out, tier === 0 ? [mini[0], mini[3]] : mini, [4, 5, 8][tier], [x, zz]);
    }
  }
}
function minaret(out, tier) {
  const x = 18.5,
    z = -11.9;
  box(out, 'plaster', [x - 1.61, 3.06, z - 1.61], [x + 1.61, 7.24, z + 1.61], cream);
  const rings = [
    [7.21, 1.37, 1.37, 'plaster', cream],
    [8.08, 1.31, 1.31, 'plaster', cream],
    [25.1, 0.95, 0.95, 'plaster', cream],
    [25.67, 1.44, 1.44, 'plaster', pale],
    [26.36, 1.44, 1.44, 'plaster', cream],
    [26.58, 0.88, 0.88, 'plaster', cream],
    [30.92, 0.74, 0.74, 'plaster', cream],
    [31.29, 0.88, 0.88, 'roof', teal],
    [32.47, 0.6, 0.6, 'roof', teal],
    [33.36, 0.15, 0.15, 'roof', green],
    [34.52, 0.042, 0.042, 'trim', cap],
  ];
  profile(out, tier === 0 ? [0, 2, 4, 6, 8, 10].map((i) => rings[i]) : rings, [5, 12, 24][tier], [
    x,
    z,
  ]);
}
function build(out, tier) {
  pierDeck(out, tier);
  hall(out, tier);
  mainDome(out, tier);
  minaret(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
