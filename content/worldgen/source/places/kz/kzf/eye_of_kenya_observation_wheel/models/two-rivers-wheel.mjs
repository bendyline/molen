/** Two Rivers observation wheel in a static position with forty enclosed cabins. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
  tubePath,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  rim: { graph: 'metal_painted', slot: 'trim', metallic: 0.31, roughness: 0.55 },
  brace: { graph: 'metal_painted', slot: 'wall', metallic: 0.29, roughness: 0.63 },
  cabin: { graph: 'metal_painted', slot: 'wall', metallic: 0.22, roughness: 0.54 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'observation cabin glazing',
    slot: 'window',
    metallic: 0.2,
    roughness: 0.26,
  },
  base: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.89 },
};
const pearl = [0.82, 0.84, 0.8],
  gray = [0.56, 0.6, 0.58],
  silver = [0.63, 0.69, 0.66];
const red = [0.64, 0.26, 0.21],
  teal = [0.37, 0.55, 0.36],
  glass = [0.19, 0.32, 0.34],
  stone = [0.57, 0.57, 0.53];
const tau = 2 * Math.PI,
  hubY = 30.27,
  rimRadius = 29.44;
const point = (a, r, z) => [r * Math.cos(a), hubY + r * Math.sin(a), z];
const tint = (rgb, f) => rgb.map((v) => v * f);

function rim(out, tier) {
  const n = [48, 80, 144][tier];
  const thick = [0.26, 0.27, 0.28][tier],
    zs = tier === 0 ? [0] : [-1.64, 1.64];
  for (const z of zs) {
    const points = Array.from({ length: n }, (_, i) => point((tau * i) / n, rimRadius, z));
    tubePath(out, 'rim', points, thick, pearl, [3, 4, 6][tier], true);
    const spokes = [15, 32, 40][tier];
    for (let i = 0; i < spokes; i++) {
      const a = (i * tau) / spokes;
      const center = point(a, 1.29, z * 0.52);
      const to = point(a + 0.018 * (i % 2 === 0 ? 1 : -1), rimRadius - 0.22, z);
      tube(out, 'rim', center, to, [0.066, 0.048, 0.039][tier], silver, tier === 2 ? 4 : 3);
    }
  }
  if (tier > 0) {
    const braces = tier === 1 ? 16 : 40;
    for (let i = 0; i < braces; i++) {
      const a = (i * tau) / braces;
      beam(
        out,
        'rim',
        point(a, rimRadius, -1.62),
        point(a + 0.09, rimRadius, 1.62),
        0.13,
        0.13,
        pearl,
      );
    }
  }
  box(out, 'rim', [-0.16, 59.56, -0.19], [0.16, 60, 0.19], pearl);
}
function supports(out, tier) {
  box(out, 'base', [-16.44, 0, -11.3], [16.44, 0.42, 11.5], stone);
  box(out, 'base', [-11.6, 0.42, 2.96], [11.6, 0.81, 7.7], gray);
  for (const sign of [-1, 1]) {
    for (const x of [-12.82, 12.82]) {
      beam(out, 'brace', [x, 0.42, sign * 8.9], [0, hubY - 0.15, sign * 2.7], 0.85, 1.1, red);
    }
    if (tier > 0) {
      beam(out, 'rim', [-8.85, 9.7, sign * 6.8], [8.85, 9.7, sign * 6.8], 0.48, 0.6, pearl);
      beam(out, 'rim', [-7.5, 12.6, sign * 6.2], [7.85, 12.6, sign * 6.2], 0.46, 0.54, gray);
    }
  }
  tube(out, 'rim', [0, hubY, -3.14], [0, hubY, 3.14], 0.79, gray, [5, 8, 13][tier]);
  if (tier > 0)
    for (const x of [-10, 10])
      box(out, 'brace', [x - 0.12, 0.81, 6.3], [x + 0.12, 1.81, 6.55], red);
}
function cabin(out, x, y, tier, i) {
  const body = tint(teal, 0.87 + 0.05 * (i % 5));
  if (tier === 0) {
    for (const z of [-1.17, 1.17]) {
      const face = [
        [x - 0.91, y - 1.83, z],
        [x + 0.91, y - 1.83, z],
        [x + 0.91, y - 0.31, z],
        [x - 0.91, y - 0.31, z],
      ];
      if (z < 0) face.reverse();
      quad(out, 'cabin', face, normalFor(...face.slice(0, 3)), body);
    }
    return;
  }
  const w = 0.99,
    d = 1.27;
  box(out, 'cabin', [x - w, y - 2.03, -d], [x + w, y - 1.73, d], body);
  box(
    out,
    'glass',
    [x - w + 0.065, y - 1.73, -d + 0.075],
    [x + w - 0.065, y - 0.53, d - 0.075],
    glass,
  );
  box(out, 'cabin', [x - w, y - 0.53, -d], [x + w, y - 0.27, d], body);
  if (tier === 2) {
    for (const s of [-1, 1]) {
      box(
        out,
        'cabin',
        [x + 0.88 * s - 0.075, y - 1.76, -d + 0.02],
        [x + 0.88 * s + 0.075, y - 0.47, d - 0.02],
        body,
      );
    }
    tube(out, 'rim', [x, y - 0.32, 0], [x, y + 0.2, 0], 0.135, silver, 4);
  }
}
function build(out, tier) {
  rim(out, tier);
  supports(out, tier);
  for (let i = 0; i < 40; i++) {
    const a = (tau * i) / 40,
      [x, y] = point(a, 27.25, 0);
    cabin(out, x, y, tier, i);
    for (const z of tier === 2 ? [-1.57, 1.57] : [tier === 1 ? 1.59 : 0]) {
      tube(
        out,
        'rim',
        [x, y - 0.32, 0],
        point(a, rimRadius, z),
        tier === 0 ? 0.12 : 0.092,
        silver,
        3,
      );
    }
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
