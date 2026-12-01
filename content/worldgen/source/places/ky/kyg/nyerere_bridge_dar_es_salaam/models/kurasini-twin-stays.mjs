/** Kurasini Creek crossing with two concrete pylons and one central stay plane. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  pier: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.88 },
  tower: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.84 },
  stay: { graph: 'metal_painted', slot: 'trim', metallic: 0.37, roughness: 0.59 },
  rail: { graph: 'metal_painted', slot: 'trim', metallic: 0.28, roughness: 0.61 },
  road: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.92 },
};
const stone = [0.56, 0.57, 0.54],
  pale = [0.75, 0.77, 0.73],
  white = [0.83, 0.84, 0.8];
const steel = [0.68, 0.69, 0.64],
  asphalt = [0.29, 0.31, 0.3],
  paint = [0.76, 0.77, 0.7];
const height = (x) => 27.75 - 15.9 * (x / 340) * (x / 340);
const point = (x, y, z) => [x, y + height(x), z];
const line = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);

function girder(out, slot, a, b, x0, x1, y, depth, color) {
  const d = (x, z) => point(x, y - depth, z);
  const [p, q, r, s] = [point(a, y, x0), point(b, y, x0), point(b, y, x1), point(a, y, x1)];
  const [a0, b0, c0, d0] = [d(a, x0), d(b, x0), d(b, x1), d(a, x1)];
  for (const face of [
    [s, r, q, p],
    [a0, b0, c0, d0],
    [p, q, b0, a0],
    [r, s, d0, c0],
  ]) {
    quad(out, slot, face, normalFor(...face.slice(0, 3)), color);
  }
}
function deck(out, tier) {
  const steps = line(-340, 340, [8, 22, 45][tier]);
  for (let i = 0; i < steps.length - 1; i++) {
    const [a, b] = [steps[i], steps[i + 1]];
    girder(out, 'pier', a, b, -16, 16, 0, 0.79, pale);
    girder(out, 'pier', a, b, -10.65, 10.65, -0.71, 2.02, stone);
    if (tier === 0) continue;
    girder(out, 'road', a, b, -13.15, 13.15, 0.055, 0.1, asphalt);
    girder(out, 'pier', a, b, -0.59, 0.59, 0.71, 0.71, pale);
    for (const side of [-1, 1]) {
      const z = side * 15.6;
      girder(out, 'rail', a, b, z - 0.14, z + 0.14, 1.04, 0.175, steel);
    }
    if (tier === 2 && i % 2 === 0)
      for (const z of [-9.1, -4.83, 4.83, 9.1]) {
        const face = [
          point(a, 0.11, z + 0.051),
          point(b, 0.11, z + 0.051),
          point(b, 0.11, z - 0.051),
          point(a, 0.11, z - 0.051),
        ];
        quad(out, 'road', face, normalFor(...face.slice(0, 3)), paint);
      }
  }
  for (const x of [-330, -286, -243, -200, -160, 160, 200, 243, 286, 330]) {
    const top = height(x) - 2.65;
    box(out, 'pier', [x - 3.11, 0, -5.42], [x + 3.11, top - 1.0, 5.42], stone);
    if (tier > 0) box(out, 'pier', [x - 3.65, top - 1, -9.1], [x + 3.65, top + 0.2, 9.1], pale);
  }
}
function pylon(out, x, tier) {
  const y = height(x);
  box(out, 'pier', [x - 6.1, 0, -9.25], [x + 6.1, 4.7, 9.25], stone);
  for (const z of [-7.2, 7.2]) {
    beam(out, 'tower', [x, 4.6, z], [x, y + 0.8, (0.99 * z) / 7.2], 5.1, 5.75, pale);
  }
  const levels = [
    [y, 2.32, 2.14],
    [y + 9.8, 2.17, 1.97],
    [y + 23.0, 1.89, 1.56],
    [y + 43.3, 1.57, 1.32],
    [y + 50.15, 1.3, 1.23],
  ];
  const hw = ([h, a, b]) => [
    [x - a, h, -b],
    [x + a, h, -b],
    [x + a, h, b],
    [x - a, h, b],
  ];
  for (let i = 0; i < levels.length - 1; i++) {
    const a = hw(levels[i]),
      b = hw(levels[i + 1]);
    for (let j = 0; j < 4; j++) {
      const k = (j + 1) % 4;
      const face = [a[k], a[j], b[j], b[k]];
      quad(out, 'tower', face, normalFor(...face.slice(0, 3)), j % 2 ? pale : white);
    }
  }
  const top = hw(levels.at(-1)).reverse();
  quad(out, 'tower', top, normalFor(...top.slice(0, 3)), white);
  const count = [4, 6, 9][tier];
  for (const sign of [-1, 1]) {
    for (let i = 0; i < count; i++) {
      const f = i / (count - 1),
        ax = x + sign * (18 + 74.0 * f);
      const low = point(ax, 0.62, 0);
      const high = [x + sign * (1.82 - 0.35 * f), y + 19.1 + 27.7 * f, 0];
      tube(out, 'stay', low, high, [0.36, 0.22, 0.14][tier], steel, [3, 5, 6][tier]);
      if (tier === 2)
        box(out, 'rail', [ax - 0.42, low[1] - 0.52, -0.3], [ax + 0.42, low[1], 0.3], steel);
    }
  }
}
function build(out, tier) {
  deck(out, tier);
  pylon(out, -100, tier);
  pylon(out, 100, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
