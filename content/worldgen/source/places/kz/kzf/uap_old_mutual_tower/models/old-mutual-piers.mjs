/** Old Mutual's pale vertical piers, recessed crown and single spire. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  glass: {
    localRef: 'palette:#ffffff',
    name: 'Old Mutual inset blue glazing',
    slot: 'window',
    metallic: 0.22,
    roughness: 0.27,
  },
  concrete: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.85 },
  podium: { graph: 'brick', slot: 'wall', metallic: 0, roughness: 0.94 },
  trim: { graph: 'metal_painted', slot: 'trim', metallic: 0.26, roughness: 0.6 },
  base: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.89 },
};
const glass = [0.15, 0.28, 0.34],
  pearl = [0.74, 0.73, 0.68],
  shade = [0.56, 0.57, 0.53];
const brick = [0.49, 0.26, 0.2],
  concrete = [0.52, 0.52, 0.47],
  metal = [0.46, 0.51, 0.49];
const tint = (v, k) => v.map((x) => x * k);
const faces = [
  [-18.5, 14.9, 18.5, 14.9, [0, 0, 1]],
  [18.5, 14.9, 18.5, -14.9, [1, 0, 0]],
  [18.5, -14.9, -18.5, -14.9, [0, 0, -1]],
  [-18.5, -14.9, -18.5, 14.9, [-1, 0, 0]],
];
function surface(out, key, points, n, color) {
  const p =
    normalFor(...points.slice(0, 3)).reduce((v, x, i) => v + x * n[i], 0) >= 0
      ? points
      : [...points].reverse();
  quad(out, key, p, normalFor(...p.slice(0, 3)), color);
}
function shaft(out, tier) {
  const floors = [11, 22, 33][tier];
  for (const [x0, z0, x1, z1, n] of faces) {
    const p = (t, y, d = 0) => [x0 + (x1 - x0) * t + n[0] * d, y, z0 + (z1 - z0) * t + n[2] * d];
    const panel = (key, t, u, y, h, c, d = 0) =>
      surface(out, key, [p(t, y, d), p(u, y, d), p(u, h, d), p(t, h, d)], n, c);
    const count = n[2] === 0 ? [6, 9, 11][tier] : [8, 12, 16][tier];
    for (let i = 0; i < floors; i++) {
      const y = 12.61 + (125.0 * i) / floors,
        h = 12.61 + (125.0 * (i + 1)) / floors;
      for (let j = 0; j < count; j++) {
        const a = j / count,
          b = (j + 1) / count;
        panel('glass', a, b, y, h, tint(glass, 0.89 + 0.035 * (j % 5) + 0.036 * (i % 4)));
      }
      if (tier > 0) panel('trim', 0, 1, h - 0.19, h, tint(shade, 0.83), 0.035);
    }
    for (let i = 0; i <= count; i++) {
      const a = Math.max(0, i / count - 0.008),
        b = Math.min(1, i / count + 0.009);
      const d = i === 0 || i === count ? 1.1 : 0.46;
      const tinting = i % 3 === 0 ? pearl : tint(pearl, 0.91);
      panel('concrete', a, b, 11.75, 138.95, tinting, d);
      if (tier < 1) continue;
      const side = [-n[2], 0, n[0]];
      surface(
        out,
        'concrete',
        [p(a, 11.75, 0.02), p(a, 11.75, d), p(a, 138.95, d), p(a, 138.95, 0.02)],
        side,
        tint(shade, 0.91),
      );
      surface(
        out,
        'concrete',
        [p(b, 11.75, 0.02), p(b, 11.75, d), p(b, 138.95, d), p(b, 138.95, 0.02)],
        side.map((x) => -x),
        tint(shade, 0.99),
      );
    }
  }
}
function crown(out, tier) {
  box(out, 'concrete', [-18.4, 137.6, -14.9], [18.4, 139.02, 14.9], pearl);
  box(out, 'glass', [-13.9, 139.02, -11.8], [13.84, 148.37, 11.8], tint(glass, 0.86));
  box(out, 'concrete', [-14.0, 148.37, -11.85], [14.0, 149.27, 11.88], shade);
  for (const sign of [-1, 1]) {
    const x = sign * 16.5;
    box(out, 'concrete', [x - 1.65, 137.3, -13.92], [x + 1.65, 151.2, 13.92], pearl);
    box(out, 'trim', [x - 1.75, 150.97, -14.1], [x + 1.75, 151.42, 14.1], metal);
  }
  if (tier > 0)
    for (const x of [-9.05, -3.17, 3.14, 9.3]) {
      box(out, 'concrete', [x - 0.55, 139.06, -12.06], [x + 0.55, 148.49, 12.05], pearl);
    }
  const x = 3.18,
    z = -2.86;
  box(out, 'concrete', [x - 1.95, 148.5, z - 1.85], [x + 1.95, 151.36, z + 1.85], shade);
  tube(out, 'trim', [x, 151.35, z], [x, 163, z], [0.22, 0.2, 0.18][tier], metal, [4, 6, 8][tier]);
}
function podium(out, tier) {
  box(out, 'base', [-27, 0, -22.2], [27.4, 1.18, 23.45], concrete);
  box(out, 'podium', [-24.1, 1.18, -20.5], [24.2, 10.81, 20.5], brick);
  box(out, 'base', [-24.7, 10.81, -21.1], [24.8, 12.6, 21.1], shade);
  box(out, 'glass', [-11.1, 1.18, 19.97], [11.22, 9.08, 21.78], glass);
  box(out, 'base', [-12.4, 7.89, 21.0], [12.4, 8.57, 26.93], pearl);
  if (tier === 0) return;
  for (const x of [-17, -8.4, 0.2, 8.82, 17.14]) {
    box(out, 'concrete', [x - 0.39, 1.18, 20.45], [x + 0.39, 9.63, 21.0], pearl);
  }
  for (const side of [-1, 1]) {
    const x = side * 10.66;
    box(out, 'trim', [x - 0.14, 1.18, 25.9], [x + 0.14, 8.01, 26.2], metal);
  }
}
function build(out, tier) {
  podium(out, tier);
  shaft(out, tier);
  crown(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
