/** Glazed Science Centre court, orange stairs, and linked flat-roofed Surat museum wings. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  footing: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.87 },
  wall: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.79 },
  roof: { graph: 'concrete_plain', slot: 'roof', metallic: 0, roughness: 0.84 },
  frame: { graph: 'metal_painted', slot: 'trim', metallic: 0.44, roughness: 0.56 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'reflective green-blue courtyard glazing',
    slot: 'window',
    metallic: 0.38,
    roughness: 0.28,
  },
};
const concrete = [0.74, 0.73, 0.68];
const light = [0.84, 0.83, 0.77];
const paving = [0.64, 0.65, 0.62];
const moss = [0.38, 0.47, 0.33];
const darker = [0.29, 0.34, 0.34];
const iron = [0.4, 0.44, 0.43];
const glazing = [0.26, 0.46, 0.48];
const orange = [0.73, 0.35, 0.2];
const tint = (c, f) => c.map((v) => v * f);
const mix = (a, b, z) => a + (b - a) * z;

function cortenStair(out, tier) {
  const side = 20.3;
  const spans = [
    [-30.5, 4.2, -14.5, 8.9],
    [-14.5, 8.9, -30.5, 13.6],
    [-30.5, 13.6, -14.5, 18.05],
  ];
  for (const [xa, ya, xb, yb] of spans) {
    const pts = [
      [xa, ya, side],
      [xb, yb, side],
      [xb, yb + 0.49, side],
      [xa, ya + 0.49, side],
    ];
    const vv = xa > xb ? pts.slice().reverse() : pts;
    quad(out, 'frame', vv, normalFor(...vv.slice(0, 3)), orange);
    box(out, 'frame', [xb - 2.15, yb, side - 0.19], [xb + 2.15, yb + 0.45, side + 0.16], orange);
    if (tier > 0) {
      tube(
        out,
        'frame',
        [xa, ya + 1.43, side],
        [xb, yb + 1.43, side],
        0.063,
        tint(orange, 0.87),
        4,
      );
      const posts = tier === 1 ? 4 : 10;
      for (let i = 0; i < posts; i++) {
        const x = mix(xa, xb, i / posts),
          y = mix(ya, yb, i / posts);
        box(
          out,
          'frame',
          [x - 0.047, y + 0.32, side - 0.042],
          [x + 0.047, y + 1.43, side + 0.04],
          orange,
        );
      }
    }
  }
}
function frontGrid(out, tier) {
  const z = 20.18;
  const x0 = -45.8,
    x1 = 25.8;
  const y0 = 2.32,
    y1 = 21.67;
  const columns = [9, 17, 31][tier];
  const rows = [3, 7, 11][tier];
  for (let i = 0; i < columns; i++) {
    const xa = mix(x0, x1, i / columns),
      xb = mix(x0, x1, (i + 1) / columns);
    for (let j = 0; j < rows; j++) {
      const ya = mix(y0, y1, j / rows),
        yb = mix(y0, y1, (j + 1) / rows);
      const color = tint(glazing, 0.78 + 0.032 * ((i * 11 + j * 5) % 11));
      quad(
        out,
        'glass',
        [
          [xa, ya, z],
          [xb, ya, z],
          [xb, yb, z],
          [xa, yb, z],
        ],
        [0, 0, 1],
        color,
      );
      if (tier > 0 && j < rows - 1) {
        quad(
          out,
          'frame',
          [
            [xa, yb - 0.07, z + 0.023],
            [xb, yb - 0.07, z + 0.023],
            [xb, yb, z + 0.023],
            [xa, yb, z + 0.023],
          ],
          [0, 0, 1],
          iron,
        );
      }
    }
    if (tier > 0 && i > 0) {
      quad(
        out,
        'frame',
        [
          [xa - 0.035, y0, z + 0.034],
          [xa + 0.035, y0, z + 0.034],
          [xa + 0.035, y1, z + 0.034],
          [xa - 0.035, y1, z + 0.034],
        ],
        [0, 0, 1],
        iron,
      );
    }
  }
  box(out, 'roof', [x0 - 1.0, 21.68, 18.5], [x1 + 1.0, 22.3, 21.06], light);
  box(out, 'wall', [x0 - 1, 1.2, 19.35], [x0 + 0.16, 21.7, 21.03], light);
  box(out, 'wall', [x1 - 0.16, 1.2, 19.35], [x1 + 1, 21.7, 21.03], light);
  box(out, 'glass', [-13.6, 0.75, 20.15], [11.2, 3.8, 20.32], tint(glazing, 0.82));
  box(out, 'roof', [-15.2, 4.3, 19.9], [13.1, 4.78, 26.2], light);
  for (const x of [-14.2, 11.8])
    box(out, 'wall', [x - 0.28, 0.45, 25.51], [x + 0.28, 4.38, 26.07], light);
  cortenStair(out, tier);
}
function buildings(out, tier) {
  box(out, 'footing', [-63.5, 0, -42], [61.7, 0.49, 41], paving);
  box(out, 'wall', [-46.15, 0.45, -18.2], [26.4, 21.78, 20.11], concrete);
  box(out, 'roof', [-46.5, 21.68, -18.6], [26.75, 22.32, 20.31], light);
  box(out, 'wall', [25.9, 0.45, -32.2], [60, 10.59, 30.6], concrete);
  box(out, 'roof', [25.7, 10.59, -32.55], [60.5, 11.07, 31.0], light);
  box(out, 'wall', [-63.15, 0.45, -34.3], [-45.9, 11.6, 31.2], concrete);
  box(out, 'roof', [-63.41, 11.6, -34.65], [-45.75, 12.11, 31.51], light);
  box(out, 'wall', [-42.5, 0.45, -40.82], [36.9, 13.88, -18.05], concrete);
  box(out, 'roof', [-42.75, 13.88, -41.04], [37.21, 14.4, -17.79], light);
  box(out, 'wall', [7.0, 12.77, -38.86], [24.0, 20.09, -21.9], concrete);
  box(out, 'roof', [6.82, 20.07, -39.06], [24.24, 20.62, -21.75], light);
  for (const [xa, xb, z, y, facing] of [
    [-61.55, -48, 31.24, 6.3, 1],
    [29.15, 58.6, 30.63, 6.3, 1],
    [-39, 33, -40.85, 8.5, -1],
  ]) {
    box(out, 'glass', [xa, y, z - 0.05], [xb, y + 2.02, z + 0.05], tint(glazing, 0.82));
    if (tier === 0) continue;
    const strips = Math.ceil((xb - xa) / (tier === 1 ? 5 : 2.7));
    for (let i = 1; i < strips; i++) {
      const x = mix(xa, xb, i / strips),
        depth = z + 0.053 * facing;
      box(out, 'frame', [x - 0.061, y, depth - 0.04], [x + 0.061, y + 2.05, depth + 0.04], iron);
    }
  }
}
function plaza(out, tier) {
  for (const [x0, z0] of [
    [-40.8, 29.8],
    [21.4, 29.8],
  ]) {
    box(out, 'footing', [x0 - 2.8, 0.47, z0 - 2.05], [x0 + 2.8, 0.72, z0 + 2.05], concrete);
    box(out, 'roof', [x0 - 2.6, 0.7, z0 - 1.85], [x0 + 2.6, 0.76, z0 + 1.85], moss);
  }
  if (tier > 0)
    for (const z of [24.0, 27.0, 30.0, 33.0, 36.0]) {
      box(out, 'footing', [-40.1, 0.484, z], [21.2, 0.496, z + 0.045], concrete);
    }
  const rows = [0, 2, 5][tier];
  for (let r = 0; r < rows; r++) {
    const z = -16.8 + 3.8 * r;
    for (let i = 0; i < 9; i++) {
      const x = -38 + 4.22 * i;
      const pts = [
        [x, 22.42, z],
        [x + 4.08, 22.42, z],
        [x + 4.08, 22.54, z + 1.41],
        [x, 22.54, z + 1.41],
      ].reverse();
      quad(out, 'glass', pts, normalFor(...pts.slice(0, 3)), darker);
    }
  }
}
function build(out, tier) {
  buildings(out, tier);
  frontGrid(out, tier);
  plaza(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
