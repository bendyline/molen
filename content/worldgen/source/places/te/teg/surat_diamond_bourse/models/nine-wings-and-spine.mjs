/** Nine sandstone-framed trading wings connected by the bourse's sinuous shared spine. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.88 },
  stone: { graph: 'stone_limestone', slot: 'wall', metallic: 0, roughness: 0.83 },
  roof: { graph: 'concrete_plain', slot: 'roof', metallic: 0, roughness: 0.79 },
  frames: { graph: 'metal_painted', slot: 'trim', metallic: 0.45, roughness: 0.53 },
  glazing: {
    localRef: 'palette:#ffffff',
    name: 'blue-grey bourse curtain walls',
    slot: 'window',
    metallic: 0.38,
    roughness: 0.23,
  },
};
const sandstone = [0.81, 0.79, 0.72];
const offwhite = [0.86, 0.85, 0.79];
const terracotta = [0.62, 0.34, 0.25];
const darker = [0.33, 0.39, 0.39];
const window = [0.24, 0.42, 0.46];
const roofStone = [0.68, 0.67, 0.61];
const gray = [0.66, 0.65, 0.61];
const green = [0.42, 0.49, 0.35];
const tint = (c, f) => c.map((v) => v * f);
const mix = (a, b, t) => a + (b - a) * t;
const spineX = (z) => 6.85 * Math.sin(z / 82);
const west = [
  [-137, 43, 110],
  [-51, 43, 117],
  [34, 43, 124],
  [119, 42, 121],
];
const east = [
  [-144, 37, 124],
  [-73, 39, 121],
  [0, 38, 119],
  [73, 43, 114],
  [144, 39, 106],
];

function quadFacing(out, slot, points, dir, color) {
  const n = normalFor(...points.slice(0, 3));
  const corners =
    n.reduce((sum, v, i) => sum + v * dir[i], 0) >= 0 ? points : [...points].reverse();
  quad(out, slot, corners, normalFor(...corners.slice(0, 3)), color);
}
function wingBody(out, side, z, width, length, index, tier) {
  const inner = spineX(z) + side * 3.8;
  const outer = inner + side * length;
  const lowX = Math.min(inner, outer),
    highX = Math.max(inner, outer);
  const z0 = z - width / 2,
    z1 = z + width / 2;
  const y0 = 6.92,
    y1 = 76.4;
  const crownX = outer - side * 9.2;
  box(out, 'base', [lowX - 0.32, 0, z0 - 0.5], [highX + 0.32, 0.68, z1 + 0.5], gray);
  box(out, 'stone', [lowX, 0.68, z0], [highX, 6.91, z1], sandstone);
  box(out, 'roof', [lowX - 0.55, y1, z0 - 0.62], [highX + 0.55, 77.16, z1 + 0.62], roofStone);
  const end0 = Math.min(outer - side * 2.14, outer + side * 0.29),
    end1 = Math.max(outer - side * 2.14, outer + side * 0.29);
  box(out, 'stone', [end0, 5.31, z0 - 0.47], [end1, 77.4, z1 + 0.47], offwhite);
  const faceX = outer + side * 0.31;
  quadFacing(
    out,
    'glazing',
    [
      [faceX, 8.02, z0 + 2.4],
      [faceX, 8.02, z1 - 2.4],
      [faceX, 72.77, z1 - 2.4],
      [faceX, 72.77, z0 + 2.4],
    ],
    [side, 0, 0],
    window,
  );
  box(out, 'stone', [crownX - 4.7, 3.05, z0 - 0.98], [crownX + 4.7, 78.02, z0 + 5.27], terracotta);
  box(
    out,
    'stone',
    [crownX - 5.3, 77.91, z0 - 0.82],
    [crownX + 5.3, index === 5 ? 81.9 : 80.6, z0 + 5.8],
    terracotta,
  );
  if (tier > 0)
    box(out, 'stone', [lowX, y0 - 0.87, z0 - 0.36], [highX, y0 + 0.7, z1 + 0.36], offwhite);
  const rows = [1, 6, 15][tier];
  const count = [1, 5, 13][tier];
  for (const s of [-1, 1]) {
    const zEdge = s < 0 ? z0 : z1;
    const at = (x, y, extra = 0) => [x, y, zEdge + s * extra];
    for (let i = 0; i < count; i++) {
      const x0 = mix(lowX, highX, i / count);
      const x1 = mix(lowX, highX, (i + 1) / count);
      for (let j = 0; j < rows; j++) {
        const ya = mix(y0, y1, j / rows);
        const yb = mix(y0, y1, (j + 1) / rows);
        const pane = tint(window, 0.83 + 0.031 * ((i * 11 + j * 7 + index * 3) % 11));
        quadFacing(
          out,
          'glazing',
          [at(x0, ya), at(x1, ya), at(x1, yb), at(x0, yb)],
          [0, 0, s],
          pane,
        );
      }
      if (tier > 0 && i > 0) {
        quadFacing(
          out,
          'frames',
          [
            at(x0 - 0.09, y0, 0.11),
            at(x0 + 0.09, y0, 0.11),
            at(x0 + 0.09, y1, 0.11),
            at(x0 - 0.09, y1, 0.11),
          ],
          [0, 0, s],
          darker,
        );
      }
    }
    for (let row = 1; row < rows; row++) {
      const y = mix(y0, y1, row / rows);
      quadFacing(
        out,
        'stone',
        [
          at(lowX, y - 0.41, 0.065),
          at(highX, y - 0.41, 0.065),
          at(highX, y, 0.065),
          at(lowX, y, 0.065),
        ],
        [0, 0, s],
        sandstone,
      );
    }
    const borders = [lowX + 0.8, highX - 0.8];
    for (const x of borders) {
      quadFacing(
        out,
        'stone',
        [
          at(x - 0.7, 6, 0.47),
          at(x + 0.7, 6, 0.47),
          at(x + 0.7, 77.15, 0.47),
          at(x - 0.7, 77.15, 0.47),
        ],
        [0, 0, s],
        offwhite,
      );
    }
  }
  if (tier > 0) {
    for (let i = 1; i <= (tier === 2 ? 6 : 3); i++) {
      const x = mix(lowX + 9, highX - 9, i / (tier === 2 ? 7 : 4));
      box(out, 'roof', [x - 1.1, 77.14, z - 7.4], [x + 1.1, 77.67, z + 7.4], sandstone);
    }
  }
}

function spine(out, tier) {
  const length = 346,
    segments = [7, 21, 47][tier];
  const amount = [2, 5, 10][tier];
  const ring = (f, scale, y) => {
    const z = length * (f - 0.5);
    const opening = 10.8 + 9.1 * Math.pow(Math.abs(2 * f - 1), 3);
    return [spineX(z) + scale * opening, y, z];
  };
  for (let i = 0; i < segments; i++) {
    const a = i / segments,
      b = (i + 1) / segments;
    quadFacing(
      out,
      'base',
      [ring(a, -1, 0.55), ring(b, -1, 0.55), ring(b, 1, 0.55), ring(a, 1, 0.55)],
      [0, 1, 0],
      gray,
    );
    quadFacing(
      out,
      'roof',
      [ring(a, -1, 74.46), ring(b, -1, 74.46), ring(b, 1, 74.46), ring(a, 1, 74.46)],
      [0, 1, 0],
      sandstone,
    );
    for (const side of [-1, 1]) {
      for (let level = 0; level < amount; level++) {
        const y0 = mix(3.7, 74.45, level / amount),
          y1 = mix(3.7, 74.45, (level + 1) / amount);
        quadFacing(
          out,
          'glazing',
          [ring(a, side, y0), ring(b, side, y0), ring(b, side, y1), ring(a, side, y1)],
          [side, 0, 0],
          tint(window, 0.8 + 0.048 * ((level + i) % 6)),
        );
        if (tier > 0 && level > 0) {
          quadFacing(
            out,
            'stone',
            [
              ring(a, side * 1.01, y0),
              ring(b, side * 1.01, y0),
              ring(b, side * 1.01, y0 + 0.24),
              ring(a, side * 1.01, y0 + 0.24),
            ],
            [side, 0, 0],
            sandstone,
          );
        }
      }
    }
  }
  for (const f of [0, 1]) {
    const sign = f === 0 ? -1 : 1;
    const z = length * (f - 0.5),
      x = spineX(z);
    quadFacing(
      out,
      'glazing',
      [ring(f, -1, 3.7), ring(f, 1, 3.7), ring(f, 1, 74.46), ring(f, -1, 74.46)],
      [0, 0, sign],
      tint(window, 0.9),
    );
    box(out, 'roof', [x - 20.9, 7.85, z - 6.2], [x + 20.9, 8.71, z + 6.2], offwhite);
    if (tier > 0)
      for (let i = -3; i <= 3; i++) {
        const p = x + 5.65 * i;
        box(out, 'frames', [p - 0.09, 8.71, z - 0.11], [p + 0.09, 74.44, z + 0.11], darker);
      }
  }
}
function grounds(out, tier) {
  const courts = [
    [west, -1],
    [east, 1],
  ];
  for (const [wings, side] of courts) {
    for (let i = 0; i < wings.length - 1; i++) {
      const [z0, w0] = wings[i],
        [z1, w1] = wings[i + 1];
      const a = z0 + w0 / 2,
        b = z1 - w1 / 2;
      const [lo, hi] = side === -1 ? [-136, -7] : [7, 136];
      box(out, 'base', [lo, 0.1, a], [hi, 0.42, b], gray);
      if (tier === 0) {
        quadFacing(
          out,
          'base',
          [
            [lo + 5, 0.427, a + 4.1],
            [hi - 5, 0.427, a + 4.1],
            [hi - 5, 0.427, b - 4.1],
            [lo + 5, 0.427, b - 4.1],
          ],
          [0, 1, 0],
          green,
        );
        continue;
      }
      const segments = tier === 1 ? 6 : 13;
      const shape = (t, s) => {
        const x = mix(lo + 4.2, hi - 4.2, t);
        const z = mix(
          a,
          b,
          0.5 + 0.12 * Math.sin((i + 6 * t) * 1.4) + s * (0.29 + 0.036 * Math.sin(t * 12)),
        );
        return [x, 0.431, z];
      };
      for (let j = 0; j < segments; j++) {
        quadFacing(
          out,
          'base',
          [
            shape(j / segments, -1),
            shape((j + 1) / segments, -1),
            shape((j + 1) / segments, 1),
            shape(j / segments, 1),
          ],
          [0, 1, 0],
          tint(green, 0.96 + 0.034 * ((i + j) % 3)),
        );
      }
    }
  }
}
function build(out, tier) {
  spine(out, tier);
  grounds(out, tier);
  for (const [wings, side] of [
    [west, -1],
    [east, 1],
  ]) {
    for (const [i, data] of wings.entries())
      wingBody(out, side, ...data, side === -1 ? i : 4 + i, tier);
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
