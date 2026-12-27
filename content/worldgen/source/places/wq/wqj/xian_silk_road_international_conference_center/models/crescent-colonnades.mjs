/** Four concave façades and suspended crescents of Xi'an's conference center. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  roof: { graph: 'metal_painted', slot: 'roof', metallic: 0.33, roughness: 0.58 },
  steel: { graph: 'metal_painted', slot: 'trim', metallic: 0.26, roughness: 0.64 },
  base: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.88 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'Silk Road concave curtain wall',
    slot: 'window',
    metallic: 0.23,
    roughness: 0.27,
  },
};
const pearl = [0.84, 0.84, 0.79],
  steel = [0.75, 0.76, 0.71],
  glass = [0.17, 0.31, 0.36];
const gray = [0.54, 0.56, 0.54],
  pale = [0.66, 0.66, 0.6],
  dark = [0.35, 0.41, 0.42];
const tint = (rgb, f) => rgb.map((v) => v * f);
const sides = [
  [0, 1],
  [1, 0],
  [0, -1],
  [-1, 0],
];
const rotate = (side, x, y, z) => [side[1] * x + side[0] * z, y, side[1] * z - side[0] * x];
const roofHeight = (x, z) =>
  43.2 + 2.18 * ((Math.abs(x) + Math.abs(z)) / 200) * (Math.abs(x * z) / 10000);
const innerOffset = (t) => 79.5 + 12.0 * t * t;
function surface(out, key, points, dir, color) {
  const n = normalFor(...points.slice(0, 3));
  const p = n.reduce((sum, x, i) => sum + x * dir[i], 0) >= 0 ? points : [...points].reverse();
  quad(out, key, p, normalFor(...p.slice(0, 3)), color);
}
function roof(out, tier) {
  const count = [3, 9, 22][tier];
  const surfaceAt = (x, z, dy = 0) => [x, roofHeight(x, z) + dy, z];
  for (let i = 0; i < count; i++)
    for (let j = 0; j < count; j++) {
      const x = -100 + (200 * i) / count,
        u = -100 + (200 * (i + 1)) / count,
        z = -100 + (200 * j) / count,
        v = -100 + (200 * (j + 1)) / count;
      const panel = [surfaceAt(x, z), surfaceAt(u, z), surfaceAt(u, v), surfaceAt(x, v)];
      surface(out, 'roof', panel, [0, 1, 0], tint(pearl, 0.95 + 0.012 * (j % 5)));
      if (tier > 0)
        surface(
          out,
          'roof',
          panel.map(([a, y, b]) => [a, y - 1.72, b]),
          [0, -1, 0],
          gray,
        );
    }
  for (const side of sides) {
    const dir = [side[0], 0, side[1]];
    for (let i = 0; i < count; i++) {
      const x = -100 + (200 * i) / count,
        u = -100 + (200 * (i + 1)) / count;
      const a = rotate(side, x, roofHeight(x, 100), 100),
        b = rotate(side, u, roofHeight(u, 100), 100);
      surface(
        out,
        'steel',
        [a, b, [b[0], b[1] - 1.72, b[2]], [a[0], a[1] - 1.72, a[2]]],
        dir,
        steel,
      );
    }
  }
  if (tier > 0)
    for (const [x, z] of [
      [-29, -27],
      [20, -27],
      [-29, 18],
      [20, 18],
    ]) {
      box(out, 'roof', [x, 43.1, z], [x + 13.5, 43.84, z + 12.7], tint(gray, 1.15));
    }
}
function elevation(out, side, tier) {
  const n = [11, 22, 55][tier];
  const dir = [side[0], 0, side[1]];
  const at = (t, y, bias = 0) => rotate(side, 91.5 * t, y, innerOffset(t) + bias);
  for (let i = 0; i < n; i++) {
    const a = -1 + (2 * i) / n,
      b = -1 + (2 * (i + 1)) / n;
    const heights = tier === 0 ? [4.85, 17.1, 41.7] : [4.85, 14.7, 22.45, 30.65, 36.6, 41.7];
    for (let j = 0; j < heights.length - 1; j++) {
      const lo = heights[j],
        hi = heights[j + 1];
      surface(
        out,
        'glass',
        [at(a, lo), at(b, lo), at(b, hi), at(a, hi)],
        dir,
        tint(glass, 0.9 + 0.056 * (i % 4) + 0.025 * (j % 3)),
      );
      surface(
        out,
        'steel',
        [at(a, hi - 0.4, 0.27), at(b, hi - 0.4, 0.27), at(b, hi, 0.27), at(a, hi, 0.27)],
        dir,
        tint(dark, 1.12),
      );
    }
    const crescent = (t, y) =>
      rotate(side, 99.5 * t, y + (1 - t * t) * 5.85, 97.5 - 7.2 * (1 - t * t));
    const a0 = crescent(a, 7.2),
      a1 = crescent(b, 7.2),
      b1 = crescent(b, 8.35),
      b0 = crescent(a, 8.35);
    surface(out, 'steel', [a0, a1, b1, b0], dir, pearl);
    const back = (p) => [p[0] - side[0] * 6.1, p[1], p[2] - side[1] * 6.1];
    surface(out, 'roof', [b0, b1, back(b1), back(b0)], [0, 1, 0], steel);
  }
  const columns = [9, 24, 45][tier];
  for (let i = 0; i < columns; i++) {
    const t = -0.968 + (1.936 * i) / (columns - 1);
    const localX = 99.0 * t;
    const z = 97.6 - 6.8 * (1 - t * t);
    const y = 8.2 + 5.79 * (1 - t * t);
    tube(
      out,
      'steel',
      rotate(side, localX, y, z),
      rotate(side, localX, roofHeight(localX, z) - 0.62, z),
      tier === 0 ? 0.52 : 0.3,
      steel,
      [3, 4, 7][tier],
    );
  }
}

function base(out, tier) {
  box(out, 'base', [-101, -1.5, -103], [101, 2.15, 111], pale);
  box(out, 'base', [-99.3, 2.15, -100], [99.3, 3.5, 104], gray);
  box(out, 'base', [-98.2, 3.5, -99.6], [98.2, 4.88, 100], pale);
  if (tier > 0)
    for (let i = 0; i < 7; i++) {
      const z = 100 + i * 1.55;
      box(
        out,
        'base',
        [-86.7, -1.5, z],
        [86.7, 4.88 - i * 0.63, z + 1.55],
        tint(pale, 0.98 + 0.013 * (i % 3)),
      );
    }
}
function build(out, tier) {
  base(out, tier);
  for (const side of sides) elevation(out, side, tier);
  roof(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
