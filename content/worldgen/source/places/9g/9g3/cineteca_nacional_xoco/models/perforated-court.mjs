/** Folded aluminum envelope, perforated shade and public court. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  prism,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  aluminum: { graph: 'metal_painted', slot: 'roof', metallic: 0.23, roughness: 0.58 },
  fold: { graph: 'metal_painted', slot: 'trim', metallic: 0.23, roughness: 0.65 },
  wing: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.86 },
  court: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.86 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'cine lobby glazing',
    slot: 'window',
    metallic: 0.17,
    roughness: 0.27,
  },
  lawn: {
    localRef: 'palette:#ffffff',
    name: 'court planting',
    slot: 'roof',
    metallic: 0,
    roughness: 0.99,
  },
};
const ivory = [0.78, 0.81, 0.79],
  offwhite = [0.61, 0.64, 0.62],
  dark = [0.19, 0.21, 0.2],
  brown = [0.38, 0.31, 0.27];
const paving = [0.51, 0.5, 0.46],
  glass = [0.15, 0.23, 0.25],
  grass = [0.25, 0.43, 0.22];
const moveY = ([x, y, z], delta) => [x, y + delta, z];
const tint = (color, f) => color.map((x) => x * f);
const mix = (a, b, f) => a.map((x, i) => x + (b[i] - x) * f);
const sections = [
  [-30.3, 1.5, -19, 21, 0.9],
  [-27.3, 5.1, -21, 23, 1.0],
  [-22.1, 12.4, -23, 24, 2.3],
  [-15.7, 16.35, -23, 21, 2.7],
  [-6.5, 17.6, -22, 22, 1.25],
  [5.5, 16.9, -22.4, 25, 1.2],
  [16.7, 14.7, -21, 24, -0.95],
  [27.7, 12.2, -19, 21, -1.0],
];
function panel(out, key, points, color, up = true) {
  const direction = up ? points : [...points].reverse();
  quad(out, key, direction, normalFor(...direction.slice(0, 3)), color);
}
function surfacePoint(index, t) {
  const i = Math.min(sections.length - 2, Math.floor(index)),
    blend = index - i;
  const [x, h, z0, z1, tip] = mix(sections[i], sections[i + 1], blend);
  const strength = t < 0.5 ? t * 2 : (1 - t) * 2;
  return [x + tip * (t - 0.5), h + 1.8 * (t - 0.5) + strength * tip * 0.22, z0 + (z1 - z0) * t];
}
function triangleRing(out, triangle, gap, color, thickness, edgeWalls) {
  const center = triangle.reduce((sum, p) => sum.map((x, i) => x + p[i] / 3), [0, 0, 0]);
  const inner = triangle.map((p) => mix(center, p, gap));
  for (let i = 0; i < 3; i++) {
    const j = (i + 1) % 3;
    const points = [triangle[i], triangle[j], inner[j], inner[i]];
    panel(out, 'aluminum', points, color);
    panel(
      out,
      'aluminum',
      points.map((p) => moveY(p, -thickness)),
      tint(color, 0.88),
      false,
    );
    if (edgeWalls) {
      panel(
        out,
        'fold',
        [inner[j], inner[i], moveY(inner[i], -thickness), moveY(inner[j], -thickness)],
        offwhite,
      );
    }
  }
}
function cover(out, columns, rows, deep) {
  const point = (u, v) => surfacePoint((u * (sections.length - 1)) / columns, v / rows);
  for (let i = 0; i < columns; i++) {
    for (let j = 0; j < rows; j++) {
      const a = point(i, j),
        b = point(i, j + 1),
        c = point(i + 1, j + 1),
        d = point(i + 1, j);
      const strength = 0.54 + 0.075 * ((i * 5 + j * 7) % 5);
      triangleRing(out, [a, b, c], strength, tint(ivory, 0.91 + 0.025 * ((i + j) % 4)), 0.1, deep);
      triangleRing(
        out,
        [a, c, d],
        strength - 0.015,
        tint(ivory, 0.905 + 0.028 * ((i + j + 2) % 4)),
        0.1,
        deep,
      );
    }
  }
  for (let j = 0; j < rows; j++) {
    for (const side of [0, columns]) {
      const a = point(side, j),
        b = point(side, j + 1);
      const base = (p) => (side === 0 ? [p[0], 0.16, p[2]] : moveY(p, -0.33));
      panel(out, 'fold', [a, b, base(b), base(a)], offwhite, side === columns);
    }
  }
  for (let i = 0; i < columns; i++) {
    for (const edge of [0, rows]) {
      const a = point(i, edge),
        b = point(i + 1, edge);
      panel(out, 'fold', [a, b, moveY(b, -0.26), moveY(a, -0.26)], ivory, edge === rows);
    }
  }
}
function build(out, columns, rows, tier) {
  box(out, 'court', [-39, 0, -26], [42, 0.16, 26], paving);
  prism(
    out,
    'wing',
    [
      [-46, -24],
      [-28, -24],
      [-28, 23],
      [-46, 21],
    ],
    0.16,
    10.2,
    dark,
  );
  box(out, 'wing', [-44, 10.2, -23], [-33, 11.65, 14], tint(dark, 1.13));
  prism(
    out,
    'wing',
    [
      [24, -23],
      [39, -22],
      [42, 16],
      [37, 23],
      [24, 22],
    ],
    0.16,
    10.1,
    brown,
  );
  box(out, 'wing', [27.4, 10.1, -20.6], [40.3, 11.9, 16.3], tint(brown, 0.94));
  box(out, 'court', [24.4, 10.82, -18.9], [27.8, 12.5, 20.8], offwhite);
  box(out, 'court', [-31.1, 0.16, -19.7], [-29.6, 1.1, 21.3], offwhite);
  cover(out, columns, rows, tier === 'master');
  const count = tier === 'master' ? 13 : tier === 'district' ? 8 : 3;
  for (let i = 0; i < count; i++) {
    for (const side of [-1, 1]) {
      const x = side < 0 ? -27.95 : 23.96,
        z = -19 + (i * 37) / count;
      box(
        out,
        'glass',
        [x - 0.025, 0.44, z],
        [x + 0.025, 4.65, z + (37 / count) * 0.84],
        tint(glass, 0.88 + 0.06 * (i % 4)),
      );
    }
  }
  box(out, 'court', [-40, 0, 26], [42, 0.11, 36], paving);
  box(out, 'lawn', [-34, 0.11, 28], [-19, 0.18, 35], grass);
  box(out, 'lawn', [17, 0.11, 29], [37, 0.18, 35], grass);
  if (tier !== 'skyline') {
    for (const [x, z] of [
      [-13, 17],
      [10, -16],
    ]) {
      const end = x + 5;
      prism(
        out,
        'court',
        [
          [x, z],
          [end, z - 1.9],
          [end + 3, z + 0.25],
          [end + 3.5, z + 1.25],
          [x, z + 0.9],
        ],
        0.16,
        0.63,
        offwhite,
      );
    }
  }
}
export const buildSkyline = (out) => build(out, 6, 4, 'skyline');
export const buildDistrict = (out) => build(out, 12, 8, 'district');
export const buildMaster = (out) => build(out, 18, 14, 'master');
