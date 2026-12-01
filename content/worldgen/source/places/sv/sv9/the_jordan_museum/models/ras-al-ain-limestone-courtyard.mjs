/** Stone galleries, recessed public court, glazed connector and the museum entrance portal. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  footing: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.89 },
  stone: { graph: 'stone_limestone', slot: 'wall', metallic: 0, roughness: 0.87 },
  plain: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.8 },
  cap: { graph: 'concrete_plain', slot: 'roof', metallic: 0, roughness: 0.88 },
  bars: { graph: 'metal_painted', slot: 'trim', metallic: 0.49, roughness: 0.53 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'muted smoke-glazed museum curtain wall',
    slot: 'window',
    metallic: 0.19,
    roughness: 0.29,
  },
  doors: {
    localRef: 'palette:#ffffff',
    name: 'recessed reddish entrance doors',
    slot: 'door',
    metallic: 0.09,
    roughness: 0.68,
  },
};
const ivory = [0.78, 0.73, 0.63];
const cream = [0.83, 0.79, 0.69];
const honey = [0.69, 0.61, 0.49];
const paving = [0.67, 0.65, 0.58];
const dark = [0.21, 0.3, 0.31];
const green = [0.27, 0.41, 0.44];
const frame = [0.34, 0.37, 0.35];
const red = [0.48, 0.23, 0.19];
const tint = (v, value) => v.map((c) => c * value);
const mix = (a, b, f) => a + (b - a) * f;

function frontFace(out, slot, points, color) {
  if (points.length === 3)
    out.addTriangle(
      slot,
      'palette:#ffffff',
      points,
      normalFor(...points),
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      color,
    );
  else quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}
function portal(out, tier) {
  box(out, 'plain', [-11.65, 0.51, -8.1], [-5.45, 12.5, 2.65], ivory);
  box(out, 'plain', [5.45, 0.51, -8.1], [11.65, 12.5, 2.65], ivory);
  box(out, 'glass', [-7.5, 1.0, -6.9], [7.5, 15.0, -5.8], green);
  box(out, 'glass', [-6.3, 10.95, -6.1], [6.3, 16.62, 0.05], green);
  box(out, 'cap', [-6.5, 16.62, -6.49], [6.5, 16.89, 0.29], ivory);
  const center = (r, f, z) => [r * Math.cos(f), 6.0 + r * Math.sin(f), z];
  const count = [9, 21, 36][tier];
  for (let i = 0; i < count; i++) {
    const a = (i * Math.PI) / count;
    const b = ((i + 1) * Math.PI) / count;
    const shade = tint(cream, 0.93 + 0.024 * (i % 4));
    frontFace(
      out,
      'stone',
      [center(6.15, a, 2.65), center(6.15, b, 2.65), center(5.45, b, 2.65), center(5.45, a, 2.65)],
      shade,
    );
    const pts = [
      center(5.45, a, 2.65),
      center(5.45, b, 2.65),
      center(5.45, b, -0.43),
      center(5.45, a, -0.43),
    ];
    quad(out, 'stone', pts, normalFor(...pts.slice(0, 3)), shade);
  }
  box(out, 'stone', [-6.15, 0.57, -0.43], [-5.45, 6, 2.65], cream);
  box(out, 'stone', [5.45, 0.57, -0.43], [6.15, 6, 2.65], cream);
  box(out, 'doors', [-4.07, 0.55, -4.22], [4.07, 4.65, -3.69], red);
  box(out, 'bars', [-4.2, 4.57, -3.72], [4.2, 4.85, -3.58], frame);
  const mullions = [4, 8, 14][tier];
  for (let i = 0; i < mullions; i++) {
    const x = mix(-6.25, 6.25, (i + 0.5) / mullions);
    box(out, 'bars', [x - 0.067, 11.0, 0.02], [x + 0.067, 16.63, 0.13], frame);
  }
}
function galleryVolume(out, slot, loop, low, high, color) {
  const index = earcut(loop.flat());
  const points = (height) => loop.map(([x, z]) => [x, height, z]);
  const lower = points(low);
  const upper = points(high);
  for (let i = 0; i < loop.length; i++) {
    const next = (i + 1) % loop.length;
    const corners = [lower[next], lower[i], upper[i], upper[next]];
    quad(out, slot, corners, normalFor(...corners.slice(0, 3)), color);
  }
  for (let i = 0; i < index.length; i += 3) {
    const corners = index.slice(i, i + 3).map((id) => upper[id]);
    if (normalFor(...corners)[1] < 0) corners.reverse();
    frontFace(out, slot, corners, color);
  }
}
function museum(out, tier) {
  const west = [
    [-57, -36],
    [-17, -36],
    [-17, -17],
    [-23, -13],
    [-23, 15],
    [-37, 20],
    [-37, 29],
    [-52, 29],
    [-52, 14],
    [-57, 10],
  ];
  const north = [
    [-56.8, -35.9],
    [34.7, -35.9],
    [34.7, -18],
    [22, -13],
    [13, -13],
    [13, -10],
    [-19, -10],
    [-19, -18],
    [-56.8, -18],
  ];
  const east = [
    [20, -19],
    [55.6, -19],
    [55.6, 0],
    [51, 3],
    [51, 19],
    [38, 25],
    [21.7, 25],
    [21.7, 13],
    [18.7, 11],
    [18.7, -12],
  ];
  const masses = [
    [west, 14.9, ivory],
    [north, 13.4, cream],
    [east, 12.0, cream],
  ];
  for (const [outline, y, color] of masses) {
    galleryVolume(out, 'stone', outline, 0.6, y, color);
    galleryVolume(out, 'cap', outline, y, y + 0.39, tint(paving, 0.97));
  }
  box(out, 'plain', [-53.7, 11.6, -33.4], [-29, 16.9, -16.6], honey);
  box(out, 'cap', [-54.0, 16.9, -33.7], [-28.7, 17.21, -16.3], paving);
  box(out, 'plain', [-14.4, 0.57, -11.6], [13.8, 12.2, -7.8], ivory);
  box(out, 'glass', [-22.7, 7.12, -4.45], [-8.9, 10.78, 1.0], green);
  box(out, 'bars', [-23.3, 6.91, -4.56], [-8.64, 7.21, 1.26], frame);
  box(out, 'bars', [-23.4, 10.59, -4.72], [-8.6, 11.03, 1.21], frame);
  box(out, 'glass', [10.0, 5.87, -8.4], [21.65, 9.39, -3.88], dark);
  box(out, 'bars', [9.9, 9.2, -8.61], [21.7, 9.48, -3.83], frame);
  for (const [x, z, width, height] of [
    [-53.3, 29.02, 14.5, 14.9],
    [22.8, 25.02, 14.8, 12.0],
    [31.0, -18.9, 22, 12],
    [-47, -35.95, 59, 13.4],
  ]) {
    box(out, 'stone', [x, 0.6, z - 0.19], [x + width, 1.66, z + 0.09], honey);
    box(out, 'stone', [x, height - 2.72, z - 0.18], [x + width, height - 2.14, z + 0.09], ivory);
    box(
      out,
      'glass',
      [x + 1.15, height - 4.04, z - 0.16],
      [x + width - 1.1, height - 2.83, z + 0.105],
      dark,
    );
    if (tier === 0) continue;
    const count = Math.round(width * (tier === 2 ? 0.6 : 0.34));
    for (let i = 0; i < count; i++) {
      const x1 = mix(x + 1.2, x + width - 1.15, (i + 0.5) / count);
      box(
        out,
        'bars',
        [x1 - 0.046, height - 4.04, z + 0.083],
        [x1 + 0.046, height - 2.83, z + 0.127],
        frame,
      );
    }
  }
  if (tier > 0) {
    const count = [0, 12, 24][tier];
    for (let i = 0; i < count; i++) {
      const x = mix(-22.65, -8.9, (i + 0.5) / count);
      box(out, 'bars', [x - 0.041, 7.14, 0.97], [x + 0.041, 10.63, 1.056], frame);
    }
    for (const z of [-24, -13, -2, 9]) {
      box(out, 'glass', [-57.14, 6.45, z - 3.19], [-56.95, 8.05, z + 3.19], dark);
    }
  }
}
function plaza(out, tier) {
  box(out, 'footing', [-57.2, 0, -36.2], [56.0, 0.6, 30.1], paving);
  box(out, 'footing', [-22, 0.08, 29.95], [23.5, 0.49, 41.7], paving);
  box(out, 'plain', [-18.8, 0.54, 2.32], [-17.81, 1.26, 27.68], honey);
  box(out, 'plain', [16.55, 0.55, 2.45], [17.55, 1.26, 27.68], honey);
  box(out, 'cap', [18.7, 5.11, 9.7], [23.3, 5.47, 27.7], ivory);
  for (const z of [11.4, 16.8, 22.2, 27]) {
    box(out, 'plain', [18.74, 0.59, z - 0.39], [19.56, 5.15, z + 0.39], cream);
  }
  if (tier > 0) {
    for (const z of [7.37, 10.51, 13.65, 16.79, 19.93, 23.07, 26.21, 29.35]) {
      box(out, 'footing', [-17.78, 0.58, z], [16.53, 0.607, z + 0.052], ivory);
    }
  }
}
function build(out, tier) {
  plaza(out, tier);
  museum(out, tier);
  portal(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
