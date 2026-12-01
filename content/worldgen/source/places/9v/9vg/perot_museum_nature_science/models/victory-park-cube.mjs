/** Light stratified cube and projecting glass escalator at the Perot Museum. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.87 },
  base: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.89 },
  trim: { graph: 'metal_painted', slot: 'trim', metallic: 0.24, roughness: 0.62 },
  garden: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.97 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'Perot escalator glazing',
    slot: 'window',
    metallic: 0.24,
    roughness: 0.25,
  },
};
const limestone = [0.69, 0.68, 0.63],
  gray = [0.51, 0.53, 0.51],
  glass = [0.17, 0.32, 0.38],
  steel = [0.51, 0.57, 0.56];
const green = [0.38, 0.47, 0.31],
  earth = [0.57, 0.55, 0.48],
  white = [0.78, 0.78, 0.72];
const sides = [
  [0, 1],
  [1, 0],
  [0, -1],
  [-1, 0],
];
const tint = (v, f) => v.map((x) => x * f);
const rotate = (d, x, y, z) => [d[1] * x + d[0] * z, y, d[1] * z - d[0] * x];
const roofHeight = 51.816,
  baseHeight = 7.45;
function surface(out, key, points, dir, color) {
  const n = normalFor(...points.slice(0, 3));
  const p = n.reduce((sum, v, i) => sum + v * dir[i], 0) >= 0 ? points : [...points].reverse();
  quad(out, key, p, normalFor(...p.slice(0, 3)), color);
}
function cube(out, tier) {
  const rows = [9, 24, 56][tier],
    cols = [4, 11, 24][tier];
  const contour = (t, r, k) => {
    const edge = 0.22 + 0.78 * (1 - t * t);
    const fold =
      0.27 * Math.sin(t * 13.1 + r * 0.78 + k * 1.193) + 0.12 * Math.cos(t * 27.3 - r * 0.343);
    return 22.15 + edge * fold + 0.19 * Math.sin(r * 1.59 + k);
  };
  for (let s = 0; s < sides.length; s++) {
    const side = sides[s],
      dir = [side[0], 0, side[1]];
    const at = (t, y, r, d = 0) => rotate(side, 22.15 * t, y, contour(t, r, s) + d);
    for (let r = 0; r < rows; r++) {
      const y = baseHeight + ((roofHeight - baseHeight) * r) / rows,
        h = baseHeight + ((roofHeight - baseHeight) * (r + 1)) / rows;
      for (let i = 0; i < cols; i++) {
        const a = -1 + (2 * i) / cols,
          b = -1 + (2 * (i + 1)) / cols;
        const color = tint(limestone, 0.93 + 0.011 * ((r * 7 + i * 3) % 8));
        const pa = at(a, y, r, 0.085),
          pb = at(b, y, r, 0.085),
          qa = at(a, h, r + 1),
          qb = at(b, h, r + 1);
        surface(out, 'concrete', [pa, pb, qb, qa], dir, color);
        if (tier === 2 && r % 3 === 1) {
          const bias = ([x, p, z]) => [x + dir[0] * 0.075, p + 0.072, z + dir[2] * 0.075];
          surface(out, 'concrete', [pa, pb, bias(pb), bias(pa)], dir, tint(gray, 1.08));
        }
      }
    }
  }
  box(out, 'concrete', [-22.17, roofHeight - 0.32, -22.17], [22.17, roofHeight, 22.17], limestone);
}
function tube(out, tier) {
  const n = [2, 7, 15][tier];
  const cp = (r, z, y) => [-18.1 + 36.5 * r, 14.45 + 20.0 * r + y, z];
  for (let i = 0; i < n; i++) {
    const a = i / n,
      b = (i + 1) / n;
    const shape = [
      [
        'glass',
        [cp(a, 26.7, -1.9), cp(b, 26.7, -1.9), cp(b, 26.7, 2.15), cp(a, 26.7, 2.15)],
        [0, 0, 1],
        glass,
      ],
      [
        'glass',
        [cp(a, 22.0, 2.15), cp(b, 22.0, 2.15), cp(b, 26.7, 2.15), cp(a, 26.7, 2.15)],
        [0, 1, 0],
        tint(glass, 1.1),
      ],
      [
        'trim',
        [cp(a, 22.0, -2.12), cp(b, 22.0, -2.12), cp(b, 26.86, -2.12), cp(a, 26.86, -2.12)],
        [0, -1, 0],
        steel,
      ],
      [
        'trim',
        [cp(a, 26.85, -2.08), cp(b, 26.85, -2.08), cp(b, 26.85, -1.8), cp(a, 26.85, -1.8)],
        [0, 0, 1],
        steel,
      ],
    ];
    for (const [key, points, dir, c] of shape) surface(out, key, points, dir, c);
    if (tier > 0) {
      beam(out, 'trim', cp(a, 26.74, -1.93), cp(a, 26.74, 2.15), 0.132, 0.155, steel);
    }
  }
  box(out, 'glass', [16.3, 31.6, 20.4], [23.5, 37.65, 25.42], tint(glass, 0.94));
  box(out, 'trim', [16.15, 37.65, 20.3], [23.55, 38.02, 25.54], steel);
}
function base(out, tier) {
  box(out, 'base', [-30.7, 0, -28], [31.5, 2.14, 31.8], earth);
  box(out, 'glass', [-27.6, 2.14, -23.4], [28.7, 7.55, 28.85], glass);
  box(out, 'concrete', [-30.2, 7.45, -26.4], [30.4, 8.44, 30.25], limestone);
  box(out, 'concrete', [-31.15, 4.98, 26.7], [30.1, 5.69, 33.21], white);
  const y = (x, z) => 8.47 + 0.56 * Math.sin(x * 0.16) + 0.38 * Math.cos(z * 0.51);
  const n = tier === 0 ? 8 : 25;
  for (let i = 0; i < n; i++) {
    const a = -29.5 + (59 * i) / n,
      b = -29.5 + (59 * (i + 1)) / n;
    const p = [
      [a, y(a, -28), -28],
      [b, y(b, -28), -28],
      [b, y(b, -22.7), -22.7],
      [a, y(a, -22.7), -22.7],
    ];
    surface(out, 'garden', p, [0, 1, 0], tint(green, 0.9 + 0.068 * (i % 4)));
  }
  if (tier === 0) return;
  for (let i = 0; i < 6; i++) {
    const x = -24.6 + 9.8 * i;
    box(out, 'trim', [x - 0.12, 2.14, 28.77], [x + 0.12, 7.45, 29.0], steel);
  }
}
function build(out, tier) {
  base(out, tier);
  cube(out, tier);
  tube(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
