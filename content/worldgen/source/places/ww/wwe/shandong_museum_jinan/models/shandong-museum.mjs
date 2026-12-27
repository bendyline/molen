import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  masonry: { slot: 'wall', graph: 'stone_granite', roughness: 0.91 },
  footing: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.72, metallic: 0.18 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.71, metallic: 0.15 },
  window: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25, metallic: 0.18 },
};
const stone = rgb('b1ab9e');
const pale = rgb('c2bcb0');
const border = rgb('a29f92');
const trim = rgb('969d97');
const shade = rgb('929488');
const glass = rgb('56696c');
const dome = ['6e8f97', '71949a', '66868a', '7c9ba0', '739396'].map(rgb);
// Fit the circular glazing to the approximately 63 m diameter of OSM way 805407248.
const domeScale = 31.5 / 39.8;
function ring(out, slot, profile, sides, color) {
  lathe(
    out,
    slot,
    [1.5, 0],
    profile.map(([y, r]) => [y, r * domeScale, r * domeScale]),
    sides,
    color,
  );
}
function rotunda(out, detail) {
  const n = detail === 'master' ? 60 : detail === 'district' ? 24 : 12;
  ring(
    out,
    'roof',
    [
      [24, 38.7],
      [25.1, 39.8],
      [26, 39.1],
    ],
    n,
    border,
  );
  const bands =
    detail === 'master'
      ? [
          [25.8, 38.9],
          [27.7, 37.5],
          [29.6, 35.2],
          [31.7, 31.9],
          [34.2, 26.4],
          [36.2, 19.7],
          [37.3, 11.1],
          [37.8, 4.3],
          [37.9, 0],
        ]
      : [
          [25.8, 38.9],
          [31.7, 31.9],
          [36.2, 19.7],
          [37.9, 0],
        ];
  const coord = ([y, r], i) => [
    1.5 + r * domeScale * Math.cos((i * 2 * Math.PI) / n),
    y,
    r * domeScale * Math.sin((i * 2 * Math.PI) / n),
  ];
  for (let j = 0; j < bands.length - 1; j++)
    for (let i = 0; i < n; i++) {
      const a = coord(bands[j], i),
        b = coord(bands[j], i + 1),
        c = coord(bands[j + 1], i + 1),
        d = coord(bands[j + 1], i);
      const tone = dome[(i + ((j >> 1) % 2)) % dome.length];
      tri(out, 'window', b, a, d, tone);
      if (bands[j + 1][1] > 0) tri(out, 'window', b, d, c, dome[(i + j + 1) % dome.length]);
      if (detail === 'master' && i % 3 === 0) {
        const offset = ([x, y, z]) => [x, y + 0.047, z];
        beam(out, 'trim', offset(a), offset(d), 0.072, 0.09, trim);
      }
    }
}
// OSM way 534728934 is a 135 m square. Leave the porch on the south edge.
function build(out, detail) {
  const box = (target, slot, [x, y, z], [u, v, w], color) =>
    abox(target, slot, [x * 0.73, y, z], [u * 0.73, v, w], color);
  box(out, 'footing', [-93, 0, -67], [93, 1.12, 72], stone);
  box(out, 'masonry', [-89, 0.94, -67], [89, 21.68, 42], stone);
  box(out, 'masonry', [-90.2, 20.2, -67.9], [90.2, 23.65, 53.7], pale);
  box(out, 'roof', [-87.7, 23.57, -65.3], [87.7, 24.57, 50.2], border);
  box(out, 'window', [-70, 3.24, 41.8], [70, 19.33, 42.5], glass);
  box(out, 'trim', [-42, 17.96, 42.61], [42, 19.72, 42.75], trim);
  for (const y of [2.45, 7.33, 13.95, 19.55]) {
    box(out, 'masonry', [-89.7, y, 42.42], [89.7, y + 0.31, 42.91], pale);
  }
  for (const z of [-51.9, -39.9, -27.9, -15.9, -3.9, 8.1, 20.1, 32.1]) {
    if (detail === 'skyline' && z % 2 > 0.2) continue;
    for (const side of [-1, 1]) {
      const x = side * 89.05;
      box(out, 'window', [x - 0.14, 6.42, z], [x + 0.14, 17.74, z + 6.7], glass);
    }
  }
  const cols = detail === 'skyline' ? 12 : 20;
  for (let i = 0; i < cols; i++) {
    const x = -82 + (164 * i) / (cols - 1);
    box(out, 'masonry', [x - 0.85, 1.11, 49.1], [x + 0.85, 20.93, 51.15], i % 4 ? stone : shade);
    if (detail === 'master') {
      box(out, 'masonry', [x - 1.12, 1.11, 48.86], [x + 1.12, 1.63, 51.34], pale);
      box(out, 'masonry', [x - 0.72, 2, 50.96], [x - 0.58, 20.2, 51.36], pale);
    }
  }
  for (let j = 0; j < 5; j++) {
    box(
      out,
      'footing',
      [-55 + j * 1.75, j * 0.22, 55 - j * 1.6],
      [55 - j * 1.75, 0.23 + j * 0.22, 71 - j * 1.6],
      stone,
    );
  }
  rotunda(out, detail);
}
export const buildMaster = (out) => build(out, 'master');
export const buildDistrict = (out) => build(out, 'district');
export const buildSkyline = (out) => build(out, 'skyline');
