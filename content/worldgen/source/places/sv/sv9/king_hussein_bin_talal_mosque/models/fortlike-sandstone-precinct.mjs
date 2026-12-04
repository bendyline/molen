/** Fort-like limestone prayer precinct, twin cooling courts and four corner minarets. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  foundation: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.91 },
  stone: { graph: 'stone_limestone', slot: 'wall', metallic: 0, roughness: 0.85 },
  cap: { graph: 'concrete_plain', slot: 'roof', metallic: 0, roughness: 0.82 },
  metal: { graph: 'metal_painted', slot: 'trim', metallic: 0.35, roughness: 0.56 },
  oak: {
    localRef: 'palette:#ffffff',
    name: 'dark timber viewing galleries',
    slot: 'wall',
    metallic: 0,
    roughness: 0.73,
  },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'recessed mosque windows and doors',
    slot: 'window',
    metallic: 0.07,
    roughness: 0.55,
  },
};
const stone = [0.77, 0.71, 0.6];
const cream = [0.83, 0.78, 0.67];
const bronze = [0.44, 0.35, 0.24];
const copper = [0.47, 0.5, 0.42];
const oak = [0.3, 0.25, 0.2];
const dark = [0.25, 0.26, 0.23];
const paving = [0.64, 0.6, 0.53];
const tau = 2 * Math.PI;
const tint = (v, f) => v.map((x) => x * f);
function face(out, slot, pts, dir, color) {
  const n = normalFor(...pts.slice(0, 3));
  const points = n.reduce((sum, x, i) => sum + x * dir[i], 0) >= 0 ? pts : [...pts].reverse();
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}
function archBay(out, frame, center, wide, spring, rise, top, tier, pointed = false) {
  const point = (x, y, z) => frame(center + x, y, z);
  const frontNormal = frame(0, 0, 1).map((v, i) => v - frame(0, 0, 0)[i]);
  const direction = (z) => frontNormal.map((v) => v * (z === 0 ? 1 : -1));
  const divisions = [3, 7, 15][tier];
  const curve = (theta, depth) => [
    -wide * Math.cos(theta),
    spring + rise * Math.pow(Math.sin(theta), pointed ? 0.77 : 1),
    depth,
  ];
  for (let i = 0; i < divisions; i++) {
    const a = (i * Math.PI) / divisions;
    const b = ((i + 1) * Math.PI) / divisions;
    for (const z of [0, -2.25]) {
      const [l, ly] = curve(a, z);
      const [r, ry] = curve(b, z);
      const [u, v] = [point(l, ly, z), point(r, ry, z)];
      const w = point(r, ry + 0.43, z);
      const q = point(l, ly + 0.43, z);
      face(out, 'stone', [u, v, w, q], direction(z), tint(cream, i % 2 === 0 ? 0.92 : 1.0));
      face(out, 'stone', [q, w, point(r, top, z), point(l, top, z)], direction(z), stone);
    }
    face(
      out,
      'stone',
      [
        point(...curve(a, 0)),
        point(...curve(a, -2.25)),
        point(...curve(b, -2.25)),
        point(...curve(b, 0)),
      ],
      [0, -1, 0],
      cream,
    );
  }
}
function frontArcade(out, tier) {
  const z = 32.4;
  const top = 12.8;
  const frame = (x, y, d) => [x, y, z + d];
  for (let i = -2; i <= 2; i++) archBay(out, frame, i * 10.15, 3.74, 6.75, 3.42, top, tier);
  for (let i = -3; i <= 2; i++) {
    const x = (i + 0.5) * 10.15;
    box(out, 'stone', [x - 1.335, 1.08, z - 2.25], [x + 1.335, top, z], stone);
    if (tier > 0) {
      box(out, 'stone', [x - 1.48, 1.08, z - 2.4], [x + 1.48, 2.0, z + 0.15], cream);
      box(out, 'stone', [x - 1.46, 6.29, z - 2.4], [x + 1.46, 6.76, z + 0.14], cream);
    }
  }
  for (const x of [-32.9, 32.9]) {
    box(out, 'stone', [x - 6.3, 1.08, 25.4], [x + 6.3, top, 32.4], stone);
    const shortDome = [
      [12.8, 1.5, 1.5, 'cap', cream],
      [13.35, 1.48, 1.48, 'cap', cream],
      [14.18, 0.72, 0.72, 'metal', copper],
      [14.56, 0.05, 0.05, 'metal', copper],
    ];
    if (tier > 0) profile(out, shortDome, 12, [x, 30.3]);
  }
  box(out, 'cap', [-39.1, top, 29.77], [39.1, top + 0.35, 32.64], cream);
}
function squares(out, tier) {
  for (const x of [-38.7, 38.7])
    for (const z of [-29.8, 29.8]) {
      box(out, 'stone', [x - 3.8, 1.06, z - 3.8], [x + 3.8, 17.7, z + 3.8], stone);
      box(out, 'stone', [x - 4.15, 17.68, z - 4.15], [x + 4.15, 18.48, z + 4.15], cream);
      box(out, 'stone', [x - 2.84, 18.46, z - 2.84], [x + 2.84, 24.1, z + 2.84], cream);
      box(out, 'oak', [x - 3.0, 23.98, z - 3.0], [x + 3.0, 27.24, z + 3.0], oak);
      box(out, 'oak', [x - 3.35, 27.24, z - 3.35], [x + 3.35, 27.66, z + 3.35], bronze);
      const roof = [
        [27.66, 2.9, 2.9, 'cap', stone],
        [28.0, 2.58, 2.58, 'cap', stone],
        [28.4, 1.6, 1.6, 'metal', bronze],
        [30.0, 1.2, 1.2, 'metal', copper],
        [31.28, 0.11, 0.11, 'metal', copper],
        [31.85, 0.02, 0.02, 'metal', bronze],
      ];
      const crown = tier === 0 ? [roof[0], roof[2], roof[5]] : roof;
      profile(out, crown, [5, 10, 18][tier], [x, z]);
      box(out, 'glass', [x - 0.63, 19.04, z + 2.82], [x + 0.63, 22.45, z + 2.9], dark);
      if (tier > 0)
        for (const dx of [-2.48, 0, 2.48]) {
          box(out, 'oak', [x + dx - 0.16, 24, z + 2.98], [x + dx + 0.16, 27.24, z + 3.11], bronze);
        }
    }
}
function vault(out, tier) {
  box(out, 'stone', [-22, 1.05, -28.8], [22, 14.15, 15.65], stone);
  box(out, 'cap', [-22.38, 13.88, -29.0], [22.38, 14.48, 15.94], cream);
  const rows = [8, 16, 32][tier];
  for (let i = 0; i < rows; i++) {
    const a = (i * Math.PI) / rows;
    const b = ((i + 1) * Math.PI) / rows;
    const p = (f, z) => [17.0 * Math.cos(f), 14.43 + 5.3 * Math.sin(f), z];
    face(
      out,
      'cap',
      [p(a, -28.8), p(b, -28.8), p(b, 15.5), p(a, 15.5)],
      [0, 1, 0],
      tint(cream, 0.93 + 0.022 * (i % 4)),
    );
    if (tier > 0)
      for (const z of [-28.8, 15.5]) {
        const points = [p(a, z), p(b, z), [0, 14.43, z]];
        if (z > 0 !== normalFor(...points)[2] > 0) points.reverse();
        out.addTriangle(
          'stone',
          'palette:#ffffff',
          points,
          normalFor(...points),
          [
            [0, 0],
            [1, 0],
            [1, 1],
          ],
          cream,
        );
      }
  }
  const dome = [
    [19.72, 5.13, 5.13, 'cap', cream],
    [21.0, 5.12, 5.12, 'cap', cream],
    [22.05, 4.83, 4.83, 'metal', copper],
    [23.5, 3.79, 3.79, 'metal', copper],
    [25.01, 0.45, 0.45, 'metal', copper],
    [25.4, 0.038, 0.038, 'metal', bronze],
  ];
  profile(out, tier === 0 ? [dome[0], dome[2], dome[5]] : dome, [8, 14, 22][tier], [0, -14.4]);
  box(out, 'glass', [-3.05, 1.25, 15.62], [3.05, 7.24, 15.85], dark);
  const count = tier === 0 ? 0 : tier === 1 ? 7 : 11;
  for (let i = 0; i < count; i++) {
    const x = ((i + 0.5) * 39) / count - 19.5;
    box(out, 'glass', [x - 0.55, 8.44, 15.62], [x + 0.55, 11.93, 15.77], dark);
  }
}
// The lowest treads follow the crossfall of the east approach.
function approach(out, tier) {
  const breakpoints = [-25, 0, 25];
  const toeHeights = [-1.46, -0.86, 0.17];
  const edge = (at, step) => [breakpoints[at], 0.19 + (toeHeights[at] - 0.19) * step / 6, 41.1 + 1.1 * step];
  if (tier === 0) {
    face(out, 'foundation', [edge(0, 0), edge(2, 0), edge(2, 6), edge(0, 6)], [0, 1, 0], paving);
    return;
  }
  for (let step = 0; step < 6; step++) {
    for (let at = 0; at < 2; at++) {
      const a = edge(at, step);
      const b = edge(at + 1, step);
      const c = edge(at + 1, step + 1);
      const d = edge(at, step + 1);
      face(out, 'foundation', [a, b, [c[0], b[1], c[2]], [d[0], a[1], d[2]]], [0, 1, 0], paving);
      face(out, 'foundation', [step === 5 ? [d[0], -2.15, d[2]] : d, step === 5 ? [c[0], -2.15, c[2]] : c, [c[0], b[1], c[2]], [d[0], a[1], d[2]]], [0, 0, 1], paving);
    }
    for (const at of [0, 2]) {
      const a = edge(at, step);
      const b = edge(at, step + 1);
      face(out, 'foundation', [[a[0], -2.15, a[2]], [b[0], -2.15, b[2]], [b[0], a[1], b[2]], a], [at === 0 ? -1 : 1, 0, 0], paving);
    }
  }
}

function courts(out, tier) {
  approach(out, tier);
  box(out, 'foundation', [-44.3, -3.4, -35.6], [44.3, 1.08, 34.2], paving);
  box(out, 'foundation', [-25, -2.15, 33.9], [25, 0.19, 41.1], paving);
  for (let step = 0; step < 5; step++) {
    const width = 25.0 - step * 0.36;
    box(
      out,
      'foundation',
      [-width, 0.19 * step, 33.9],
      [width, 0.19 * (step + 1), 41.1 - step * 1.21],
      paving,
    );
  }
  for (const sign of [-1, 1]) {
    const x = sign * 36.1;
    const outside = tier === 0 ? x : x + 2.54 * sign;
    const wall = tier === 0 ? 3.1 : 0.56;
    box(out, 'stone', [outside - wall, 1.05, -28.7], [outside + wall, 11.0, 30.0], stone);
    box(out, 'cap', [x - 3.45, 10.94, -29.04], [x + 3.45, 11.36, 30.15], cream);
    if (tier > 0) {
      const frame = (u, y, depth) => [x - 3.19 * sign - depth * sign, y, u * sign];
      for (const z of [-22, -14, -6, 2, 10, 18, 26]) {
        archBay(out, frame, z, 2.3, 4.35, 2.45, 10.75, tier, true);
        const v = z * sign;
        box(out, 'stone', [x - 4.03, 1.06, v - 3.98], [x + 4.03, 10.75, v - 2.3], cream);
      }
    }
  }
  box(out, 'stone', [-40.8, 1.06, -34.8], [40.8, 11.5, -28.2], stone);
  box(out, 'cap', [-41.0, 11.45, -35.05], [41.0, 11.9, -28.0], cream);
}
function parapets(out, tier) {
  const count = [8, 15, 24][tier];
  for (let i = 0; i < count; i++) {
    const x = ((i + 0.5) * 76) / count - 38;
    box(out, 'stone', [x - 0.74, 13.13, 31.51], [x + 0.74, 14.22, 32.54], cream);
    if (tier > 0) {
      box(out, 'stone', [x - 0.68, 11.88, -35.0], [x + 0.68, 13.02, -34.09], cream);
    }
  }
  if (tier > 0)
    for (const x of [-39.0, 39.0])
      for (const z of [-24, -16, -8, 0, 8, 16, 24]) {
        box(out, 'stone', [x - 0.49, 11.32, z - 0.59], [x + 0.49, 12.46, z + 0.59], cream);
      }
}
function build(out, tier) {
  courts(out, tier);
  vault(out, tier);
  frontArcade(out, tier);
  squares(out, tier);
  parapets(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
